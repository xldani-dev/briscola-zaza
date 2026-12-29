/* Motore della briscola: regole, turni e bot. Nessuna dipendenza dal browser.
   Carta = seme*10 + (numero-1). Semi: 0 denari, 1 coppe, 2 spade, 3 bastoni.
   Numeri 1..10: 8 fante, 9 cavallo, 10 re. */
const Engine = (() => {
  const PTS = [11, 0, 10, 0, 0, 0, 0, 2, 3, 4];
  const POW = [9, 0, 8, 1, 2, 3, 4, 5, 6, 7];
  const suit = c => Math.floor(c / 10);
  const pts = c => PTS[c % 10];
  const pow = c => POW[c % 10];
  const SUITS = ['denari', 'coppe', 'spade', 'bastoni'];
  const RANKS = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Fante', 'Cavallo', 'Re'];
  const name = c => `${RANKS[c % 10]} di ${SUITS[suit(c)]}`;

  // Numero casuale crittografico: il mazzo non è prevedibile
  function randInt(n) {
    const lim = Math.floor(4294967296 / n) * n, u = new Uint32Array(1);
    do { globalThis.crypto.getRandomValues(u); } while (u[0] >= lim);
    return u[0] % n;
  }
  function shuffle(a, rnd = randInt) {
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function newGame(n, first = 0) {
    const deck = shuffle([...Array(40).keys()]);
    const hands = Array.from({ length: n }, () => []);
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) hands[(first + i) % n].push(deck.shift());
    // la prima carta scoperta è la briscola e finisce in fondo al mazzo
    const trump = deck.shift(); deck.push(trump);
    return { n, hands, deck, trump, table: [], turn: first, piles: [0, 0], played: [], phase: 'play', win: -1, holder: -1, trick: 0 };
  }

  const beats = (a, b, t) => suit(a) === suit(b) ? pow(a) > pow(b) : suit(a) === t; // a (dopo) batte b?
  function best(table, t) {
    let w = 0;
    for (let i = 1; i < table.length; i++) if (beats(table[i].c, table[w].c, t)) w = i;
    return w;
  }

  function play(G, seat, c) {
    if (G.phase !== 'play' || G.turn !== seat) return false;
    const i = G.hands[seat].indexOf(c);
    if (i < 0) return false;
    G.hands[seat].splice(i, 1);
    G.table.push({ s: seat, c });
    G.played.push(c);
    if (c === G.trump) G.holder = -1;
    if (G.table.length === G.n) { G.phase = 'resolve'; G.win = G.table[best(G.table, suit(G.trump))].s; G.turn = -1; }
    else G.turn = (seat + 1) % G.n;
    return true;
  }

  function collect(G) {
    if (G.phase !== 'resolve') return;
    const w = G.win;
    for (const { c } of G.table) G.piles[w % 2] += pts(c); // posti pari = squadra 0, dispari = squadra 1
    G.table = []; G.trick++;
    if (G.deck.length) for (let i = 0; i < G.n; i++) {
      const s = (w + i) % G.n, c = G.deck.shift();
      G.hands[s].push(c);
      if (c === G.trump) G.holder = s; // l'ultima carta è scoperta: tutti sanno chi la prende
    }
    G.turn = w; G.win = -1;
    G.phase = G.hands[w].length ? 'play' : 'over';
    if (G.phase === 'over') G.turn = -1;
  }

  /* ---- Bot ---- */
  // Buon senso da tavolo: usato dal livello medio e nelle simulazioni del livello difficile
  function sensible(G, seat) {
    const h = G.hands[seat], t = suit(G.trump);
    let bestC = h[0], bestV = -1e9;
    const w = G.table.length ? G.table[best(G.table, t)] : null;
    const last = G.table.length === G.n - 1;
    let tp = 0; for (const x of G.table) tp += pts(x.c);
    const mate = w && w.s % 2 === seat % 2;
    for (const c of h) {
      const tr = suit(c) === t, p = pts(c);
      let v;
      const keep = (tr ? 4 + pow(c) * .35 + (p >= 10 ? 4 : 0) : 0);
      if (!w) v = -p * (p >= 10 ? 1 : .8) - keep - pow(c) * .05;
      else if (beats(c, w.c, t)) v = (tp + p) * (last ? 1 : .55) - keep - (mate ? 3 + tp * .5 : 0) - (last ? 0 : p * .35);
      else if (mate) v = last ? tp + p - keep : (tp + p) * .5 - (p >= 10 && suit(w.c) !== t ? 5 : 0) - keep;
      else v = -(tp + p) - keep * .8 - pow(c) * .05;
      if (v > bestV) { bestV = v; bestC = c; }
    }
    return bestC;
  }

  // Livello difficile: conta le carte uscite, immagina le mani nascoste e simula. Non sbircia mai.
  function thinker(G, seat, ms) {
    const mine = G.hands[seat];
    if (mine.length === 1) return mine[0];
    const seen = new Set([...G.played, ...mine]);
    const trumpKnown = !seen.has(G.trump); // è in fondo al mazzo oppure in mano a "holder"
    if (trumpKnown) seen.add(G.trump);
    const hidden = []; for (let c = 0; c < 40; c++) if (!seen.has(c)) hidden.push(c);
    const sizes = G.hands.map(h => h.length), deckN = G.deck.length, me = seat % 2;
    const sum = mine.map(() => 0), fast = n => Math.floor(Math.random() * n);
    const end = Date.now() + ms;
    for (let k = 0; k < 400 && (k < 30 || Date.now() < end); k++) {
      const pool = shuffle(hidden.slice(), fast), hands = [];
      let i = 0;
      for (let s = 0; s < G.n; s++) {
        if (s === seat) { hands.push(mine); continue; }
        const known = trumpKnown && G.holder === s ? [G.trump] : [];
        const need = sizes[s] - known.length;
        hands.push(known.concat(pool.slice(i, i + need))); i += need;
      }
      const deck = pool.slice(i); if (deckN) deck.push(G.trump);
      mine.forEach((c, m) => {
        const S = { ...G, hands: hands.map(h => h.slice()), deck: deck.slice(), table: G.table.slice(), piles: G.piles.slice(), played: [] };
        play(S, seat, c);
        while (S.phase !== 'over') { if (S.phase === 'resolve') collect(S); else play(S, S.turn, sensible(S, S.turn)); }
        const p = S.piles[me];
        sum[m] += p + (p > 60 ? 40 : p === 60 ? 20 : 0); // conta vincere, non solo fare punti
      });
    }
    return mine[sum.indexOf(Math.max(...sum))];
  }

  function bot(G, seat, level, ms = 220) {
    const h = G.hands[seat];
    if (level === 0) return Math.random() < .55 ? h[Math.floor(Math.random() * h.length)] : sensible(G, seat);
    if (level === 1) return sensible(G, seat);
    return thinker(G, seat, ms);
  }

  return { SUITS, RANKS, suit, pts, pow, name, newGame, play, collect, best, bot, randInt };
})();
if (typeof module !== 'undefined') module.exports = Engine;
