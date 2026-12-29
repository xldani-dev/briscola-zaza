/* Disegni: carte in stile napoletano (originali, in SVG) e i personaggi. */
const Art = (() => {
  const INK = '#2b1a12';
  // Segni dei quattro semi, centrati in 0,0
  const PIPS = `
<symbol id="p0" viewBox="-20 -20 40 40"><circle r="18" fill="#f2b61f" stroke="${INK}" stroke-width="1.6"/><circle r="13.5" fill="#fbe08a" stroke="${INK}" stroke-width="1"/>
${[...Array(8)].map((_, i) => `<path d="M0-13 L3.6-5.5 0-2 -3.6-5.5Z" fill="${i % 2 ? '#1f6f8b' : '#d3322c'}" transform="rotate(${i * 45})"/>`).join('')}<circle r="4" fill="#f2b61f" stroke="${INK}" stroke-width="1"/></symbol>
<symbol id="p1" viewBox="-20 -20 40 40"><path d="M-14-16 H14 C14 0 8 5 3 6.500 V11 L10 17 H-10 L-3 11 V6.500 C-8 5-14 0-14-16Z" fill="#f2b61f" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-13.300-9 H13.300 C12.800-5 11.500-2 9.800 .3 H-9.800 C-11.500-2-12.800-5-13.300-9Z" fill="#d3322c"/><ellipse cy="-16" rx="14" ry="3" fill="#fbe08a" stroke="${INK}" stroke-width="1.4"/><circle cy="8.500" r="3.200" fill="#1f6f8b" stroke="${INK}"/><path d="M-9-13 q0 9 4 14" stroke="#fff3c4" stroke-width="2" fill="none" stroke-linecap="round"/></symbol>
<symbol id="p2" viewBox="-12 -24 24 48"><path d="M0-23 L4.500-16 V9 H-4.500 V-16Z" fill="#8fc3d6" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M0-21 V9 H4 V-15.500Z" fill="#4f93ad"/><path d="M-10 8 Q0 5 10 8 V12.500 Q0 10-10 12.500Z" fill="#f2b61f" stroke="${INK}" stroke-width="1.3"/><rect x="-2.600" y="11.500" width="5.200" height="7.500" fill="#d3322c" stroke="${INK}" stroke-width="1.2"/><circle cy="20.500" r="3" fill="#f2b61f" stroke="${INK}" stroke-width="1.200"/></symbol>
<symbol id="p3" viewBox="-12 -24 24 48"><path d="M-3 23 C-5 8-8-4-7-14 C-6-23 6-24 7.500-14 C8.500-4 5 8 3.500 23Z" fill="#6d9a3a" stroke="${INK}" stroke-width="1.5"/><path d="M2-20 C7-14 5 4 2 22 L3.300 22 C5 8 8.300-4 7.300-14 C6.500-18 4.500-20 2-20Z" fill="#47701f"/><path d="M-7-9 l-4-4 M7-3 l4-4 M-5.500 4 l-4-3" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/><path d="M-7-9 l-4-4 M7-3 l4-4 M-5.500 4 l-4-3" stroke="#d3322c" stroke-width="1.700" stroke-linecap="round"/><ellipse cx="-1.500" cy="-14" rx="2.200" ry="3" fill="#c9df8e"/><ellipse cx="-1" cy="-2" rx="1.700" ry="2.300" fill="#c9df8e"/></symbol>`;

  const pip = (s, x, y, h, rot = 0) => { const w = s < 2 ? h : h / 2; return `<use href="#p${s}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`; };
  const L = 30, R = 70, C = 50;
  const LAY = {
    2: [[C, 48], [C, 112]], 3: [[C, 37], [C, 80], [C, 123]], 4: [[L, 50], [R, 50], [L, 112], [R, 112]],
    5: [[L, 42], [R, 42], [C, 80], [L, 118], [R, 118]],
    6: [[L, 38], [R, 38], [L, 80], [R, 80], [L, 122], [R, 122]],
    7: [[L, 38], [R, 38], [C, 59], [L, 80], [R, 80], [L, 122], [R, 122]]
  };
  const SZ = { round: { 2: 48, 3: 38, 4: 34, 5: 32, 6: 32, 7: 27 }, tall: { 2: 58, 3: 41, 4: 52, 5: 42, 6: 39, 7: 39 } };

  const DRESS = [['#d3322c', '#1f6f8b', '#f2b61f'], ['#1f6f8b', '#d3322c', '#f2b61f'], ['#2d5fa3', '#e07b1a', '#f2b61f'], ['#4f7f2a', '#d3322c', '#f2b61f']];
  const S = `stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round"`;
  const head = (x, y, beard) => `<circle cx="${x}" cy="${y}" r="9" fill="#f3c79c" ${S}/>${beard ? `<path d="M${x - 9} ${y} q0 15 9 18 q9-3 9-18 q-4 5-9 5 t-9-5Z" fill="#e9e1d4" ${S}/>` : `<path d="M${x - 9} ${y - 2} q-3 8 1 12 M${x + 9} ${y - 2} q3 8-1 12" fill="none" stroke="#7a3d18" stroke-width="4" stroke-linecap="round"/>`}
<circle cx="${x - 3}" cy="${y - .5}" r="1.200" fill="${INK}"/><circle cx="${x + 3}" cy="${y - .5}" r="1.200" fill="${INK}"/><path d="M${x - 2.500} ${y + 4.500} q2.500 2 5 0" fill="none" stroke="#a33" stroke-width="1.300" stroke-linecap="round"/><circle cx="${x - 5.500}" cy="${y + 2.500}" r="1.600" fill="#ee8f77"/><circle cx="${x + 5.500}" cy="${y + 2.500}" r="1.600" fill="#ee8f77"/>`;

  function figure(s, r) {
    const [a, b, g] = DRESS[s];
    const ground = `<path d="M10 141 q20-6 40-2 t40 0 V151 H10Z" fill="#b9cf7d"/>`;
    if (r === 9) return `${ground}
<path d="M46 56 C28 64 20 104 20 143 H80 C80 104 72 64 54 56Z" fill="${a}" ${S}/><path d="M43 62 L37 143 H63 L57 62Z" fill="${g}" ${S}/>
<path d="M50 72 v66" stroke="${b}" stroke-width="5" stroke-dasharray="5 6"/><path d="M21 131 H79 L80 143 H20Z" fill="#fff8e6" ${S}/><path d="M28 137h.1M38 137h.1M62 137h.1M72 137h.1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
<path d="M33 70 Q50 82 67 70 L62 57 H38Z" fill="#fff8e6" ${S}/>
<path d="M66 72 Q80 78 77 64" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M66 72 Q80 78 77 64" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/><circle cx="77" cy="61" r="4" fill="#f3c79c" ${S}/>
<path d="M34 72 Q26 88 36 95" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M34 72 Q26 88 36 95" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>
${head(50, 44, true)}<path d="M39 37 L37 22 L44 29 L50 19 L56 29 L63 22 L61 37Z" fill="${g}" ${S}/><circle cx="50" cy="31.500" r="2.200" fill="${b}"/>${pip(s, 77, s < 2 ? 42 : 40, s < 2 ? 27 : 46)}`;
    if (r === 7) return `${ground}
<path d="M41 104 V138 M59 104 V138" stroke="${INK}" stroke-width="11" stroke-linecap="butt"/><path d="M41 104 V137 M59 104 V137" stroke="#fff8e6" stroke-width="8"/><path d="M41 112 V130 M59 112 V130" stroke="${b}" stroke-width="8" stroke-dasharray="4 4"/>
<path d="M33 143 q0-7 13-7 v7Z M54 143 v-7 q13 0 13 7Z" fill="${INK}"/>
<path d="M36 66 H64 L71 108 Q50 116 29 108Z" fill="${a}" ${S}/><path d="M46 66 H54 L55 111 H45Z" fill="${g}"/><path d="M32 93 H68" stroke="${INK}" stroke-width="5"/><rect x="46" y="89.500" width="8" height="7" fill="${g}" ${S}/>
<path d="M64 72 Q79 80 76 64" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M64 72 Q79 80 76 64" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/><circle cx="76" cy="61" r="4" fill="#f3c79c" ${S}/>
<path d="M36 72 Q22 82 31 92" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M36 72 Q22 82 31 92" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>
<path d="M38 65 q12 9 24 0 l-3-7 h-18Z" fill="#fff8e6" ${S}/>${head(50, 49)}<path d="M38 43 Q37 31 50 31 Q63 31 62 43 Q50 38 38 43Z" fill="${b}" ${S}/><path d="M42 34 Q30 26 27 34 Q33 33 40 39" fill="${g}" ${S}/>${pip(s, 76, s < 2 ? 42 : 40, s < 2 ? 27 : 46)}`;
    return `${ground}
<path d="M17 99 q-10 8-5 29" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M17 99 q-10 8-5 29" fill="none" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/>
<path d="M27 112 L23 143 M36 114 L38 143 M60 114 L57 143 M68 110 L80 124 L76 137" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M27 112 L23 142 M36 114 L38 142 M60 114 L57 142 M68 110 L80 124 L76 136" fill="none" stroke="#efe6d8" stroke-width="6" stroke-linejoin="round"/>
<path d="M17 100 Q22 90 42 93 Q56 95 62 84 L68 68 Q72 60 80 64 L91 77 Q91 84 84 83 L77 80 Q78 104 70 114 Q48 122 26 116 Q15 111 17 100Z" fill="#efe6d8" ${S}/><path d="M71 62 l1-7 5 7" fill="#efe6d8" ${S}/><path d="M69 66 Q60 76 58 90" fill="none" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><circle cx="79" cy="70" r="1.500" fill="${INK}"/><path d="M74 78 L83 68" stroke="${a}" stroke-width="2"/>
<path d="M33 90 H53 L56 104 H30Z" fill="${b}" ${S}/>
<path d="M36 58 H52 L55 93 H33Z" fill="${a}" ${S}/><path d="M43 60 h3 l1 32 h-5Z" fill="${g}"/><path d="M47 90 Q56 98 51 116" fill="none" stroke="${INK}" stroke-width="9"/><path d="M47 90 Q56 98 51 115" fill="none" stroke="#fff8e6" stroke-width="6"/><path d="M46 118 h12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M50 65 Q62 68 72 78" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M50 65 Q62 68 71 77" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round"/>
<path d="M37 65 Q22 70 24 56" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M37 65 Q22 70 24 56" fill="none" stroke="${b}" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="53" r="3.600" fill="#f3c79c" ${S}/>
${head(45, 46)}<path d="M31 41 Q45 34 59 41 L54 38 Q53 29 45 29 Q37 29 36 38Z" fill="${b}" ${S}/>${pip(s, 24, s < 2 ? 38 : 42, s < 2 ? 25 : 42)}`;
  }

  function ace(s) {
    const rays = [...Array(12)].map((_, i) => `<path d="M50 37 L54 49 H46Z" fill="${i % 2 ? '#d3322c' : '#f2b61f'}" stroke="${INK}" stroke-width="1" transform="rotate(${i * 30} 50 80)"/>`).join('');
    if (s === 0) return `${rays}${pip(0, 50, 80, 62)}`;
    const leaves = [-1, 1].map(d => `<path d="M50 140 Q${50 + d * 38} 132 ${50 + d * 35} 92" fill="none" stroke="#47701f" stroke-width="2.500"/>` + [0, 1, 2, 3].map(i => { const x = 50 + d * [17, 27, 34, 36][i], y = [135, 125, 112, 98][i]; return `<ellipse cx="${x}" cy="${y}" rx="7" ry="3.200" fill="#6d9a3a" stroke="${INK}" stroke-width="1" transform="rotate(${d * [-10, -40, -62, -80][i]} ${x} ${y})"/>`; }).join('')).join('');
    return `${leaves}${s === 1 ? pip(1, 50, 76, 74) : pip(s, 50, 78, 112)}`;
  }

  const NUM = ['A', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'];
  const face = c => {
    const s = Math.floor(c / 10), r = c % 10;
    const art = r === 0 ? ace(s) : r > 6 ? figure(s, r) : LAY[r + 1].map(([x, y]) => pip(s, x, y, SZ[s < 2 ? 'round' : 'tall'][r + 1])).join('');
    const ix = `<text x="11.500" y="19" text-anchor="middle" font-family="Lilita,sans-serif" font-size="15" fill="${INK}">${NUM[r]}</text>`;
    return `<svg viewBox="0 0 100 160" aria-hidden="true"><rect x=".7" y=".7" width="98.600" height="158.600" rx="8" fill="#fdf3dc" stroke="#c9b58e" stroke-width="1.400"/><rect x="5" y="5" width="90" height="150" rx="5" fill="none" stroke="#c9862b" stroke-width="1"/>${art}${ix}<g transform="rotate(180 50 80)">${ix}</g></svg>`;
  };
  // Dorso: maiolica con l'occhio di Zazà
  const back = `<svg viewBox="0 0 100 160" aria-hidden="true"><rect x=".7" y=".7" width="98.600" height="158.600" rx="8" fill="#fdf3dc" stroke="#c9b58e" stroke-width="1.400"/><rect x="7" y="7" width="86" height="146" rx="5" fill="#8a1c5c"/><rect x="7" y="7" width="86" height="146" rx="5" fill="url(#maj)"/><path d="M50 40 L84 80 50 120 16 80Z" fill="#fdf3dc" stroke="#f2b61f" stroke-width="3"/><circle cx="50" cy="80" r="18" fill="#fff" stroke="#8a1c5c" stroke-width="3"/><circle cx="50" cy="80" r="8.500" fill="#1b0630"/><circle cx="46.500" cy="76.500" r="3" fill="#fff"/></svg>`;

  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${PIPS}<pattern id="maj" width="14.330" height="14.600" patternUnits="userSpaceOnUse" x="7" y="7"><path d="M7.160 1 L13.300 7.300 7.160 13.600 1 7.300Z" fill="none" stroke="#e884b8" stroke-width="1.300"/><circle cx="7.160" cy="7.300" r="1.700" fill="#f2b61f"/></pattern></defs></svg>`;

  /* ---- Personaggi: Zazà è quella di Ruota Matta; Zizì e Totore sono i suoi compari ---- */
  const LOOK = {
    zaza: { body: ['#ffe0f3', '#ff4fb0', '#8b2cf5', '#26085e'], arm: '#c056ff', hand: '#ff8fd0', lid: '#9b3cf7', leg: ['#b14bff', '#22e3ff'], extra: '<g><path d="M60 110 L48 104 L48 116Z M60 110 L72 104 L72 116Z" fill="#ffc93c" stroke="#b45309"/><circle cx="60" cy="110" r="3.200" fill="#ff7a00"/></g>' },
    zizi: { body: ['#e6fff6', '#3fe0b8', '#0f8fa8', '#063a55'], arm: '#23b9b0', hand: '#a5f5dd', lid: '#139aa6', leg: ['#23b9b0', '#ffd23f'], extra: '<g fill="none" stroke="#7a1a4a" stroke-width="3.500"><circle cx="60" cy="62" r="25"/><path d="M35 60 L17 55 M85 60 L103 55"/></g><g transform="translate(84 28)"><circle r="6" cx="-6" fill="#ff5a7a"/><circle r="6" cx="6" fill="#ff5a7a"/><circle r="6" cy="-6" fill="#ff5a7a"/><circle r="6" cy="6" fill="#ff5a7a"/><circle r="4" fill="#ffd23f"/></g>' },
    totore: { body: ['#fff0c9', '#ffb038', '#e2611a', '#6b1f0c'], arm: '#f08a2c', hand: '#ffd79a', lid: '#e8791f', leg: ['#f08a2c', '#c8322b'], extra: '<path d="M60 88 Q50 80 38 90 Q50 96 60 90 Q70 96 82 90 Q70 80 60 88Z" fill="#3a1608"/><path d="M22 40 Q26 14 62 14 Q98 14 99 38 Q112 40 114 46 Q90 40 60 40 Q36 40 22 40Z" fill="#3d4a54" stroke="#1d262c" stroke-width="2"/>' }
  };
  let uid = 0;
  const jelly = who => {
    const k = LOOK[who], u = who + (++uid);
    return `<svg viewBox="0 0 120 150" aria-hidden="true"><defs><radialGradient id="g${u}" cx="35%" cy="28%" r="85%">${k.body.map((c, i) => `<stop offset="${[0, .3, .68, 1][i]}" stop-color="${c}"/>`).join('')}</radialGradient><linearGradient id="h${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.leg[0]}"/><stop offset="1" stop-color="${k.leg[1]}"/></linearGradient><clipPath id="e${u}"><circle cx="60" cy="62" r="21"/></clipPath></defs>
<ellipse class="hshadow" cx="60" cy="146" rx="30" ry="4.500" fill="rgba(0,0,0,.35)"/><g class="hb">
<g class="tend" fill="none" stroke="url(#h${u})" stroke-width="5.500" stroke-linecap="round"><path d="M42 108 q-6 14 3 30"/><path d="M60 112 q6 12 -2 30"/><path d="M78 108 q6 14 -3 30"/></g>
${who === 'totore' ? '' : '<line x1="60" y1="26" x2="60" y2="9" stroke="#e9dcff" stroke-width="3"/><circle class="ant" cx="60" cy="8" r="5.500" fill="#22e3ff"/>'}
<g class="armL"><path d="M19 78 q-14 -3 -13 -18" stroke="${k.arm}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="6" cy="58" r="5.500" fill="${k.hand}"/></g><g class="armR"><path d="M101 78 q14 -3 13 -18" stroke="${k.arm}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="114" cy="58" r="5.500" fill="${k.hand}"/></g>
<path d="M60 22 C96 22 108 50 106 78 C104 104 86 118 60 118 C34 118 16 104 14 78 C12 50 24 22 60 22Z" fill="url(#g${u})"/><ellipse cx="40" cy="40" rx="12" ry="6.500" fill="rgba(255,255,255,.5)" transform="rotate(-28 40 40)"/>
<circle cx="60" cy="62" r="21" fill="#fff"/><g class="pupil"><g class="pin"><circle cx="60" cy="62" r="10" fill="#1b0630"/><circle cx="56" cy="58" r="3.500" fill="#fff"/></g></g>
<path class="stareye" d="M60 48 L64 58 75 59 66 66 69 77 60 71 51 77 54 66 45 59 56 58Z" fill="#ffc93c" stroke="#ff7a00" stroke-width="1.500"/><g clip-path="url(#e${u})"><rect class="lid" x="38" y="40" width="44" height="44" fill="${k.lid}"/></g>
<path class="m ms" d="M48 92 Q60 102 72 92" stroke="#1b0630" stroke-width="3.500" fill="none" stroke-linecap="round"/><g class="m mo"><path d="M47 90 Q60 113 73 90 Z" fill="#1b0630"/><path d="M53 100 Q60 107 67 100 Z" fill="#ff5a8a"/></g><path class="m md" d="M49 99 Q60 90 71 99" stroke="#1b0630" stroke-width="3.500" fill="none" stroke-linecap="round"/>${k.extra}</g></svg>`;
  };
  return { defs, face, back, jelly, pip: s => `<svg class="pip" viewBox="${s < 2 ? '-20 -20 40 40' : '-24 -24 48 48'}" aria-hidden="true">${s < 2 ? `<use href="#p${s}" x="-20" y="-20" width="40" height="40"/>` : `<use href="#p${s}" x="-12" y="-24" width="24" height="48" transform="rotate(35)"/>`}</svg>` };
})();
