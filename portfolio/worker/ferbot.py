"""
FerBot: chat con RAG sobre el CV y sesiones de voz.

Python puro, sin dependencias y sin nada de Cloudflare: las llamadas HTTP y el
límite de peticiones llegan de fuera (ver entry.py). Por eso se puede probar con
un Python normal: `python -m unittest discover -s tests`.
"""

import ipaddress
import json
import math
import re
from dataclasses import dataclass
from typing import Any, Awaitable, Callable, Dict, List, Optional, Tuple
from urllib.parse import urlencode

from cv_data import SECTIONS
from prompts import BLOCKED_ANSWER, MODERATION_POLICY, SYSTEM_PROMPTS
from safety import check_input_safety, extract_json, sanitize_conversation_history

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
SAFEGUARD_MODEL = "openai/gpt-oss-safeguard-20b"
PROMPT_GUARD_MODEL = "meta-llama/llama-prompt-guard-2-86m"

ELEVENLABS_URL = "https://api.elevenlabs.io/v1/convai/conversation/get-signed-url"
# El id del agente no es secreto: va en la signed URL que recibe el navegador.
DEFAULT_AGENT_ID = "agent_4001m8a5kx2se70s8sdqhtaf5t46"

# Con 30 fragmentos sobra, y ahorra CPU frente a las 3072 del modelo grande.
EMBEDDING_DIMENSIONS = 512
TOP_K = 6

# Ruta -> (peticiones, ventana en segundos) por IP.
RATE_LIMITS = {
	"/api/ferbot/chat": (15, 5 * 60),
	"/api/ferbot/voice-session": (3, 60 * 60),
}
MAX_BODY_CHARS = 64_000

BOOKING_URL = "https://cal.com/fernando-prada-s6nq1v/30min"

# (método, url, cabeceras, json o None, timeout) -> (estado, json ya parseado o None)
HttpCall = Callable[[str, str, Dict[str, str], Optional[dict], float], Awaitable[Tuple[int, Any]]]
# (clave, límite, ventana) -> True si la petición entra
RateLimiter = Callable[[str, int, int], Awaitable[bool]]


class ApiError(Exception):
	"""Error con un mensaje que se puede enseñar al cliente."""

	def __init__(self, status: int, detail: str):
		super().__init__(detail)
		self.status = status
		self.detail = detail


class ContentFiltered(Exception):
	"""El filtro de contenido del proveedor (Azure u OpenAI) ha bloqueado el texto."""


@dataclass
class Settings:
	llm_url: str
	llm_key: str
	chat_model: str
	embedding_model: str
	groq_key: str
	elevenlabs_key: str
	elevenlabs_agent: str
	moderation: bool
	prompt_guard: bool

	@classmethod
	def load(cls, get: Callable[[str], Optional[str]]) -> "Settings":
		"""Microsoft Foundry si está configurado; si no, OpenAI directo."""
		foundry_url, foundry_key = get("FOUNDRY_OPENAI_ENDPOINT"), get("FOUNDRY_API_KEY")
		foundry = bool(foundry_url and foundry_key)
		return cls(
			llm_url=(foundry_url if foundry else "https://api.openai.com/v1").rstrip("/"),
			llm_key=(foundry_key if foundry else get("OPENAI_API_KEY")) or "",
			chat_model=(get("FOUNDRY_CHAT_DEPLOYMENT") or "gpt-6.1-sol") if foundry else "gpt-5.4-mini",
			embedding_model=(get("FOUNDRY_EMBEDDING_DEPLOYMENT") or "text-embedding-3-large") if foundry else "text-embedding-3-small",
			groq_key=get("GROQ_API_KEY") or "",
			elevenlabs_key=get("ELEVENLABS_API_KEY") or "",
			elevenlabs_agent=get("ELEVENLABS_AGENT_ID") or DEFAULT_AGENT_ID,
			moderation=(get("ENABLE_CONTENT_MODERATION") or "true").lower() == "true",
			prompt_guard=(get("ENABLE_PROMPT_GUARD") or "true").lower() == "true",
		)


def client_key(ip: str) -> str:
	"""Clave del límite. En IPv6 cuenta la /64: una sola conexión dispone de toda ella."""
	try:
		address = ipaddress.ip_address(ip.strip())
	except ValueError:
		return "unknown"
	if address.version == 6:
		return str(ipaddress.ip_network((address, 64), strict=False))
	return str(address)


def normalize(vector: List[float]) -> List[float]:
	norm = math.sqrt(math.sumprod(vector, vector))
	return [x / norm for x in vector]


def is_filtered(data: Any) -> bool:
	"""El bloqueo llega como `finish_reason` o como `error.code`, según el modelo."""
	if not isinstance(data, dict):
		return False
	reasons = [choice.get("finish_reason") for choice in data.get("choices") or [] if isinstance(choice, dict)]
	error = data.get("error")
	return "content_filter" in reasons or (isinstance(error, dict) and error.get("code") == "content_filter")


def fix_booking_url(text: str) -> str:
	"""El modelo a veces copia mal el enlace de Cal.com (una letra o un guion raro)."""
	return re.sub(r"(?:https?://)?(?:www\.)?cal\.com/\S*?30\s?min", BOOKING_URL, text)


async def post_json(http: HttpCall, url: str, key: str, body: dict, timeout: float) -> dict:
	"""POST a una API compatible con OpenAI (Foundry, OpenAI o Groq). Un reintento si falla el servidor.

	Un 429 no se reintenta: repetir al instante vuelve a chocar con el mismo límite.
	Lanza ContentFiltered si el proveedor bloquea el texto, que no es lo mismo que estar caído.
	"""
	status = 0
	for _ in range(2):
		status, data = await http("POST", url, {"Authorization": f"Bearer {key}"}, body, timeout)
		if is_filtered(data):
			raise ContentFiltered(url.split("/")[2])
		if status == 200 and isinstance(data, dict):
			return data
		if status < 500:
			break
	# Solo el código: el cuerpo podría traer detalles de la cuenta.
	raise RuntimeError(f"HTTP {status} de {url.split('/')[2]}")


def message_text(completion: dict) -> str:
	return (completion["choices"][0]["message"].get("content") or "").strip()


class FerBot:
	def __init__(self, settings: Settings, http: HttpCall):
		self.settings = settings
		self.http = http
		self.section_vectors: Optional[List[List[float]]] = None

	async def handle(
		self,
		method: str,
		path: str,
		site_origin: str,
		origin: Optional[str],
		ip: str,
		read_body: Callable[[], Awaitable[str]],
		allow: RateLimiter,
	) -> Tuple[int, dict]:
		"""Atiende una petición. Devuelve el estado y el JSON de la respuesta."""
		try:
			limit = RATE_LIMITS.get(path)
			if limit is None:
				raise ApiError(404, "Not found")
			if method != "POST":
				raise ApiError(405, "Method not allowed")
			# La web y FerBot comparten dominio: solo entra el navegador que está en ella.
			if origin != site_origin:
				raise ApiError(403, "Forbidden")
			if not await allow(f"{path}:{client_key(ip)}", *limit):
				raise ApiError(429, "Rate limit exceeded")
			payload = self.parse(await read_body())
			if path == "/api/ferbot/chat":
				return 200, await self.chat(payload)
			return 200, await self.voice_session(payload)
		except ApiError as error:
			return error.status, {"detail": error.detail}
		except ContentFiltered as error:
			print(f"[ferbot] Bloqueado por el filtro de {error}")
			return 403, {"detail": "Content violates safety policies"}
		except Exception as error:
			print(f"[ferbot] {type(error).__name__}: {error}")
			return 500, {"detail": "Error processing your request. Please try again."}

	@staticmethod
	def parse(body: str) -> dict:
		if len(body) > MAX_BODY_CHARS:
			raise ApiError(413, "Request too large")
		try:
			payload = json.loads(body)
		except ValueError:
			payload = None
		if not isinstance(payload, dict):
			raise ApiError(422, "Invalid request")
		payload["language"] = payload.get("language") or "es"
		if payload["language"] not in ("es", "en"):
			raise ApiError(422, "Invalid request")
		return payload

	async def chat(self, payload: dict) -> dict:
		question, language = payload.get("question"), payload["language"]
		history = payload.get("conversation_history")
		if not isinstance(question, str) or not 1 <= len(question) <= 500:
			raise ApiError(422, "Invalid request")
		if history is not None and (not isinstance(history, list) or len(history) > 10):
			raise ApiError(422, "Invalid request")

		# Mensaje genérico a propósito: decir qué regla ha saltado ayuda a esquivarla.
		safety = check_input_safety(question)
		if not safety["is_safe"]:
			print(f"[ferbot] Entrada bloqueada: {safety['issues']}")
			raise ApiError(400, "Request blocked for security reasons")
		if await self.is_injection(question):
			print("[ferbot] Entrada bloqueada por Prompt Guard")
			raise ApiError(400, "Request blocked for security reasons")
		if await self.violates_policy(question):
			print("[ferbot] Entrada bloqueada por moderación")
			raise ApiError(403, "Content violates safety policies")

		sections = await self.search(question)
		context = "\n\n---\n\n".join(
			f"[Fragmento {n}] (relevancia: {score:.2f})\n{SECTIONS[index]}"
			for n, (index, score) in enumerate(sections, 1)
		)
		completion = await post_json(self.http, f"{self.settings.llm_url}/chat/completions", self.settings.llm_key, {
			"model": self.settings.chat_model,
			"messages": [
				{"role": "system", "content": SYSTEM_PROMPTS[language]},
				*(sanitize_conversation_history(history) or []),
				{"role": "user", "content": f"CONTEXTO RECUPERADO:\n{context}\n\n---\n\nPREGUNTA DEL USUARIO:\n{question}"},
			],
			"max_completion_tokens": 800,
		}, timeout=60)

		answer, warnings = fix_booking_url(message_text(completion)), safety["warnings"]
		if await self.violates_policy(answer):
			print("[ferbot] Respuesta bloqueada por moderación")
			answer = BLOCKED_ANSWER[language]
			warnings = [*warnings, "Response was moderated for safety"]
		return {
			"answer": answer,
			"sources": [{"chunk_id": index, "similarity": score} for index, score in sections],
			"tokens_used": (completion.get("usage") or {}).get("total_tokens", 0),
			"warnings": warnings,
		}

	async def embed(self, texts: List[str]) -> List[List[float]]:
		data = await post_json(self.http, f"{self.settings.llm_url}/embeddings", self.settings.llm_key, {
			"model": self.settings.embedding_model,
			"input": texts,
			"dimensions": EMBEDDING_DIMENSIONS,
		}, timeout=30)
		return [normalize(item["embedding"]) for item in sorted(data["data"], key=lambda item: item["index"])]

	async def search(self, question: str) -> List[Tuple[int, float]]:
		"""Los TOP_K fragmentos del CV más parecidos a la pregunta: (índice, similitud)."""
		if self.section_vectors is None:
			self.section_vectors = await self.embed(SECTIONS)
		[query] = await self.embed([question])
		scores = [(index, math.sumprod(vector, query)) for index, vector in enumerate(self.section_vectors)]
		return sorted(scores, key=lambda item: item[1], reverse=True)[:TOP_K]

	async def is_injection(self, text: str) -> bool:
		"""Prompt Guard (Groq). Si falla, deja pasar: el filtro de patrones ya ha actuado."""
		if not self.settings.prompt_guard:
			return False
		try:
			raw = message_text(await post_json(self.http, GROQ_URL, self.settings.groq_key, {
				"model": PROMPT_GUARD_MODEL,
				"messages": [{"role": "user", "content": text}],
				"temperature": 0,
				"max_completion_tokens": 20,
			}, timeout=10)).lower()
		except Exception as error:
			print(f"[ferbot] Prompt Guard no disponible: {error}")
			return False
		# Según la variante, devuelve una probabilidad o una etiqueta.
		score = re.search(r"[-+]?\d*\.?\d+", raw)
		if score:
			return float(score.group()) >= 0.5
		return any(word in raw for word in ("malicious", "injection", "jailbreak", "unsafe", "label_1"))

	async def violates_policy(self, text: str) -> bool:
		"""Moderación con Groq; si no puede (caído o sin cuota), con el modelo del chat.

		Si fallan los dos, deja pasar para no tumbar el chat.
		"""
		if not self.settings.moderation or not text.strip():
			return False
		body = {
			"messages": [
				{"role": "system", "content": MODERATION_POLICY},
				{"role": "user", "content": text},
			],
			"max_completion_tokens": 1024,
			"reasoning_effort": "low",
		}
		moderators = (
			("Groq", GROQ_URL, self.settings.groq_key, {"model": SAFEGUARD_MODEL, "temperature": 0}),
			("respaldo", f"{self.settings.llm_url}/chat/completions", self.settings.llm_key, {"model": self.settings.chat_model}),
		)
		for name, url, key, options in moderators:
			try:
				verdict = extract_json(message_text(await post_json(self.http, url, key, {**body, **options}, timeout=20)))
				return int(verdict["violation"]) == 1
			except ContentFiltered:
				return True
			except Exception as error:
				print(f"[ferbot] Moderación ({name}) no disponible: {type(error).__name__}: {error}")
		return False

	async def voice_session(self, payload: dict) -> dict:
		"""Signed URL de un solo uso para el agente de voz. La API key no sale de aquí."""
		if not self.settings.elevenlabs_key:
			print("[ferbot] Falta ELEVENLABS_API_KEY")
			raise ApiError(503, "Voice is not available")
		# include_conversation_id hace la firma de un solo uso.
		query = urlencode({"agent_id": self.settings.elevenlabs_agent, "include_conversation_id": "true"})
		try:
			status, data = await self.http("GET", f"{ELEVENLABS_URL}?{query}", {"xi-api-key": self.settings.elevenlabs_key}, None, 10)
		except Exception as error:
			print(f"[ferbot] ElevenLabs no disponible: {type(error).__name__}")
			raise ApiError(502, "Voice is not available") from error
		signed_url = data.get("signed_url") if isinstance(data, dict) else None
		# Solo se devuelve una URL wss de ElevenLabs: nada de redirigir a otro host.
		if status != 200 or not isinstance(signed_url, str) or not signed_url.startswith("wss://api.elevenlabs.io/"):
			print(f"[ferbot] ElevenLabs no ha dado una signed URL válida (HTTP {status})")
			raise ApiError(502, "Voice is not available")
		return {"signed_url": signed_url, "language": payload["language"]}
