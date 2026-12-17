# Pico

Gioco da browser in stile pixel art: metti in ordine oggetti per peso, lunghezza,
tempo, volume, superficie, velocità, temperatura, prezzo, popolazione o data, indovinando dove va ogni nuova carta.

## Come si avvia

Apri `index.html` nel browser (doppio clic). Non serve un server né una build.
I font sono nella cartella `fonts/`, quindi funziona anche senza connessione.

## File

| File | Cosa contiene |
|---|---|
| `index.html` | struttura dei 3 schermi (menu, gioco, fine) |
| `style.css` | UI: polaroid appese a un filo con le mollette, sopra una notte in pixel art |
| `game.js` | logica: mazzo, fila, timer, punteggio, gradi, sprite, scena animata, audio 8-bit |
| `collezione.js` | la collezione: album di tutte le carte (filtri, ricerca, scheda) e stato di sblocco |
| `data/oggetti.js` | il dataset principale (oggetti con misure in unità SI) e le funzioni per caricare gli altri file |
| `data/frasi.js` | una frase simpatica per ogni carta (per id), mostrata nella scheda della collezione |
| `data/extra/*.js` | altri oggetti divisi per tema (animali, spazio, geografia, quotidiano, veicoli e sport, tempo e natura, volumi/velocità/aree, temperatura/prezzo/popolazione, altre carte, date) |
| `data/rarita.js` | rarità di ogni misura, generata da `scripts/rarita.py` (vedi "Rarità") |
| `scripts/wikidata.py` | estrae candidati da Wikidata da rivedere a mano |
| `scripts/date.py`, `scripts/date_wikitrivia.py` | candidati per la grandezza "data": da Wikidata o dalle query già scaricate di Wikitrivia → `data/candidati_data.json` |
| `info.html` | pagina con regole, punteggio, fonti dei dati, privacy e crediti |
| `compositore.html` | compositore di musica 8-bit a 4 canali, aperto a tutti (link da `info.html`): con questo è scritta la musica del gioco (`data/musica.js`, suonata da `musica.js`) |
| `404.html` | pagina "non trovata" per quando il sito è online |
| `pagine.css` | stile di `info.html` e `404.html` (si appoggia a `style.css`) |
| `sw.js`, `manifest.webmanifest` | service worker e manifest: il sito si installa come app e funziona offline |
| `icone/` | favicon, icone dell'app e `anteprima.png` (immagine per i link condivisi); si rigenerano con `python3 scripts/icone.py` |
| `fonts/` | i font (Press Start 2P, VT323, Saira Stencil One) con la loro licenza OFL |

## Come funziona

- Scegli una modalità: la **sfida del giorno** (un tema e una grandezza al giorno, 12 carte
  uguali per tutti, un solo tentativo) o l'**infinita** (scegli un album o il rullino a sorpresa,
  e le carte continuano finché hai vite) o il **relax** (10 carte, senza timer, vite né punti). Peschi una carta alla volta e la infili
  nella fila, dalla misura più piccola alla più grande.
- Le carte si pescano a caso tra le centinaia della grandezza, scartando
  quelle che differiscono meno del 5% da una carta già pescata.
- A fine partita le carte compaiono anche su una scala logaritmica, così si vede quanto
  sono distanti davvero.
- Hai 3 vite e 15 secondi per carta. Un errore o il tempo scaduto costano una vita,
  e la carta finisce comunque al posto giusto.
- **Punti per carta giusta**: 100 + bonus spazio stretto (+100 se i vicini distano meno
  di 10 volte, +200 se meno di 2 volte) + 10 per ogni secondo rimasto, il tutto
  × moltiplicatore della serie (sale di 1 ogni 3 carte giuste di fila, fino a x5).
  Se completi la fila prendi +500 per ogni vita rimasta.
- **Sprite**: ogni oggetto ha un'emoji. Il gioco la riduce a 24×24 pixel, porta i
  colori alla palette PICO-8 a 32 colori e aggiunge un contorno nero.

## Collezione

Dal menu, **Collezione** apre l'album, diviso in **set** come un gioco di carte collezionabili:
un set per grandezza, e ogni misura è una carta (Giove nel set Peso e Giove nel set Tempo sono due carte),
numerata dentro il set dalla misura più piccola (`001/103`). Si filtra per set, si cerca per nome,
si ordina per numero, nome o rarità, e cliccando una carta la si vede in grande, con misura e frase;
sotto, i simboli aprono le carte della stessa cosa negli altri set (← → per sfogliare, Esc per chiudere).

All'inizio le carte sono sagome con nome `???` (numero e rarità si vedono): una carta si sblocca quando
la piazzi giusta in una partita, tranne in relax, e resta nella collezione, salvata in `localStorage` (`pico-collezione`).

- `window.Collezione.sblocca(id, g, i)` (chiamata da `piazza()` in `game.js`) restituisce `true` se la carta è nuova;
- `Collezione.alSblocco(fn)` avvisa a ogni nuova carta, `Collezione.conteggio(g)` dà `{ sbloccate, totale }` di un set o di tutto;
- con `SBLOCCO_ATTIVO = false` in `collezione.js` tutte le carte tornano visibili.

Le carte si identificano con `id:grandezza` (`id:grandezza:i` per il secondo valore della stessa grandezza):
non cambiare gli id esistenti, o le carte già sbloccate andrebbero perse.

### Rarità

Ogni carta ha una rarità (comune, non comune, rara, epica, leggendaria) che dice quanto è difficile piazzarla.
Si calcola una volta per tutte: `scripts/rarita_voti.txt` ha un voto di difficoltà da 1 a 9 per ogni misura,
`python3 scripts/rarita.py` li ordina dentro ogni set e assegna le quote (3% leggendarie, 8% epiche, 14% rare,
25% non comuni) scrivendo `data/rarita.js`. A parità di voto decide la fama (`scripts/fama.py` →
`data/fama_wikidata.json`, quante Wikipedia parlano della cosa). Per cambiare una rarità si cambia il voto e si rilancia.
Nella partita infinita la rarità delle carte pescate sale con le carte indovinate e le rare valgono più punti.
In partita la rarità di una carta non ancora sbloccata è nascosta: si svela, con un'animazione che cresce con la rarità, quando la carta è piazzata giusta (mai in relax).

## Aggiungere oggetti

Nei file di `data/extra/` si usa un formato compatto
(L lunghezza · M massa · T tempo · V volume · A area · S velocità):

```js
window.aggiungiOggetti([
  ['banana', 'Banana', '🍌', { L: 0.18, M: 0.12 }, { L: 'facoltativo: cosa misura' }],
]);
// misure in più per un oggetto che esiste già:
window.arricchisci([['banana', { V: 1.2e-4 }, {}]]);
```

Costanti utili in `window.UNITA`: `MINUTO`, `ORA`, `GIORNO`, `MESE`, `ANNO`, `KMH`, `KM`, `KM2`, `KM3`.
Un nuovo file va aggiunto a `index.html` dopo `data/oggetti.js` e prima di `game.js`,
e alla lista `PRECARICA` in `sw.js` (così è disponibile offline).

In `data/oggetti.js` si usa il formato esteso:

```js
{ id: 'banana', nome: 'Banana', emoji: '🍌',
  misure: { lunghezza: 0.18, massa: 0.12 },
  note: { lunghezza: 'facoltativo: cosa misura esattamente' } },
```

Unità: metri, kg, secondi, m², m³, m/s, kelvin (temperatura, mostrata in °C tra -173 °C e 10.000 K),
euro (prezzo), numero di individui (popolazione), anno (data: negativo avanti Cristo, non c'è l'anno 0).
Chiavi brevi per le ultime quattro: `K`, `P`, `N`, `D`; `UNITA.C(gradi)` converte da °C a kelvin,
`UNITA.AC(44)` è il 44 a.C., `UNITA.FA(66e6)` sono 66 milioni di anni fa.

Per trovare altri candidati:

```sh
python3 scripts/wikidata.py velocita lunghezza --limite 200 --min-links 40
```

Lo script scrive `data/candidati_<grandezza>.json`. Questi file vanno riletti a mano
prima di copiare gli oggetti nel dataset: Wikidata contiene molte voci poco note e
qualche valore sbagliato. Il servizio pubblico di Wikidata a volte limita le
richieste (errore 429) o va in timeout (500). In quel caso basta riprovare dopo
un minuto.

## Pubblicare online

È un sito statico: basta caricare tutta la cartella così com'è (senza `scripts/`, `strumenti/`
e `data/candidati_*.json`, che servono solo a chi prepara il gioco) su un hosting statico,
per esempio GitHub Pages, Netlify o Cloudflare Pages. Non serve configurare nulla.

Una volta online:

- il gioco si può **installare** come app (menu del browser → "Installa" o
  "Aggiungi a schermata Home") e funziona **offline** grazie a `sw.js`;
- `404.html` viene usata in automatico da GitHub Pages, Netlify e Cloudflare Pages;
- per avere l'anteprima nei link condivisi (WhatsApp, Telegram, social) conviene scrivere
  l'indirizzo completo in `index.html`: `<meta property="og:image" content="https://tuo-sito/icone/anteprima.png">`
  e aggiungere `<link rel="canonical" href="https://tuo-sito/">`. Con l'indirizzo si può
  aggiungere anche una riga `Sitemap:` a `robots.txt`.

Il service worker scarica sempre la versione nuova quando c'è rete, quindi gli
aggiornamenti si vedono subito; se cambi la lista `PRECARICA` aumenta `VERSIONE` in `sw.js`.
