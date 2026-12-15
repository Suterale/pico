// Spazio. Chiavi: L lunghezza · M massa · T tempo · V volume · A area · S velocità
(function () {
  const { MINUTO, ORA, GIORNO, ANNO, MESE, KMH, KM } = window.UNITA;

  window.arricchisci([
    ['marte', { V: 1.6318e20, S: 24070 }, { S: 'attorno al Sole' }],
    ['giove', { V: 1.4313e24, A: 6.14e16, T: 11.86 * ANNO }, { A: 'superficie', T: 'un giro intorno al Sole' }],
    ['saturno', { M: 5.683e26, V: 8.2713e23, A: 4.27e16, S: 9680 }, { A: 'superficie', S: 'attorno al Sole' }],
    ['terra', { M: 5.972e24 }, {}],
  ]);

  window.aggiungiOggetti([
    // --- Pianeti ---
    ['mercurio', 'Mercurio', '🪨', { L: 4.879e6, M: 3.301e23, V: 6.083e19, A: 7.48e13, S: 47360, T: 88 * GIORNO }],
    ['venere', 'Venere', '🟡', { L: 1.2104e7, M: 4.867e24, V: 9.28e20, A: 4.6e14, S: 35020, T: 224.7 * GIORNO }],
    ['urano', 'Urano', '🟢', { L: 5.0724e7, M: 8.681e25, V: 6.833e22, A: 8.08e15, S: 6800, T: 84 * ANNO }],
    ['nettuno', 'Nettuno', '🔵', { L: 4.9244e7, M: 1.024e26, V: 6.254e22, A: 7.62e15, S: 5430, T: 164.8 * ANNO }],
    ['plutone', 'Plutone', '⚪', { L: 2.377e6, M: 1.303e22, V: 7.06e18, A: 1.78e13, S: 4740, T: 248 * ANNO }],
    ['cerere', 'Cerere', '🪨', { L: 9.4e5, M: 9.38e20 }, { L: 'diametro', M: 'il più grande corpo della fascia degli asteroidi' }],
  ], { L: 'diametro', A: 'superficie', S: 'attorno al Sole', T: 'un giro intorno al Sole' });

  window.aggiungiOggetti([

    // --- Lune ---
    ['io', 'Io (luna di Giove)', '🌋', { L: 3.643e6, M: 8.93e22 }],
    ['europa', 'Europa (luna di Giove)', '🧊', { L: 3.122e6, M: 4.8e22 }],
    ['ganimede', 'Ganimede', '🌑', { L: 5.268e6, M: 1.48e23 }, { L: 'diametro: la luna più grande' }],
    ['callisto', 'Callisto', '🌑', { L: 4.821e6, M: 1.076e23 }],
    ['titano', 'Titano (luna di Saturno)', '🟠', { L: 5.15e6, M: 1.345e23 }],
    ['encelado', 'Encelado', '❄️', { L: 5.04e5 }],
    ['tritone', 'Tritone (luna di Nettuno)', '🌑', { L: 2.707e6 }],
    ['fobos', 'Fobos (luna di Marte)', '🥔', { L: 22500, M: 1.06e16, T: 7.65 * ORA }, { T: 'un giro intorno a Marte' }],
    ['deimos', 'Deimos (luna di Marte)', '🥔', { L: 12400, M: 1.5e15 }],

    // --- Stelle, buchi neri, galassie ---
    ['sirio', 'Sirio', '⭐', { L: 2.38e9, M: 4.02e30 }],
    ['betelgeuse', 'Betelgeuse', '🔴', { L: 1.23e12, M: 3e31 }, { M: 'stima' }],
    ['nana-bianca', 'Sirio B (nana bianca)', '⚪', { L: 1.17e7, M: 2e30 }],
    ['stella-neutroni', 'Stella di neutroni', '⚫', { L: 20 * KM, M: 2.8e30 }],
    ['pulsar', 'Pulsar del Granchio', '💫', { T: 0.0337 }, { T: 'un giro su se stessa' }],
    ['sgr-a', 'Buco nero della Via Lattea', '🕳️', { L: 2.4e10, M: 8.2e36 }, { L: 'diametro dell\'orizzonte' }],
    ['m87', 'Buco nero M87*', '🕳️', { M: 1.3e40 }, { M: '6,5 miliardi di Soli' }],
    ['andromeda', 'Galassia di Andromeda', '🌌', { L: 2.1e21, S: 110000 }, { S: 'si avvicina a noi' }],
    ['dist-andromeda', 'Distanza da Andromeda', '🔭', { L: 2.4e22 }, { L: 'la galassia grande più vicina' }],
    ['universo-osservabile', 'Universo osservabile', '🌌', { L: 8.8e26 }],
  ], { L: 'diametro' });

  window.aggiungiOggetti([

    // --- Distanze ---
    ['ua', 'Distanza Terra–Sole', '🌞', { L: 1.496e11 }],
    ['terra-marte', 'Distanza Terra–Marte', '🔴', { L: 5.46e10 }, { L: 'nel punto più vicino' }],
    ['sole-plutone', 'Distanza Sole–Plutone', '⚪', { L: 5.9e12 }, { L: 'in media' }],
    ['dist-sirio', 'Distanza da Sirio', '⭐', { L: 8.1e16 }],
    ['orbita-iss', 'Altezza della ISS', '🛰️', { L: 408 * KM }],
    ['geostazionario', 'Satellite geostazionario', '📡', { L: 35786 * KM, S: 3075, T: 23.93 * ORA }, { L: 'altezza dal suolo', T: 'un giro: proprio come la Terra' }],
    ['gps', 'Satellite GPS', '🛰️', { L: 20200 * KM, T: 12 * ORA }, { L: 'altezza dal suolo', T: 'un giro intorno alla Terra' }],

    // --- Tempi ---
    ['giorno-venere', 'Giorno su Venere', '🟡', { T: 243 * GIORNO }, { T: 'un giro su se stessa: più lungo del suo anno' }],
    ['giorno-giove', 'Giorno su Giove', '🟠', { T: 9.93 * ORA }],
    ['sol-marte', 'Giorno su Marte', '🔴', { T: 24.62 * ORA }],
    ['ciclo-solare', 'Ciclo delle macchie solari', '🌞', { T: 11 * ANNO }],
    ['vita-sole', 'Vita totale del Sole', '☀️', { T: 1e10 * ANNO }],
    ['luce-luna', 'Luce dalla Luna alla Terra', '🌕', { T: 1.28 }],
    ['luce-proxima', 'Luce da Proxima Centauri', '⭐', { T: 4.24 * ANNO }],
    ['luce-andromeda', 'Luce da Andromeda', '🌌', { T: 2.5e6 * ANNO }],
    ['radio-marte', 'Messaggio radio Terra–Marte', '📻', { T: 12.5 * MINUTO }, { T: 'in media' }],
    ['radio-voyager', 'Segnale dalla Voyager 1', '📡', { T: 23.5 * ORA }, { T: 'nel 2026' }],
    ['viaggio-luna', 'Viaggio verso la Luna', '🚀', { T: 3 * GIORNO }, { T: 'missioni Apollo' }],
    ['viaggio-marte', 'Viaggio verso Marte', '🚀', { T: 7 * MESE }],
    ['eclissi', 'Eclissi totale di Sole', '🌑', { T: 7.5 * MINUTO }, { T: 'durata massima' }],
    ['precessione', 'Precessione degli equinozi', '🧭', { T: 25772 * ANNO }, { T: 'l\'asse terrestre fa un giro completo' }],
    ['mese-lunare', 'Mese lunare', '🌗', { T: 29.53 * GIORNO }, { T: 'da una luna nuova alla successiva' }],

    // --- Velocità ---
    ['rotazione-terra', 'Rotazione della Terra', '🌍', { S: 465 }, { S: 'all\'equatore' }],
    ['velocita-fuga', 'Velocità di fuga dalla Terra', '🚀', { S: 11186 }],
    ['parker', 'Sonda Parker', '☀️', { S: 191700 }, { S: 'record: l\'oggetto umano più veloce' }],
    ['new-horizons', 'Sonda New Horizons', '🛰️', { S: 16260 }, { S: 'al passaggio vicino a Plutone' }],
    ['vento-solare', 'Vento solare', '🌞', { S: 400000 }],
    ['luce-vetro', 'Luce nel vetro', '🔍', { S: 2e8 }],

    // --- Masse ---
    ['atmosfera', 'Atmosfera terrestre', '🌫️', { M: 5.15e18 }],
    ['acqua-oceani', 'Acqua degli oceani', '🌊', { M: 1.4e21 }],
    ['halley-massa', 'Nucleo della cometa di Halley', '☄️', { M: 2.2e14, L: 11 * KM }, { L: 'larghezza' }],
    ['hoba', 'Meteorite di Hoba', '🪨', { M: 60000 }, { M: 'il più grande mai trovato' }],
  ]);
})();
