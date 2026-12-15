// Tempi (storia, natura, corpo, tecnologia) e velocità della natura.
// Chiavi: L lunghezza · M massa · T tempo · V volume · A area · S velocità
(function () {
  const { MINUTO, ORA, GIORNO, ANNO, MESE, KMH } = window.UNITA;

  // --- Calendario ---
  window.aggiungiOggetti([
    ['secondo', 'Un secondo', '⏲️', { T: 1 }],
    ['minuto', 'Un minuto', '⏲️', { T: MINUTO }],
    ['mese', 'Un mese', '📆', { T: MESE }],
    ['stagione', 'Una stagione', '🍂', { T: ANNO / 4 }],
    ['decennio', 'Un decennio', '🔟', { T: 10 * ANNO }],
    ['secolo', 'Un secolo', '💯', { T: 100 * ANNO }],
    ['millennio', 'Un millennio', '🏺', { T: 1000 * ANNO }],
  ]);

  // --- Istanti brevissimi ---
  window.aggiungiOggetti([
    ['cpu', 'Ciclo di un processore', '🖥️', { T: 3.3e-10 }, { T: 'a 3 GHz' }],
    ['muone', 'Vita di un muone', '⚛️', { T: 2.2e-6 }],
    ['fulmine', 'Scarica di un fulmine', '🌩️', { T: 3e-5, S: 1e8 }, { T: 'un singolo colpo', S: 'scarica di ritorno' }],
    ['polonio', 'Emivita del Polonio-214', '☢️', { T: 1.6e-4 }],
    ['ali-ape', 'Battito d\'ali di un\'ape', '🐝', { T: 0.005 }],
    ['scatto-foto', 'Scatto fotografico', '📷', { T: 0.004 }, { T: '1/250 di secondo' }],
    ['ali-colibri', 'Battito d\'ali di un colibrì', '🐦', { T: 0.0125 }],
    ['ping', 'Ping su internet', '🌐', { T: 0.02 }, { T: 'tipico' }],
    ['fotogramma', 'Fotogramma di un film', '🎞️', { T: 1 / 24 }],
    ['reazione', 'Tempo di reazione', '⚡', { T: 0.25 }, { T: 'a uno stimolo visivo' }],
    ['respiro', 'Un respiro', '🌬️', { T: 4 }, { T: 'a riposo' }],
    ['spot', 'Spot pubblicitario', '📺', { T: 30 }],
    ['denti', 'Lavarsi i denti', '🪥', { T: 2 * MINUTO }],
  ]);

  // --- Cucina e vita quotidiana ---
  window.aggiungiOggetti([
    ['risotto', 'Risotto', '🍚', { T: 18 * MINUTO }, { T: 'tempo di cottura' }],
    ['pane-forno', 'Pane in forno', '🍞', { T: 40 * MINUTO }],
    ['episodio', 'Episodio di una serie TV', '📺', { T: 45 * MINUTO }],
    ['ciclo-sonno', 'Ciclo del sonno', '💤', { T: 90 * MINUTO }],
    ['ragu', 'Ragù', '🍅', { T: 3 * ORA }, { T: 'cottura lenta' }],
    ['ricarica', 'Ricarica di uno smartphone', '🔌', { T: 1.5 * ORA }],
    ['roma-milano-treno', 'Roma–Milano in Frecciarossa', '🚄', { T: 3 * ORA }],
    ['volo-lungo', 'Volo più lungo del mondo', '🛫', { T: 18.5 * ORA }, { T: 'Singapore – New York' }],
    ['lievitazione', 'Lievitazione della pizza', '🍕', { T: 24 * ORA }, { T: 'lunga' }],
    ['senza-acqua', 'Sopravvivere senza bere', '🚱', { T: 3 * GIORNO }, { T: 'circa' }],
    ['rinnovo-pelle', 'Rinnovo della pelle', '🧴', { T: 28 * GIORNO }],
    ['crescita', 'Diventare adulti', '🧑', { T: 18 * ANNO }],
    ['legislatura', 'Legislatura italiana', '🏛️', { T: 5 * ANNO }],
  ]);

  // --- Storia ---
  window.aggiungiOggetti([
    ['empire-costruzione', 'Costruzione dell\'Empire State Building', '🏗️', { T: 410 * GIORNO }],
    ['eiffel-costruzione', 'Costruzione della Torre Eiffel', '🗼', { T: 2.2 * ANNO }, { T: '1887 – 1889' }],
    ['colosseo-costruzione', 'Costruzione del Colosseo', '🏟️', { T: 8 * ANNO }, { T: '72 – 80 d.C.' }],
    ['piramide-costruzione', 'Costruzione della Piramide di Cheope', '🔺', { T: 20 * ANNO }, { T: 'stima' }],
    ['duomo-milano', 'Costruzione del Duomo di Milano', '⛪', { T: 579 * ANNO }, { T: '1386 – 1965' }],
    ['sagrada', 'Costruzione della Sagrada Família', '⛪', { T: 144 * ANNO }, { T: 'dal 1882 al 2026' }],
    ['prima-guerra', 'Prima guerra mondiale', '🪖', { T: 4.3 * ANNO }, { T: '1914 – 1918' }],
    ['peste', 'Peste nera', '🐀', { T: 7 * ANNO }, { T: '1346 – 1353' }],
    ['muro-durata', 'Muro di Berlino', '🧱', { T: 28 * ANNO }, { T: '1961 – 1989' }],
    ['marco-polo', 'Viaggio di Marco Polo', '🐫', { T: 24 * ANNO }, { T: '1271 – 1295' }],
    ['guerra-fredda', 'Guerra fredda', '☢️', { T: 44 * ANNO }, { T: '1947 – 1991' }],
    ['elisabetta', 'Regno di Elisabetta II', '👑', { T: 70.6 * ANNO }],
    ['pio-ix', 'Pontificato di Pio IX', '⛪', { T: 31.6 * ANNO }, { T: 'il più lungo della storia (verificato)' }],
    ['regno-italia', 'Regno d\'Italia', '👑', { T: 85 * ANNO }, { T: '1861 – 1946' }],
    ['bizantino', 'Impero bizantino', '⚔️', { T: 1123 * ANNO }, { T: '330 – 1453' }],
    ['medioevo', 'Medioevo', '🏰', { T: 1016 * ANNO }, { T: '476 – 1492' }],
    ['scrittura', 'Invenzione della scrittura', '📜', { T: 5200 * ANNO }, { T: 'tempo trascorso da allora' }],
    ['agricoltura', 'Nascita dell\'agricoltura', '🌾', { T: 12000 * ANNO }, { T: 'tempo trascorso da allora' }],
    ['lascaux', 'Pitture di Lascaux', '🐂', { T: 17000 * ANNO }, { T: 'età' }],
    ['lucy', 'Lucy, l\'australopiteco', '🦴', { T: 3.2e6 * ANNO }, { T: 'età' }],
    ['primi-dinosauri', 'Primi dinosauri', '🦕', { T: 2.3e8 * ANNO }, { T: 'tempo trascorso da allora' }],
    ['prime-piante', 'Prime piante sulla terraferma', '🌱', { T: 4.7e8 * ANNO }, { T: 'tempo trascorso da allora' }],
    ['prima-vita', 'Prime forme di vita', '🦠', { T: 3.7e9 * ANNO }, { T: 'tempo trascorso da allora' }],
  ]);

  // --- Natura: tempi ---
  window.aggiungiOggetti([
    ['radon', 'Emivita del Radon-222', '☢️', { T: 3.8 * GIORNO }],
    ['iodio', 'Emivita dello Iodio-131', '☢️', { T: 8 * GIORNO }],
    ['neutrone', 'Vita di un neutrone libero', '⚛️', { T: 880 }],
    ['plutonio', 'Emivita del Plutonio-239', '☢️', { T: 24110 * ANNO }],
    ['uranio', 'Emivita dell\'Uranio-238', '☢️', { T: 4.47e9 * ANNO }],
    ['stella-massiccia', 'Vita di una stella gigante', '🌟', { T: 1e7 * ANNO }],
    ['bambu-fiore', 'Fioritura del bambù', '🎋', { T: 120 * ANNO }, { T: 'alcune specie fioriscono una volta ogni 120 anni' }],
    ['sequoia-eta', 'Vita di una sequoia gigante', '🌲', { T: 3000 * ANNO }],
    ['matusalemme', 'Pino "Matusalemme"', '🌲', { T: 4858 * ANNO }, { T: 'età nel 2026' }],
  ]);

  // --- Natura: velocità ---
  window.aggiungiOggetti([
    ['stalattite', 'Crescita di una stalattite', '🪨', { S: 0.13e-3 / ANNO }, { S: 'circa 0,13 mm all\'anno' }],
    ['himalaya', 'Crescita dell\'Himalaya', '🏔️', { S: 0.01 / ANNO }, { S: 'circa 1 cm all\'anno' }],
    ['luna-allontana', 'La Luna che si allontana', '🌕', { S: 0.038 / ANNO }, { S: '3,8 cm all\'anno' }],
    ['crescita-bambino', 'Crescita di un bambino', '🧒', { S: 0.06 / ANNO }, { S: 'circa 6 cm all\'anno' }],
    ['erba', 'Crescita dell\'erba', '🌱', { S: 0.005 / GIORNO }, { S: 'circa 5 mm al giorno' }],
    ['kudzu', 'Kudzu (pianta rampicante)', '🌿', { S: 0.3 / GIORNO }, { S: 'fino a 30 cm al giorno' }],
    ['jakobshavn', 'Ghiacciaio più veloce', '🧊', { S: 40 / GIORNO }, { S: 'Jakobshavn, Groenlandia: 40 m al giorno' }],
    ['stella-marina', 'Stella marina', '⭐', { S: 0.0025 }],
    ['sangue-capillari', 'Sangue nei capillari', '🩸', { S: 0.001 }],
    ['sangue-aorta', 'Sangue nell\'aorta', '🫀', { S: 0.4 }],
    ['impulso-nervoso', 'Impulso nervoso', '🧠', { S: 120 }, { S: 'nelle fibre più veloci' }],
    ['corrente-golfo', 'Corrente del Golfo', '🌊', { S: 2 }],
    ['uragano', 'Uragano di categoria 5', '🌀', { S: 252 * KMH }, { S: 'vento' }],
    ['tsunami', 'Tsunami', '🌊', { S: 200 }, { S: 'in mare aperto' }],
    ['onda-sismica', 'Onda sismica P', '📳', { S: 6000 }, { S: 'nella crosta terrestre' }],
    ['suono-acqua', 'Suono nell\'acqua', '🔊', { S: 1480 }],
    ['suono-acciaio', 'Suono nell\'acciaio', '🔊', { S: 5960 }],
  ]);
})();
