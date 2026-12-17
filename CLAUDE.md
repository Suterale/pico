# Pico — guida per gli agenti

Il gioco si chiamava "In fila!": per questo gli oggetti globali (`window.__infila`, `window.InFila`)
hanno ancora il vecchio nome. Le chiavi di localStorage ora iniziano con `pico-`: quelle vecchie
(`infila-…`) le copia nelle nuove la migrazione in cima a `data/lingua.js` (primo script della pagina).
Rinominare una chiave senza migrazione fa perdere i dati salvati dei giocatori.

Gioco da browser in italiano: si mettono in ordine carte-oggetto per una grandezza
(peso, lunghezza, tempo, volume, superficie, velocità, temperatura, prezzo, popolazione, data) indovinando dove va ogni carta.
HTML + CSS + JS puro, **niente build, niente server, niente dipendenze**: si apre `index.html`.
Per il giocatore vedi `README.md`; qui ci sono le cose che servono a chi modifica il codice.

## File

| File | Contenuto |
|---|---|
| `index.html` | schermi `.schermo` (`#schermo-titolo`, `#schermo-infinita` con rullino a sorpresa e album, `#schermo-gioco`, `#schermo-fine`, più `#schermo-collezione`); il JS li trova per `id` |
| `style.css` | tema grafico; colori e font sono variabili in `:root` (usa quelle, non colori fissi) |
| `game.js` | tutta la logica, in un'unica IIFE divisa in sezioni `// ------ Nome ------` |
| `collezione.js` | album delle carte (`#schermo-collezione`, scheda di dettaglio), diviso in **set** come un gioco di carte collezionabili: un set per grandezza, **ogni misura è una carta** (chiave `id:g`, o `id:g:i` per il valore `i` > 0 di `valoriDi`), numerata nel set per misura (`num/totale`, 001 = la più piccola). Usa le funzioni che `game.js` espone in `window.InFila` (anche `raritaDi`, `decoraRarita`); le carte si sbloccano quando le piazzi giuste, **mai in relax** (`piazza()` chiama `window.Collezione.sblocca(id, g, i)`, salvate in `pico-collezione`; la vecchia `pico-sbloccate`, un id per oggetto, `leggiSbloccate` la converte (ogni oggetto sbloccato dà tutte le sue carte, passando per `CARTE_UNITE`) e poi la cancella); le bloccate sono sagome con `???` ma numero e rarità visibili. L'interruttore `#collezione-solo-sbloccate` (`vista.soloSbloccate`, non salvato) mostra solo le sbloccate. Cliccando una carta, `cartaGrande(c)` la mostra in grande come una carta collezionabile (`.carta-tcg`, in fondo a `style.css`): sulla carta c'è **solo la sua misura**; sotto, fuori dalla carta, i simboli `.tcg-simbolo` aprono le altre carte della stessa cosa (`apriSorella`). Una carta bloccata aperta dalla griglia non mostra i simboli, per non rivelare che cos'è. `SBLOCCO_ATTIVO = false` le rende di nuovo tutte visibili. |
| `data/oggetti.js` | `window.GRANDEZZE` (le 10 grandezze) e `window.OGGETTI` (le misure in unità SI; la data in anni) |
| `data/extra/*.js` | altre carte per tema; usano `window.UNITA` e `window.arricchisci` (misure in più per carte esistenti). Un file nuovo va in `index.html` e in `PRECARICA` |
| `data/rarita.js` | `window.RARITA[g][id]`: rarità di ogni misura (0 comune, 1 non comune, 2 rara, 3 epica, 4 leggendaria; lista se la carta ha più valori in `g`; manca = comune). **Generato**: si cambia il voto (1-9, difficoltà di piazzarla) in `scripts/rarita_voti.txt` e si rilancia `python3 scripts/rarita.py`, che assegna le quote dentro ogni grandezza (3/8/14/25%, il resto comuni; a parità di voto vince la carta meno famosa di `data/fama_wikidata.json`, da `scripts/fama.py`). Una carta nuova senza voto vale 3 (lo script lo segnala). `scripts/carte.js` stampa le carte in JSON per gli script Python |
| `data/unioni.js` | carte unite (caricato dopo `data/extra/`): le misure che erano carte a sé ("Giorno su Giove") entrano nella carta della cosa ("Giove") con `window.aggiungiMisure`, che non sovrascrive: se la grandezza c'è già, il valore va in `o.altre[g] = [{ v, nota }]`. `window.CARTE_UNITE` (id tolto → id madre) fa ritrovare sbloccata la carta madre a chi aveva la vecchia. Per **leggere tutti i valori** di una grandezza usa `window.valoriDi(o, g)` (`o.misure[g]` è solo quello principale, usato per ordinare la collezione). Unendo una carta: togli la riga dai dati, da `frasi.js`, `en/nomi.js`, `en/frasi.js`, metti l'id madre in `temi.js`, traduci le note nuove |
| `data/temi.js` | `window.TEMI`: i temi della sfida del giorno (`id`, `nome`, `en`, `emoji`, `carte`: id degli oggetti). Una coppia tema + grandezza entra nel calendario se ha almeno `CARTE_SFIDA` carte; cambiare i temi cambia le sfide dei giorni seguenti |
| `data/frasi.js` | `window.FRASI`: una frase per carta (per id), mostrata nella scheda della collezione |
| `data/lingua.js` | lingua (italiano/inglese): `Lingua.t(chiave, …)` con i testi dell'interfaccia, `Lingua.applica()` (chiamata in cima a `game.js`) che traduce grandezze e carte, `Lingua.cambia(l)` che salva in `pico-lingua` e ricarica la pagina |
| `data/en/` | traduzioni inglesi delle carte: `nomi.js` e `frasi.js` per id, `note.js` per testo italiano della nota |
| `scripts/wikidata.py` | trova candidati per il dataset → `data/candidati_*.json`, da rivedere a mano |
| `scripts/date.py`, `scripts/date_wikitrivia.py` | candidati per la grandezza "data" (`data/candidati_data.json`): `date.py` interroga Wikidata (lento: il servizio può limitare a 1 richiesta al minuto), `date_wikitrivia.py` unisce le query già scaricate del repository di Wikitrivia. Gli anni di SPARQL sono astronomici (-489 = 490 a.C.): gli script li convertono |
| `info.html`, `info-en.html`, `404.html`, `pagine.css` | pagine del sito fuori dal gioco (regole, privacy, crediti; non trovata). `pagine.css` va caricato dopo `style.css` e ne usa le variabili; le sue regole stanno tutte sotto `body.pagina` (nomi come `.testo` esistono anche nel gioco); contiene anche `a.chip`, `.avviso-noscript` e `.sr-solo` usati in `index.html` |
| `compositore.html` | compositore di musica 8-bit a 4 canali, **pagina pubblica** del sito (linkata dalla sezione `#compositore` di `info.html` / `info-en.html`, in `PRECARICA`). Salva in `localStorage` `strumenti-compositore` (chiave tenuta per non perdere le canzoni; elencata nella Privacy, il bottone "Cancella i miei dati" non la tocca), esporta JSON compatto e WAV. Due lingue: carica `data/lingua.js` solo per la lingua (`Lingua.corrente`, `Lingua.cambia`); l'italiano è nell'HTML, l'inglese in `TESTI_EN` (per `data-t` / `data-t-title` / `data-t-href`) e `T` (testi dello script, con `tr(chiave)`) dentro la pagina, non in `TESTI` di `lingua.js`. Funziona meglio da computer (il rullo blocca lo scorrimento col dito) |
| `strumenti/` | strumenti per chi sviluppa, non pubblicati col sito: `editor-icone.html`; `prova-combo.js`, pannello per provare gli effetti delle serie (lo carica `combo.js` solo con `index.html?prova-combo`) |
| `musica.js`, `data/musica.js` | musica di sottofondo: `data/musica.js` è `window.MUSICA` con quattro brani (testo esportato dal compositore): `menu`, `partita` (se `null` si sente il menu), `felice` e `triste` (schermo finale, una volta sola dopo il jingle; `null` = silenzio). `musica.js` li suona (`window.Musica.attiva(on)`, `.schermo(id)`, `.esito(felice)`, chiamate da `game.js`; `fine()` sceglie felice/triste con `VOTO_FELICE`, nel relax con metà delle carte giuste; parte al primo gesto; uno stesso brano continua tra schermi diversi). Il motore è una copia di quello del compositore: tienili uguali |
| `combo.js` | effetti delle serie (caricato prima di `game.js`): `window.Combo.giusto(serie, cartaEl)` dopo ogni carta giusta, `.rotta(serie)` quando la serie si spezza, `.ferma()` in `nuovaPartita`/`fine`/`esci`, `.collega({ bip })` per i suoni; niente in relax. Particelle in un canvas `#effetti-combo` a bassa risoluzione (palette PICO-8); il livello (soglie in `SOGLIE`: 3, 5, 10, 15, 25) va in `<html data-combo>` e lo usano le regole "Effetti delle serie" in fondo a `style.css`; scritte dei traguardi in `TESTI` (`comboDiFila`, `comboTraguardo`, `comboPersa`). Con `prefers-reduced-motion` restano solo scritte ferme e suoni. Per non far scattare il gioco: nel CSS anima solo `opacity` e `transform`/`translate` (niente `filter` o ombre animate su elementi grandi) e nel canvas disegna con `rett(col, …)`, che raggruppa per colore |
| `sw.js` | service worker "prima la rete" (con rete lenta, dopo `ATTESA_RETE` ms usa la copia) e lista `PRECARICA`; registrato in fondo a `index.html` solo da http(s) |
| `manifest.webmanifest`, `icone/` | installazione come app, favicon, `anteprima.png` per Open Graph. Le icone si rigenerano con `python3 scripts/icone.py` (griglia 16×16 nel file) |
| `fonts/` | font in locale (`fonts.css` con gli stessi nomi di font-family di Google Fonts). Non tornare a Google Fonts: la pagina privacy dice che non ci sono richieste esterne |

## game.js in breve

- **Stato**: un unico oggetto `stato`. Campi chiave: `g` (grandezza della partita), `fila` (array
  ordinato di carte), `mazzo`, `corrente`, `vite`, `punti`, `serie`, `partita`.
- **Carta**: `{ o: oggetto, v: valore SI, nota, i, r, esito? }` (`i` = posizione del valore in `valoriDi`, `r` = rarità da `raritaDi`), dove `esito` vale `'giusta'` o `'sbagliata'` e viene messo da `piazza()`.
  Un oggetto dà **una carta per ogni valore** della grandezza (`carteDi(o, g)`), quindi in una partita possono esserci
  due carte "Giove", distinte dalla nota; nei testi usa `nomeCarta(c)`, che in quel caso aggiunge la nota al nome.
- **Flusso**: `nuovaPartita(scelta)` → `prossimaCarta()` → `piazza(indice | null)` → … → `fine(vinto)`.
  Le carte si prendono dal mazzo con `pesca()`: nella modalità infinita sceglie prima la rarità con le probabilità di
  `PESCA_RARITA`, che salgono col livello (carte giuste − `PENALITA_SBAGLIATA` × sbagliate); nelle altre modalità prende l'ultima.
  Nella sola modalità infinita i punti di una carta giusta si moltiplicano per `BONUS_RARITA[c.r]`.
- **Rarità a schermo**: `riempiEtichetta` chiama `decoraRarita(div, r)`, che mette la classe `rarita-N` e gli elementi
  `.deco-rarita` (gemma, angoli, scintille); l'aspetto è nella sezione "Rarità delle carte" in fondo a `style.css`
  (colori in `--rarita-N`). Le regole del motivo sulla foto hanno specificità bassa apposta: in partita deve vincere il
  bordo verde/rosso di `.giusta`/`.sbagliata`. `strumenti/anteprima-rarita.html` è l'anteprima da cui sono state scelte.
  Il bordo esterno delle carte rare sta in `::after` (non nel box-shadow), perché gli effetti delle serie cambiano il
  box-shadow di `#carta-pescata`. **In partita la rarità di una carta non ancora sbloccata è segreta** finché non è piazzata giusta (mai in relax):
  `riempiEtichetta` la mostra solo se `rivelata(c)` (carta già nella collezione, `Collezione.conosciuta(id, g, i)`,
  o `c.rivelata`, messo da `svelaRarita(c)` in `piazza()` per le carte nuove). Nell'album invece si vede su tutte. `svelaRarita` aggiunge `.svela`
  alla foto pescata (animazioni "Rarità svelata" in `style.css`, con `scale`/`rotate` perché `transform` tiene l'inclinazione),
  `SUONI.rarita(r)`, l'annuncio nel fumetto (`cartaRara`, dalla rara in su) e per epiche e leggendarie il lampo `.lampo-rarita`;
  `RITARDO_RARITA` allunga l'attesa prima della carta successiva.
  `scelta` è una grandezza (album) o `'casuale'` per la modalità infinita (tutte le carte della grandezza, finché ci sono vite),
  `'giornaliera'` (sfida del giorno) o `'relax'` (`CARTE_RELAX` carte di una grandezza a caso: niente timer, vite, punti né record;
  la classe `relax` su `#schermo-gioco` e `#schermo-fine` nasconde HUD, barra del tempo e righe dei punti).
  `stato.modo` vale `'infinita'`, `'giornaliera'` o `'relax'`. Non c'è più la partita da 20 carte. `esci()` torna al menu.
- **Sfida del giorno** (sezione omonima di `game.js`): `sfidaDelGiorno(data)` ricava tema, grandezza e 12 carte dalla data
  con un generatore a seme (`casualeConSeme`), senza server; un tentativo al giorno, salvato in `pico-giornaliera`
  dall'inizio della partita (chi esce a metà l'ha usato). Niente record e niente "ANCORA" nello schermo finale.
- **Condivisione**: `condividi(testo, avviso)` usa il foglio di condivisione del telefono o copia negli appunti;
  i testi sono `testoRisultato()`, `testoGiornaliera(r)` e `t('testoMenu')` (tasto fisso `#btn-condividi-titolo` del menu).
- **Timer/ritardi**: usa sempre `dopo(ms, fn)`, non un `setTimeout` diretto, perché ignora i callback di partite vecchie.
- **Formattazione**: `fmtMisura(g, v)` produce testo leggibile (può contenere `<sup>`); `htmlMisura` aggiunge lo span dell'unità.
  Dopo aver messo una misura in una `.timbro-valore` già nella pagina chiama `adattaMisura(el)` (anche da `window.InFila`):
  se è più larga della foto si rimpicciolisce o va a capo (classe `a-capo`).
- **Sprite**: `disegnaSprite(canvas, emoji)` ricava dall'emoji un'immagine pixel art 34×34 (32 + contorno) con la palette PICO-8 (in cache per emoji).
- **Scena di sfondo**: il fondale usa un seme fisso (`SEME`), così a un resize colline e finestre non cambiano.
- **Schermo finale**: `fine()` mostra il rapporto, la fila e `disegnaScala()`, la scala logaritmica in `#fine-scala`.
- **Date** (sezione omonima di `game.js`): la grandezza `data` ha `lineare: true` in `GRANDEZZE` e vale l'anno
  (negativo avanti Cristo, chiave breve `D`, carte in `data/extra/date.js`). Per le grandezze lineari non usare rapporti:
  confronti, mazzo e bonus passano da `nonDopo`, `distinte` e `strettezza` (stesso anno = vanno bene tutte e due le posizioni,
  nello stesso mazzo carte ad almeno un anno di distanza); `fmtData` scrive "1969", "79 d.C.", "44 a.C." o "66 mln di anni fa";
  la scala finale va per logaritmo degli anni fa (`taccheDate`).
- **Costanti** di gioco in cima al file (`VITE`, `SECONDI_PER_CARTA`, `TOLLERANZA`…), quelle della scala
  vicino a `disegnaScala`.
- **localStorage**: sempre tramite `memoria.leggi/scrivi` (non lancia errori se l'archiviazione è bloccata). Chiavi: `pico-record-infinita-<g>` (record della modalità infinita; le vecchie `infila-record-<g>` delle partite da 20 carte la migrazione le cancella), `pico-giornaliera`, `pico-audio` (effetti sonori), `pico-musica` (musica; se manca vale `pico-audio`), `pico-partite`, `pico-collezione` (carte della collezione, scritta da `collezione.js`).

## Convenzioni

- Nomi di variabili, funzioni, classi CSS e testi **in italiano**.
- Dataset: unità SI (m, kg, s, m², m³, m/s). Conta l'ordine di grandezza, ma i valori devono essere
  plausibili e verificabili. `note` spiega cosa si misura quando non è ovvio.
- I colori delle grandezze (`GRANDEZZE[g].colore`, in CSS `--accento` / `--c`) sono pastello:
  usali come **sfondo**, mai come colore del testo su fondo chiaro.
- Le carte sono polaroid appese a un filo: `.etichetta` ha **altezza fissa** (222px, 196px sotto i 760px)
  e ruota di `--rot` attorno alla molletta (`::before`). Il filo è uno sfondo di `.fila`
  (`--riga`/`--passo`): se cambi l'altezza delle carte, le righe non coincidono più col filo.
  In gioco (`#fila`, cioè `.fila:not(.finale)`) c'è **una sola riga** che scorre di lato: col mouse
  vicino ai bordi (sezione "Scorrimento della fila" di `game.js`), col dito o col trackpad; lo spazio scelto (`.slot.attivo`) si allarga
  quanto una foto (`--larg-foto`) e mostra una carta fantasma grigia (`.fantasma`, creata in `disegnaFila`); le classi
  `oltre-sx`/`oltre-dx` sfumano i lati. Col dito la foto pescata si trascina sul filo (sezione
  "Trascinamento (touch)": `translate`/`scale` invece di `transform`, classi `trascinata`, `lasciata`, `bersaglio`).
  Su schermi ≤760px foto pescata e fumetto stanno affiancati e ridotti.
- **Audio su telefono**: si sblocca solo con fine tocco / click / tasto (non `pointerdown`); `navigator.audioSession.type = 'playback'`
  fa suonare l'iPhone anche col tasto silenzioso. Nello schermo finale `.fila.finale` va ancora a capo su più righe.
  Didascalie scritte a mano col font `--f-mano`.
- Il menu principale (`#schermo-titolo`) **non scorre**: deve stare in una schermata. Le regole sono in fondo a
  `style.css` ("Menu principale senza scroll") e nascondono le parti meno importanti sugli schermi bassi;
  se aggiungi qualcosa al menu, controlla che ci stia ancora anche sul telefono.
- Anche lo **schermo di gioco** (`#schermo-gioco`) non scorre ("Partita senza scroll" in fondo a `style.css`): la foto pescata
  si rimpicciolisce con l'altezza (`calc(100dvh - …)`), sugli schermi bassi sparisce `.aiuto`. Se aggiungi qualcosa alla partita, rifai i conti.
- **Due lingue**: ogni testo nuovo dell'interfaccia va in `TESTI.it` e `TESTI.en` di `data/lingua.js` e si usa con `t('chiave')`
  (nell'HTML: `data-t`, `data-t-aria`, `data-t-placeholder`, `data-t-href`). I dati in `data/` restano in italiano:
  una **carta nuova** va tradotta anche in `data/en/nomi.js` e `data/en/frasi.js` (e le note nuove in `data/en/note.js`),
  altrimenti in inglese resta col nome italiano e senza frase. `info.html` e `info-en.html` vanno tenute allineate.
  Il tasto lingua è la chip `#btn-lingua` del menu (esclusa, come le chip di musica ed effetti, dalle regole che nascondono le chip).
- Accessibilità: gli slot sono `<button>` con `aria-label`; si gioca anche con ← → e INVIO; rispettare
  `prefers-reduced-motion`.

## Sito

- Un file JS o CSS nuovo va anche in `PRECARICA` di `sw.js` (e se la lista cambia, aumenta `VERSIONE`).
- Una nuova chiave di localStorage va elencata nella sezione Privacy di `info.html`
  (il bottone "Cancella i miei dati" toglie tutte le chiavi che iniziano con `pico-`, e le vecchie `infila-`).
  Le chiavi degli strumenti iniziano invece con `strumenti-`, così quel bottone non le tocca.
- Se cambiano regole o punteggio, aggiorna anche le sezioni "Come si gioca" e "Punti" di `info.html`.

## Verifica

- `node --check game.js` per la sintassi.
- `index.html?tutte-le-carte`: l'album mostra tutte le carte come sbloccate (solo la vista: non salva e non cambia la partita).
- Nel browser, dalla console: `__infila.nuovaPartita('massa')`, `__infila.piazza(0)`,
  `__infila.fine(true)` per arrivare subito allo schermo finale.
- Non c'è un browser headless installato: se non puoi provare a schermo, dillo all'utente.

## Lavorare in più sessioni

Più sessioni di Claude lavorano spesso su questa cartella insieme, e non c'è git.

- Prima di modificare un file, **rileggilo** (un'altra sessione può averlo cambiato) e fai modifiche
  mirate (Edit), non riscritture complete, a meno che il file non sia tuo in quel momento.
- Avvisa le altre sessioni (`ListAgents` / `SendMessage`) dicendo **quali file o funzioni** tocchi;
  rispetta le richieste di non toccare un file per un po'.
- Prima di modifiche grandi, salva una copia del file nella tua scratchpad.
- Dopo una modifica che cambia struttura o convenzioni, aggiorna questo file.
