# /// script
# requires-python = ">=3.10"
# dependencies = [
# 	"azure-search-documents==12.1.0",
# 	"azure-identity==1.27.1",
# ]
# ///
"""Crea o actualiza la base de conocimiento de FerBot en Foundry IQ (Azure AI Search).

Es idempotente: se puede lanzar tantas veces como haga falta. Cada vez:
	1. Crea o actualiza el índice `ferbot-cv` (sin vectores, con configuración semántica).
	2. Recarga las secciones de `portfolio/api/data/cv_data.json` y borra las que ya no estén.
	3. Crea o actualiza la fuente de conocimiento `ferbot-cv-ks`.
	4. Crea o actualiza la base de conocimiento `ferbot-kb` (sin modelo, mínima y extractiva).
	5. Hace una consulta de prueba a la base y enseña el endpoint MCP para el agente.

Autenticación: DefaultAzureCredential (en local, la sesión de `az login`). El servicio tiene
las claves desactivadas, así que hacen falta los roles Search Service Contributor y
Search Index Data Contributor sobre el servicio.

Uso (desde la raíz del repo):
	uv run portfolio/scripts/ferbot/setup_foundry_iq.py --endpoint https://<servicio>.search.windows.net
	uv run portfolio/scripts/ferbot/setup_foundry_iq.py --dry-run

El endpoint también se puede pasar con la variable FERBOT_SEARCH_ENDPOINT.

Ojo: un índice existente no admite cambiar el analizador ni el tipo de un campo. Si algún día
cambia el esquema de los campos, hay que borrar la base, la fuente y el índice y relanzar.
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

from azure.search.documents.indexes.models import (
	KnowledgeBase,
	KnowledgeSourceReference,
	SearchableField,
	SearchFieldDataType,
	SearchIndex,
	SearchIndexFieldReference,
	SearchIndexKnowledgeSource,
	SearchIndexKnowledgeSourceParameters,
	SemanticConfiguration,
	SemanticField,
	SemanticPrioritizedFields,
	SemanticSearch,
	SimpleField,
)
from azure.search.documents.knowledgebases.models import (
	KnowledgeBaseRetrievalRequest,
	KnowledgeRetrievalMinimalReasoningEffort,
	KnowledgeRetrievalOutputMode,
	KnowledgeRetrievalSemanticIntent,
)

INDEX_NAME = "ferbot-cv"
KNOWLEDGE_SOURCE_NAME = "ferbot-cv-ks"
KNOWLEDGE_BASE_NAME = "ferbot-kb"
SEMANTIC_CONFIG_NAME = "ferbot-semantica"
ANALYZER = "es.microsoft"
MCP_API_VERSION = "2026-11-01-preview"
TITLE_MAX_CHARS = 100
TEST_QUERY = "certificaciones de Microsoft"

CV_PATH = Path(__file__).resolve().parents[2] / "api" / "data" / "cv_data.json"


def derive_title(text: str) -> str:
	"""Saca un título de la primera frase de la sección (cv_data.json no trae títulos)."""
	first = re.split(r"(?<=[.:!?])\s", text.strip(), maxsplit=1)[0].rstrip(".:")
	if len(first) <= TITLE_MAX_CHARS:
		return first
	cut = first[:TITLE_MAX_CHARS].rsplit(" ", 1)[0]
	return cut.rstrip(",;:") + "…"


def load_documents(cv_path: Path) -> list[dict]:
	"""Convierte cada sección del CV en un documento del índice."""
	data = json.loads(cv_path.read_text(encoding="utf-8"))
	sections = data.get("sections")
	if not isinstance(sections, list) or not sections:
		raise ValueError(f"{cv_path} no tiene una lista 'sections' con contenido")

	documents = []
	for number, section in enumerate(sections):
		if not isinstance(section, str) or not section.strip():
			raise ValueError(f"La sección {number} de {cv_path.name} está vacía o no es texto")
		documents.append({
			"id": f"seccion-{number:02d}",
			"titulo": derive_title(section),
			"contenido": section.strip(),
			"idioma": "es",
			"fuente": f"{cv_path.name} §{number}",
		})
	return documents


def build_index() -> SearchIndex:
	return SearchIndex(
		name=INDEX_NAME,
		description="Secciones del CV de Fernando Prada para FerBot (una entrada por sección, en castellano).",
		fields=[
			SimpleField(name="id", type=SearchFieldDataType.String, key=True),
			SearchableField(name="titulo", analyzer_name=ANALYZER),
			SearchableField(name="contenido", analyzer_name=ANALYZER),
			SimpleField(name="idioma", type=SearchFieldDataType.String, filterable=True),
			SimpleField(name="fuente", type=SearchFieldDataType.String),
		],
		semantic_search=SemanticSearch(
			default_configuration_name=SEMANTIC_CONFIG_NAME,
			configurations=[
				SemanticConfiguration(
					name=SEMANTIC_CONFIG_NAME,
					prioritized_fields=SemanticPrioritizedFields(
						title_field=SemanticField(field_name="titulo"),
						content_fields=[SemanticField(field_name="contenido")],
					),
				),
			],
		),
	)


def build_knowledge_source() -> SearchIndexKnowledgeSource:
	return SearchIndexKnowledgeSource(
		name=KNOWLEDGE_SOURCE_NAME,
		description="CV de Fernando Prada: experiencia, casos, formación, certificaciones, charlas y contacto.",
		search_index_parameters=SearchIndexKnowledgeSourceParameters(
			search_index_name=INDEX_NAME,
			semantic_configuration_name=SEMANTIC_CONFIG_NAME,
			source_data_fields=[
				SearchIndexFieldReference(name="id"),
				SearchIndexFieldReference(name="titulo"),
				SearchIndexFieldReference(name="fuente"),
			],
		),
	)


def build_knowledge_base() -> KnowledgeBase:
	return KnowledgeBase(
		name=KNOWLEDGE_BASE_NAME,
		description="Base de conocimiento de FerBot, el asistente del portfolio de Fernando Prada.",
		knowledge_sources=[KnowledgeSourceReference(name=KNOWLEDGE_SOURCE_NAME)],
		retrieval_reasoning_effort=KnowledgeRetrievalMinimalReasoningEffort(),
		output_mode=KnowledgeRetrievalOutputMode.EXTRACTIVE_DATA,
	)


def mcp_endpoint(endpoint: str) -> str:
	return f"{endpoint}/knowledgebases/{KNOWLEDGE_BASE_NAME}/mcp?api-version={MCP_API_VERSION}"


def validate_endpoint(endpoint: str) -> str:
	endpoint = endpoint.strip().rstrip("/")
	parsed = urlparse(endpoint)
	if parsed.scheme != "https" or not (parsed.hostname or "").endswith(".search.windows.net"):
		raise ValueError("El endpoint tiene que ser https://<servicio>.search.windows.net")
	return endpoint


def check_results(results, action: str) -> None:
	failed = [result.key for result in results if not result.succeeded]
	if failed:
		raise RuntimeError(f"Falló {action} de {len(failed)} documentos: {', '.join(failed)}")


def sync_documents(search_client, documents: list[dict]) -> None:
	"""Sube las secciones y borra del índice las que ya no existen en el CV."""
	check_results(search_client.merge_or_upload_documents(documents=documents), "la carga")
	print(f"  Cargadas {len(documents)} secciones.")

	new_ids = {document["id"] for document in documents}
	existing_ids = {item["id"] for item in search_client.search(search_text="*", select=["id"], top=1000)}
	stale_ids = sorted(existing_ids - new_ids)
	if stale_ids:
		check_results(
			search_client.delete_documents(documents=[{"id": doc_id} for doc_id in stale_ids]),
			"el borrado",
		)
		print(f"  Borradas {len(stale_ids)} secciones que ya no están en el CV: {', '.join(stale_ids)}")


def run_test_query(retrieval_client) -> None:
	"""Consulta de prueba: confirma que la base responde (y que hay semantic ranker en este nivel)."""
	response = retrieval_client.retrieve(KnowledgeBaseRetrievalRequest(
		intents=[KnowledgeRetrievalSemanticIntent(search=TEST_QUERY)],
		retrieval_reasoning_effort=KnowledgeRetrievalMinimalReasoningEffort(),
		output_mode=KnowledgeRetrievalOutputMode.EXTRACTIVE_DATA,
		include_activity=True,
	))
	references = response.references or []
	print(f"  Consulta de prueba «{TEST_QUERY}»: {len(references)} referencias.")
	for reference in references[:3]:
		print(f"    - {getattr(reference, 'doc_key', None) or reference.id}")
	if not references:
		raise RuntimeError("La base de conocimiento no devolvió nada en la consulta de prueba")


def dry_run(documents: list[dict]) -> None:
	print(f"Documentos ({len(documents)}):")
	for document in documents:
		print(f"  {document['id']}  {document['titulo']}")
	for label, model in (
		("Índice", build_index()),
		("Fuente de conocimiento", build_knowledge_source()),
		("Base de conocimiento", build_knowledge_base()),
	):
		print(f"\n{label}:")
		print(json.dumps(model.as_dict(), ensure_ascii=False, indent="\t"))
	print(f"\nEndpoint MCP: {mcp_endpoint('https://<servicio>.search.windows.net')}")


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
	parser.add_argument("--endpoint", default=os.environ.get("FERBOT_SEARCH_ENDPOINT"), help="https://<servicio>.search.windows.net")
	parser.add_argument("--dry-run", action="store_true", help="enseña lo que se crearía sin llamar a Azure")
	args = parser.parse_args()

	documents = load_documents(CV_PATH)
	if args.dry_run:
		dry_run(documents)
		return 0

	if not args.endpoint:
		parser.error("falta --endpoint (o la variable FERBOT_SEARCH_ENDPOINT)")
	try:
		endpoint = validate_endpoint(args.endpoint)
	except ValueError as error:
		parser.error(str(error))

	# Importes de red aquí, para que --dry-run funcione sin credenciales.
	from azure.core.exceptions import HttpResponseError
	from azure.identity import DefaultAzureCredential
	from azure.search.documents import SearchClient
	from azure.search.documents.indexes import SearchIndexClient
	from azure.search.documents.knowledgebases import KnowledgeBaseRetrievalClient

	try:
		with DefaultAzureCredential() as credential:
			with SearchIndexClient(endpoint=endpoint, credential=credential) as index_client:
				print(f"1. Índice {INDEX_NAME}")
				index_client.create_or_update_index(build_index())

				print("2. Documentos")
				with SearchClient(endpoint=endpoint, index_name=INDEX_NAME, credential=credential) as search_client:
					sync_documents(search_client, documents)

				print(f"3. Fuente de conocimiento {KNOWLEDGE_SOURCE_NAME}")
				index_client.create_or_update_knowledge_source(build_knowledge_source())

				print(f"4. Base de conocimiento {KNOWLEDGE_BASE_NAME}")
				index_client.create_or_update_knowledge_base(build_knowledge_base())

			print("5. Prueba")
			with KnowledgeBaseRetrievalClient(endpoint, credential, knowledge_base_name=KNOWLEDGE_BASE_NAME) as retrieval_client:
				run_test_query(retrieval_client)
	except HttpResponseError as error:
		code = getattr(error.error, "code", None) if error.error else None
		print(f"\nError de Azure (HTTP {error.status_code}, {code}): {error.message}", file=sys.stderr)
		return 1

	print(f"\nListo. Endpoint MCP para el agente:\n  {mcp_endpoint(endpoint)}")
	return 0


if __name__ == "__main__":
	sys.exit(main())
