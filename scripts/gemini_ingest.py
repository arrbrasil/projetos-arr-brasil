#!/usr/bin/env python3
"""Create a Gemini File Search store or ingest one curated public document.

Only ingest files whose source and version have been checked by the curator.
The script uploads the original file to Google; use only the approved free-tier
project and keep billing disabled. It never writes the API key to disk.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urlparse

from google import genai


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--create-store", help="Create a store with a multimodal embedding model and print its ID.")
    parser.add_argument("--file", type=Path, help="Curated PDF, PNG, or JPEG to upload and index.")
    parser.add_argument("--store", help="File Search Store ID, such as fileSearchStores/abc123.")
    parser.add_argument("--project-id", help="Stable project ID from the catalog.")
    parser.add_argument("--title", help="Document title as shown by the official source.")
    parser.add_argument("--source-url", help="Direct public HTTPS URL for the official file.")
    parser.add_argument("--family", help="Document family, for example Monitoring report.")
    parser.add_argument("--period", default="", help="Document version or monitoring period.")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        parser.error("Configure GEMINI_API_KEY in your local environment; do not paste it into chat or commit it.")
    client = genai.Client(api_key=api_key)

    if args.create_store:
        store = client.file_search_stores.create(config={
            "display_name": args.create_store,
            "embedding_model": "models/gemini-embedding-2",
        })
        print(json.dumps({"store": store.name, "display_name": args.create_store}, ensure_ascii=False))
        return 0

    required = ["file", "store", "project_id", "title", "source_url", "family"]
    missing = [name for name in required if not getattr(args, name)]
    if missing:
        parser.error("For ingestion, provide: " + ", ".join("--" + name.replace("_", "-") for name in missing))
    if not args.file.is_file():
        parser.error("File does not exist: " + str(args.file))
    if urlparse(args.source_url).scheme != "https":
        parser.error("--source-url must be an HTTPS source.")
    suffix = args.file.suffix.lower()
    if suffix not in {".pdf", ".png", ".jpg", ".jpeg"}:
        parser.error("Supported pilot inputs are PDF, PNG, and JPEG.")

    digest = sha256_file(args.file)
    uploaded = client.files.upload(file=str(args.file), config={"display_name": args.title})
    operation = client.file_search_stores.import_file(
        file_search_store_name=args.store,
        file_name=uploaded.name,
        config={
            "custom_metadata": [
                {"key": "project_id", "string_value": str(args.project_id)},
                {"key": "document_title", "string_value": args.title},
                {"key": "document_url", "string_value": args.source_url},
                {"key": "document_family", "string_value": args.family},
                {"key": "version_or_period", "string_value": args.period},
                {"key": "document_sha256", "string_value": digest},
            ]
        },
    )
    while not operation.done:
        time.sleep(3)
        operation = client.operations.get(operation)
    if getattr(operation, "error", None):
        print("Indexação falhou; registre a falha no inventário e não marque o documento como indexado.", file=sys.stderr)
        return 2
    print(json.dumps({
        "project_id": str(args.project_id),
        "title": args.title,
        "source_url": args.source_url,
        "family": args.family,
        "period": args.period,
        "sha256": digest,
        "store": args.store,
        "status": "indexado",
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
