# Briscola 'e Zazà

Briscola napoletana per il browser: da solo o con un amico, 1 contro 1 o 2 contro 2. HTML, CSS e JavaScript senza build.

## Giocare

Il gioco è su https://xldani-dev.github.io/briscola-zaza/. Su Android, Chrome propone "Installa l'app": da lì si apre a tutto schermo dalla Home.

GitHub Pages pubblica il branch `main` dalla cartella `/ (root)`: ogni push aggiorna il sito.

## Le due versioni

| Versione | Indirizzo | Cartella |
|---|---|---|
| 1.0 | https://xldani-dev.github.io/briscola-zaza/ | principale |
| 2.0, nuova grafica | https://xldani-dev.github.io/briscola-zaza/v2/ | `v2/` |

Ognuna ha un pulsante per passare all'altra. Regole e collegamento sono gli stessi: due amici possono giocare insieme anche con versioni diverse. Chi modifica `net.js` o i messaggi in `app.js` deve farlo in entrambe.

## Provarla sul PC

    python3 -m http.server 8000

e poi http://localhost:8000. Serve HTTPS oppure localhost: la cifratura del browser non funziona in HTTP semplice.

## Come sono fatti i file

| File | Cosa fa |
|---|---|
| `engine.js` | regole, turni, tre livelli dei bot (nessuna dipendenza dal browser) |
| `art.js` | carte e personaggi in SVG |
| `frasi.js` | le frasi di Zazà, divise per momento |
| `net.js` | stanza online e cifratura |
| `app.js` | schermate, tavolo, timer e voce di Zazà |
| `sw.js` | funzionamento offline e installazione |

## Collegamento e sicurezza

1. I due telefoni si trovano tramite relay MQTT pubblici (EMQX e HiveMQ), usando la chiave contenuta nel link dopo `#`, parte che il browser non invia ai server.
2. Ognuno crea una chiave temporanea ECDH P-256: da lì nascono chiavi AES-GCM a 256 bit valide solo per quella partita. Chi trova il link dopo non può leggere né falsificare le mosse.
3. Se la rete lo permette si apre una linea diretta WebRTC e le mosse non passano più dai relay, che restano di riserva. Il menu di gioco dice quale collegamento è in uso.

Chi crea la partita fa da arbitro: tiene il mazzo e manda all'altro solo la sua mano e le carte in tavola.

Limiti:

- Il posto dell'amico va al primo che apre il link: mandalo solo a lui. Un invito senza risposta scade dopo un'ora.
- Relay e server STUN (Cloudflare) vedono gli indirizzi IP. Con la linea diretta li vedono anche i due giocatori l'uno dell'altro.
- I relay pubblici non danno garanzie e servono per iniziare la partita. Per usarne uno tuo cambia `RELAYS` in `net.js` e la CSP in `index.html`.
- Chi crea la partita può leggere il mazzo con gli strumenti da sviluppatore.

Quando modifichi i file, aumenta il numero della cache in `sw.js` (`briscola-5` per la 1.0, `briscola-v2-1` per la 2.0).

## Librerie

MQTT.js (MIT); font Lilita One e Rubik (SIL OFL).
