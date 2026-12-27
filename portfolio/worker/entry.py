"""
Entrada del Worker de Cloudflare. Aquí solo hay plataforma: peticiones, fetch y
el contador del límite. La lógica está en ferbot.py.
"""

import asyncio
import json
import time
from urllib.parse import urlsplit

from workers import DurableObject, Response, WorkerEntrypoint, fetch

from ferbot import MAX_BODY_CHARS, ApiError, FerBot, Settings

HEADERS = {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"}

# Se reutiliza entre peticiones para no volver a calcular los embeddings del CV.
bot = None


async def http(method, url, headers, body, timeout):
	# Sin seguir redirecciones: las claves van en las cabeceras y no deben salir a otro host.
	options = {"method": method, "headers": {**headers, "User-Agent": "ferbot"}, "redirect": "manual"}
	if body is not None:
		options["headers"]["Content-Type"] = "application/json"
		options["body"] = json.dumps(body)

	async def call():
		response = await fetch(url, **options)
		return response.status, await response.text()

	status, text = await asyncio.wait_for(call(), timeout)
	try:
		return status, json.loads(text)
	except ValueError:
		return status, None


class RateLimiter(DurableObject):
	"""Ventana deslizante. Hay un objeto por ruta e IP, y se borra solo al caducar."""

	async def hit(self, limit, window):
		now = time.time()
		stored = await self.ctx.storage.get("hits")
		hits = [t for t in json.loads(stored or "[]") if now - t < window]
		if len(hits) >= limit:
			return False
		await self.ctx.storage.put("hits", json.dumps([*hits, now]))
		await self.ctx.storage.setAlarm(int((now + window) * 1000))
		return True

	async def alarm(self, alarm_info=None):
		await self.ctx.storage.deleteAll()


class Default(WorkerEntrypoint):
	async def fetch(self, request):
		global bot
		if bot is None:
			bot = FerBot(Settings.load(lambda name: getattr(self.env, name, None)), http)

		async def allow(key, limit, window):
			return await self.env.RATE_LIMITER.getByName(key).hit(limit, window)

		async def read_body():
			# text() carga el cuerpo entero en memoria: los enormes se rechazan antes.
			if int(request.headers.get("content-length") or 0) > 4 * MAX_BODY_CHARS:
				raise ApiError(413, "Request too large")
			return await request.text()

		url = urlsplit(request.url)
		status, data = await bot.handle(
			method=str(request.method),
			path=url.path,
			site_origin=f"{url.scheme}://{url.netloc}",
			origin=request.headers.get("origin"),
			ip=request.headers.get("cf-connecting-ip") or "",
			read_body=read_body,
			allow=allow,
		)
		return Response.from_json(data, status=status, headers=HEADERS)
