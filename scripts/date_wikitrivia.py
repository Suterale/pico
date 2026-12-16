#!/usr/bin/env python3
"""Unisce le query già scaricate da Wikitrivia (github.com/tom-james-watson/wikitrivia, MIT;
dati Wikidata CC0) in data/candidati_data.json, da rivedere a mano come quelli di scripts/date.py.

Uso:
    curl -sL https://codeload.github.com/tom-james-watson/wikitrivia/tar.gz/refs/heads/master | tar xz -C /tmp
    python3 scripts/date_wikitrivia.py /tmp/wikitrivia-master --per-categoria 40

Gli anni di Wikidata/SPARQL sono astronomici (0 = 1 a.C., -489 = 490 a.C.):
qui diventano storici, negativi per gli anni avanti Cristo (-490 = 490 a.C.).
"""
import argparse
import json
import re
import sys
from pathlib import Path


def anno_storico(astronomico: int) -> int:
    return astronomico if astronomico > 0 else astronomico - 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo", type=Path, help="cartella estratta del repository wikitrivia")
    ap.add_argument("--per-categoria", type=int, default=40, help="i più famosi di ogni categoria")
    args = ap.parse_args()

    uscita = Path(__file__).resolve().parent.parent / "data" / "candidati_data.json"
    visti: dict[str, dict] = {}
    for rows in sorted((args.repo / "content" / "queries").glob("*/rows.json")):
        cat = rows.parent.name
        tipo = ""
        q = rows.parent / "query.ts"
        if q.exists():
            m = re.search(r'titleTemplate:\s*"([^"]*)"', q.read_text(encoding="utf-8"))
            tipo = m.group(1) if m else ""
        righe = json.loads(rows.read_text(encoding="utf-8"))
        righe = [r for r in righe if str(r.get("year", "")).lstrip("-").isdigit()]
        righe.sort(key=lambda r: -int(r.get("sitelinks") or 0))
        for r in righe[: args.per_categoria]:
            qid = r["item"].rsplit("/", 1)[-1]
            if qid in visti:
                continue
            visti[qid] = {
                "wikidata": qid,
                "categoria": cat,
                "tipo": tipo,
                "nome": r.get("itemLabel", qid),
                "anno": anno_storico(int(r["year"])),
                "sitelinks": int(r.get("sitelinks") or 0),
            }
    dati = sorted(visti.values(), key=lambda x: -x["sitelinks"])
    uscita.write_text(json.dumps(dati, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(dati)} candidati -> {uscita}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
