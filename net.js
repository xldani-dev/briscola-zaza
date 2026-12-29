/* Collegamento tra i due telefoni.

   1. Presentazione. I telefoni si trovano tramite relay MQTT pubblici (WSS). I primi messaggi sono
      cifrati con la chiave del link, che sta dopo il "#" e non viene mai inviata ai server.
   2. Chiavi nuove. Ognuno crea una coppia di chiavi ECDH P-256 valida solo per questa partita. Da lì
      nascono due chiavi AES-GCM 256, una per direzione. Chi trova il link dopo non legge e non falsifica nulla.
   3. Linea diretta. Se la rete lo permette si apre un canale WebRTC tra i telefoni e le mosse non passano
      più dai relay, che restano di riserva. */
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const STUN = [{ urls: 'stun:stun.cloudflare.com:3478' }]; // dice a ogni telefono il suo indirizzo pubblico, non vede le mosse

const Net = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder(), subtle = crypto.subtle;
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const newSecret = () => b64(random(16));
  const validSecret = s => /^[\w-]{22}$/.test(s || '');
  const EC = { name: 'ECDH', namedCurve: 'P-256' };
  const HELLO = 0, GAME = 1, MAX = 16384;

  let lib;
  const loadLib = () => lib ||= new Promise((ok, no) => {
    if (window.mqtt) return ok();
    const s = document.createElement('script'); s.src = 'mqtt.min.js'; s.onload = ok;
    s.onerror = () => { lib = null; no(new Error('mqtt')); }; document.head.append(s);
  });

  const hkdf = (salt, info) => ({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode(info) });
  const aes = (base, salt, info) => subtle.deriveKey(hkdf(salt, info), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

  async function fromLink(secret) {
    const base = await subtle.importKey('raw', unb64(secret), 'HKDF', false, ['deriveBits', 'deriveKey']), salt = enc.encode('briscola-zaza-v2');
    return { topic: b64(await subtle.deriveBits(hkdf(salt, 'topic'), base, 128)), key: await aes(base, salt, 'presentazione') };
  }
  async function newPair() {
    const p = await subtle.generateKey(EC, true, ['deriveBits']);
    return { priv: await subtle.exportKey('jwk', p.privateKey), pub: b64(await subtle.exportKey('raw', p.publicKey)) };
  }
  // Le chiavi della partita dipendono da link, chiavi temporanee ed entrambe le chiavi pubbliche
  async function gameKeys(secret, priv, hostPub, guestPub, role) {
    const mine = await subtle.importKey('jwk', priv, EC, false, ['deriveBits']);
    const theirs = await subtle.importKey('raw', unb64(role === 'h' ? guestPub : hostPub), EC, false, []);
    const base = await subtle.importKey('raw', await subtle.deriveBits({ name: 'ECDH', public: theirs }, mine, 256), 'HKDF', false, ['deriveKey']);
    const [h, g] = await Promise.all(['h', 'g'].map(from => aes(base, unb64(secret), `partita|${from}|${hostPub}|${guestPub}`)));
    return role === 'h' ? { out: h, in: g } : { out: g, in: h };
  }

  class Room {
    /* on: { msg, status, peer, full }. saved: stato di una partita da riprendere (vedi state) */
    constructor({ secret, role, saved, on }) {
      Object.assign(this, { secret, role, on, pair: saved?.pair || null, peer: saved?.peer || null, keys: null, clients: [], n: 0, seen: new Map(), closed: false, pc: null, dc: null, directAt: 0, relayAt: 0, tries: 0, tryAt: 0, tryId: 0 });
      this.sid = newSecret().slice(0, 8);
      this.other = role === 'h' ? 'g' : 'h';
    }
    get state() { return { pair: this.pair, peer: this.peer }; }
    get secured() { return !!this.keys; }
    get relay() { return this.clients.some(c => c.connected); }
    get direct() { return this.dc?.readyState === 'open' && Date.now() - this.directAt < 9000; }
    get online() { return this.relay || this.direct; }
    status() { if (!this.closed) this.on.status(); }

    async open() {
      const [link] = await Promise.all([fromLink(this.secret), loadLib()]);
      this.pair ||= await newPair(); this.linkKey = link.key;
      if (this.peer) await this.secure(this.peer);
      if (this.closed) return;
      const root = `briscola-zaza/2/${link.topic}/`; this.topic = root + this.role;
      for (const url of RELAYS) {
        const c = window.mqtt.connect(url, { clean: true, keepalive: 25, reconnectPeriod: 2500, connectTimeout: 9000, queueQoSZero: false, clientId: 'bz' + newSecret().slice(0, 14) });
        c.on('connect', () => c.subscribe(root + this.other, () => { this.status(); this.tick(); }));
        for (const e of ['close', 'offline']) c.on(e, () => this.status());
        c.on('error', () => {});
        c.on('message', (_, buf) => this.receive(new Uint8Array(buf), false));
        this.clients.push(c);
      }
    }
    async secure(peer) {
      const [h, g] = this.role === 'h' ? [this.pair.pub, peer] : [peer, this.pair.pub];
      this.keys = await gameKeys(this.secret, this.pair.priv, h, g, this.role); this.peer = peer;
    }

    /* ---- pacchetti: tipo (1 byte), iv (12), testo cifrato ---- */
    async pack(type, key, d) {
      const iv = random(12), ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(type + this.role) }, key, enc.encode(JSON.stringify({ i: this.sid, n: ++this.n, d })));
      const p = new Uint8Array(13 + ct.byteLength); p[0] = type; p.set(iv, 1); p.set(new Uint8Array(ct), 13); return p;
    }
    viaRelay(p) { for (const c of this.clients) if (c.connected) c.publish(this.topic, p); }
    async hello(d) { if (!this.closed && this.linkKey) this.viaRelay(await this.pack(HELLO, this.linkKey, d)); }
    async send(d) {
      if (this.closed || !this.keys) return;
      const p = await this.pack(GAME, this.keys.out, d);
      if (this.dc?.readyState === 'open') try { this.dc.send(p); } catch {}
      if (!this.direct) this.viaRelay(p); // finché la linea diretta risponde, i relay non ricevono nulla
    }
    async receive(p, direct) {
      if (this.closed || p.length < 30 || p.length > MAX) return;
      const type = p[0], key = type === HELLO ? !direct && this.linkKey : type === GAME && this.keys?.in;
      if (!key) return;
      let m;
      try { m = JSON.parse(dec.decode(await subtle.decrypt({ name: 'AES-GCM', iv: p.slice(1, 13), additionalData: enc.encode(type + this.other) }, key, p.slice(13)))); } catch { return; } // non è per noi o è stato manomesso
      if (this.closed || !m || typeof m.d !== 'object' || !m.d || typeof m.i !== 'string' || !Number.isSafeInteger(m.n)) return;
      if (!this.fresh(type + m.i, m.n)) return;
      if (type === HELLO) return this.meet(m.d);
      if (direct) this.directAt = Date.now(); else this.relayAt = Date.now();
      if (m.d.k === 'rtc') return this.signal(m.d);
      this.on.msg(m.d);
    }
    // Scarta doppioni (due relay, linea diretta) e vecchi messaggi ripetuti
    fresh(id, n) {
      let s = this.seen.get(id);
      if (!s) { if (this.seen.size > 40) this.seen.delete(this.seen.keys().next().value); this.seen.set(id, s = { top: 0, got: new Set() }); }
      if (n <= s.top - 200 || s.got.has(n)) return false;
      s.got.add(n); if (n > s.top) s.top = n;
      if (s.got.size > 400) for (const x of s.got) if (x <= s.top - 200) s.got.delete(x);
      return true;
    }

    /* ---- presentazione: il posto è della prima chiave che arriva e non si cambia più ---- */
    async meet(d) {
      if (typeof d.pub !== 'string' || !/^[\w-]{87}$/.test(d.pub)) return;
      if (this.role === 'h') {
        if (this.peer && this.peer !== d.pub) return this.hello({ k: 'full', pub: d.pub });
        if (!this.peer) { this.peer = d.pub; try { await this.secure(d.pub); } catch { this.peer = this.keys = null; return; } this.on.peer(); }
        return this.hello({ k: 'welcome', pub: this.pair.pub, to: d.pub });
      }
      if (this.keys || this.peer) return; // ospite già abbinato: nessuno può più sostituire l'arbitro
      if (d.k === 'full' && d.pub === this.pair.pub) return this.on.full();
      if (d.k === 'welcome' && d.to === this.pair.pub) { this.peer = d.pub; try { await this.secure(d.pub); } catch { this.peer = this.keys = null; return; } this.on.peer(); }
    }
    // Chiamato ogni pochi secondi
    tick() {
      if (this.closed) return;
      if (this.role === 'g' && !this.keys && this.pair) this.hello({ k: 'hello', pub: this.pair.pub });
      const wait = Math.min(120000, 12000 * 2 ** this.tries);
      if (this.role === 'h' && this.keys && !this.direct && Date.now() - this.relayAt < 9000 && Date.now() - this.tryAt > wait) this.call();
      if (this.direct) this.tries = 0;
    }

    /* ---- linea diretta (WebRTC). Offerta e risposta viaggiano già cifrate con le chiavi della partita ---- */
    peerConn() {
      this.pc?.close(); this.dc = null;
      const pc = this.pc = new RTCPeerConnection({ iceServers: STUN });
      pc.onconnectionstatechange = () => { if (pc === this.pc) this.status(); };
      return pc;
    }
    channel(dc) {
      this.dc = dc; dc.binaryType = 'arraybuffer';
      dc.onopen = () => { if (dc === this.dc) { this.send({ k: 'rtc', t: 'ping' }); this.status(); } };
      dc.onclose = () => { if (dc === this.dc) this.status(); };
      dc.onmessage = e => { if (dc === this.dc && e.data instanceof ArrayBuffer) this.receive(new Uint8Array(e.data), true); };
    }
    gathered(pc) { // un solo messaggio con tutti gli indirizzi, al massimo dopo 2,5 secondi
      return new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
    }
    async call() {
      if (!window.RTCPeerConnection) return;
      this.tryAt = Date.now(); this.tries++; const id = this.tryId = Date.now();
      try {
        const pc = this.peerConn(); this.channel(pc.createDataChannel('briscola'));
        await pc.setLocalDescription(await pc.createOffer()); await this.gathered(pc);
        if (pc === this.pc) this.send({ k: 'rtc', t: 'offer', id, sdp: pc.localDescription.sdp });
      } catch {}
    }
    async signal(d) {
      if (d.t === 'ping' || !window.RTCPeerConnection || typeof d.sdp !== 'string') return;
      try {
        if (d.t === 'offer' && this.role === 'g') {
          const pc = this.peerConn(); pc.ondatachannel = e => { if (pc === this.pc) this.channel(e.channel); };
          await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await this.gathered(pc);
          if (pc === this.pc) this.send({ k: 'rtc', t: 'answer', id: d.id, sdp: pc.localDescription.sdp });
        } else if (d.t === 'answer' && this.role === 'h' && d.id === this.tryId && this.pc?.signalingState === 'have-local-offer') await this.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp });
      } catch {}
    }

    // al ritorno da WhatsApp la connessione può essere morta: la riapro subito
    wake() { this.tries = 0; for (const c of this.clients) if (!c.connected) c.reconnect(); }
    close() { this.closed = true; setTimeout(() => { this.pc?.close(); this.clients.forEach(c => c.end(true)); }, 300); }
  }
  return { Room, newSecret, validSecret };
})();
