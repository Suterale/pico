'use strict';

// =====================================================================
// COLLEZIONE: l'album delle carte, diviso in set come un gioco di carte collezionabili.
//
// Ogni MISURA è una carta: "Giove" nel set Peso e "Giove" nel set Tempo sono due carte
// diverse, ognuna col suo numero e la sua rarità (data/rarita.js). C'è un set per grandezza
// e dentro il set le carte sono numerate per misura (001 = la più piccola).
//
// Il file ha due parti separate:
//  1. lo STATO DI SBLOCCO (quali carte il giocatore ha già ottenuto);
//  2. lo SCHERMO della collezione, che chiede solo "questa carta è sbloccata?".
//
// Nell'album la rarità si vede anche sulle carte bloccate; in partita invece si conosce solo
// per le carte già sbloccate (Collezione.conosciuta, usata da game.js).
// Una carta si sblocca quando il giocatore la piazza giusta, tranne in relax (game.js, piazza(),
// chiama window.Collezione.sblocca(id, g, i), che restituisce true se la carta è nuova).
// Con SBLOCCO_ATTIVO = false tutte le carte tornano visibili.
// Una carta si identifica con "id:grandezza" ("id:grandezza:i" per il valore i > 0 della stessa
// grandezza, nell'ordine di window.valoriDi), non con il suo numero, che cambia se si aggiungono carte.
// =====================================================================
(function () {
  const { GRANDEZZE, OGGETTI, htmlMisura, adattaMisure, disegnaSprite, mostraSchermo, rotazione, SUONI,
    raritaDi, decoraRarita, SIMBOLI_RARITA } = window.InFila;
  const { t } = window.Lingua;
  const ordineGrandezze = Object.keys(GRANDEZZE);
  const confronta = new Intl.Collator(window.Lingua.corrente).compare;

  // ---------------- 0. Le carte, divise in set ----------------
  const chiaveCarta = (id, g, i = 0) => `${id}:${g}${i ? ':' + i : ''}`;
  const SET = {};         // grandezza -> carte del set, in ordine di numero
  const tutte = [];       // tutte le carte, set dopo set
  const perChiave = new Map();
  const perOggetto = new Map(); // id -> tutte le carte di quell'oggetto
  for (const g of ordineGrandezze) {
    const carte = [];
    for (const o of OGGETTI) {
      window.valoriDi(o, g).forEach(({ v, nota }, i) => {
        carte.push({ chiave: chiaveCarta(o.id, g, i), o, g, i, v, nota, r: raritaDi(o.id, g, i) });
      });
    }
    carte.sort((a, b) => a.v - b.v || confronta(a.o.id, b.o.id) || a.i - b.i);
    carte.forEach((c, k) => { c.num = k + 1; c.totale = carte.length; });
    SET[g] = carte;
    for (const c of carte) {
      tutte.push(c);
      perChiave.set(c.chiave, c);
      if (!perOggetto.has(c.o.id)) perOggetto.set(c.o.id, []);
      perOggetto.get(c.o.id).push(c);
    }
  }
  const numeroCarta = (c) => `${String(c.num).padStart(3, '0')}/${String(c.totale).padStart(3, '0')}`;

  // ---------------- 1. Stato di sblocco ----------------
  const SBLOCCO_ATTIVO = true;
  const CHIAVE_SBLOCCATE = 'pico-collezione';
  // prima dei set la collezione salvava un id per oggetto: chi aveva sbloccato un oggetto
  // si ritrova sbloccate tutte le sue carte (una per misura), poi la vecchia chiave si cancella
  const CHIAVE_VECCHIA = 'pico-sbloccate';

  const sbloccate = new Set(leggiSbloccate());
  const ascoltatori = [];

  function leggiSbloccate() {
    let carte = [];
    try {
      const v = JSON.parse(localStorage.getItem(CHIAVE_SBLOCCATE) || '[]');
      if (Array.isArray(v)) carte = v;
    } catch { /* dati rovinati: si riparte da zero */ }
    try {
      const vecchie = JSON.parse(localStorage.getItem(CHIAVE_VECCHIA) || 'null');
      if (Array.isArray(vecchie)) {
        // carte unite in un'altra (data/unioni.js): valgono come la carta madre
        const unite = window.CARTE_UNITE || {};
        const ids = new Set(vecchie.map((id) => unite[id] || id));
        const nuove = new Set(carte);
        for (const id of ids) for (const c of perOggetto.get(id) || []) nuove.add(c.chiave);
        carte = [...nuove];
        localStorage.setItem(CHIAVE_SBLOCCATE, JSON.stringify(carte));
      }
      localStorage.removeItem(CHIAVE_VECCHIA);
    } catch { /* archiviazione bloccata o dati rovinati */ }
    return carte;
  }
  function salvaSbloccate() {
    try { localStorage.setItem(CHIAVE_SBLOCCATE, JSON.stringify([...sbloccate])); } catch { /* archiviazione bloccata */ }
  }

  const sbloccata = (chiave) => !SBLOCCO_ATTIVO || sbloccate.has(chiave);

  // aggiunge alla collezione la carta del valore i della grandezza g dell'oggetto id; true se è nuova
  function sblocca(id, g, i = 0) {
    const chiave = chiaveCarta(id, g, i);
    if (sbloccate.has(chiave) || !perChiave.has(chiave)) return false;
    sbloccate.add(chiave);
    salvaSbloccate();
    ascoltatori.forEach((fn) => fn(perChiave.get(chiave)));
    return true;
  }

  // fn(carta) viene chiamata a ogni nuova carta sbloccata (es. per mostrare un avviso)
  const alSblocco = (fn) => ascoltatori.push(fn);

  // carte sbloccate e totali, di un set (g) o di tutta la collezione
  function conteggio(g = null) {
    const carte = g ? SET[g] : tutte;
    return { sbloccate: carte.filter((c) => sbloccata(c.chiave)).length, totale: carte.length };
  }

  // ---------------- 2. Schermo della collezione ----------------
  // Per i test: con index.html?tutte-le-carte l'album mostra tutte le carte come sbloccate.
  // Cambia solo la vista: non salva niente e non tocca la partita (le rarità da svelare restano da svelare).
  const MOSTRA_TUTTE = new URLSearchParams(location.search).has('tutte-le-carte');
  const visibile = (chiave) => MOSTRA_TUTTE || sbloccata(chiave);
  const BLOCCO_CARTE = 60; // carte disegnate per volta (gli sprite costano)

  const $ = (id) => document.getElementById(id);
  const el = {
    bottoneMenu: $('btn-collezione'), conteggioMenu: $('collezione-conteggio-menu'),
    esci: $('btn-collezione-esci'), conteggio: $('collezione-conteggio'),
    cerca: $('collezione-cerca'), ordina: $('collezione-ordina'), filtri: $('collezione-filtri'),
    soloSbloccate: $('collezione-solo-sbloccate'),
    info: $('collezione-info'), griglia: $('collezione-griglia'), altre: $('collezione-altre'),
    scheda: $('scheda'), schedaCorpo: $('scheda-corpo'),
    schedaPrec: $('scheda-prec'), schedaSucc: $('scheda-succ'), schedaChiudi: $('scheda-chiudi'),
  };

  const vista = {
    g: null,          // set mostrato (null = tutti)
    testo: '',
    soloSbloccate: false, // interruttore "solo sbloccate" (non si salva: vale finché la pagina è aperta)
    ordine: 'numero', // numero · nome · rarita
    elenco: [],       // carte dopo filtri e ordinamento
    mostrate: 0,
    aperta: -1,       // indice in elenco della carta aperta nella scheda
  };

  const normalizza = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // nomi già normalizzati per la ricerca (i nomi non cambiano dopo Lingua.applica())
  const nomeCercabile = new Map(OGGETTI.map((o) => [o.id, normalizza(o.nome)]));
  const nomeRarita = (r) => t(`rarita${r}`);

  function calcolaElenco() {
    const q = normalizza(vista.testo.trim());
    let elenco = (vista.g ? SET[vista.g] : tutte).filter((c) =>
      (!vista.soloSbloccate || visibile(c.chiave)) &&
      // il nome di una carta bloccata resta segreto: la ricerca non la trova
      (!q || (visibile(c.chiave) && nomeCercabile.get(c.o.id).includes(q))));
    if (vista.ordine === 'nome') {
      elenco = elenco.slice().sort((a, b) => confronta(a.o.nome, b.o.nome));
    } else if (vista.ordine === 'rarita') {
      elenco = elenco.slice().sort((a, b) => b.r - a.r); // sort è stabile: dentro una rarità resta l'ordine dei set
    }
    vista.elenco = elenco;
  }

  // --- Filtri: un bottone per set, col conteggio ---
  function disegnaFiltri() {
    el.filtri.innerHTML = '';
    const voci = [[null, { nome: t('tutte'), colore: 'var(--lilla)', icona: '📒' }], ...Object.entries(GRANDEZZE)];
    for (const [g, info] of voci) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filtro' + (vista.g === g ? ' attivo' : '');
      b.style.setProperty('--c', info.colore);
      b.setAttribute('aria-pressed', String(vista.g === g));
      const cv = document.createElement('canvas');
      cv.className = 'sprite';
      disegnaSprite(cv, info.icona);
      const { sbloccate: s, totale } = conteggio(g);
      const conta = document.createElement('small');
      conta.className = 'conta-set';
      conta.textContent = `${s}/${totale}`;
      b.append(cv, document.createTextNode(info.nome), conta);
      b.addEventListener('click', () => {
        vista.g = g;
        SUONI.sposta();
        aggiorna();
      });
      el.filtri.append(b);
    }
    el.ordina.value = vista.ordine;
  }

  // --- Carte ---
  // gli effetti animati (olografia, riflessi, scintille) girano solo sulle carte vicine allo schermo:
  // con centinaia di carte animate insieme lo scorrimento rallentava
  const osservaVista = 'IntersectionObserver' in window && new IntersectionObserver((voci) => {
    for (const v of voci) v.target.classList.toggle('in-vista', v.isIntersecting);
  }, { rootMargin: '100px' });

  // la foto: sprite più gli strati degli effetti (olografia e riflesso, sezione "Rarità" di style.css)
  function fotoCarta(c) {
    const box = document.createElement('div');
    box.className = 'foto-box';
    const cv = document.createElement('canvas');
    cv.className = 'sprite';
    disegnaSprite(cv, c.o.emoji);
    box.append(cv);
    for (const classe of ['olo', 'riflesso']) {
      const e = document.createElement('i');
      e.className = classe;
      e.setAttribute('aria-hidden', 'true');
      box.append(e);
    }
    return box;
  }

  // gemma della rarità (si vede anche sulle carte bloccate: nell'album sai cosa ti manca)
  function gemmaRarita(c) {
    const gemma = document.createElement('span');
    gemma.className = `gemma-piede rarita-${c.r}`;
    gemma.textContent = SIMBOLI_RARITA[c.r];
    gemma.title = nomeRarita(c.r);
    return gemma;
  }

  // piede da carta collezionabile: simbolo del set · numero nel set · gemma della rarità
  function piedeCarta(c) {
    const piede = document.createElement('div');
    piede.className = 'piede-set';
    const icona = document.createElement('canvas');
    icona.className = 'sprite';
    disegnaSprite(icona, GRANDEZZE[c.g].icona);
    const num = document.createElement('span');
    num.textContent = numeroCarta(c);
    piede.append(icona, num, gemmaRarita(c));
    return piede;
  }

  function elementoCarta(c, indice) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'etichetta carta-collezione';
    b.style.setProperty('--rot', rotazione(c.chiave));
    b.style.setProperty('--c', GRANDEZZE[c.g].colore);
    const aperta = visibile(c.chiave);
    b.classList.toggle('bloccata', !aperta);

    const nome = document.createElement('div');
    nome.className = 'nome';
    nome.textContent = aperta ? c.o.nome : '???';
    const valore = document.createElement('div');
    valore.className = 'valore';
    b.append(fotoCarta(c), nome, valore, piedeCarta(c));
    if (aperta) {
      if (c.nota && window.valoriDi(c.o, c.g).length > 1) b.title = c.nota;
      const timbro = document.createElement('span');
      timbro.className = 'timbro-valore';
      timbro.innerHTML = htmlMisura(c.g, c.v);
      valore.append(timbro); // adattata insieme alle altre in mostraAltre (adattaMisure)
    }
    decoraRarita(b, c.r, false); // la gemma qui sta nel piede
    b.setAttribute('aria-label', aperta
      ? t('ariaCarta', c.o.nome, numeroCarta(c), GRANDEZZE[c.g].nome, nomeRarita(c.r))
      : t('ariaBloccata', numeroCarta(c), GRANDEZZE[c.g].nome, nomeRarita(c.r)));
    b.addEventListener('click', () => apriScheda(indice));
    if (osservaVista) osservaVista.observe(b);
    return b;
  }

  function mostraAltre() {
    const fine = Math.min(vista.elenco.length, vista.mostrate + BLOCCO_CARTE);
    const frammento = document.createDocumentFragment();
    for (let i = vista.mostrate; i < fine; i++) frammento.append(elementoCarta(vista.elenco[i], i));
    const timbri = [...frammento.querySelectorAll('.timbro-valore')];
    el.griglia.append(frammento);
    adattaMisure(timbri);
    vista.mostrate = fine;
    el.altre.hidden = vista.mostrate >= vista.elenco.length;
  }

  function aggiorna() {
    calcolaElenco();
    disegnaFiltri();
    if (osservaVista) osservaVista.disconnect();
    el.griglia.innerHTML = '';
    vista.mostrate = 0;
    const n = vista.elenco.length;
    el.info.textContent = n ? t('infoCarte', n, vista.g && GRANDEZZE[vista.g].nome)
      : vista.soloSbloccate && !vista.testo.trim() ? t('nessunaSbloccata') : t('nessunaCarta');
    el.soloSbloccate.classList.toggle('attivo', vista.soloSbloccate);
    el.soloSbloccate.setAttribute('aria-pressed', String(vista.soloSbloccate));
    mostraAltre();
    aggiornaConteggi();
  }

  function aggiornaConteggi() {
    const { sbloccate: s, totale } = conteggio(vista.g);
    el.conteggio.textContent = `${s} / ${totale}`;
    const tot = conteggio();
    el.conteggioMenu.textContent = t('conteggioMenu', tot.sbloccate, tot.totale);
  }

  // le carte successive si disegnano da sole quando ci si avvicina al fondo
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((voci) => {
      if (voci.some((v) => v.isIntersecting) && !el.altre.hidden) mostraAltre();
    }, { rootMargin: '400px' }).observe(el.altre);
  }

  // --- Scheda di dettaglio ---
  function rigaMisura(c, mostraValore) {
    const info = GRANDEZZE[c.g];
    const riga = document.createElement('div');
    riga.style.setProperty('--c', info.colore);
    const dt = document.createElement('dt');
    const icona = document.createElement('canvas');
    icona.className = 'sprite';
    disegnaSprite(icona, info.icona);
    dt.append(icona, document.createTextNode(info.nome), gemmaRarita(c));
    const dd = document.createElement('dd');
    const timbro = document.createElement('span');
    timbro.className = 'timbro-valore' + (mostraValore ? '' : ' nascosto');
    timbro.innerHTML = mostraValore ? htmlMisura(c.g, c.v) : '???';
    dd.append(timbro);
    if (c.nota && mostraValore) {
      const s = document.createElement('small');
      s.textContent = c.nota;
      dd.append(s);
    }
    riga.append(dt, dd);
    return riga;
  }

  function apriScheda(indice) {
    vista.aperta = indice;
    const c = vista.elenco[indice];
    const aperta = visibile(c.chiave);
    el.schedaCorpo.innerHTML = '';
    el.schedaCorpo.scrollTop = 0;

    const cv = document.createElement('canvas');
    cv.className = 'sprite scheda-sprite' + (aperta ? '' : ' bloccata');
    cv.style.setProperty('--c', GRANDEZZE[c.g].colore);
    disegnaSprite(cv, c.o.emoji);
    const testa = document.createElement('div');
    testa.className = 'scheda-testa';
    const num = document.createElement('span');
    num.className = 'numero-carta';
    num.textContent = `${GRANDEZZE[c.g].nome} · ${numeroCarta(c)}`;
    const h = document.createElement('h2');
    h.id = 'scheda-titolo';
    h.textContent = aperta ? c.o.nome : '???';
    const targa = document.createElement('span');
    targa.className = `targa-rarita rarita-${c.r}`;
    targa.textContent = `${SIMBOLI_RARITA[c.r]} ${nomeRarita(c.r).toUpperCase()}`;
    testa.append(num, h, targa);
    el.schedaCorpo.append(cv, testa);

    if (!aperta) {
      const p = document.createElement('p');
      p.className = 'scheda-bloccata';
      p.textContent = t('cartaBloccata');
      el.schedaCorpo.append(p);
    } else {
      const frase = window.FRASI && window.FRASI[c.o.id];
      if (frase) {
        const p = document.createElement('p');
        p.className = 'scheda-frase';
        p.textContent = `“${frase}”`;
        el.schedaCorpo.append(p);
      }
      const lista = document.createElement('dl');
      lista.className = 'scheda-misure';
      lista.append(rigaMisura(c, true));
      // le altre carte della stessa cosa, negli altri set: il valore si vede solo se sbloccate
      const altre = perOggetto.get(c.o.id).filter((x) => x !== c);
      if (altre.length) {
        const titolo = document.createElement('p');
        titolo.className = 'scheda-altre';
        titolo.textContent = t('altreCarte');
        lista.append(titolo);
        for (const x of altre) lista.append(rigaMisura(x, visibile(x.chiave)));
      }
      el.schedaCorpo.append(lista);
    }

    el.schedaPrec.disabled = indice <= 0;
    el.schedaSucc.disabled = indice >= vista.elenco.length - 1;
    if (el.scheda.hidden) {
      el.scheda.hidden = false;
      el.schedaChiudi.focus();
    }
    SUONI.sposta();
  }

  function chiudiScheda() {
    if (el.scheda.hidden) return;
    el.scheda.hidden = true;
    // riporta il focus sulla carta da cui si era partiti, se è disegnata
    const carta = el.griglia.children[vista.aperta];
    if (carta) carta.focus();
    vista.aperta = -1;
  }

  function spostaScheda(passo) {
    const i = vista.aperta + passo;
    if (i < 0 || i >= vista.elenco.length) return;
    while (vista.mostrate <= i) mostraAltre(); // la carta deve esistere anche nella griglia
    apriScheda(i);
  }

  // ---------------- Navigazione ----------------
  function apri() {
    aggiorna();
    mostraSchermo('schermo-collezione');
  }

  el.bottoneMenu.addEventListener('click', apri);
  el.esci.addEventListener('click', () => { chiudiScheda(); mostraSchermo('schermo-titolo'); });
  el.altre.addEventListener('click', mostraAltre);
  el.cerca.addEventListener('input', () => { vista.testo = el.cerca.value; aggiorna(); });
  el.ordina.addEventListener('change', () => { vista.ordine = el.ordina.value; aggiorna(); });
  // senza sblocco tutte le carte sono visibili: l'interruttore non serve
  el.soloSbloccate.hidden = !SBLOCCO_ATTIVO;
  el.soloSbloccate.addEventListener('click', () => {
    vista.soloSbloccate = !vista.soloSbloccate;
    SUONI.sposta();
    aggiorna();
  });
  el.schedaChiudi.addEventListener('click', chiudiScheda);
  el.schedaPrec.addEventListener('click', () => spostaScheda(-1));
  el.schedaSucc.addEventListener('click', () => spostaScheda(1));
  el.scheda.addEventListener('click', (e) => { if (e.target === el.scheda) chiudiScheda(); });
  document.addEventListener('keydown', (e) => {
    if (el.scheda.hidden) return;
    if (e.key === 'Escape') chiudiScheda();
    else if (e.key === 'ArrowLeft') spostaScheda(-1);
    else if (e.key === 'ArrowRight') spostaScheda(1);
  });

  // mentre si scorre l'album gli effetti delle carte si fermano (classe .scorre, style.css),
  // e ripartono 150 ms dopo l'ultimo scorrimento: il browser ha meno da ridisegnare
  const schermo = $('schermo-collezione');
  let fermaScorrimento = 0;
  document.addEventListener('scroll', () => {
    if (!schermo.classList.contains('attivo')) return;
    schermo.classList.add('scorre');
    clearTimeout(fermaScorrimento);
    fermaScorrimento = setTimeout(() => schermo.classList.remove('scorre'), 150);
  }, { capture: true, passive: true });

  alSblocco(aggiornaConteggi);
  aggiornaConteggi();

  // la carta (valore i della grandezza g dell'oggetto id) è già nella collezione?
  const conosciuta = (id, g, i = 0) => sbloccata(chiaveCarta(id, g, i));

  window.Collezione = { sblocca, sbloccata, conosciuta, conteggio, alSblocco, apri, SBLOCCO_ATTIVO };
})();
