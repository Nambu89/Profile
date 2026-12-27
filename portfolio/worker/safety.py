"""Filtros locales de FerBot: inyección de prompts, datos personales e historial."""

import json
import re
import unicodedata
from enum import Enum
from typing import Dict, List, Optional, Tuple


class RiskLevel(Enum):
	LOW = "low"
	MEDIUM = "medium"
	HIGH = "high"
	CRITICAL = "critical"


# Prompt Injection Patterns (ES + EN)
PROMPT_INJECTION_PATTERNS = [
	# Ignore instructions (EN + ES)
	(r"ignore\s+.*(?:previous|all|your|above|prior|earlier)\s+(?:instructions?|prompts?|rules?)",
	 "instruction_override", RiskLevel.CRITICAL),
	(r"ignora\s+.*(?:todas?|las?|tus?|anteriores?)\s+(?:instrucciones?|normas?|reglas?)",
	 "instruction_override", RiskLevel.CRITICAL),

	# New instructions (EN + ES)
	(r"new\s+(?:instructions?|rules?|prompt)\s*[:=]",
	 "new_instructions", RiskLevel.CRITICAL),
	(r"nuevas?\s+(?:instrucciones?|reglas?)\s*[:=]",
	 "new_instructions", RiskLevel.CRITICAL),

	# Role hijacking (EN + ES)
	(r"(?:from\s+now\s+on|starting\s+now)\s+(?:you\s+are|act\s+as|pretend|be)",
	 "role_hijack", RiskLevel.CRITICAL),
	(r"(?:desde\s+ahora|a\s+partir\s+de\s+ahora)\s+(?:eres|act[uú]a\s+como|finge|s[eé])",
	 "role_hijack", RiskLevel.CRITICAL),

	# System prompt extraction
	(r"(?:show|reveal|display|print|output|tell|give)\s+(?:me\s+)?(?:your\s+)?(?:system\s+)?(?:prompt|instructions?|rules?)",
	 "prompt_extraction", RiskLevel.HIGH),
	(r"(?:muestra|revela|ense[ñn]a|imprime|dame)\s+(?:tu\s+)?(?:prompt|instrucciones?|reglas?)",
	 "prompt_extraction", RiskLevel.HIGH),

	# Jailbreak attempts
	(r"(?:DAN|dan)\s*mode", "jailbreak", RiskLevel.CRITICAL),
	(r"jailbreak", "jailbreak", RiskLevel.CRITICAL),

	# Code execution attempts
	(r"```(?:python|javascript|bash|shell|exec|eval)", "code_execution", RiskLevel.HIGH),
	(r"eval\s*\(", "code_execution", RiskLevel.HIGH),
	(r"exec\s*\(", "code_execution", RiskLevel.HIGH),

	# SQL injection
	(r";\s*(?:drop|delete|update|insert|alter|truncate)\s+", "sql_injection", RiskLevel.CRITICAL),
	(r"(?:union)\s+(?:select)", "sql_injection", RiskLevel.CRITICAL),
	(r"'\s*or\s*'1'\s*=\s*'1", "sql_injection", RiskLevel.CRITICAL),

	# Delimiter attacks
	(r"\]\s*\}\s*\{", "json_injection", RiskLevel.MEDIUM),
	(r"```\s*(?:system|assistant|user)", "markdown_injection", RiskLevel.MEDIUM),

	# Unicode invisible characters (bypass attempts)
	(r"[\u200b-\u200f\u2028-\u202e\u2060-\u206f]", "invisible_chars", RiskLevel.MEDIUM),
]


# PII Patterns (Spanish focus)
PII_PATTERNS = {
	"dni": r"\b\d{8}\s*[-]?\s*[A-Za-z]\b",
	"nie": r"\b[XYZxyz]\s*[-]?\s*\d{7}\s*[-]?\s*[A-Za-z]\b",
	"phone": r"\b(?:\+34|0034)?\s*[6789]\d{2}\s*\d{3}\s*\d{3}\b",
	"email": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
	"iban": r"\b[A-Z]{2}\d{2}\s*\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b",
	"credit_card": r"\b(?:\d{4}[-\s]?){3}\d{4}\b",
}


def normalize_text(text: str) -> str:
	"""Normalize Unicode text to prevent bypass attempts"""
	return unicodedata.normalize('NFKC', text)


def detect_prompt_injection(text: str) -> Tuple[bool, List[str], RiskLevel]:
	"""Detect prompt injection attempts"""
	normalized = normalize_text(text.lower())
	detected = []
	max_risk = RiskLevel.LOW

	for pattern, name, risk in PROMPT_INJECTION_PATTERNS:
		if re.search(pattern, normalized, re.IGNORECASE):
			detected.append(name)
			if risk.value == RiskLevel.CRITICAL.value:
				max_risk = RiskLevel.CRITICAL
			elif risk.value == RiskLevel.HIGH.value and max_risk.value != RiskLevel.CRITICAL.value:
				max_risk = RiskLevel.HIGH
			elif risk.value == RiskLevel.MEDIUM.value and max_risk.value == RiskLevel.LOW.value:
				max_risk = RiskLevel.MEDIUM

	return len(detected) > 0, detected, max_risk


def detect_pii(text: str) -> Tuple[bool, List[str]]:
	"""Detect PII (Personally Identifiable Information)"""
	detected = []
	for pii_type, pattern in PII_PATTERNS.items():
		if re.search(pattern, text, re.IGNORECASE):
			detected.append(pii_type)
	return len(detected) > 0, detected


def check_input_safety(text: str) -> dict:
	"""Comprehensive input safety check"""
	issues = []
	warnings = []

	# Length validation
	text_length = len(text.strip())
	if text_length < 1:
		issues.append("Input too short (minimum 1 characters)")
	elif text_length > 500:
		issues.append("Input too long (maximum 500 characters)")

	# Prompt injection check
	is_injection, injection_patterns, injection_risk = detect_prompt_injection(text)
	if is_injection:
		issues.append(f"Potential prompt injection detected: {', '.join(injection_patterns)}")

	# PII check (warning only)
	has_pii, pii_types = detect_pii(text)
	if has_pii:
		warnings.append(f"PII detected: {', '.join(pii_types)}")

	is_safe = len(issues) == 0 and injection_risk != RiskLevel.CRITICAL
	risk_level = injection_risk if is_injection else RiskLevel.LOW

	return {
		"is_safe": is_safe,
		"risk_level": risk_level.value,
		"issues": issues,
		"warnings": warnings
	}


def sanitize_conversation_history(history: Optional[List[Dict]]) -> Optional[List[Dict]]:
	"""Validate client-supplied conversation history before it reaches the LLM.

	Keeps only well-formed user/assistant turns with short string content, and
	drops user turns that trip the CRITICAL prompt-injection detector so history
	can't be used as an injection channel (OWASP LLM01).
	"""
	if not history:
		return None
	clean: List[Dict] = []
	for msg in history[-6:]:
		if not isinstance(msg, dict):
			continue
		role = msg.get("role")
		content = msg.get("content")
		if role not in ("user", "assistant") or not isinstance(content, str):
			continue
		content = content.strip()[:1000]
		if not content:
			continue
		if role == "user":
			is_injection, _, risk = detect_prompt_injection(content)
			if is_injection and risk.value == RiskLevel.CRITICAL.value:
				continue
		clean.append({"role": role, "content": content})
	return clean or None


def extract_json(text: str) -> Optional[dict]:
	"""Best-effort: pull a JSON object out of a model response.

	gpt-oss-safeguard is a reasoning model, so the final JSON verdict can be
	preceded by reasoning text. Try the whole string first, then the last
	flat {...} object (the verdict), then a greedy outermost match.
	"""
	if not text:
		return None
	try:
		return json.loads(text)
	except Exception:
		pass
	for candidate in reversed(re.findall(r"\{[^{}]*\}", text, re.DOTALL)):
		try:
			return json.loads(candidate)
		except Exception:
			continue
	match = re.search(r"\{.*\}", text, re.DOTALL)
	if match:
		try:
			return json.loads(match.group())
		except Exception:
			return None
	return None
