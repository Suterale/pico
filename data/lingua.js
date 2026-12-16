// Lingua del gioco: italiano (originale) o inglese.
// - La scelta si salva in localStorage ('pico-lingua'); la prima volta si segue il browser.
// - Cambiare lingua ricarica la pagina: così dati, menu e carte ripartono già tradotti.
// - Testi dell'interfaccia: Lingua.t('chiave', ...argomenti). Una voce può essere una funzione.
// - Testi fissi dell'HTML: attributi data-t (innerHTML), data-t-aria, data-t-title, data-t-placeholder, data-t-href.
// - Carte: i dati restano in italiano in data/; Lingua.applica() (chiamata in cima a game.js)
//   sovrascrive nomi, note e frasi con quelli di data/en/ (window.EN_NOMI, EN_NOTE, EN_FRASI).
//   Un nome o una nota senza traduzione resta in italiano; una frase senza traduzione non si mostra.
// Migrazione dei dati salvati (dicembre 2026): il gioco si chiamava "In fila!" e le chiavi di
// localStorage iniziavano con "infila-"; ora iniziano con "pico-". Questo file è il primo script
// della pagina, quindi copia qui le vecchie chiavi nelle nuove (senza sovrascrivere quelle nuove) e
// cancella le vecchie. Le chiavi infila-record-<g> delle vecchie partite da 20 carte non servono più
// e si cancellano soltanto. Le chiavi degli strumenti (pico-compositore, pico-editor-icone) passano a
// strumenti-…, così il bottone "Cancella i miei dati" (che toglie le pico-…) non le tocca.
// Si può togliere quando nessun giocatore avrà più dati vecchi.
(function () {
  try {
    const STRUMENTI = { 'pico-compositore': 'strumenti-compositore', 'pico-editor-icone': 'strumenti-editor-icone' };
    const vecchie = Object.keys(localStorage).filter((k) => k.startsWith('infila-') || STRUMENTI[k]);
    for (const k of vecchie) {
      const nuova = STRUMENTI[k] ||
        (k.startsWith('infila-record-') && !k.startsWith('infila-record-infinita-') ? null : 'pico-' + k.slice(7));
      if (nuova && localStorage.getItem(nuova) === null) localStorage.setItem(nuova, localStorage.getItem(k));
      localStorage.removeItem(k);
    }
  } catch (e) { /* localStorage non disponibile o pieno: si riprova al prossimo avvio */ }
})();

(function () {
  const CHIAVE = 'pico-lingua';
  const LINGUE = ['it', 'en'];

  function iniziale() {
    try {
      const s = localStorage.getItem(CHIAVE);
      if (LINGUE.includes(s)) return s;
    } catch (e) { /* localStorage non disponibile */ }
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'it';
    return /^it\b/i.test(nav) ? 'it' : 'en';
  }

  const corrente = iniziale();
  document.documentElement.lang = corrente;

  // nomi e versi delle grandezze in inglese; sMeno/sPiu: superlativi, comp: comparativo
  const GRANDEZZE_EN = {
    lunghezza:   { nome: 'Length', meno: 'SHORT', piu: 'LONG', verso: 'from shortest to longest', sMeno: 'the shortest', sPiu: 'the longest', comp: 'longer' },
    massa:       { nome: 'Weight', meno: 'LIGHT', piu: 'HEAVY', verso: 'from lightest to heaviest', sMeno: 'the lightest', sPiu: 'the heaviest', comp: 'heavier' },
    tempo:       { nome: 'Time', meno: 'SHORT', piu: 'LONG', verso: 'from shortest to longest', sMeno: 'the shortest', sPiu: 'the longest', comp: 'longer' },
    volume:      { nome: 'Volume', meno: 'SMALL', piu: 'BIG', verso: 'from smallest to biggest', sMeno: 'the smallest', sPiu: 'the biggest', comp: 'bigger' },
    area:        { nome: 'Area', meno: 'SMALL', piu: 'BIG', verso: 'from smallest to biggest', sMeno: 'the smallest', sPiu: 'the biggest', comp: 'bigger' },
    velocita:    { nome: 'Speed', meno: 'SLOW', piu: 'FAST', verso: 'from slowest to fastest', sMeno: 'the slowest', sPiu: 'the fastest', comp: 'faster' },
    temperatura: { nome: 'Temperature', meno: 'COLD', piu: 'HOT', verso: 'from coldest to hottest', sMeno: 'the coldest', sPiu: 'the hottest', comp: 'hotter' },
    prezzo:      { nome: 'Price', meno: 'CHEAP', piu: 'PRICEY', verso: 'from cheapest to priciest', sMeno: 'the cheapest', sPiu: 'the priciest', comp: 'pricier' },
    popolazione: { nome: 'Population', meno: 'FEW', piu: 'MANY', verso: 'from fewest to most', sMeno: 'the fewest', sPiu: 'the most', comp: 'more numerous' },
    data:        { nome: 'Date', meno: 'OLD', piu: 'RECENT', verso: 'from oldest to newest', sMeno: 'the oldest', sPiu: 'the newest', comp: 'more recent' },
  };

  const TESTI = {
    it: {
      // pagina (data-t)
      'pagina.noscript': 'Per giocare a Pico serve JavaScript: attivalo nel browser e ricarica la pagina.',
      'menu.descrizione': 'Appendi ogni foto al punto giusto del filo e metti in ordine il mondo,<br>dal più piccolo al più grande.',
      'menu.passo1': '<b>Scatta</b><span>Ogni foto mostra un oggetto con una misura segreta.</span>',
      'menu.passo2': '<b>Appendila</b><span>Scegli il punto giusto del filo. Più è stretto, più punti vale.</span>',
      'menu.passo3': '<b>Fai serie</b><span>Tre vite, 15 secondi a foto. Le serie moltiplicano i punti.</span>',
      'menu.giornaliera': 'SFIDA DEL GIORNO',
      'menu.infinita': 'INFINITA',
      'menu.relax': 'RELAX',
      'menu.relaxSotto': '10 carte, senza fretta',
      'menu.sorpresa': '▶ RULLINO A SORPRESA',
      'inf.modalita': 'MODALITÀ',
      'inf.titolo': 'INFINITA',
      'inf.descrizione': 'Le carte non finiscono: vai avanti finché hai vite.',
      'menu.oppure': "OPPURE SCEGLI L'ALBUM",
      'menu.collezione': 'COLLEZIONE',
      'menu.vite': '3 vite',
      'menu.secondi': '⏱ 15 s a foto',
      'menu.regole': '? regole, privacy e crediti',
      'menu.regoleLink': 'info.html',
      'menu.condividi': '↗ CONDIVIDI',
      'menu.condividiAria': 'Condividi Pico con un amico',
      'menu.lingua': '⚑ English',
      'menu.linguaAria': 'Switch to English',
      'gioco.menu': 'Torna al menu',
      'gioco.sfida': 'SFIDA',
      'gioco.vite': 'VITE',
      'gioco.serie': 'SERIE',
      'gioco.punti': 'PUNTI',
      'gioco.suono': 'Effetti sonori',
      'gioco.musica': 'Musica',
      'gioco.aiuto': '<span class="aiuto-mouse">Clicca tra due foto per appenderla · mouse ai lati per scorrere il filo · oppure ← → e INVIO</span><span class="aiuto-touch">Trascina la foto sul filo, oppure tocca tra due foto · scorri il filo col dito</span>',
      'coll.album': 'IL TUO ALBUM',
      'coll.titolo': 'COLLEZIONE',
      'coll.carte': 'CARTE',
      'coll.cerca': 'Cerca una carta…',
      'coll.ordina': 'Ordina le carte',
      'coll.perNumero': 'Per numero',
      'coll.perNome': 'Per nome (A–Z)',
      'coll.perRarita': 'Per rarità',
      'coll.soloSbloccate': 'Solo sbloccate',
      'coll.altre': 'MOSTRA ALTRE',
      'coll.prec': 'Carta precedente',
      'coll.succ': 'Carta successiva',
      'coll.chiudi': 'CHIUDI',
      'fine.album': 'IL TUO ALBUM',
      'fine.sfida': 'Sfida',
      'fine.giuste': 'Carte indovinate',
      'fine.serie': 'Serie migliore',
      'fine.bonus': 'Bonus vite',
      'fine.punteggio': 'Punteggio',
      'fine.ancora': '↻ ANCORA',
      'fine.menu': 'MENU',
      'fine.condividi': '↗ CONDIVIDI',
      'fine.feedback': 'Ti è piaciuto? Dicci cosa cambieresti:',
      'fine.modulo': 'MODULO',

      // numeri e unità
      locale: 'it-IT',
      milioni: 'mln', miliardi: 'mld', bilioni: 'mila mld',
      ore: 'ore', giorni: 'giorni', anni: 'anni', cmAnno: 'cm/anno',
      unOra: '1 ora', unGiorno: '1 giorno', unAnno: '1 anno',

      // gioco
      doveLaMetti: 'Dove la metti?',
      cartaRara: (simbolo, nome) => `${simbolo} Carta ${nome.toLowerCase()}!`,
      carteNelMazzo: (n) => `${n} carte nel mazzo`,
      modoInfinita: 'Infinita', modoRelax: 'Relax',
      slotPrima: (a) => `Prima di ${a}`,
      slotDopo: (a) => `Dopo ${a}`,
      slotTra: (a, b) => `Tra ${a} e ${b}`,
      piuMenoFinora: (info) => `È la più ${info.meno.toLowerCase()} finora.`,
      piuPiuFinora: (info) => `È la più ${info.piu.toLowerCase()} finora.`,
      vaTra: (a, b) => `Va tra ${a} e ${b}.`,
      timbroGiusto: 'GIUSTO', timbroPelo: 'AL PELO!', timbroPreciso: 'PRECISO',
      timbroTempo: 'TEMPO!', timbroSbagliato: 'SBAGLIATO',
      giusto: 'Giusto!', tempoScaduto: 'Tempo scaduto!', sbagliato: 'Sbagliato!',
      nuovaInCollezione: '✦ Nuova carta nella collezione!',
      serieX: (m) => `SERIE ×${m}`,
      // effetti delle serie (combo.js)
      comboDiFila: (n) => `${n} DI FILA!`,
      comboTraguardo: (n) => ({ 5: 'BELLA SERIE!', 10: 'IN FIAMME!', 15: 'INARRESTABILE!', 20: 'MOSTRUOSO!',
        25: 'DIVINO!', 30: 'LEGGENDARIO!', 40: 'FUORI SCALA!', 50: 'COSMICO!' })[n] || 'OLTRE OGNI MISURA!',
      comboPersa: 'SERIE PERSA',
      suonoOn: '♪ effetti on', suonoOff: '♪ effetti off',
      musicaOn: '♫ musica on', musicaOff: '♫ musica off',
      scalaTitolo: 'LA FILA IN SCALA',
      scalaGiusta: 'giusta', scalaSbagliata: 'sbagliata', scalaPartenza: 'di partenza',
      scalaVolte: (max, n, info, min) => `${max} è <b>${n}</b> volte più ${info.piu.toLowerCase()} di ${min}.`,
      scalaSalto: (a, b, n) => ` Il salto più grande della fila: da ${a} a ${b}, <b>×${n}</b>.`,
      // grandezza "data"
      aC: 'a.C.', dC: 'd.C.',
      anniFa: (n) => `${n} ${/mln|mld/.test(n) ? 'di ' : ''}anni fa`,
      scalaAnni: (min, n, max) => `Da ${min} a ${max} passano <b>${n}</b> anni.`,
      scalaSaltoAnni: (a, b, n) => ` Il salto più grande della fila: da ${a} a ${b}, <b>${n}</b> anni.`,
      filaCompleta: 'Fila completa!', viteFinite: 'Rullino finito', voto: 'VOTO',
      nuovoRecord: '★ Nuovo record per questa sfida! ★',
      tuoRecord: (r) => `Il tuo record in questa sfida: ${r}`,
      nCarte: (n) => `${n} carte`,
      chipRecord: (r, nome) => `★ record ${r} (${nome})`,
      nessunRecord: '★ nessun record',
      condiviso: 'Copiato negli appunti!',
      nonCondiviso: 'Non riesco a condividere: copia il testo a mano.',
      testoCondivisione: (sfida, voto, punti, righe, invito) =>
        `Pico · ${sfida} · voto ${voto} · ${punti} punti\n${righe}\n${invito}`,
      invitoCondivisione: 'Riesci a battermi?',
      testoMenu: 'Prova Pico! Metti in fila le carte, dal più piccolo al più grande!',
      copiatoChip: '✓ COPIATO',
      giornalieraFatta: (p) => `✓ fatta · ${p} punti · condividi`,
      giornalieraFine: 'Sfida del giorno finita: domani c\'è un tema nuovo!',
      testoGiornaliera: (data, tema, g, voto, punti, righe, invito) =>
        `Pico del ${data} · ${tema} · ${g}\n${righe}\nvoto ${voto} · ${punti} punti\n${invito}`,
      infinitaSotto: 'album o rullino a sorpresa',
      recordInfinita: (r) => `★ record ${r}`,
      mazzoInfinito: 'mazzo senza fine',
      relaxGiuste: 'GIUSTE',
      relaxFine: (g, n) => `${g} su ${n} al posto giusto. Nessuna fretta: guarda la fila in scala qui sotto.`,
      testoRelax: (g, giuste, n, righe, invito) => `Pico relax · ${g} · ${giuste}/${n}\n${righe}\n${invito}`,
      menoPiu: '← MENO', piuPiu: 'PIÙ →',

      // collezione
      tutte: 'Tutte',
      infoCarte: (n, nomeG) => `${n} ${n === 1 ? 'carta' : 'carte'}${nomeG ? ` nel set ${nomeG}` : ''}`,
      rarita0: 'Comune', rarita1: 'Non comune', rarita2: 'Rara', rarita3: 'Epica', rarita4: 'Leggendaria',
      altreCarte: 'Le sue carte negli altri set',
      nessunaCarta: 'Nessuna carta trovata.',
      nessunaSbloccata: 'Qui non hai ancora sbloccato carte: indovinale in partita!',
      conteggioMenu: (s, tot) => `${s} / ${tot} carte`,
      ariaCarta: (nome, num, set, rarita) => `${nome}, carta ${num} del set ${set}, ${rarita.toLowerCase()}`,
      ariaBloccata: (num, set, rarita) => `Carta ${num} del set ${set}, ${rarita.toLowerCase()}, non ancora sbloccata`,
      cartaBloccata: 'Carta non ancora sbloccata.',
    },

    en: {
      'pagina.noscript': 'Pico needs JavaScript: turn it on in your browser and reload the page.',
      'menu.descrizione': 'Hang each photo at the right spot on the line and put the world in order,<br>from the smallest to the biggest.',
      'menu.passo1': '<b>Snap</b><span>Every photo shows a thing with a secret measure.</span>',
      'menu.passo2': '<b>Hang it</b><span>Pick the right spot on the line. The tighter the gap, the more points.</span>',
      'menu.passo3': '<b>Go on a streak</b><span>Three lives, 15 seconds a photo. Streaks multiply your points.</span>',
      'menu.giornaliera': 'DAILY CHALLENGE',
      'menu.infinita': 'ENDLESS',
      'menu.relax': 'RELAX',
      'menu.relaxSotto': '10 cards, no rush',
      'menu.sorpresa': '▶ SURPRISE ROLL',
      'inf.modalita': 'MODE',
      'inf.titolo': 'ENDLESS',
      'inf.descrizione': "The cards never run out: keep going as long as you have lives.",
      'menu.oppure': 'OR PICK AN ALBUM',
      'menu.collezione': 'COLLECTION',
      'menu.vite': '3 lives',
      'menu.secondi': '⏱ 15 s a photo',
      'menu.regole': '? rules, privacy & credits',
      'menu.regoleLink': 'info-en.html',
      'menu.condividi': '↗ SHARE',
      'menu.condividiAria': 'Share Pico with a friend',
      'menu.lingua': '⚑ Italiano',
      'menu.linguaAria': "Passa all'italiano",
      'gioco.menu': 'Back to the menu',
      'gioco.sfida': 'CHALLENGE',
      'gioco.vite': 'LIVES',
      'gioco.serie': 'STREAK',
      'gioco.punti': 'POINTS',
      'gioco.suono': 'Sound effects',
      'gioco.musica': 'Music',
      'gioco.aiuto': '<span class="aiuto-mouse">Click between two photos to hang it · move the mouse to the sides to scroll the line · or ← → and ENTER</span><span class="aiuto-touch">Drag the photo onto the line, or tap between two photos · swipe the line to scroll it</span>',
      'coll.album': 'YOUR ALBUM',
      'coll.titolo': 'COLLECTION',
      'coll.carte': 'CARDS',
      'coll.cerca': 'Search for a card…',
      'coll.ordina': 'Sort the cards',
      'coll.perNumero': 'By number',
      'coll.perNome': 'By name (A–Z)',
      'coll.perRarita': 'By rarity',
      'coll.soloSbloccate': 'Unlocked only',
      'coll.altre': 'SHOW MORE',
      'coll.prec': 'Previous card',
      'coll.succ': 'Next card',
      'coll.chiudi': 'CLOSE',
      'fine.album': 'YOUR ALBUM',
      'fine.sfida': 'Challenge',
      'fine.giuste': 'Cards guessed',
      'fine.serie': 'Best streak',
      'fine.bonus': 'Lives bonus',
      'fine.punteggio': 'Score',
      'fine.ancora': '↻ AGAIN',
      'fine.menu': 'MENU',
      'fine.condividi': '↗ SHARE',
      'fine.feedback': 'Did you like it? Tell us what to change:',
      'fine.modulo': 'FORM',

      locale: 'en-GB',
      milioni: 'M', miliardi: 'bn', bilioni: 'tn',
      ore: 'hours', giorni: 'days', anni: 'years', cmAnno: 'cm/year',
      unOra: '1 hour', unGiorno: '1 day', unAnno: '1 year',

      doveLaMetti: 'Where does it go?',
      cartaRara: (simbolo, nome) => `${simbolo} ${nome} card!`,
      carteNelMazzo: (n) => `${n} ${n === 1 ? 'card' : 'cards'} in the deck`,
      modoInfinita: 'Endless', modoRelax: 'Relax',
      slotPrima: (a) => `Before ${a}`,
      slotDopo: (a) => `After ${a}`,
      slotTra: (a, b) => `Between ${a} and ${b}`,
      piuMenoFinora: (info) => `It's ${info.sMeno} so far.`,
      piuPiuFinora: (info) => `It's ${info.sPiu} so far.`,
      vaTra: (a, b) => `It goes between ${a} and ${b}.`,
      timbroGiusto: 'RIGHT', timbroPelo: 'CLOSE ONE!', timbroPreciso: 'PRECISE',
      timbroTempo: 'TIME!', timbroSbagliato: 'WRONG',
      giusto: 'Right!', tempoScaduto: "Time's up!", sbagliato: 'Wrong!',
      nuovaInCollezione: '✦ New card in your collection!',
      serieX: (m) => `STREAK ×${m}`,
      comboDiFila: (n) => `${n} IN A ROW!`,
      comboTraguardo: (n) => ({ 5: 'NICE STREAK!', 10: 'ON FIRE!', 15: 'UNSTOPPABLE!', 20: 'MONSTROUS!',
        25: 'GODLIKE!', 30: 'LEGENDARY!', 40: 'OFF THE SCALE!', 50: 'COSMIC!' })[n] || 'BEYOND MEASURE!',
      comboPersa: 'STREAK LOST',
      suonoOn: '♪ sound fx on', suonoOff: '♪ sound fx off',
      musicaOn: '♫ music on', musicaOff: '♫ music off',
      scalaTitolo: 'THE LINE TO SCALE',
      scalaGiusta: 'right', scalaSbagliata: 'wrong', scalaPartenza: 'starting card',
      scalaVolte: (max, n, info, min) => `${max} is <b>${n}</b> times ${info.comp} than ${min}.`,
      scalaSalto: (a, b, n) => ` The biggest jump in the line: from ${a} to ${b}, <b>×${n}</b>.`,
      // "date" quantity
      aC: 'BC', dC: 'AD',
      anniFa: (n) => `${n} years ago`,
      scalaAnni: (min, n, max) => `From ${min} to ${max}: <b>${n}</b> years.`,
      scalaSaltoAnni: (a, b, n) => ` The biggest jump in the line: from ${a} to ${b}, <b>${n}</b> years.`,
      filaCompleta: 'Line complete!', viteFinite: 'Out of film', voto: 'GRADE',
      nuovoRecord: '★ New record for this challenge! ★',
      tuoRecord: (r) => `Your record in this challenge: ${r}`,
      nCarte: (n) => `${n} cards`,
      chipRecord: (r, nome) => `★ record ${r} (${nome})`,
      nessunRecord: '★ no record yet',
      condiviso: 'Copied to clipboard!',
      nonCondiviso: "Can't share: please copy the text by hand.",
      testoCondivisione: (sfida, voto, punti, righe, invito) =>
        `Pico · ${sfida} · grade ${voto} · ${punti} points\n${righe}\n${invito}`,
      invitoCondivisione: 'Can you beat me?',
      testoMenu: 'Try Pico! Put the cards in line, from the smallest to the biggest!',
      copiatoChip: '✓ COPIED',
      giornalieraFatta: (p) => `✓ done · ${p} points · share`,
      giornalieraFine: 'Daily challenge done: tomorrow brings a new theme!',
      testoGiornaliera: (data, tema, g, voto, punti, righe, invito) =>
        `Pico, ${data} · ${tema} · ${g}\n${righe}\ngrade ${voto} · ${punti} points\n${invito}`,
      infinitaSotto: 'album or surprise roll',
      recordInfinita: (r) => `★ record ${r}`,
      mazzoInfinito: 'endless deck',
      relaxGiuste: 'RIGHT',
      relaxFine: (g, n) => `${g} out of ${n} in the right spot. No rush: look at the line to scale below.`,
      testoRelax: (g, giuste, n, righe, invito) => `Pico relax · ${g} · ${giuste}/${n}\n${righe}\n${invito}`,
      menoPiu: '← LESS', piuPiu: 'MORE →',

      tutte: 'All',
      infoCarte: (n, nomeG) => `${n} ${n === 1 ? 'card' : 'cards'}${nomeG ? ` in the ${nomeG} set` : ''}`,
      rarita0: 'Common', rarita1: 'Uncommon', rarita2: 'Rare', rarita3: 'Epic', rarita4: 'Legendary',
      altreCarte: 'Its cards in the other sets',
      nessunaCarta: 'No cards found.',
      nessunaSbloccata: "You haven't unlocked any cards here yet: guess them in a game!",
      conteggioMenu: (s, tot) => `${s} / ${tot} cards`,
      ariaCarta: (nome, num, set, rarita) => `${nome}, card ${num} of the ${set} set, ${rarita.toLowerCase()}`,
      ariaBloccata: (num, set, rarita) => `Card ${num} of the ${set} set, ${rarita.toLowerCase()}, not unlocked yet`,
      cartaBloccata: 'Card not unlocked yet.',
    },
  };

  function t(chiave, ...arg) {
    let v = TESTI[corrente][chiave];
    if (v == null) v = TESTI.it[chiave];
    if (v == null) return chiave;
    return typeof v === 'function' ? v(...arg) : v;
  }

  // testi fissi dell'HTML
  function traduciPagina(radice = document) {
    radice.querySelectorAll('[data-t]').forEach((n) => { n.innerHTML = t(n.dataset.t); });
    radice.querySelectorAll('[data-t-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.tAria)));
    radice.querySelectorAll('[data-t-title]').forEach((n) => n.setAttribute('title', t(n.dataset.tTitle)));
    radice.querySelectorAll('[data-t-href]').forEach((n) => n.setAttribute('href', t(n.dataset.tHref)));
    radice.querySelectorAll('[data-t-placeholder]').forEach((n) => n.setAttribute('placeholder', t(n.dataset.tPlaceholder)));
  }

  // traduce grandezze e carte (in inglese); va chiamata una volta, dopo il caricamento dei dati
  let applicata = false;
  function applica() {
    if (applicata) return;
    applicata = true;
    traduciPagina();
    if (corrente === 'it') return;
    for (const [g, tr] of Object.entries(GRANDEZZE_EN)) {
      if (window.GRANDEZZE && window.GRANDEZZE[g]) Object.assign(window.GRANDEZZE[g], tr);
    }
    for (const tema of window.TEMI || []) if (tema.en) tema.nome = tema.en;
    const nomi = window.EN_NOMI || {}, note = window.EN_NOTE || {}, frasi = window.EN_FRASI || {};
    for (const o of window.OGGETTI || []) {
      if (nomi[o.id]) o.nome = nomi[o.id];
      if (o.note) for (const g in o.note) if (note[o.note[g]]) o.note[g] = note[o.note[g]];
      // misure in più della stessa grandezza (data/unioni.js)
      if (o.altre) for (const g in o.altre) for (const m of o.altre[g]) if (note[m.nota]) m.nota = note[m.nota];
    }
    // una frase non tradotta non si mostra (meglio nessuna frase che una in italiano)
    if (window.FRASI) for (const id in window.FRASI) {
      if (frasi[id]) window.FRASI[id] = frasi[id];
      else delete window.FRASI[id];
    }
  }

  function cambia(lingua) {
    if (!LINGUE.includes(lingua) || lingua === corrente) return;
    try { localStorage.setItem(CHIAVE, lingua); } catch (e) { /* niente */ }
    location.reload();
  }

  const altra = () => (corrente === 'it' ? 'en' : 'it');

  window.Lingua = { corrente, t, traduciPagina, applica, cambia, altra };
})();
