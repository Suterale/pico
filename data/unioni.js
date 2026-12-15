// Carte unite: misure che prima erano carte a sé ("Giorno su Giove") e ora stanno nella carta
// della cosa misurata ("Giove"). Si carica dopo tutti i file di data/extra/.
// Se la carta ha già quella grandezza, aggiungiMisure la mette come misura in più (o.altre):
// in partita diventa una carta separata, riconoscibile dalla nota.
// Ogni nota nuova va tradotta in data/en/note.js.
(function () {
  const { ORA, GIORNO, ANNO, KM, KM3, KMH, C } = window.UNITA;

  // note della misura principale, che servono ora che la carta ha più misure della stessa grandezza
  window.arricchisci([
    ['balena', {}, { M: 'tutto l\'animale' }],
    ['luce', {}, { S: 'nel vuoto' }],
  ]);

  window.aggiungiMisure([
    // --- spazio ---
    ['giove', { T: 9.93 * ORA }, { T: 'un giro su se stesso' }],
    ['venere', { T: 243 * GIORNO }, { T: 'un giro su se stessa: più lungo del suo anno' }],
    ['marte', { T: 24.62 * ORA }, { T: 'un giro su se stesso' }],
    ['terra', { S: 465 }, { S: 'rotazione, all\'equatore' }],
    ['terra', { S: 11186 }, { S: 'velocità di fuga' }],
    ['terra', { K: C(5400) }, { K: 'nel nucleo' }],
    ['sole', { T: 1e10 * ANNO }, { T: 'durata totale della vita' }],
    ['sole', { S: 2000 }, { S: 'rotazione, all\'equatore' }],
    ['sole', { K: 1.57e7 }, { K: 'nel nucleo' }],
    ['luna', { K: C(-173) }, { K: 'superficie, di notte' }],
    ['luna', { S: 0.038 / ANNO }, { S: 'si allontana dalla Terra: 3,8 cm all\'anno' }],
    ['halley', { M: 2.2e14, L: 11 * KM }, { M: 'nucleo', L: 'larghezza del nucleo' }],
    ['universo', { L: 8.8e26, V: 3.6e80, N: 1e80 },
      { L: 'diametro dell\'universo osservabile', V: 'universo osservabile', N: 'atomi nell\'universo osservabile, stima' }],
    ['via-lattea', { S: 600000 }, { S: 'rispetto all\'universo lontano' }],
    ['jwst', { P: 9e9 }, { P: 'circa' }],
    ['luce', { S: 2e8 }, { S: 'nel vetro' }],

    // --- Terra e mari ---
    ['antartide', { V: 2.65e7 * KM3 }, { V: 'ghiaccio' }],
    ['groenlandia', { V: 2.85e6 * KM3 }, { V: 'ghiaccio' }],
    ['oceani', { M: 1.4e21 }, { M: 'tutta l\'acqua' }],
    ['golfo-messico', { V: 2.43e6 * KM3 }, { V: 'acqua' }],
    ['adriatico', { V: 35000 * KM3 }, { V: 'acqua' }],
    ['caraibi', { V: 6.86e6 * KM3 }, { V: 'acqua' }],
    ['pioggia', { V: 3.4e-8 }, { V: 'goccia grande, 4 mm' }],

    // --- edifici e storia ---
    ['empire', { V: 1.04e6, T: 410 * GIORNO }, { T: 'costruzione (1930 – 1931)' }],
    ['eiffel', { T: 2.2 * ANNO }, { T: 'costruzione (1887 – 1889)' }],
    ['colosseo', { T: 8 * ANNO }, { T: 'costruzione (72 – 80 d.C.)' }],
    ['piramide', { T: 20 * ANNO }, { T: 'costruzione, stima' }],
    ['muro-berlino', { T: 28 * ANNO }, { T: '1961 – 1989' }],

    // --- oggetti e cose di casa ---
    ['sabbia', { V: 6.5e-11 }],
    ['moneta', { A: 4.25e-4 }, { A: 'una faccia' }],
    ['container', { V: 67.7 }, { V: 'da 40 piedi' }],
    ['nave-crociera', { S: 22 * 1.852 * KMH }, { S: 'in navigazione' }],
    ['bugatti', { P: 3e6 }],
    ['pasta', { M: 0.5, P: 1 }, { M: 'un pacco', P: 'un pacco' }],
    ['appartamento', { P: 440000 }, { P: '80 m² a Milano, circa' }],
    ['italia', { P: 2.2e12 }, { P: 'PIL in un anno' }],
    ['usa', { P: 2.7e13 }, { P: 'PIL in un anno' }],

    // --- corpo e natura ---
    ['cervello', { N: 8.6e10 }, { N: 'neuroni' }],
    ['ape', { T: 0.005 }, { T: 'un battito d\'ali' }],
    ['balena', { M: 180 }, { M: 'il cuore' }],
    ['balena', { M: 2700 }, { M: 'la lingua' }],
    ['suono', { S: 1480 }, { S: 'nell\'acqua' }],
    ['suono', { S: 5960 }, { S: 'nell\'acciaio' }],
    ['sangue', { V: 7e-5 }, { V: 'spinto da un battito' }],
    ['sangue', { V: 7.2 }, { V: 'pompato dal cuore in un giorno' }],
    ['sangue', { S: 0.001 }, { S: 'nei capillari' }],
    ['sangue', { S: 0.4 }, { S: 'nell\'aorta' }],
  ]);

  // id delle carte tolte → carta in cui sono entrate: chi le aveva già sbloccate
  // ritrova sbloccata la carta madre (collezione.js). In data/temi.js gli id sono già quelli nuovi.
  window.CARTE_UNITE = {
    'giorno-giove': 'giove', 'giorno-venere': 'venere', 'sol-marte': 'marte',
    'rotazione-terra': 'terra', 'velocita-fuga': 'terra', 'nucleo-terra': 'terra',
    'vita-sole': 'sole', 'rotazione-sole': 'sole', 'nucleo-sole': 'sole',
    'luna-notte': 'luna', 'luna-allontana': 'luna', 'halley-massa': 'halley',
    'universo-osservabile': 'universo', 'via-lattea-moto': 'via-lattea', 'jwst-prezzo': 'jwst',
    'luce-vetro': 'luce', 'ghiaccio-antartide': 'antartide', 'ghiaccio-groenlandia': 'groenlandia',
    'acqua-oceani': 'oceani', 'golfo-messico-v': 'golfo-messico', 'adriatico-v': 'adriatico',
    'caraibi-v': 'caraibi', 'goccia-pioggia': 'pioggia', 'empire-volume': 'empire',
    'empire-costruzione': 'empire', 'eiffel-costruzione': 'eiffel', 'colosseo-costruzione': 'colosseo',
    'piramide-costruzione': 'piramide', 'muro-durata': 'muro-berlino', 'sabbia-volume': 'sabbia',
    'faccia-euro': 'moneta', 'container-40': 'container', 'nave-crociera-vel': 'nave-crociera',
    'hypercar-prezzo': 'bugatti', 'pasta-pacco': 'pasta', 'appartamento-milano': 'appartamento',
    'pil-italia': 'italia', 'pil-usa': 'usa', 'neuroni': 'cervello', 'ali-ape': 'ape',
    'cuore-balena': 'balena', 'lingua-balena': 'balena', 'suono-acqua': 'suono',
    'suono-acciaio': 'suono', 'gittata': 'sangue', 'sangue-giorno': 'sangue',
    'sangue-capillari': 'sangue', 'sangue-aorta': 'sangue',
  };
})();
