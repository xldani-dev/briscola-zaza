/* Briscola 'e Zazà: schermate, tavolo, voce e partita (locale o in rete).
   Chi crea la partita è "l'arbitro": tiene il mazzo e manda all'amico solo ciò che può vedere. */
{
const $ = s => document.querySelector(s);
const E = Engine, pick = a => a[Math.floor(Math.random() * a.length)];
const store = { get(k) { try { return JSON.parse(localStorage.getItem('briscola-' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('briscola-' + k) : localStorage.setItem('briscola-' + k, JSON.stringify(v)); } catch {} } };
const PREVIEW = /claude/.test(location.hostname); // anteprima: niente rete
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.body.insertAdjacentHTML('afterbegin', Art.defs);
for (const [q, h] of [['.scene', Art.scene], ['.deco', Art.deco], ['.lights', Art.lights]]) document.querySelectorAll(q).forEach(e => e.innerHTML = h);
document.querySelectorAll('.card,dialog').forEach(e => { for (const k of ['tl', 'tr', 'bl', 'br']) e.insertAdjacentHTML('beforeend', `<i class="corner ${k}">${Art.corner}</i>`); });
const setTitle = (el, t, size) => { el.setAttribute('aria-label', t); el.innerHTML = Art.title(t, size); };
setTitle($('#homeTitle'), 'Briscola ’e Zazà', 98);

/* ---------- impostazioni ---------- */
const cfg = Object.assign({ nick: '', who: 'solo', fmt: 2, lv: 1, voice: true, sound: true, nums: false }, store.get('cfg'));
const saveCfg = () => store.set('cfg', cfg);

/* ---------- suoni e voce ---------- */
let AC;
const ac = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch {} return AC; };
function tone(f, d = .1, type = 'sine', v = .08, at = 0) { if (!cfg.sound || !AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); }
function swish(at = 0) { if (!cfg.sound || !AC) return; const n = AC.sampleRate * .09, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1900; g.gain.value = .35; s.connect(f).connect(g).connect(AC.destination); s.start(AC.currentTime + at); }
const sfx = { card: () => { swish(); tone(130, .07, 'sine', .14, .05); }, deal: () => { for (let i = 0; i < 6; i++) swish(i * .11); }, mine: () => [660, 880].forEach((f, i) => tone(f, .12, 'triangle', .06, i * .08)), take: () => [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .08, i * .07)), lose: () => [330, 247].forEach((f, i) => tone(f, .22, 'triangle', .07, i * .14)), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .28, 'triangle', .1, i * .1)), blip: () => tone(520 + Math.random() * 420, .045, 'triangle', .04), tick: () => tone(1500, .02, 'square', .02) };

const TTS = window.speechSynthesis; let itVoice = null;
const findVoice = () => { const v = TTS.getVoices().filter(v => /^it/i.test(v.lang)); itVoice = v.find(x => /google/i.test(x.name)) || v.find(x => /female|alice|elsa|federica|isabella/i.test(x.name)) || v[0] || null; };
if (TTS) { findVoice(); TTS.onvoiceschanged = findVoice; }
let unlocked = false;
addEventListener('pointerdown', () => { unlocked = true; ac(); }, { capture: true });
function speak(txt, el) {
  if (!TTS || !cfg.voice || !unlocked || !itVoice || document.hidden) return false;
  TTS.cancel(); document.querySelectorAll('.host.talk').forEach(e => e.classList.remove('talk'));
  const u = new SpeechSynthesisUtterance(txt.replace(/[’']/g, '').replace(/…/g, ', '));
  u.lang = 'it-IT'; u.voice = itVoice; u.pitch = 1.75; u.rate = 1.12;
  u.onstart = () => el.classList.add('talk'); u.onend = u.onerror = () => el.classList.remove('talk');
  TTS.speak(u); return true;
}
const L = Frasi;
// Pesca da un sacchetto mescolato: una frase torna solo quando sono uscite tutte le altre
const bags = new Map();
function line(list) {
  let b = bags.get(list); if (!b) bags.set(list, b = { left: [], last: '' });
  if (!b.left.length) { b.left = list.slice(); for (let i = b.left.length - 1; i > 0; i--) { const j = E.randInt(i + 1); [b.left[i], b.left[j]] = [b.left[j], b.left[i]]; } if (b.left.length > 1 && b.left.at(-1) === b.last) b.left.reverse(); }
  return b.last = b.left.pop();
}
const SIGNS = ['Tengo l’asso di briscola', 'Tengo il tre di briscola', 'Ho una briscola', 'Metti il carico!', 'Prendila tu', 'Vado liscio', 'Non ho niente', 'Bravo!'];
const TAUNT = ['Bella mossa!', 'Ahi ahi…', 'Muoviti!', 'Che fortuna!', 'Ci sto pensando', 'Bravo!'];

// Fa dire una frase a un personaggio: fumetto + voce (o versetti se manca la voce italiana)
function talk(host, bub, txt, keep) {
  const k = bub.k = (bub.k || 0) + 1; clearTimeout(bub.t);
  bub.classList.remove('off', 'pop'); void bub.offsetWidth; bub.classList.add('pop'); bub.textContent = txt;
  if (!speak(txt, host)) { host.classList.add('talk'); let i = 0; const iv = setInterval(() => { if (k !== bub.k || ++i > Math.min(14, txt.length / 3)) { clearInterval(iv); if (k === bub.k) host.classList.remove('talk'); return; } sfx.blip(); }, 75); }
  if (!keep) bub.t = setTimeout(() => bub.classList.add('off'), 2600 + txt.length * 55);
}
const mood = (el, m, ms) => { if (!el) return; el.dataset.m = m; clearTimeout(el.mt); if (ms) el.mt = setTimeout(() => el.dataset.m = 'idle', ms); };
setInterval(() => { const h = document.querySelectorAll('.host'); if (!h.length) return; const e = pick([...h]); e.classList.add('blink'); setTimeout(() => e.classList.remove('blink'), 130); }, 1700);
for (const id of ['heroHost', 'lobbyHost', 'endHost']) $('#' + id).innerHTML = Art.jelly('zaza', id === 'endHost' ? undefined : 31); // il due di bastoni in mano

/* ---------- schermate ---------- */
function show(id) { for (const s of ['home', 'lobby', 'table']) $('#' + s).hidden = s !== id; document.body.classList.toggle('playing', id === 'table'); scrollTo(0, 0); }
let invite = null;
function readInvite() { const h = location.hash.slice(1); if (Net.validSecret(h)) invite = h; }
function drawHome() {
  $('#nick').value = cfg.nick;
  for (const n of ['who', 'fmt', 'lv']) document.querySelector(`[name=${n}][value="${cfg[n]}"]`).checked = true;
  const net = cfg.who === 'net', s = store.get('match');
  $('#fmtHint').textContent = cfg.fmt == 2 ? (net ? 'Tu contro il tuo amico. Zazà dà le carte e commenta.' : 'Tu contro Zazà.') : net ? 'Tu e il tuo amico contro Zazà e sua cugina Zizì.' : 'Tu e Totore contro Zazà e sua cugina Zizì.';
  $('#lvHint').textContent = ['Ogni tanto gioca a caso.', 'Gioca con buon senso.', 'Conta le carte uscite e ragiona sulle mani possibili.'][cfg.lv];
  $('#lvBox').hidden = net && cfg.fmt == 2;
  $('#go').textContent = invite ? 'Entra nella partita' : net ? 'Crea l’invito' : 'Dai le carte';
  $('#opts').hidden = !!invite; $('#inviteBox').hidden = $('#noInvite').hidden = !invite;
  $('#resumeBox').hidden = !(s && !invite && Date.now() - s.at < 3 * 36e5 && !(s.role === 'h' && expired(s.M)));
  $('#previewNote').hidden = !(PREVIEW && (net || invite)); $('#go').disabled = PREVIEW && (net || !!invite);
}
$('#setup').addEventListener('change', e => { const t = e.target; if (t.name) { cfg[t.name] = t.name === 'who' ? t.value : +t.value; saveCfg(); drawHome(); } });
$('#nick').addEventListener('input', e => { cfg.nick = e.target.value.trim(); saveCfg(); });
$('#setup').addEventListener('submit', e => { e.preventDefault(); ac(); if (invite) joinRoom(invite); else if (cfg.who === 'net') hostRoom(); else startLocal(); });
$('#noInvite').onclick = () => { invite = null; history.replaceState(null, '', location.pathname + location.search); drawHome(); };
$('#heroHost').onclick = () => { mood($('#heroHost'), 'bonus', 900); talk($('#heroHost'), $('#heroSay'), line(L.poke), true); };
const myName = () => cfg.nick || (role === 'g' ? 'Amico' : 'Tu');

/* ---------- partita: lato arbitro ---------- */
let role = 'l';            // l = locale, h = arbitro in rete, g = ospite
let M = null;              // partita completa (solo arbitro)
let V = null;              // ciò che vedo io (tutti)
let room = null, peerSeen = 0, timer = 0;
const kinds = (n, net) => n === 2 ? ['h', net ? 'h' : 'zaza'] : ['h', 'zaza', net ? 'h' : 'totore', 'zizi'];
const BOTNAME = { zaza: 'Zazà', zizi: 'Zizì', totore: 'Totore' };
const INVITE = 36e5, NOREPLY = 20000; // l'invito vale 1 ora; dopo 20 secondi di silenzio avviso l'ospite
const expired = m => !m.G && Date.now() - (m.born || 0) > INVITE;
function newMatch(n, net, lv) {
  const k = kinds(n, net);
  M = { n, net, lv, kinds: k, names: k.map(x => BOTNAME[x] || ''), wins: [0, 0], born: Date.now(), g: Date.now(), v: 0, first: E.randInt(n), G: null };
  M.names[0] = cfg.nick || 'Giocatore 1';
}
function deal() {
  M.G = E.newGame(M.n, M.first); M.first = (M.first + 1) % M.n;
  M.g = Math.max(Date.now(), M.g + 1); M.v = 0; M.dealing = true; M.auto = null; $('#end').close();
  push(); clearTimeout(timer); timer = setTimeout(() => { M.dealing = false; push(); step(); }, calm ? 300 : 1900);
}
// Vista per un posto: mai mazzo, mani altrui o punteggio in corso
function viewFor(seat) {
  const G = M.G, over = G.phase === 'over';
  return { g: M.g, v: M.v, n: M.n, me: seat, kinds: M.kinds, names: M.names, phase: M.dealing ? 'deal' : G.phase, turn: G.turn, hand: G.hands[seat], counts: G.hands.map(h => h.length), table: G.table, win: G.win, trump: G.trump, deck: G.deck.length, trick: G.trick, pts: over ? G.piles : null, wins: over ? M.wins : null, left: Math.max(0, M.left ?? TURN), auto: M.auto || null };
}
const guestSeat = () => M.n === 2 ? 1 : 2;
function push() {
  const k = `${M.g}-${M.G.trick}-${M.G.table.length}-${!!M.dealing}`;
  if (k !== M.clock) { M.clock = k; M.left = TURN; } // nuova mossa: si riparte da 45 secondi
  M.v++; store.set('match', { at: Date.now(), role, M, secret: room?.secret, net: room?.state });
  update(viewFor(0)); if (role === 'h') room?.send({ k: 'view', view: viewFor(guestSeat()) });
}
/* ---------- timer: lo tiene l'arbitro, l'ospite lo mostra ---------- */
const TURN = 45000, HURRY = 10000;
const lost = () => !!room && (!room.online || !peerSeen || Date.now() - peerSeen > 11000);
const human = w => w.phase === 'play' && w.turn >= 0 && w.kinds[w.turn] === 'h';
// Il tempo si ferma se l'altro è scollegato e, da soli, con un menu aperto o l'app in secondo piano
const paused = () => role === 'l' ? document.hidden || !!document.querySelector('dialog[open]') : lost();
let clockAt = Date.now(), guestLeft = TURN, lastSec = 0;
setInterval(() => {
  const now = Date.now(), dt = Math.min(1000, now - clockAt); clockAt = now; // se il telefono dorme il tempo non corre
  if (!V || $('#table').hidden) return;
  const on = human(V) && !pending, stop = paused();
  if (role === 'g') { if (!stop) guestLeft = Math.max(0, guestLeft - dt); }
  else if (on && !stop && !M.dealing) { M.left -= dt; if (M.left <= (V.turn === V.me ? 0 : -1500)) { autoPlay(); return; } } // un margine per la mossa dell'amico già in viaggio
  drawClock(on, Math.max(0, role === 'g' ? guestLeft : M.left), stop);
}, 250);
function autoPlay() {
  const G = M.G, s = G.turn, c = E.bot(G, s, 1);
  if (!E.play(G, s, c)) return; M.auto = { s, t: G.trick, i: G.table.length }; push(); step();
}
function drawClock(on, left, stop) {
  const c = $('#clock'), sec = Math.ceil(left / 1000), mine = V.turn === V.me; c.hidden = !on; if (!on) { lastSec = 0; return; }
  c.classList.toggle('low', left <= HURRY && !stop); c.classList.toggle('stop', stop); c.firstElementChild.firstElementChild.style.width = left / TURN * 100 + '%'; c.lastElementChild.textContent = stop ? 'pausa' : sec;
  if (sec !== lastSec) { if (mine && !stop && sec <= 10 && sec > 0) { sfx.tick(); if (sec === 10 && lastSec === 11) say(L.hurry); } lastSec = sec; }
}

function step() {
  clearTimeout(timer); const G = M.G; if (M.dealing) return;
  if (G.phase === 'resolve') timer = setTimeout(() => {
    E.collect(G);
    if (G.phase === 'over') { store.set('match', null); if (G.piles[0] !== G.piles[1]) M.wins[G.piles[0] > G.piles[1] ? 0 : 1]++; }
    push(); step();
  }, 1900);
  else if (G.phase === 'play' && M.kinds[G.turn] !== 'h') timer = setTimeout(() => { E.play(G, G.turn, E.bot(G, G.turn, M.lv)); push(); step(); }, 900 + Math.random() * 700);
}
function move(seat, c, trick) { if (!M || M.dealing || trick !== M.G.trick) return; if (E.play(M.G, seat, c)) { push(); step(); } }
function startLocal() { role = 'l'; newMatch(cfg.fmt, false, cfg.lv); openTable(); deal(); }

/* ---------- partita: rete ---------- */
let beat = 0, lock = null;
async function openRoom(secret, r, onMsg, saved) {
  role = r; room?.close(); peerSeen = 0;
  const me = room = new Net.Room({ secret, role: r, saved, on: {
    msg: m => { if (room === me) onMsg(m); },
    status: () => { if (room === me) netStatus(); },
    peer: () => { if (room !== me) return; if (r === 'g') store.set('guest', { at: Date.now(), secret, net: me.state }); heartbeat(); },
    full: () => { if (room === me) quit('Il posto è già preso. Se eri tu, fatti mandare un nuovo invito.'); }
  } });
  clearInterval(beat); beat = setInterval(heartbeat, 3500);
  try { await me.open(); if (room !== me) return; if (r === 'h' && !M.G) store.set('match', { at: Date.now(), role, M, secret, net: me.state }); heartbeat(); } catch { if (room === me) lobbyMsg('Non riesco a caricare il collegamento. Controlla la rete e riprova.'); }
  try { lock = await navigator.wakeLock?.request('screen'); } catch {}
}
function heartbeat() {
  if (!room || checkExpired()) return;
  room.tick();
  if (role === 'g') room.send({ k: 'hi', name: cfg.nick || 'Amico' });
  else if (M?.G) room.send({ k: 'view', view: viewFor(guestSeat()) });
  netStatus();
}
function checkExpired() {
  if (role !== 'h' || !M || !expired(M)) return false;
  room?.send({ k: 'bye' }); quit('L’invito è scaduto dopo un’ora. Creane uno nuovo!'); return true;
}
let waitFrom = 0; // da quando l'ospite aspetta, a collegamento attivo
function netStatus() {
  if (!room) return; const bar = $('#netbar'), away = peerSeen && Date.now() - peerSeen > 11000;
  const other = V ? V.names[V.n === 2 ? 1 - V.me : (V.me + 2) % 4] : 'l’amico';
  bar.hidden = room.online && !away; bar.textContent = !room.online ? 'Collegamento perso, riprovo…' : `${other} si è allontanato, aspetto che torni…`;
  if ($('#lobby').hidden) return;
  if (!room.online) lobbyMsg('Mi collego…'); else if (role === 'h') lobbyMsg('Collegato. Aspetto il tuo amico…', true); else {
    waitFrom ||= Date.now();
    if (Date.now() - waitFrom < NOREPLY) return lobbyMsg('Collegato. Aspetto chi ti ha invitato…', true);
    if ($('#lateBox').hidden) { $('#lateBox').hidden = false; talk($('#lobbyHost'), $('#lobbySay'), line(L.noreply), true); }
    lobbyMsg('Continuo ad aspettare: se torna, si comincia.');
  }
}
function lobbyMsg(t, ok) { const s = $('#lobbyStatus'); s.textContent = t; s.classList.toggle('ok', !!ok); }
const clean = (s, n = 14) => String(s ?? '').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n);
function lobbyFor(r) {
  const h = r === 'h'; waitFrom = 0; $('#shareBox').hidden = !h; $('#guestLead').hidden = h; $('#lateBox').hidden = true;
  setTitle($('#lobbyTitle'), h ? 'Chiama l’amico' : 'Toc toc!', h ? 98 : 112); $('#lobbyBack').textContent = h ? 'Annulla' : 'Inizia una nuova partita'; $('#lobbyBack').className = h ? 'link' : 'ghost wide';
}
function hostRoom(secret, saved) {
  if (!secret) newMatch(cfg.fmt, true, cfg.lv);
  const s = secret || Net.newSecret(), url = location.origin + location.pathname + location.search + '#' + s;
  if (!M.G) { $('#link').value = url; lobbyFor('h'); show('lobby'); lobbyMsg('Mi collego…'); talk($('#lobbyHost'), $('#lobbySay'), line(L.wait), true); }
  openRoom(s, 'h', onHost, saved);
}
function onHost(m) {
  if (checkExpired()) return;
  peerSeen = Date.now();
  if (m.k === 'hi') {
    M.names[guestSeat()] = clean(m.name) || 'Amico';
    if (!M.G) { sfx.mine(); openTable(); deal(); }
    netStatus(); return;
  }
  if (!M.G) return;
  if (m.k === 'play' && m.g === M.g) move(guestSeat(), m.c, m.t);
  else if (m.k === 'say') showSign(guestSeat(), m.x);
  else if (m.k === 'again' && m.g === M.g && M.G?.phase === 'over') deal();
  else if (m.k === 'bye') quit('Il tuo amico ha lasciato la partita.');
}
function joinRoom(secret) {
  V = M = null; lobbyFor('g'); show('lobby'); lobbyMsg('Mi collego…'); talk($('#lobbyHost'), $('#lobbySay'), line(L.joining), true);
  const s = store.get('guest'); openRoom(secret, 'g', onGuest, s?.secret === secret && Date.now() - s.at < 12 * 36e5 ? s.net : null);
}
let pending = null;
function onGuest(m) {
  peerSeen = Date.now();
  if (m.k === 'view' && okView(m.view)) {
    const w = m.view; if (V && (w.g < V.g || (w.g === V.g && w.v < V.v))) return;
    if ($('#table').hidden) openTable();
    if (V && w.g !== V.g) { $('#end').close(); pending = null; }
    guestLeft = w.left;
    if (pending && (w.trick !== pending.t || w.turn !== w.me || !w.hand.includes(pending.c))) pending = null; // arrivata, oppure tempo scaduto
    if (pending) room.send(pending); // la mossa si era persa: la rimando
    else if (!V || w.v !== V.v || w.g !== V.g) update(w);
  } else if (m.k === 'say') showSign(0, m.x);
  else if (m.k === 'bye') quit('Il tuo amico ha chiuso la partita.');
  netStatus();
}
// I dati dalla rete si controllano sempre, anche se cifrati
const isCard = c => Number.isInteger(c) && c >= 0 && c < 40, isSeat = (s, n) => Number.isInteger(s) && s >= -1 && s < n;
function okView(w) {
  try {
    const nums = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
    const ok = [2, 4].includes(w.n) && w.me === w.n / 2 && w.hand.length <= 3 && w.hand.every(isCard) && w.table.length <= w.n && w.table.every(x => isCard(x.c) && isSeat(x.s, w.n)) && isCard(w.trump) && isSeat(w.turn, w.n) && isSeat(w.win, w.n) && w.counts.length === w.n && w.counts.every(x => x >= 0 && x <= 3) && w.deck >= 0 && w.deck <= 40 && w.kinds.length === w.n && w.kinds.every(k => ['h', 'zaza', 'zizi', 'totore'].includes(k)) && ['deal', 'play', 'resolve', 'over'].includes(w.phase) && [w.g, w.v, w.trick, w.left].every(Number.isFinite) && w.left <= TURN && (!w.auto || (isSeat(w.auto.s, w.n) && Number.isFinite(w.auto.t) && Number.isFinite(w.auto.i))) && (w.phase !== 'over' || (nums(w.pts) && nums(w.wins)));
    if (ok) w.names = w.kinds.map((_, i) => clean(w.names[i]) || 'Amico');
    return ok;
  } catch { return false; }
}
document.addEventListener('visibilitychange', async () => { if (document.hidden) { TTS?.cancel(); return; } if (room) { room.wake(); heartbeat(); try { lock = await navigator.wakeLock?.request('screen'); } catch {} } });
addEventListener('online', () => room?.wake());

function quit(msg) {
  clearTimeout(timer); clearInterval(beat); clearTimeout(idleT); TTS?.cancel(); room?.close(); room = null; store.set('guest', null); M = V = null; pending = null; role = 'l';
  lock?.release?.().catch(() => {}); lock = null; store.set('match', null); invite = null;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('#netbar').hidden = true;
  show('home'); drawHome(); talk($('#heroHost'), $('#heroSay'), msg || line(L.greet), true);
}
const leave = () => { room?.send({ k: 'bye' }); quit(); };

$('#share').onclick = async () => { const url = $('#link').value; try { if (!navigator.share) throw 0; await navigator.share({ title: 'Briscola ’e Zazà', text: 'Ce facimmo na briscola? Entra da qui:', url }); } catch (e) { if (e?.name !== 'AbortError') copy(); } };
async function copy() { const i = $('#link'); try { await navigator.clipboard.writeText(i.value); $('#copy').textContent = 'Copiato'; setTimeout(() => $('#copy').textContent = 'Copia', 1800); } catch { i.focus(); i.select(); } }
$('#copy').onclick = copy; $('#lobbyBack').onclick = leave;
$('#resume').onclick = () => { const s = store.get('match'); if (!s) return drawHome(); M = s.M; role = s.role; if (!M.G) return hostRoom(s.secret, s.net); M.dealing = false; M.v += 5; V = null; openTable(); if (role === 'h') hostRoom(s.secret, s.net); push(); step(); };

/* ---------- tavolo ---------- */
const board = $('#board'), nodes = new Map(); let who = [], zaza = null, bub = null, sign = null, geo = null;
function openTable() { show('table'); board.innerHTML = ''; nodes.clear(); who = []; V = null; $('#signs').hidden = true; }
const rel = s => (s - V.me + V.n) % V.n; // 0 = io; si gira in senso antiorario, quindi 1 sta a destra
function measure() {
  const W = board.clientWidth, H = board.clientHeight, cw = Math.min(W * .19, H * .104, 104), ch = cw * 1.6, hand = 1.36;
  const size = Math.min(W * .3, H * .15, 130), four = V.n === 4, sit = w => H * .28 - w * .406 + 7;
  const seated = k => V.kinds[k] !== 'h', top = [W * .23, seated(four ? (V.me + 2) % 4 : 1 - V.me) ? sit(size) : H * .175];
  const spot = four ? [[W / 2, H + 60], [W * .87, H * .325], top, [W * .13, H * .388]] : [[W / 2, H + 60], top];
  const slots = four ? [[W / 2, H * .6], [W / 2 + cw * .95, H * .515], [W / 2, H * .43], [W / 2 - cw * .95, H * .515]] : [[W / 2 + cw * .62, H * .5], [W / 2 - cw * .62, H * .46]];
  geo = { W, H, cw, ch, hand, spot, slots, deck: [cw * .78, H * (four ? .655 : .665)], myY: H - ch * hand / 2 - 14, size, dealer: sit(size * .82) };
}
function buildWho() {
  board.querySelectorAll('.who,.bubble,.cnt').forEach(e => e.remove()); who = []; zaza = null;
  const { spot, W, H, size } = geo;
  const mk = (kind, name, x, y, w) => { const d = document.createElement('div'); d.className = 'who'; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px`;
    let h; if (kind === 'h') { h = document.createElement('div'); h.className = 'coinface'; h.textContent = (name[0] || '?').toUpperCase(); } else { h = document.createElement('button'); h.className = 'host'; h.dataset.m = 'idle'; h.innerHTML = Art.jelly(kind); h.setAttribute('aria-label', name); h.onclick = () => { if (kind === 'zaza') { mood(h, 'bonus', 900); say(L.poke); } else mood(h, 'win', 900); }; }
    const s = document.createElement('span'); s.className = 'nm'; s.textContent = name; d.append(h, s); board.append(d); if (kind === 'zaza') zaza = h; return d; };
  V.kinds.forEach((k, s) => { const r = rel(s); if (r) who[s] = mk(k, V.names[s], ...spot[r], V.n === 4 && r !== 2 ? size * .74 : size); });
  const dealer = !zaza; if (dealer) mk('zaza', 'Zazà', W * .84, geo.dealer, size * .82);
  const zy = dealer ? geo.dealer : H * .325;
  const side = V.n === 4 || dealer;
  bub = document.createElement('div'); bub.className = 'bubble off ' + (side ? 'down' : 'left'); bub.style.cssText = side ? `right:10px;bottom:${H - zy + size * (dealer ? .5 : .52)}px;max-width:${W * .5}px` : `left:${W * .23 + size * .64}px;top:${H * .13}px;max-width:${W * .73 - size * .64}px`;
  sign = document.createElement('div'); sign.className = 'bubble sign off left'; sign.style.cssText = `left:${W * .24 + size * .5}px;top:${H * .235}px;max-width:${W * .42}px`;
  const cnt = document.createElement('div'); cnt.className = 'cnt'; cnt.id = 'cnt'; board.append(bub, sign, cnt);
  $('#turn').style.top = geo.myY - geo.ch * geo.hand / 2 - 52 + 'px'; $('#clock').style.top = geo.myY - geo.ch * geo.hand / 2 - 24 + 'px';
  const b = $('#signBtn'); b.hidden = !room; b.style.bottom = $('#signs').style.bottom = H - (geo.myY - geo.ch * geo.hand / 2) + 44 + 'px';
  b.textContent = V.n === 4 ? 'Fai un segno' : 'Di’ qualcosa';
}
let saidAt = 0;
// force: frase importante, interrompe. Altrimenti Zazà parla solo se tace da un po'
function say(list, name = '', force = true) {
  if (!zaza || (!force && Date.now() - saidAt < 5000)) return;
  saidAt = Date.now(); talk(zaza, bub, line(list).replace('{n}', () => name || 'Chillo'));
}
const maybe = (p, list, name) => { if (Math.random() < p) say(list, name, false); };
function place(key, card, x, y, o = {}) {
  let e = nodes.get(key); const { cw } = geo, t = (x, y, r, s) => `translate(${x - cw / 2}px,${y - cw * .8}px) rotate(${r}deg) scale(${s})`;
  if (!e) {
    e = document.createElement(o.mine ? 'button' : 'div'); e.className = 'k'; e.innerHTML = card === null ? Art.back : Art.face(card);
    e.style.width = cw + 'px'; const f = o.from || geo.deck; e.style.transform = t(f[0], f[1], o.fr || 0, o.fs || .8); board.append(e); nodes.set(key, e);
    if (o.delay) e.style.transitionDelay = o.delay + 'ms'; void e.offsetWidth;
  } else e.style.transitionDelay = '0ms';
  // una carta giocata passa da bottone a semplice figura
  if (e.tagName === 'BUTTON' && !o.mine) { e.disabled = true; e.onclick = null; }
  e.style.width = cw + 'px'; e.style.zIndex = o.z || 5; e.style.transform = t(x, y, o.r || 0, o.s || 1); e.classList.toggle('mine', !!o.mine); e.classList.toggle('on', !!o.on); e.classList.toggle('win', !!o.win); e.used = true;
  if (o.mine) { e.setAttribute('aria-label', E.name(card)); e.setAttribute('aria-disabled', !o.on); e.onclick = o.on ? () => playMine(card) : null; }
}
function draw(prev) {
  const { W, H, cw, ch, hand, spot, slots, deck, myY } = geo, first = !prev || prev.g !== V.g;
  for (const e of nodes.values()) e.used = false;
  // mazzo e briscola scoperta sotto
  if (V.deck) { place('c' + V.trump, V.trump, deck[0] + cw * .5, deck[1], { r: 90, z: 3, fr: 90, fs: 1 }); for (let i = 0; i < Math.min(3, V.deck - 1); i++) place('d' + i, null, deck[0] - i * 1.5, deck[1] - i * 2, { z: 4 + i, fs: 1 }); }
  const c = $('#cnt'); c.textContent = V.deck ? `${V.deck} nel mazzo` : ''; c.style.left = deck[0] + 8 + 'px'; c.style.top = deck[1] - ch / 2 - 27 + 'px';
  // la mia mano
  const myTurn = V.phase === 'play' && V.turn === V.me && !pending, gap = Math.min(cw * hand * 1.04, (W - 20) / 3);
  const mine = V.hand.filter(x => x !== pending?.c);
  mine.forEach((k, i) => { const o = i - (mine.length - 1) / 2; place('c' + k, k, W / 2 + o * gap, myY + Math.abs(o) * 5, { mine: true, on: myTurn, r: o * 4, s: hand, z: 20 + i, delay: first ? i * 260 : 160 }); });
  // mani coperte degli altri
  V.counts.forEach((n, s) => { const r = rel(s); if (!r) return; const [x, y] = spot[r], sz = .5, side = r === 2 && V.n === 4 || V.n === 2, oy = side ? H * .28 + cw * .42 : y + geo.size * .76, edge = side ? x + geo.size * .92 : Math.max(cw * .6, Math.min(W - cw * .6, x)); for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; place(`b${s}-${i}`, null, edge + o * cw * .3, oy, { r: o * 10, s: sz, z: 8 + i, delay: first ? 120 + i * 260 : 160 }); } });
  // carte in tavola
  V.table.forEach(({ s, c }, i) => { const r = rel(s), [x, y] = slots[r]; place('c' + c, c, x, y, { r: [2, 7, -3, -7][r], s: 1.08, z: 30 + i, from: [spot[r][0], Math.min(H, spot[r][1] + geo.size * .5)], fs: .5, win: V.phase === 'resolve' && V.win === s }); });
  if (pending) place('c' + pending.c, pending.c, ...slots[0], { s: 1.08, z: 34 });
  // le carte che spariscono vanno a chi ha preso
  const w = prev && prev.phase === 'resolve' ? rel(prev.win) : -1;
  for (const [k, e] of nodes) if (!e.used) { nodes.delete(k); if (k[0] === 'c' && w >= 0) { const [x, y] = spot[w]; e.style.transitionDelay = '0ms'; e.style.transform = `translate(${x - cw / 2}px,${y - ch / 2}px) rotate(${w * 40}deg) scale(.35)`; e.style.opacity = 0; setTimeout(() => e.remove(), 520); } else e.remove(); }
  // indicatori
  who.forEach((d, s) => d?.classList.toggle('act', V.phase === 'play' && V.turn === s));
  const T = $('#turn'); T.classList.toggle('me', myTurn); T.textContent = V.phase === 'deal' ? 'Zazà dà le carte' : V.phase === 'resolve' ? (V.win === V.me ? 'Prendi tu' : V.n === 4 && rel(V.win) === 2 ? `Prende ${V.names[V.win]}, il tuo compagno` : `Prende ${V.names[V.win]}`) : myTurn ? 'Tocca a te' : V.phase === 'play' && V.turn !== V.me ? `Tocca a ${V.names[V.turn]}` : '';
  $('#trumpTag').innerHTML = Art.pip(E.suit(V.trump)) + E.SUITS[E.suit(V.trump)][0].toUpperCase() + E.SUITS[E.suit(V.trump)].slice(1);
}
function update(w) {
  const prev = V; V = w; if (!prev || prev.g !== V.g) { board.innerHTML = ''; nodes.clear(); measure(); buildWho(); }
  else if (prev.names.join() !== V.names.join()) buildWho();
  draw(prev); react(prev);
}
addEventListener('resize', () => { if (!V || $('#table').hidden) return; board.innerHTML = ''; nodes.clear(); measure(); buildWho(); draw(V); });
function playMine(c) {
  if (!V || V.phase !== 'play' || V.turn !== V.me || pending) return;
  if (role === 'g') { pending = { k: 'play', g: V.g, t: V.trick, c }; room.send(pending); sfx.card(); draw(V); } else move(0, c, V.trick);
}

/* ---------- Zazà commenta ---------- */
let idleT = 0, streak = { s: -1, n: 0 };
const cardLine = c => { const r = c % 10, tr = E.suit(c) === E.suit(V.trump); return tr && E.pts(c) >= 10 ? [1, L.bigTrump] : r === 0 ? [.8, L.ace] : r === 2 ? [.8, L.three] : tr ? [.35, L.trump] : r === 9 ? [.35, L.king] : r === 8 ? [.35, L.horse] : r === 7 ? [.35, L.jack] : [.08, L.tiny]; };
function react(prev) {
  clearTimeout(idleT); const same = prev && prev.g === V.g;
  const foe = V.kinds.includes('zaza'), mySide = s => s % 2 === V.me % 2, P = a => a.reduce((t, x) => t + E.pts(x.c), 0);
  if (!same) {
    streak = { s: -1, n: 0 };
    if (V.phase === 'deal') { sfx.deal(); zaza.classList.add('push'); setTimeout(() => zaza?.classList.remove('push'), 1500); say(prev ? L.dealNew : L.deal); }
    if (V.phase !== 'over') return;
  }
  if (V.phase === 'over') return finish();
  if (prev?.phase === 'deal' && V.phase === 'play' && Math.random() < .6) setTimeout(() => { if (V) say(L.first[E.SUITS[E.suit(V.trump)]], '', false); }, 2600);
  const played = same && V.table.length > prev.table.length, a = V.auto;
  if (played) sfx.card();
  if (played && a && a.t === V.trick && a.i === V.table.length) say(a.s === V.me ? L.timeout : L.timeoutOther, V.names[a.s]);
  else if (played && V.phase !== 'resolve') maybe(...cardLine(V.table.at(-1).c));
  if (V.phase === 'resolve' && (!same || prev.phase !== 'resolve')) {
    const p = P(V.table), w = V.win, us = mySide(w), mate = us && w !== V.me; setTimeout(() => us ? sfx.take() : p > 3 && sfx.lose(), 350);
    streak = streak.s === w ? { s: w, n: streak.n + 1 } : { s: w, n: 1 };
    if (p >= 10) {
      if (us) { mood(zaza, foe ? 'lose' : 'win', 2400); say(mate && Math.random() < .5 ? L.mate : foe && Math.random() < .6 ? L.robbed : L.takeBig, V.names[w]); }
      else { mood(zaza, foe ? 'win' : 'idle', 2400); say(V.kinds[w] === 'zizi' ? L.zizi : foe ? L.takeFrom : L.loseBig, V.names[w]); }
    } else if (streak.n >= 3 && w === V.me) maybe(.6, L.streak);
    else maybe(.3, p ? L.middle : L.small);
  }
  if (same && prev.deck && !V.deck) say(L.lastDraw);
  else if (same && prev.deck > 20 && V.deck <= 20 && V.deck) maybe(.8, L.half);
  else if (same && prev.phase === 'resolve' && V.phase === 'play' && V.hand.length === 1 && !V.deck) maybe(.8, L.lastCard);
  if (foe && zaza && V.phase === 'play' && V.kinds[V.turn] === 'zaza') mood(zaza, 'think'); else if (zaza?.dataset.m === 'think') mood(zaza, 'idle');
  if (V.phase === 'play' && V.turn === V.me) { if (same && prev.turn !== V.me) { sfx.mine(); if (document.visibilityState === 'visible' && room) navigator.vibrate?.(40); } idleT = setTimeout(() => { if (!paused()) say(L.idle); }, 18000); }
}
function finish() {
  const t = V.me % 2, a = V.pts[t], b = V.pts[1 - t], res = a > b ? 'win' : a < b ? 'lose' : 'draw', foe = V.kinds.includes('zaza');
  const side = k => V.names.filter((_, s) => s % 2 === k).join(' e '); const mine = V.n === 2 ? 'Tu' : 'Tu e ' + V.names[(V.me + 2) % 4];
  $('#endTitle').textContent = 'Zazà conta i punti…'; $('#endSay').textContent = ''; $('#nA').textContent = mine; $('#nB').textContent = side(1 - t); $('#pA').textContent = $('#pB').textContent = '0'; $('#barA').style.width = '50%';
  $('#tally').textContent = `Partite vinte: ${mine} ${V.wins[t]}, ${side(1 - t)} ${V.wins[1 - t]}`; $('#tally').style.visibility = 'hidden'; $('#again').disabled = true; $('#again').textContent = 'Rivincita';
  const dlg = $('#end'), h = $('#endHost'), g = V.g; mood(h, 'think'); if (!dlg.open) dlg.showModal();
  const t0 = performance.now(), D = calm ? 1 : 2600; let last = 0;
  const tick = now => { if (!V || V.g !== g || !dlg.open) return; const k = Math.min(1, Math.max(0, (now - t0) / D)), x = Math.round(a * k), y = Math.round(b * k);
    if (x + y > last + 4) { last = x + y; sfx.tick(); } $('#pA').textContent = x; $('#pB').textContent = y; if (x + y) $('#barA').style.width = x / (x + y) * 100 + '%';
    if (k < 1) return requestAnimationFrame(tick);
    $('#endTitle').textContent = { win: 'Hai vinto!', lose: 'Hai perso', draw: 'Pari e patta' }[res]; $('#tally').style.visibility = ''; $('#again').disabled = false;
    if (V.n === 4 && res !== 'draw') $('#endTitle').textContent = res === 'win' ? 'Avete vinto!' : 'Avete perso';
    const text = line(res === 'draw' ? L.draw : foe ? (res === 'win' ? (Math.random() < .6 ? L.poorMe : L.win) : L.proudMe) : L[res]);
    $('#endSay').textContent = text; mood(h, res === 'draw' ? 'bonus' : (res === 'win') === !foe ? 'big' : foe && res === 'lose' ? 'big' : 'lose'); speak(text, h);
    if (res === 'win') { sfx.win(); confetti(); } else sfx.lose(); };
  requestAnimationFrame(tick);
}
$('#again').onclick = () => { if (role === 'g') { room.send({ k: 'again', g: V.g }); $('#again').disabled = true; $('#again').textContent = 'Arriva la rivincita…'; setTimeout(() => { if ($('#end').open) { $('#again').disabled = false; $('#again').textContent = 'Rivincita'; } }, 5000); } else deal(); };
$('#endLeave').onclick = leave; $('#end').addEventListener('cancel', e => e.preventDefault());

/* ---------- segni tra amici ---------- */
const signList = () => V.n === 4 ? SIGNS : TAUNT;
$('#signBtn').onclick = () => { const b = $('#signs'); if (b.hidden) b.innerHTML = signList().map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); b.hidden = !b.hidden; $('#signBtn').setAttribute('aria-expanded', !b.hidden); };
$('#signs').onclick = e => { const i = e.target.dataset?.i; if (i === undefined) return; room?.send({ k: 'say', x: +i }); $('#signs').hidden = true; $('#signBtn').setAttribute('aria-expanded', false); $('#signBtn').textContent = 'Inviato'; setTimeout(() => $('#signBtn').textContent = V?.n === 4 ? 'Fai un segno' : 'Di’ qualcosa', 1500); };
function showSign(seat, i) { if (!V || !sign || !signList()[i]) return; sign.textContent = signList()[i]; sign.classList.remove('off', 'pop'); void sign.offsetWidth; sign.classList.add('pop'); sfx.mine(); clearTimeout(sign.t); sign.t = setTimeout(() => sign.classList.add('off'), 4500); }

/* ---------- menu ---------- */
const audioLabels = () => { $('#voiceBtn').textContent = `Voce di Zazà: ${cfg.voice ? 'accesa' : 'spenta'}`; $('#soundBtn').textContent = `Suoni: ${cfg.sound ? 'accesi' : 'spenti'}`; };
$('#menuBtn').onclick = () => { audioLabels(); $('#linkInfo').hidden = !room; if (room) $('#linkInfo').textContent = room.direct ? 'Collegamento diretto tra i telefoni, cifrato.' : room.relay ? 'Collegamento tramite relay, cifrato.' : 'Collegamento perso, riprovo…'; $('#menu').showModal(); };
const showNums = () => { document.body.classList.toggle('nums', cfg.nums); $('#numBtn').textContent = `Numeri sulle carte: ${cfg.nums ? 'sì' : 'no'}`; };
$('#numBtn').onclick = () => { cfg.nums = !cfg.nums; saveCfg(); showNums(); }; showNums();
$('#voiceBtn').onclick = () => { cfg.voice = !cfg.voice; if (!cfg.voice) TTS?.cancel(); saveCfg(); audioLabels(); };
$('#soundBtn').onclick = () => { cfg.sound = !cfg.sound; saveCfg(); audioLabels(); };
$('#rulesBtn').onclick = $('#rulesBtn2').onclick = () => $('#rules').showModal();
$('#leave').onclick = leave;
document.addEventListener('click', e => { if (e.target.dataset?.x === 'close') e.target.closest('dialog').close(); });

/* ---------- coriandoli ---------- */
function confetti() {
  if (calm) return; const cv = $('#fx'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  let p = [...Array(130)].map(() => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 15, vy: -Math.random() * 13 - 3, r: Math.random() * 6, s: 6 + Math.random() * 7, c: pick(['#ffc93c', '#ff4fb0', '#22e3ff', '#fdf3dc', '#3fe0b8']) }));
  const f = () => { c.clearRect(0, 0, cv.width, cv.height); p = p.filter(q => q.y < cv.height + 20); for (const q of p) { q.vy += .32; q.x += q.vx; q.y += q.vy; q.r += .12; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); c.restore(); } if (p.length) requestAnimationFrame(f); }; f();
}

/* ---------- installazione e avvio ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
$('#install').hidden = matchMedia('(display-mode:standalone)').matches;
$('#install').onclick = async () => { if (!deferred) { $('#installHint').hidden = !$('#installHint').hidden; return; } await deferred.prompt(); deferred = null; };
if (!PREVIEW && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
addEventListener('hashchange', () => { readInvite(); if (invite && !$('#home').hidden) drawHome(); });
// passaggio all'altra versione: se c'è un invito lo porta con sé
$('#verLink').hidden = PREVIEW; $('#verLink').onclick = e => { e.preventDefault(); location.href = '../' + (invite ? '#' + invite : ''); };
readInvite(); drawHome();
if (invite) $('#heroSay').textContent = 'Uè, t’hanno sfidato! Scrive ’o nomme e trase.';
}
