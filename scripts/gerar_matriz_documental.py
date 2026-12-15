#!/usr/bin/env python3
"""Gera a matriz de busca por projeto e família documental a partir de data.js.

Este arquivo cria slots de busca, não declara que os documentos foram localizados.
Após a busca, a curadoria deve registrar a situação e acrescentar cada documento
real em inventário próprio, preservando período, versão, URL e hash.
"""
from __future__ import annotations

import csv
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "data.js"
OUTPUT = ROOT / "docs" / "agentia" / "inventario_busca_documental.csv"
FAMILIES = [
    ("REG", "Registro e desenho"),
    ("VAL", "Validação"),
    ("MON", "Monitoramento"),
    ("VER", "Verificação e créditos"),
    ("SAL", "Salvaguardas e benefícios"),
    ("OUT", "Outras fontes oficiais"),
]
FIELDS = [
    "slot_id", "project_id", "project_name", "registry", "category",
    "registry_status_snapshot", "project_record_url", "document_family",
    "applicability_status", "search_status", "document_title",
    "version_or_period", "document_url", "published_date", "capture_date_utc",
    "sha256", "page_count", "source_data_date", "notes",
]


def load_projects(text: str) -> list[dict]:
    marker = "const PROJECTS="
    start = text.find(marker)
    if start < 0:
        raise ValueError("Não encontrei const PROJECTS= em data.js")
    array_start = text.find("[", start + len(marker))
    array_end = text.find("\\n];", array_start)
    if array_start < 0 or array_end < 0:
        raise ValueError("Não consegui delimitar o array PROJECTS em data.js")
    return json.loads(text[array_start:array_end + 2])


def main() -> None:
    projects = load_projects(SOURCE.read_text(encoding="utf-8"))
    captured = datetime.now(timezone.utc).date().isoformat()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS, extrasaction="ignore")
        writer.writeheader()
        for project in projects:
            for code, family in FAMILIES:
                writer.writerow({
                    "slot_id": f"SLOT-{project['id']}-{code}",
                    "project_id": project["id"],
                    "project_name": project.get("name", ""),
                    "registry": project.get("registry", ""),
                    "category": project.get("category", ""),
                    "registry_status_snapshot": project.get("registryStatus") or project.get("status", ""),
                    "project_record_url": project.get("url", ""),
                    "document_family": family,
                    "applicability_status": "a_classificar",
                    "search_status": "pesquisa_pendente",
                    "capture_date_utc": captured,
                    "source_data_date": project.get("sourceDataDate", ""),
                    "notes": "Matriz inicial gerada do cadastro público da plataforma; fonte primária/documento ainda não conferido.",
                })
    print(f"{len(projects)} projetos; {len(projects) * len(FAMILIES)} slots; {OUTPUT}")


if __name__ == "__main__":
    main()
