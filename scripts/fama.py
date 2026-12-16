#!/usr/bin/env python3
"""Stima quanto è famosa ogni carta, come primo passo per assegnare la rarità.

Uso:
    python3 scripts/fama.py

Cerca i nomi delle carte come titoli di Wikipedia in italiano, 50 alla volta (segue i redirect),
prende l'elemento Wikidata collegato e conta le pagine Wikipedia collegate (sitelinks):
più sono, più la cosa è conosciuta. Manda solo i nomi delle carte.

Scrive data/fama_wikidata.json: { id: { nome, titolo, qid, disambigua, sitelinks } }.
L'abbinamento per nome sbaglia a volte (pagine di disambiguazione, nomi composti):
il file va riletto. Per correggere una carta, metti il "qid" giusto e cancella "sitelinks".
"""
import json
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
USCITA = RADICE / "data" / "fama_wikidata.json"
WIKIPEDIA = "https://it.wikipedia.org/w/api.php"
WIKIDATA = "https://www.wikidata.org/w/api.php"
USER_AGENT = "PicoRarita/0.1 (prototipo didattico)"
PAUSA = 0.25  # secondi tra una richiesta e l'altra


def chiedi(api, parametri):
    url = api + "?" + urllib.parse.urlencode({**parametri, "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for tentativo in range(5):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # rete instabile o limite di richieste: si riprova con calma
            attesa = 5 * (tentativo + 1)
            print(f"  errore ({e}), riprovo tra {attesa}s", file=sys.stderr)
            time.sleep(attesa)
    raise RuntimeError("Wikidata non risponde")


def main():
    carte = json.loads(subprocess.check_output(["node", str(RADICE / "scripts" / "carte.js")]))
    fama = json.loads(USCITA.read_text()) if USCITA.exists() else {}

    # 1. nome -> titolo Wikipedia -> qid, 50 titoli per richiesta
    da_cercare = [c for c in carte if c["id"] not in fama]
    for i in range(0, len(da_cercare), 50):
        blocco = da_cercare[i:i + 50]
        r = chiedi(WIKIPEDIA, {"action": "query", "titles": "|".join(c["nome"] for c in blocco),
                               "redirects": 1, "prop": "pageprops", "ppprop": "wikibase_item|disambiguation",
                               "formatversion": 2})
        q = r.get("query", {})
        passaggi = {}
        for chiave in ("normalized", "redirects"):
            for x in q.get(chiave, []):
                passaggi[x["from"]] = x["to"]
        pagine = {p["title"]: p for p in q.get("pages", [])}
        for c in blocco:
            titolo = c["nome"]
            while titolo in passaggi:
                titolo = passaggi[titolo]
            pg = pagine.get(titolo, {})
            props = pg.get("pageprops", {})
            fama[c["id"]] = {
                "nome": c["nome"],
                "titolo": None if pg.get("missing") else titolo,
                "qid": props.get("wikibase_item"),
                "disambigua": "disambiguation" in props,
            }
        time.sleep(PAUSA)
    USCITA.write_text(json.dumps(fama, ensure_ascii=False, indent=1))

    # 2. qid -> sitelinks, 50 per richiesta
    senza = [k for k, f in fama.items() if f.get("qid") and "sitelinks" not in f]
    for i in range(0, len(senza), 50):
        blocco = senza[i:i + 50]
        r = chiedi(WIKIDATA, {"action": "wbgetentities", "ids": "|".join({fama[k]["qid"] for k in blocco}), "props": "sitelinks"})
        entita = r.get("entities", {})
        for k in blocco:
            fama[k]["sitelinks"] = len(entita.get(fama[k]["qid"], {}).get("sitelinks", {}))
        time.sleep(PAUSA)
    USCITA.write_text(json.dumps(fama, ensure_ascii=False, indent=1))
    trovate = sum(1 for f in fama.values() if f.get("qid") and not f.get("disambigua"))
    print(f"fatto: {trovate}/{len(fama)} carte abbinate, scritto {USCITA.relative_to(RADICE)}", file=sys.stderr)


if __name__ == "__main__":
    main()
