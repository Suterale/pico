#!/usr/bin/env python3
"""Estrae da Wikidata eventi e cose famose con una data, come candidati per la grandezza "data".

Uso:
    python3 scripts/date.py                       # tutte le categorie
    python3 scripts/date.py nascite film --min-links 120

Scrive data/candidati_data.json. Come per scripts/wikidata.py il file NON va usato così com'è:
va riletto a mano, scegliendo le cose riconoscibili e controllando l'anno,
e poi copiato in data/extra/date.js (con un'emoji, il nome in data/en/nomi.js e le frasi).

Per ogni categoria si legge una proprietà di tipo data (con la sua precisione, così si scartano
le date note solo al secolo) dentro alcune classi; la "fama" è il numero di pagine Wikipedia
collegate (sitelinks). Gli anni avanti Cristo arrivano negativi (-44 = 44 a.C.).
"""
import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ENDPOINT = "https://query.wikidata.org/sparql"
USER_AGENT = "PicoDateCandidati/0.1 (prototipo didattico)"

# categoria -> (proprietà, classi di P31; None = qualsiasi classe, min_links di default)
CATEGORIE = {
    # avvenimenti con una data precisa: battaglie, trattati, disastri, elezioni...
    "eventi": ("P585", ["Q178561", "Q131569", "Q3839081", "Q8065", "Q1190554", "Q124757", "Q645883", "Q2223653"], 60),
    # guerre, rivoluzioni, epidemie: anno d'inizio
    "inizi": ("P580", ["Q198", "Q10931", "Q3024240", "Q12184", "Q1006311", "Q103495"], 60),
    "nascite": ("P569", ["Q5"], 180),
    "film": ("P577", ["Q11424", "Q24862", "Q202866"], 90),
    "libri": ("P577", ["Q7725634", "Q8261", "Q571", "Q1667921"], 80),
    "musica": ("P577", ["Q482994", "Q134556", "Q7366"], 60),
    "videogiochi": ("P577", ["Q7889"], 60),
    # aziende, edifici, monumenti, opere d'arte: fondazione o creazione
    "fondazioni": ("P571", ["Q4830453", "Q891723", "Q41176", "Q4989906", "Q3305213", "Q16970", "Q11303", "Q12280"], 90),
    "invenzioni": ("P575", None, 40),
    "lanci": ("P619", ["Q40218", "Q26529", "Q2133344"], 40),
}

QUERY = """
SELECT ?item ?itemLabel ?itemDescription ?tempo ?prec ?links WHERE {{
  {filtro_classe}
  ?item p:{prop} ?st .
  ?st psv:{prop} [ wikibase:timeValue ?tempo ; wikibase:timePrecision ?prec ] .
  FILTER(?prec >= 9)
  ?item wikibase:sitelinks ?links .
  FILTER(?links >= {min_links})
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "it,en". }}
}}
ORDER BY DESC(?links)
LIMIT {limite}
"""


def interroga(query: str, tentativi: int = 3) -> list[dict]:
    """Con il servizio sotto carico (HTTP 429) aspetta quanto chiede Retry-After e riprova."""
    for i in range(tentativi):
        try:
            return _interroga(query)
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == tentativi - 1:
                raise
            attesa = int(e.headers.get("Retry-After") or 65)
            print(f"  troppe richieste: aspetto {attesa} s", file=sys.stderr)
            time.sleep(attesa)
    return []


def _interroga(query: str) -> list[dict]:
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": query, "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/sparql-results+json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)["results"]["bindings"]


def anno_decimale(iso: str) -> tuple[float, int]:
    """'-0043-03-15T00:00:00Z' (astronomico) -> (-44 + frazione dell'anno, -44). Mese/giorno 00 = sconosciuti."""
    segno = -1 if iso.startswith("-") else 1
    a, m, g = iso.lstrip("+-").split("T")[0].split("-")[:3]
    anno = segno * int(a)
    if anno <= 0:
        anno -= 1  # SPARQL usa anni astronomici (0 = 1 a.C.): qui diventano storici
    frazione = (max(int(m), 1) - 1) / 12 + (max(int(g), 1) - 1) / 365.25
    return round(anno + frazione, 4), anno


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("categorie", nargs="*", help="tra: " + ", ".join(CATEGORIE))
    ap.add_argument("--limite", type=int, default=150, help="massimo risultati per categoria")
    ap.add_argument("--min-links", type=int, help="minimo di pagine Wikipedia (sostituisce quello della categoria)")
    ap.add_argument("--pausa", type=float, default=5, help="secondi tra una richiesta e l'altra")
    args = ap.parse_args()
    sconosciute = set(args.categorie) - set(CATEGORIE)
    if sconosciute:
        ap.error("categorie sconosciute: " + ", ".join(sorted(sconosciute)))

    uscita = Path(__file__).resolve().parent.parent / "data" / "candidati_data.json"
    # i candidati già scaricati restano: si possono interrogare le categorie una alla volta
    visti: dict[str, dict] = {}
    if uscita.exists():
        visti = {d["wikidata"]: d for d in json.loads(uscita.read_text(encoding="utf-8"))}
    for cat in args.categorie or CATEGORIE.keys():
        prop, classi, min_links = CATEGORIE[cat]
        filtro = ""
        if classi:
            filtro = "VALUES ?classe { " + " ".join("wd:" + c for c in classi) + " } ?item wdt:P31 ?classe ."
        q = QUERY.format(prop=prop, min_links=args.min_links or min_links, limite=args.limite, filtro_classe=filtro)
        print(f"[{cat}] interrogo {prop}...", file=sys.stderr)
        try:
            righe = interroga(q)
        except Exception as e:  # timeout o rete
            print(f"  errore: {e}", file=sys.stderr)
            continue
        n = 0
        for r in righe:
            qid = r["item"]["value"].rsplit("/", 1)[-1]
            if qid in visti:
                continue  # tiene solo la prima data (in genere quella più nota)
            valore, anno = anno_decimale(r["tempo"]["value"])
            visti[qid] = {
                "wikidata": qid,
                "categoria": cat,
                "nome": r.get("itemLabel", {}).get("value", qid),
                "descrizione": r.get("itemDescription", {}).get("value", ""),
                "anno": anno,
                "valore": valore,
                "precisione": {9: "anno", 10: "mese", 11: "giorno"}.get(int(r["prec"]["value"]), r["prec"]["value"]),
                "proprieta": prop,
                "sitelinks": int(r["links"]["value"]),
            }
            n += 1
        print(f"  {n} nuovi", file=sys.stderr)
        time.sleep(args.pausa)  # gentilezza verso il servizio pubblico

    dati = sorted(visti.values(), key=lambda x: -x["sitelinks"])
    uscita.write_text(json.dumps(dati, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(dati)} candidati -> {uscita}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
