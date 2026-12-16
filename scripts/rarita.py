#!/usr/bin/env python3
"""Calcola la rarità di ogni misura e scrive data/rarita.js.

Uso:
    python3 scripts/rarita.py            # scrive data/rarita.js e stampa le carte rare per set
    python3 scripts/rarita.py --controlla # stampa solo il riepilogo, senza scrivere

Legge i voti di difficoltà (1-9) da scripts/rarita_voti.txt e la fama da
data/fama_wikidata.json (scripts/fama.py). Dentro ogni grandezza ordina le misure
dalla più difficile (voto alto; a parità, meno pagine Wikipedia) e assegna le rarità
secondo QUOTE: le prime 3% leggendarie, poi 8% epiche, 14% rare, 25% non comuni, il resto comuni.

Per cambiare la rarità di una carta: cambia il suo voto in rarita_voti.txt e rilancia.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
VOTI = RADICE / "scripts" / "rarita_voti.txt"
FAMA = RADICE / "data" / "fama_wikidata.json"
USCITA = RADICE / "data" / "rarita.js"

NOMI = ["comune", "non comune", "rara", "epica", "leggendaria"]
# quota di ogni rarità dentro una grandezza, dalla leggendaria alla non comune (il resto è comune)
QUOTE = [(4, 0.03), (3, 0.08), (2, 0.14), (1, 0.25)]
VOTO_PREDEFINITO = 3
FAMA_IGNOTA = 60  # pagine Wikipedia presunte per le carte non abbinate (circa la mediana)


def leggi_voti():
    voti, g = {}, None
    for riga in VOTI.read_text().splitlines():
        riga = riga.split("#", 1)[0] if riga.lstrip().startswith("#") else riga
        riga = riga.strip()
        if not riga:
            continue
        m = re.fullmatch(r"\[(\w+)\]", riga)
        if m:
            g = m.group(1)
            voti.setdefault(g, {})
            continue
        for voce in filter(None, (v.strip() for v in riga.split(","))):
            chiave, voto = voce.rsplit(" ", 1)
            voti[g][chiave] = int(voto)
    return voti


def main():
    controlla = "--controlla" in sys.argv
    carte = json.loads(subprocess.check_output(["node", str(RADICE / "scripts" / "carte.js")]))
    fama = json.loads(FAMA.read_text()) if FAMA.exists() else {}
    voti = leggi_voti()
    grandezze = sorted({g for c in carte for g in c["misure"]})

    rarita = {}  # g -> id -> [livello per ogni valore]
    for g in grandezze:
        misure = []
        for c in carte:
            for i, _ in enumerate(c["misure"].get(g, [])):
                chiave = c["id"] + (f"#{i}" if i else "")
                f = fama.get(c["id"], {})
                sl = f.get("sitelinks") if f.get("qid") and not f.get("disambigua") else None
                misure.append((chiave, c["id"], i, voti.get(g, {}).get(chiave), FAMA_IGNOTA if sl is None else sl))
        senza = [m[0] for m in misure if m[3] is None]
        if senza:
            print(f"[{g}] senza voto ({len(senza)}, valgono {VOTO_PREDEFINITO}): {', '.join(senza)}", file=sys.stderr)
        note = set(voti.get(g, {})) - {m[0] for m in misure}
        if note:
            print(f"[{g}] voti per misure che non esistono: {', '.join(sorted(note))}", file=sys.stderr)

        misure.sort(key=lambda m: (-(m[3] or VOTO_PREDEFINITO), m[4], m[0]))
        n, pos = len(misure), 0
        livelli = {}
        for livello, quota in QUOTE:
            quante = max(1, round(n * quota))
            for m in misure[pos:pos + quante]:
                livelli[m[0]] = livello
            pos += quante
        rarita[g] = {}
        for chiave, id_, i, *_ in misure:
            rarita[g].setdefault(id_, [])
        for chiave, id_, i, *_ in misure:
            lista = rarita[g][id_]
            while len(lista) <= i:
                lista.append(0)
            lista[i] = livelli.get(chiave, 0)

        conteggio = [0] * 5
        for lista in rarita[g].values():
            for l in lista:
                conteggio[l] += 1
        print(f"\n{g} ({n} misure): " + ", ".join(f"{NOMI[l]} {conteggio[l]}" for l in range(4, -1, -1)))
        for livello in (4, 3):
            print(f"  {NOMI[livello]}: " + ", ".join(m[0] for m in misure if livelli.get(m[0]) == livello))

    if controlla:
        return
    righe = [
        "// Rarità di ogni misura: 0 comune, 1 non comune, 2 rara, 3 epica, 4 leggendaria.",
        "// GENERATO da scripts/rarita.py (voti in scripts/rarita_voti.txt): non modificare a mano.",
        "// RARITA[grandezza][id] = numero, o lista se la carta ha più valori in quella grandezza",
        "// (stesso ordine di window.valoriDi). Le carte che mancano sono comuni.",
        "window.RARITA = {",
    ]
    for g in grandezze:
        voci = []
        for id_, lista in sorted(rarita[g].items()):
            if not any(lista):
                continue
            valore = str(lista[0]) if len(lista) == 1 else "[" + ", ".join(map(str, lista)) + "]"
            voci.append(f"{json.dumps(id_)}: {valore}")
        corpo = []
        riga = "   "
        for v in voci:
            if len(riga) + len(v) + 2 > 110:
                corpo.append(riga.rstrip())
                riga = "   "
            riga += " " + v + ","
        corpo.append(riga.rstrip())
        righe.append(f"  {g}: {{")
        righe.extend(corpo)
        righe.append("  },")
    righe.append("};")
    USCITA.write_text("\n".join(righe) + "\n")
    print(f"\nscritto {USCITA.relative_to(RADICE)}", file=sys.stderr)


if __name__ == "__main__":
    main()
