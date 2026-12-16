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
    ['cpu', 'Ciclo di un processore', '🖥️', { T: 3.3e-10 }, { T: 'un processore di oggi' }],
    ['muone', 'Vita di un muone', '⚛️', { T: 2.2e-6 }],
    ['fulmine', 'Scarica di un fulmine', '🌩️', { T: 3e-5, S: 1e8 }, { T: 'un singolo colpo', S: 'scarica di ritorno' }],
    ['polonio', 'Emivita del Polonio-214', '☢️', { T: 1.6e-4 }],
    ['scatto-foto', 'Scatto fotografico', '📷', { T: 0.004 }, { T: 'tempo di scatto tipico' }],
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
    ['duomo-milano', 'Costruzione del Duomo di Milano', '⛪', { T: 579 * ANNO }, { T: 'dalla prima pietra all\'ultima porta' }],
    ['sagrada', 'Costruzione della Sagrada Família', '⛪', { T: 144 * ANNO }, { T: 'dall\'inizio dei lavori a oggi, non ancora finita' }],
    ['prima-guerra', 'Prima guerra mondiale', '🪖', { T: 4.3 * ANNO }, { T: 'dall\'attentato di Sarajevo all\'armistizio' }],
    ['peste', 'Peste nera', '🐀', { T: 7 * ANNO }, { T: 'la grande epidemia in Europa' }],
    ['marco-polo', 'Viaggio di Marco Polo', '🐫', { T: 24 * ANNO }, { T: 'dalla partenza al ritorno a Venezia' }],
    ['guerra-fredda', 'Guerra fredda', '☢️', { T: 44 * ANNO }, { T: 'fino alla fine dell\'Unione Sovietica' }],
    ['elisabetta', 'Regno di Elisabetta II', '👑', { T: 70.6 * ANNO }],
    ['pio-ix', 'Pontificato di Pio IX', '⛪', { T: 31.6 * ANNO }, { T: 'il più lungo della storia (verificato)' }],
    ['regno-italia', 'Regno d\'Italia', '👑', { T: 85 * ANNO }, { T: 'dall\'Unità alla Repubblica' }],
    ['bizantino', 'Impero bizantino', '⚔️', { T: 1123 * ANNO }, { T: 'fino alla caduta di Costantinopoli' }],
    ['medioevo', 'Medioevo', '🏰', { T: 1016 * ANNO }, { T: 'dalla caduta di Roma alla scoperta dell\'America' }],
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
    ['bambu-fiore', 'Fioritura del bambù', '🎋', { T: 120 * ANNO }, { T: 'alcune specie, da una fioritura alla successiva' }],
    ['sequoia-eta', 'Vita di una sequoia gigante', '🌲', { T: 3000 * ANNO }],
    ['matusalemme', 'Pino "Matusalemme"', '🌲', { T: 4858 * ANNO }, { T: 'età nel 2026' }],
  ]);

  // --- Natura: velocità ---
  window.aggiungiOggetti([
    ['stalattite', 'Crescita di una stalattite', '🪨', { S: 0.13e-3 / ANNO }, { S: 'crescita' }],
    ['himalaya', 'Crescita dell\'Himalaya', '🏔️', { S: 0.01 / ANNO }, { S: 'le montagne che si alzano' }],
    ['crescita-bambino', 'Crescita di un bambino', '🧒', { S: 0.06 / ANNO }, { S: 'in altezza' }],
    ['erba', 'Crescita dell\'erba', '🌱', { S: 0.005 / GIORNO }, { S: 'in un prato d\'estate' }],
    ['kudzu', 'Kudzu (pianta rampicante)', '🌿', { S: 0.3 / GIORNO }, { S: 'crescita, al massimo' }],
    ['jakobshavn', 'Ghiacciaio più veloce', '🧊', { S: 40 / GIORNO }, { S: 'Jakobshavn, Groenlandia' }],
    ['stella-marina', 'Stella marina', '⭐', { S: 0.0025 }],
    ['impulso-nervoso', 'Impulso nervoso', '🧠', { S: 120 }, { S: 'nelle fibre più veloci' }],
    ['corrente-golfo', 'Corrente del Golfo', '🌊', { S: 2 }],
    ['uragano', 'Uragano di categoria 5', '🌀', { S: 252 * KMH }, { S: 'vento' }],
    ['tsunami', 'Tsunami', '🌊', { S: 200 }, { S: 'in mare aperto' }],
    ['onda-sismica', 'Onda sismica P', '📳', { S: 6000 }, { S: 'nella crosta terrestre' }],
  ]);
})();
