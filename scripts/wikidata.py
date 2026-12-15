#!/usr/bin/env python3
"""Estrae da Wikidata oggetti "famosi" con una misura, come candidati per il dataset.

Uso:
    python3 scripts/wikidata.py massa --limite 200
    python3 scripts/wikidata.py lunghezza velocita

Scrive data/candidati_<grandezza>.json. Il file NON va usato così com'è:
va riletto a mano, scegliendo gli oggetti riconoscibili e correggendo i valori,
e poi copiato in data/oggetti.js (aggiungendo un'emoji).

I valori sono già normalizzati in unità SI da Wikidata (kg, m, s, m², m³, m/s).
La "fama" è stimata dal numero di pagine Wikipedia collegate (sitelinks).
"""
import argparse
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ENDPOINT = "https://query.wikidata.org/sparql"
USER_AGENT = "QuizOrdiniDiGrandezza/0.1 (prototipo didattico)"

PROPRIETA = {
    "lunghezza": ["P2043", "P2048"],  # lunghezza, altezza
    "massa": ["P2067"],
    "tempo": ["P2047"],               # durata
    "area": ["P2046"],
    "volume": ["P2234"],
    "velocita": ["P2052"],
}

# Alcune proprietà (es. massa) compaiono su milioni di voci (composti chimici, ecc.)
# e la query andrebbe in timeout: per quelle si cerca solo dentro classi utili.
CLASSI = {
    "massa": [
        "Q634",       # pianeta
        "Q2537",      # satellite naturale
        "Q523",       # stella
        "Q11446",     # nave
        "Q15056993",  # modello di aeromobile
        "Q3231690",   # modello di automobile
        "Q41176",     # edificio
        "Q11303",     # grattacielo
        "Q12518",     # torre
        "Q179700",    # statua
        "Q12280",     # ponte
        "Q40218",     # veicolo spaziale
    ],
}

QUERY = """
SELECT ?item ?itemLabel ?itemDescription ?valore ?links WHERE {{
  {filtro_classe}
  ?item p:{prop} ?st .
  ?st psn:{prop}/wikibase:quantityAmount ?valore .
  ?item wikibase:sitelinks ?links .
  FILTER(?links >= {min_links})
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "it,en". }}
}}
LIMIT {limite}
"""


def interroga(query: str) -> list[dict]:
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": query, "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/sparql-results+json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)["results"]["bindings"]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("grandezze", nargs="+", choices=PROPRIETA.keys())
    ap.add_argument("--limite", type=int, default=200, help="massimo risultati per proprietà")
    ap.add_argument("--min-links", type=int, default=40, help="minimo di pagine Wikipedia (più alto = più famoso)")
    args = ap.parse_args()

    cartella = Path(__file__).resolve().parent.parent / "data"
    for g in args.grandezze:
        visti: dict[str, dict] = {}
        for prop in PROPRIETA[g]:
            classi = CLASSI.get(g)
            filtro = ""
            if classi:
                filtro = "VALUES ?classe { " + " ".join("wd:" + c for c in classi) + " } ?item wdt:P31 ?classe ."
            q = QUERY.format(prop=prop, min_links=args.min_links, limite=args.limite, filtro_classe=filtro)
            print(f"[{g}] interrogo {prop}...", file=sys.stderr)
            try:
                righe = interroga(q)
            except Exception as e:  # timeout o rete
                print(f"  errore: {e}", file=sys.stderr)
                continue
            for r in righe:
                qid = r["item"]["value"].rsplit("/", 1)[-1]
                if qid in visti:
                    continue  # tiene solo il primo valore
                visti[qid] = {
                    "wikidata": qid,
                    "nome": r.get("itemLabel", {}).get("value", qid),
                    "descrizione": r.get("itemDescription", {}).get("value", ""),
                    "valore_si": float(r["valore"]["value"]),
                    "proprieta": prop,
                    "sitelinks": int(r["links"]["value"]),
                }
            time.sleep(1)  # gentilezza verso il servizio pubblico

        uscita = cartella / f"candidati_{g}.json"
        dati = sorted(visti.values(), key=lambda x: -x["sitelinks"])
        uscita.write_text(json.dumps(dati, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[{g}] {len(dati)} candidati -> {uscita}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
