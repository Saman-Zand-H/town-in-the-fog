// The rooms and puzzles. game.js calls this once and hands over its drawing and card helpers.
window.PLACES = api => {
'use strict';
const { G, save, me, r, word, glow, person, cat, pine, bulbs, shade, make, rng, clamp, lerp, part, el, button, show, dark, hide, toast, play, store, wheels,
  enterRoom, leaveRoom, openClue, outcome, toTable, on, say, answerForm, hintLine } = api;
const F = save.flags;
const set = (...names) => { for (const n of names) F[n] = true; store(); };

/* ---------- small cards ---------- */
const look = (text, next) => dark(el('p', '', say(text)), button('Go on', () => { hide(); next?.(); }));
const ask = (text, options) => dark(el('p', '', say(text)), ...options.map(([label, fn]) => button(say(label), () => { hide(); fn(); })));
const panel = (title, text, ...nodes) => show(el('h2', '', title), text ? el('p', '', say(text)) : null, ...nodes);
function help(hints, skip) { // hints first, then a way past: nobody should be stuck on Christmas
  const box = el('div'), left = [...hints], b = button('Need a hint?', () => {
    if (!left.length) return skip();
    box.insertBefore(hintLine(left.shift()), b); if (!left.length) b.textContent = 'Skip this one';
  }, 'link');
  box.append(b); return box;
}
const away = () => button('Leave it for now', hide, 'link');

/* ---------- room pieces ---------- */
const GY = () => api.GY(), t = () => api.now();
function shell(w, wall, low, floor) {
  const y = GY();
  r(0, y - 112, w, 112, wall); r(0, y - 34, w, 34, low); r(0, y - 36, w, 2, shade(low, .7)); r(0, y - 116, w, 5, '#140e26');
  r(0, y, w, 220, floor); for (let j = 9, k = 0; j < 90; j += 12, k++) { r(0, y + j, w, 1, shade(floor, .78)); for (let i = (k % 2) * 26; i < w; i += 52) r(i, y + j, 1, 12, shade(floor, .78)); }
  r(0, y, w, 2, shade(floor, 1.35));
}
function door(x, col) { const y = GY(); r(x - 10, y - 47, 20, 47, '#140e26'); r(x - 8, y - 45, 16, 45, col); r(x - 5, y - 41, 10, 14, '#35406f'); r(x + 4, y - 22, 2, 2, '#e8b84a'); }
function hang(x, len, lit) { const y = GY() - 112; r(x, y, 1, len, '#140e26'); r(x - 5, y + len, 11, 3, lit ? '#c8323f' : '#4a3850'); r(x - 3, y + len + 3, 7, 3, lit ? '#ffe9b0' : '#2b2440'); if (lit) glow(x, y + len + 8, 46, '#ffb347', .4); }
function night(x, y, w, h) { r(x - 2, y - 2, w + 4, h + 4, '#2a1b2e'); r(x, y, w, h, '#1a2352'); for (let i = 0; i < 9; i++) r(x + (i * 13 + 3) % w, y + ((i * 17 + t() * 9) % h), 1, 1, '#f4f8ff'); r(x + w / 2, y, 1, h, '#2a1b2e'); r(x, y + h - 4, w, 4, '#e8f1ff'); }
function paper(x, y) { const k = Math.sin(t() * 3) > 0 ? 1 : 0; r(x - 3, y - 4, 6, 4, '#fff6e3'); r(x - 2, y - 3, 4, 1, '#a58d86'); r(x - 2, y - 2, 3, 1, '#a58d86'); r(x + 3, y - 7 - k, 1, 3, '#ffe09a'); r(x + 2, y - 6 - k, 3, 1, '#ffe09a'); }

const has = i => save.notes.includes(i);
const note = (i, x) => (has(i) ? [] : [{ x, reach: 11, label: 'Pick up the note', act: () => {
  save.notes.push(i); store(); play('yes');
  show(el('p', '', say(G.notes[i])), el('p', 'from', say(G.letterFrom)), el('p', 'meta', `Note ${save.notes.length} of ${G.notes.length}`), button('Keep it', hide));
  api.card.classList.add('letter');
} }]);

/* ---------- 1. the café ---------- */
const cafe = {
  w: 244, start: 24, dark: () => !F.light,
  goal: () => (F.light ? 'Sit down at the table.' : F.fuse ? 'Put the fuse in the fuse box.' : 'Find a way to turn on the lights.'),
  draw() {
    const y = GY(), L = F.light; shell(244, '#7a4a3a', '#5b3530', '#4a2f2a'); door(16, '#a8643c');
    night(44, y - 86, 62, 40);
    r(116, y - 88, 24, 30, '#2a1b2e'); r(118, y - 86, 20, 26, '#22304a'); for (let i = 0; i < 5; i++) r(121, y - 82 + i * 4, 8 + (i * 5) % 7, 1, '#c9d3ff');
    r(62, y - 17, 38, 3, '#a8643c'); r(66, y - 14, 3, 14, '#5b3530'); r(93, y - 14, 3, 14, '#5b3530'); r(50, y - 20, 3, 20, '#5b3530'); r(50, y - 10, 10, 3, '#8b5242'); r(56, y - 8, 2, 8, '#5b3530'); r(109, y - 20, 3, 20, '#5b3530'); r(102, y - 10, 10, 3, '#8b5242'); r(104, y - 8, 2, 8, '#5b3530');
    for (const x of [66, 90]) { r(x, y - 22, 5, 5, '#fff'); r(x + 5, y - 21, 2, 3, '#fff'); r(x + 1, y - 22, 3, 1, '#7d5a3c'); }
    r(76, y - 18, 9, 1, '#fff'); r(77, y - 23, 7, 5, '#f3b6b0'); r(77, y - 24, 7, 1, '#fff'); r(80, y - 26, 2, 2, '#c8323f');
    for (let i = 0; i < 4; i++) r(73 + i * 5 + (i > 1 ? 3 : 0), y - 18, 1, 1, '#dfe6ff');
    r(140, y - 26, 62, 26, '#8b5242'); r(137, y - 29, 68, 4, '#c98a5c'); for (let i = 0; i < 4; i++) r(145 + i * 14, y - 20, 10, 15, '#754537');
    r(160, y - 41, 20, 12, '#39436e'); r(163, y - 39, 14, 5, '#8fe0a6'); r(162, y - 32, 16, 2, '#1e2546'); r(166, y - 25, 9, 6, '#e8b84a'); r(170, y - 23, 1, 2, '#2a1b2e');
    r(186, y - 44, 14, 15, '#c0c6da'); r(189, y - 34, 3, 5, '#5b6484'); r(190, y - 41, 6, 3, '#c8323f');
    for (let i = 0; i < 6; i++) r(144 + i * 9, y - 74, 5, 8, ['#c8323f', '#e8b84a', '#6fb7ff'][i % 3]); r(140, y - 66, 62, 2, '#5b3530');
    r(215, y - 62, 20, 26, '#8b98bf'); r(217, y - 60, 16, 22, '#5b6484'); for (let i = 0; i < 3; i++) r(219, y - 57 + i * 6, 5, 3, '#fff6e3'); r(227, y - 57, 3, 3, L ? '#6fe08a' : '#c8323f'); if (!L) r(226, y - 51, 5, 3, '#22181a'); else r(226, y - 51, 5, 3, '#fff6e3');
    if (L) { r(75, y - 26, 13, 7, '#6fb7ff'); r(74, y - 27, 15, 2, '#fff'); r(76, y - 30, 11, 3, '#dfe6ff'); r(80, y - 32, 3, 2, '#e8b84a'); for (let i = 0; i < 3; i++) { const k = (t() * .4 + i / 3) % 1, c = api.ctx(); c.globalAlpha = .5 * (1 - k); r(77 + i * 3 + Math.sin(k * 7 + i) * 2, y - 34 - k * 14, 2, 3, '#fff'); c.globalAlpha = 1; } }
    hang(80, 34, L); hang(170, 26, L);
    if (!has(1)) paper(204, y - 29);
  },
  spots: () => [
    { x: 16, label: 'Leave', quiet: true, act: leaveRoom },
    { x: 81, reach: 18, label: F.light ? 'Sit down' : 'Look at the table', act: () => (F.light ? openClue() : look('Table 2. Two cups, one slice of cake, four spoons. Four. Somebody was planning to share.')) },
    { x: 128, reach: 11, label: 'Read the board', act: () => look('“Lost: one fuse. If found, please don’t tell anyone. It’s in the drawer.”') },
    ...(F.fuse || F.light ? [] : [{ x: 170, reach: 14, label: 'Open the drawer', act: drawer }]),
    ...note(1, 200),
    ...(F.light ? [] : [{ x: 224, label: 'Fuse box', act: fuses }]),
  ],
};
function drawer() {
  const w = wheels(3, ['☕', '🍰', '🥄']), say_ = el('p', 'say'); say_.setAttribute('aria-live', 'polite');
  const got = () => { set('fuse'); play('snap'); look('Click. Inside there’s a fuse, and a napkin that says “good luck”. You take the fuse.'); };
  panel('A locked drawer', 'Three wheels, with a small picture above each one.', w,
    button('Open', () => { if (w.value === '214') got(); else { play('no'); say_.textContent = 'It doesn’t open. Count again.'; } }), say_, help(['The same three things are on the table in the café. How many of each?', 'Two cups, one cake, four spoons.'], got), away());
}
function fuses() {
  if (!F.fuse) return look('The fuse box. One fuse is missing. Of course it is.');
  look('You push the fuse in. Something hums. The lights blink once, twice…', () => { set('light'); play('yes'); toast('The café is open.'); });
}

/* ---------- 2. the big tree: turn the tiles until every bulb has power ---------- */
function wires(done) {
  const N = 4, SRC = 13, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], q = rng(31), open = Array(N * N).fill(0), inside = [SRC];
  const step = (i, d) => { const x = i % N + D[d][0], y = Math.floor(i / N) + D[d][1]; return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  const count = b => [0, 1, 2, 3].filter(d => b >> d & 1).length, turn = b => (b << 1 | b >> 3) & 15;
  while (inside.length < N * N) {
    const a = inside[Math.floor(q() * inside.length)], d = Math.floor(q() * 4), b = step(a, d);
    if (b < 0 || inside.includes(b) || count(open[a]) > 2) continue;
    open[a] |= 1 << d; open[b] |= 1 << (d + 2) % 4; inside.push(b);
  }
  const leaf = open.map(b => count(b) === 1), lean = Array(N * N).fill(0);
  open.forEach((b, i) => { for (let k = 1 + Math.floor(q() * 3); k; k--) open[i] = turn(open[i]); });
  const power = () => { const s = new Set([SRC]), todo = [SRC]; while (todo.length) { const a = todo.pop(); for (let d = 0; d < 4; d++) { const b = step(a, d); if (b >= 0 && !s.has(b) && open[a] >> d & 1 && open[b] >> (d + 2) % 4 & 1) { s.add(b); todo.push(b); } } } return s; };
  const k = make(640, 640), g = k.getContext('2d'), C = 160; k.className = 'puzzle'; k.dataset.tiles = ''; let over = false;
  const colors = ['#ff5c5c', '#ffd25c', '#6fe08a', '#6fb7ff'];
  function paint() {
    const s = power(); g.fillStyle = '#17382f'; g.fillRect(0, 0, 640, 640);
    open.forEach((b, i) => {
      const x = i % N * C, y = Math.floor(i / N) * C, live = s.has(i); lean[i] *= .75;
      g.fillStyle = (i + Math.floor(i / N)) % 2 ? '#1f4a3e' : '#1b4137'; g.fillRect(x + 3, y + 3, C - 6, C - 6);
      g.save(); g.translate(x + 80, y + 80); g.rotate(-lean[i]); g.lineCap = 'round';
      for (const [w, col] of [[30, '#0e241e'], [16, live ? '#ffd25c' : '#6f8f85']]) { g.strokeStyle = col; g.lineWidth = w; for (let d = 0; d < 4; d++) if (b >> d & 1) { g.beginPath(); g.moveTo(0, 0); g.lineTo(D[d][0] * 78, D[d][1] * 78); g.stroke(); } }
      g.restore();
      if (i === SRC) { g.fillStyle = '#fff6e3'; g.fillRect(x + 48, y + 48, 64, 64); g.fillStyle = '#2a1b2e'; g.fillRect(x + 64, y + 66, 9, 24); g.fillRect(x + 87, y + 66, 9, 24); }
      else if (leaf[i]) { const col = live ? colors[i % 4] : '#4c625b'; if (live) { g.globalAlpha = .35; g.fillStyle = col; g.beginPath(); g.arc(x + 80, y + 80, 58, 0, 7); g.fill(); g.globalAlpha = 1; } g.fillStyle = col; g.beginPath(); g.arc(x + 80, y + 80, 36, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 62, y + 60, 12, 12); }
    });
    if (s.size === N * N && !over) { over = true; play('yes'); setTimeout(done, 1100); }
    if (k.isConnected) requestAnimationFrame(paint);
  }
  k.addEventListener('pointerdown', e => {
    if (over) return; const b = k.getBoundingClientRect(), i = Math.min(N - 1, Math.floor((e.clientY - b.top) / b.height * N)) * N + Math.min(N - 1, Math.floor((e.clientX - b.left) / b.width * N));
    open[i] = turn(open[i]); lean[i] += Math.PI / 2; play('tap');
  });
  k.solve = () => open; // for the test script
  requestAnimationFrame(paint);
  return k;
}
function tree() {
  if (F.tree) return openClue();
  const done = () => { if (F.tree) return; set('tree'); hide(); toast('The big tree is back on.'); api.pause(1900, openClue); };
  panel('The big tree', 'The wires are twisted. Tap a tile to turn it, and get power to every bulb.', wires(done), help(['Yellow wires have power. Start at the plug and work outwards.', 'Bulbs have only one wire. Point it at a yellow one.'], done), away());
}

/* ---------- 3. the phone booth: a coin, then the right frequency ---------- */
function phone() {
  if (F.tuned) return F.song ? openClue() : songGuess();
  if (!save.choices.coin) { set('needCoin'); return look('The phone is ringing, but the slot wants a coin first. You don’t have one. You did pass someone who does, though. Someone cold and round.'); }
  if (F.paid) return tuner();
  look('You drop the coin in. The line opens, but there’s only static. Someone is talking behind it.', () => { set('paid'); tuner(); });
}
function tuner() {
  const GOAL = 97.3, k = make(560, 200), g = k.getContext('2d'), read = el('p', 'freq', '89.0'), inp = el('input', 'dial'); k.className = 'wave';
  Object.assign(inp, { type: 'range', min: 88, max: 108, step: .1, value: 89 }); inp.setAttribute('aria-label', 'Frequency');
  let near = 0, over = false, last = t();
  const done = () => { if (over) return; over = true; api.hiss(null); set('tuned'); play('snap'); setTimeout(songGuess, 500); };
  function paint() {
    const v = +inp.value, clear = clamp(1 - Math.abs(v - GOAL) / 3.2, 0, 1), d = t() - last; last = t(); read.textContent = v.toFixed(1);
    g.fillStyle = '#0d1433'; g.fillRect(0, 0, 560, 200); g.strokeStyle = clear > .9 ? '#6fe08a' : '#ff8a5c'; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= 560; x += 5) { const wave = Math.sin(x * .045 + t() * 6) * Math.sin(x * .011 + t()) * 62 * clear, y = 100 + wave + (Math.random() - .5) * 150 * (1 - clear); x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); if (!over) { api.hiss(.012 + .07 * (1 - clear)); api.playSong(clear ** 2 * .9); }
    if (Math.abs(v - GOAL) < .35) { near += d; g.fillStyle = '#6fe08a'; g.fillRect(0, 190, 560 * Math.min(1, near / 1.5), 10); if (near > 1.5) return done(); } else near = 0;
    if (k.getClientRects().length && !over) requestAnimationFrame(paint); else if (!over) api.hiss(null);
  }
  panel('Only static', 'Turn the dial until the line is clear, then hold it there.', k, read, inp, help(['Try somewhere between 95 and 100.', 'It’s 97.3.'], done), away());
  requestAnimationFrame(paint);
}

async function songGuess() { // something is playing on the line: name the song
  if (!await api.songReady()) { set('song'); return openClue(); } // no sound on this phone, so nothing to guess
  const q = G.song, note_ = el('p', 'say'); note_.setAttribute('aria-live', 'polite');
  const done = text => { set('song'); api.playSong(null); play('yes'); look(text, openClue); };
  let playing = !api.quiet();
  const b = button('', () => { playing = !playing; if (playing) { api.unmute(); api.playSong(1); } else api.playSong(null); name(); }, 'play'), name = () => { b.textContent = playing ? 'Stop the song' : 'Play the song'; };
  name(); if (playing) api.playSong(1);
  panel('The line is clear', q.text, b, el('p', 'q', q.question), answerForm({ label: 'Check', answers: q.answers, onRight: () => done(q.after), onWrong: v => { note_.textContent = /twenty|21|pilot|پایلت|پایلوت/i.test(v) ? q.band : 'Not that one.'; } }), note_,
    help(q.hints, () => done(`It was “${q.reveal}”. ${q.after}`)), away());
}

/* ---------- 4. the cinema ---------- */
const WOLF = ['.............##..', '............###..', '...........###...', '.......##.####...', '........#####....', '.......######....', '......#######....', '..###########....', '.############....', '############.....', '##.#######.##....', '#..##......##....', '#...#......#.....', '...##.....##.....'];
function frame(i) { // the film, 72 x 44: a summer camp, a campfire, a full moon, and sunrise if you make it
  const her = G.her, him = G.me, ball = (x, y, rad, col) => { for (let j = -rad; j <= rad; j++) { const w = Math.round(Math.sqrt((rad + .4) ** 2 - j * j) - .2); r(x - w, y + j, w * 2 + 1, 1, col); } };
  if (i === 0) { // arriving
    r(0, 0, 72, 44, '#93d2ee'); ball(63, 7, 4, '#fff3c4'); for (const [x, h] of [[2, 22], [14, 26], [29, 21], [40, 25], [55, 20], [69, 24]]) pine(x, 31, h, '#3f7d5a', '#5a9a70');
    r(0, 29, 72, 3, '#5fa8d8'); r(0, 32, 72, 12, '#86b566'); r(0, 38, 72, 6, '#c9a873');
    r(4, 11, 2, 26, '#5b3530'); r(23, 11, 2, 26, '#5b3530'); r(1, 2, 27, 11, '#5b3530'); r(2, 3, 25, 9, '#f0dcae'); word('CAMP', 6, 5, '#7d1420');
    r(49, 20, 23, 15, '#e8a23c'); r(49, 20, 23, 3, '#fff1d6'); r(52, 24, 7, 5, '#35406f'); r(61, 24, 8, 5, '#35406f'); r(49, 31, 23, 1, '#fff1d6'); for (const x of [52, 65]) { r(x, 33, 5, 5, '#1a1428'); r(x + 2, 35, 1, 1, '#8b98bf'); }
    person(15, 42, her); person(41, 42, him, { face: -1 });
  }
  if (i === 1) { // the last evening
    r(0, 0, 72, 44, '#1a1f52'); r(0, 18, 72, 14, '#2c2a63'); for (let k = 0; k < 26; k++) r((k * 29) % 72, (k * 11) % 20, 1, 1, '#c9d3ff');
    for (const [x, h] of [[3, 24], [18, 20], [54, 21], [69, 26]]) pine(x, 34, h, '#16263f', '#1f3450');
    r(29, 18, 16, 14, '#3d2a35'); for (let k = 0; k < 6; k++) r(37 - 3 - k * 1.6, 12 + k, 7 + k * 3.2, 1, '#2a1b2e'); r(34, 22, 5, 5, '#ffd98a');
    r(0, 32, 72, 12, '#28353a'); glow(36, 34, 34, '#ff9d3c', .75); r(30, 39, 13, 2, '#5b3530'); r(32, 38, 9, 1, '#8b5242');
    for (let k = 0; k < 5; k++) { const h = 6 + Math.sin(t() * 9 + k * 2) * 3; r(32 + k * 2, 38 - h, 2, h, k % 2 ? '#ff7a2c' : '#ffd25c'); }
    person(13, 42, her); person(60, 42, him, { face: -1 }); r(18, 32, 8, 1, '#8b5242'); r(26, 31, 3, 3, '#fff'); r(48, 32, 7, 1, '#8b5242'); r(46, 31, 3, 3, '#fff');
  }
  if (i === 2) { // one night too many
    r(0, 0, 72, 44, '#0c1030'); ball(55, 13, 11, '#f4edc6'); ball(51, 10, 2, '#dcd3a4'); ball(60, 17, 1, '#dcd3a4'); glow(55, 13, 34, '#f4edc6', .35);
    for (let k = 0; k < 15; k++) r(40 + Math.max(0, 6 - k), 24 + k, 32, 1, '#05070f');
    WOLF.forEach((row, y) => [...row].forEach((b, x) => b === '#' && r(46 + x, 11 + y, 1, 1, '#05070f'))); // it howls
    for (const [x, h] of [[1, 34], [20, 26], [36, 30]]) pine(x, 36, h, '#0a1a26', '#10273a'); r(0, 35, 72, 9, '#111a2e');
    if (t() % 3 > .2) for (const x of [64, 67]) r(x, 31, 2, 1, '#ff4438');
    person(12, 42, her, { walk: t() * 13, face: -1 }); person(31, 42, him, { walk: t() * 13 + 1.5, face: -1 });
  }
  if (i === 3) { // still alive
    r(0, 0, 72, 44, '#ff9f7a'); r(0, 0, 72, 7, '#c86f8e'); r(0, 7, 72, 6, '#e98486'); r(0, 19, 72, 6, '#ffc58a'); ball(38, 23, 9, '#fff3c4'); glow(38, 22, 36, '#ffe2a0', .7);
    for (const [x, h] of [[3, 20], [11, 15], [62, 16], [70, 21]]) pine(x, 27, h, '#5a4560', '#75587a');
    r(0, 25, 72, 9, '#d9808a'); for (let k = 0; k < 4; k++) r(31 + k, 26 + k * 2, 15 - k * 2, 1, '#fff3c4'); r(0, 33, 72, 11, '#5c6b4a'); r(0, 33, 72, 1, '#8a8f58');
    person(17, 42, her); person(34, 42, him, { face: -1 }); cat(57, 42, -1, true);
  }
}
function film(done) {
  const order = [2, 0, 3, 1], box = el('div', 'film'), cells = []; let picked = -1, over = false;
  order.forEach((_, k) => {
    const b = el('button'), cv = make(72, 44); b.type = 'button'; b.append(cv); b.setAttribute('aria-label', `Piece ${k + 1}`);
    b.onclick = () => {
      if (over) return; play('tap');
      if (picked < 0) picked = k; else { [order[picked], order[k]] = [order[k], order[picked]]; picked = -1; }
      cells.forEach((c, i) => c.b.classList.toggle('on', i === picked));
      if (order.every((v, i) => v === i)) { over = true; play('yes'); setTimeout(done, 1000); }
    };
    cells.push({ b, g: cv.getContext('2d') }); box.append(b);
  });
  (function paint() { cells.forEach((c, i) => on(c.g, () => frame(order[i]))); if (box.isConnected || !over) requestAnimationFrame(paint); })();
  return box;
}
const cinema = {
  w: 282, start: 24, dark: () => !F.film,
  goal: () => (F.film ? 'Take the best seat.' : F.key ? 'Fix the projector.' : 'Get the film running.'),
  draw() {
    const y = GY(); shell(282, '#3d2752', '#2f1d42', '#33213f'); door(16, '#6b4790');
    for (let i = 0; i < 282; i += 14) r(i, y - 112, 7, 78, '#452c5c');
    r(34, y - 84, 14, 22, '#ffd98a'); r(36, y - 82, 10, 14, '#c8323f'); r(37, y - 65, 8, 1, '#2a1b2e');
    r(54, y - 46, 26, 46, '#c8323f'); r(57, y - 42, 20, 20, '#ffe9b0'); for (let i = 0; i < 12; i++) r(58 + (i * 7) % 17, y - 30 + (i * 3) % 7, 3, 3, '#fff'); r(52, y - 49, 30, 4, '#fff1d6'); r(56, y - 4, 22, 2, '#5b1620'); if (!F.key) { const k = Math.sin(t() * 4) > .2; r(64, y - 2, 5, 1, '#e8b84a'); if (k) r(66, y - 5, 1, 4, '#fff'); }
    r(104, y - 22, 20, 22, '#2a1b2e'); r(102, y - 36, 24, 14, '#8b98bf'); r(126, y - 32, 5, 6, '#39436e'); r(104, y - 45, 9, 9, '#39436e'); r(115, y - 45, 9, 9, '#39436e'); r(107, y - 42, 3, 3, '#8b98bf'); r(118, y - 42, 3, 3, '#8b98bf');
    const sx = 172, sy = y - 100; r(sx - 4, sy - 4, 98, 64, '#140e26'); r(sx, sy, 90, 55, '#d9deee');
    if (F.film) {
      const c = api.ctx(); c.save(); c.translate(sx, sy); c.scale(1.25, 1.25); c.beginPath(); c.rect(0, 0, 72, 44); c.clip(); frame(Math.floor(t() / 2.2) % 4); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 + Math.random() * .04; c.fillStyle = '#ffe9b0'; c.beginPath(); c.moveTo(131, y - 30); c.lineTo(sx, sy); c.lineTo(sx, sy + 55); c.fill(); c.restore(); glow(sx + 45, sy + 40, 80, '#8fa4ff', .3);
    } else r(sx, sy, 90, 55, '#4a4168');
    r(164, y - 112, 8, 78, '#8a1f33'); r(262, y - 112, 8, 78, '#8a1f33');
    for (let i = 0; i < 6; i++) { const x = 158 + i * 18; r(x, y - 19, 14, 19, '#a3263a'); r(x + 1, y - 18, 12, 9, '#c8323f'); r(x - 2, y - 11, 3, 11, '#5b1620'); }
    if (!has(2)) paper(258, y - 19);
  },
  spots: () => [
    { x: 16, label: 'Leave', quiet: true, act: leaveRoom },
    { x: 41, reach: 9, label: 'Read the poster', act: () => look('“Tonight only: a summer camp, a full moon, and one night too many.”') },
    ...(F.key ? [] : [{ x: 67, reach: 14, label: 'Look underneath', act: key }]),
    { x: 114, reach: 15, label: 'The projector', act: projector },
    { x: 203, reach: 22, label: F.film ? 'Sit down' : 'Look at the seats', act: () => (F.film ? openClue() : look('The two best seats in the house. There’s nothing on the screen.')) },
    ...note(2, 254),
  ],
};
function key() {
  const got = text => { set('key'); play('meow'); look(text); };
  ask('Something shines under the popcorn machine. A key! Your hand doesn’t fit.', [
    ['Ask {cat}', () => (save.choices.cat === 'pet'
      ? got('{cat} looks at you, then at the key. One lazy paw later, it’s yours.')
      : ask('{cat} looks at you. He remembers.', [['Say sorry and pet {cat}', () => got('Apology accepted. The key comes sliding across the floor.')]]))],
    ['Leave it for now', () => {}],
  ]);
}
function projector() {
  if (F.film) return look('It’s running all by itself now.');
  if (!F.key) return look('The film is locked inside. There has to be a key somewhere.');
  if (!F.title) return title();
  const done = () => { if (F.film) return; set('film'); hide(); toast('The film is running.'); };
  panel('The film is in pieces', 'Put the night back in order. Tap two pieces to swap them.', film(done), help(['It starts on a sunny afternoon. It ends at sunrise, if they make it.', 'The camp sign, the campfire, the full moon, the sunrise.'], done), away());
}
function title() { // guess the film from three emojis
  const q = G.film, note_ = el('p', 'say'), right = () => { set('title'); play('yes'); look(q.after, projector); };
  note_.setAttribute('aria-live', 'polite');
  const more = help(q.hints, () => { set('title'); look(`It was “${q.reveal}”. ${q.after}`, projector); });
  panel('The film box', q.text, el('div', 'emoji', q.emoji), el('p', 'q', q.question), answerForm({ label: 'Check', answers: q.answers, onRight: right, onWrong: () => { note_.textContent = 'Not that one.'; } }), note_, more, away());
}

/* ---------- 5. the station: run for the last train ---------- */
const RUN = [[190, 'case'], [275, 'sign'], [360, 'case'], [430, 'case'], [515, 'sign'], [590, 'case'], [665, 'sign']];
const legs = { y: 0, act: '', at: 0, miss: 0, slow: 0, next: 0, over: false };
const run = {
  w: 850, start: 60, auto: true, goal: () => 'Catch the last train!',
  begin() { Object.assign(legs, { y: 0, act: '', at: 0, miss: 0, slow: 0, next: 0, over: false }); },
  move(what) { if (!legs.act && !legs.over && !legs.slow) { legs.act = what; legs.at = 0; play('tap'); } },
  update(dt) {
    if (legs.over) return;
    legs.slow = Math.max(0, legs.slow - dt); me.face = 1; me.x += (legs.slow ? 30 : 72) * dt; me.walk += dt * (legs.slow ? 8 : 17);
    if (legs.act) { legs.at += dt; const p = legs.at / .72; legs.y = legs.act === 'jump' ? Math.sin(Math.min(1, p) * Math.PI) * 24 : 0; if (p >= 1) { legs.act = ''; legs.y = 0; } }
    const ob = RUN[legs.next];
    if (ob && me.x >= ob[0]) { legs.next++; const ok = ob[1] === 'case' ? legs.y > 7 : legs.act === 'duck'; if (ok) play('snap'); else { legs.miss++; legs.slow = .7; legs.act = ''; legs.y = 0; play('no'); } }
    if (me.x > 772) { legs.over = true; const o = G.scenes.train.options[legs.miss < 3 ? 0 : 1]; outcome('train', o, () => { set('ran'); leaveRoom(); api.pause(350, openClue); }); }
  },
  pose() { const c = api.ctx(); c.save(); c.translate(Math.round(me.x), GY() + 5 - legs.y + (legs.slow ? Math.round(Math.sin(t() * 50)) : 0)); if (legs.act === 'duck') c.scale(1.1, .55); person(0, 0, G.her, { walk: legs.y ? 1.2 : me.walk, face: 1 }); c.restore(); },
  draw() {
    const y = GY();
    ['#0d1238', '#141a48', '#1d2258', '#2a2c68'].forEach((c, i) => r(0, y - 190 + i * 48, 850, 50, c)); for (let i = 0; i < 90; i++) r((i * 97) % 850, y - 185 + (i * 31) % 90, 1, 1, '#c9d3ff');
    r(0, y - 58, 850, 48, '#2f6b52'); r(0, y - 61, 850, 4, '#eef3ff'); r(0, y - 30, 850, 4, '#e8b84a'); r(0, y - 10, 850, 10, '#1a1f38');
    for (let i = 0; i < 40; i++) { const x = i * 21 + 6; if (x > 768 && x < 800) continue; r(x, y - 52, 13, 15, '#2a1b2e'); r(x + 1, y - 51, 11, 13, '#ffd98a'); }
    r(770, y - 55, 26, 50, '#2a1b2e'); r(772, y - 53, 22, 48, '#fff1c8'); glow(783, y - 28, 50, '#ffd27a', .6);
    r(0, y, 850, 200, '#6f7cae'); r(0, y, 850, 3, '#e8b84a'); r(0, y + 9, 850, 9, '#5c699c'); r(0, y + 18, 850, 200, '#475386');
    for (let i = 0; i < 10; i++) { const x = 30 + i * 92; r(x, y - 96, 4, 96, '#232a4a'); r(x - 8, y - 96, 20, 3, '#232a4a'); } r(0, y - 102, 850, 7, '#1b2145'); r(0, y - 105, 850, 3, '#eef3ff');
    RUN.forEach(([x, kind], i) => {
      const hot = i === legs.next && x - me.x < 90, edge = hot ? '#fff6e3' : '#2a1b2e';
      if (kind === 'case') { r(x - 7, y - 10, 15, 14, edge); r(x - 6, y - 9, 13, 12, i % 2 ? '#a8643c' : '#c8323f'); r(x - 3, y - 12, 7, 3, edge); r(x - 6, y - 4, 13, 1, '#2a1b2e'); }
      else { r(x - 6, y - 96, 1, 68, '#2a1b2e'); r(x + 6, y - 96, 1, 68, '#2a1b2e'); r(x - 12, y - 29, 25, 13, edge); r(x - 11, y - 28, 23, 11, '#e8b84a'); r(x - 8, y - 24, 12, 3, '#2a1b2e'); r(x + 3, y - 26, 3, 7, '#2a1b2e'); }
    });
  },
  over() { // the fog behind her
    const c = api.ctx(), edge = me.x - 46 + legs.miss * 7 + Math.sin(t() * 3) * 3, k = c.createLinearGradient(edge - 70, 0, edge + 24, 0);
    k.addColorStop(0, 'rgba(176,184,212,.97)'); k.addColorStop(.7, 'rgba(160,168,200,.8)'); k.addColorStop(1, 'rgba(160,168,200,0)'); c.fillStyle = k; c.fillRect(edge - 400, 0, 424, 400);
  },
};
function station() {
  if (F.ran) return openClue();
  dark(el('p', '', 'A whistle. The last train is leaving, and the fog is right behind you.'), el('p', '', 'Jump over the bags. Duck under the signs.'), button('Run!', () => { hide(); enterRoom('run'); }));
}

/* ---------- the last house ---------- */
const home = {
  w: 236, start: 26, goal: () => 'Put the pieces together.',
  draw() {
    const y = GY(); shell(236, '#7d3f35', '#5f2e2a', '#5a3a2c'); door(16, '#7d1420');
    r(36, y - 46, 40, 46, '#8b98bf'); for (let i = 0; i < 12; i++) r(37 + (i % 4) * 10, y - 45 + Math.floor(i / 4) * 9, 9, 8, i % 3 ? '#7a86ae' : '#98a4c9'); r(33, y - 50, 46, 5, '#c98a5c'); r(44, y - 28, 24, 28, '#1a1020');
    for (let i = 0; i < 5; i++) { const h = 8 + Math.sin(t() * 9 + i * 2) * 5; r(47 + i * 4, y - 3 - h, 4, h, i % 2 ? '#ff9d3c' : '#ffd25c'); } r(46, y - 4, 20, 3, '#5b3530'); glow(56, y - 14, 80, '#ff9d3c', .55);
    for (const x of [40, 58, 68]) { r(x, y - 45, 5, 9, '#c8323f'); r(x, y - 46, 5, 2, '#fff'); r(x + 3, y - 38, 4, 3, '#c8323f'); }
    night(92, y - 92, 44, 38);
    if (save.choices.coin) { const x = 106, b = y - 62; r(x, b - 14, 12, 14, '#f4f8ff'); r(x + 2, b - 24, 9, 10, '#f4f8ff'); r(x + 3, b - 30, 7, 6, '#2a1b2e'); r(x + 1, b - 25, 11, 1, '#2a1b2e'); r(x + 4, b - 20, 1, 1, '#2a1b2e'); if (save.choices.coin === 'button') r(x + 8, b - 20, 1, 1, '#c8323f'); r(x + 6, b - 18, 4, 1, '#ff9d3c'); }
    r(92, y - 92, 44, 1, '#2a1b2e');
    for (const [x, h] of [[150, 14], [168, 11], [184, 15]]) { r(x, y - 88, 13, h + 3, '#e8b84a'); r(x + 2, y - 86, 9, h - 1, '#fff1d6'); r(x + 3, y - 82, 3, 5, G.her.scarf); r(x + 7, y - 83, 3, 6, G.me.coat); }
    r(92, y - 20, 46, 20, '#2f5d50'); r(90, y - 28, 50, 12, '#3a7363'); r(88, y - 22, 6, 22, '#28503f'); r(136, y - 22, 6, 22, '#28503f');
    r(154, y - 17, 40, 4, '#c98a5c'); r(158, y - 13, 3, 13, '#8b5242'); r(187, y - 13, 3, 13, '#8b5242'); [['#1d2c70', 160], ['#b3202c', 167], ['#dfe8fb', 174], ['#1f5240', 181]].forEach(([c, x], i) => { r(x, y - 20 - i % 2, 5, 3, c); });
    pine(217, y + 2, 60, '#2f6b52', '#4d8c70'); for (let i = 0; i < 14; i++) if ((Math.floor(t() * 2) + i) % 4) r(217 + Math.sin(i * 2.4) * (2 + i), y - 50 + i * 3.4, 2, 2, ['#ff5c5c', '#ffd25c', '#6fe08a', '#6fb7ff'][i % 4]); r(216, y - 64, 3, 7, '#ffe09a'); r(214, y - 62, 7, 3, '#ffe09a'); glow(217, y - 60, 40, '#ffd25c', .6);
    bulbs(2, y - 108, 230, 7); if (!has(4)) paper(80, y - 50);
    person(202, y + 3, G.me, { face: -1 });
  },
  spots: () => [
    ...note(4, 78),
    { x: 56, reach: 12, label: 'Warm your hands', act: () => look('It’s warm. You didn’t notice how cold you were.') },
    { x: 114, reach: 15, label: 'Look outside', act: () => look(save.choices.coin === 'took' ? 'The snowman is standing right outside the window. It has one eye. It’s looking at you.' : 'The fog is gone. The snowman is outside the window, showing off its new button.') },
    { x: 174, reach: 22, label: 'Sit at the table', act: () => { hide(); leaveRoom(); toTable(); } },
  ],
};

/* ---------- things lying around in town ---------- */
function town() {
  const list = [...note(0, 265), ...note(3, 757)];
  if (!save.choices.coin) list.push({ x: 92, reach: 13, label: 'Look at the snowman', act: () => api.play_scene('coin') });
  return list;
}
function drawTown() {
  const y = GY(); if (!has(0)) paper(265, y + 5); if (!has(3)) paper(757, y + 5);
  if (!save.choices.coin) r(71, y - 20, 2, 2, '#ffd25c'); else if (save.choices.coin === 'button') r(71, y - 20, 1, 1, '#c8323f');
}
const goal = () => {
  if (save.solved === 0) return 'Follow the radio.';
  if (save.solved === 2 && F.needCoin && !save.choices.coin) return 'Find a coin for the phone.';
  if (save.solved === 2 && F.needCoin && !F.paid) return 'Take the coin to the phone booth.';
  return save.solved >= G.places.length ? 'Go to the last house.' : 'Follow the radio to the next light.';
};
// said out loud when she has been wandering for a while
const nudges = {
  'Follow the radio.': 'Walk right. The radio gets louder when you’re close.',
  'Follow the radio to the next light.': 'Keep walking right, towards the next “!”.',
  'Find a way to turn on the lights.': 'Count what’s on the table, then try the drawer in the counter.',
  'Put the fuse in the fuse box.': 'The fuse box is on the wall, all the way to the right.',
  'Sit down at the table.': 'The table is on the left, under the lamp.',
  'Find a coin for the phone.': 'Go left, all the way back to the snowman. Look at its eyes.',
  'Take the coin to the phone booth.': 'Go right, past the café and the big tree.',
  'Get the film running.': 'Something is shining under the red popcorn machine.',
  'Fix the projector.': 'The projector is just to the right of the popcorn machine.',
  'Take the best seat.': 'Walk to the red seats in front of the screen.',
  'Go to the last house.': 'Keep walking right, to the heart.',
  'Put the pieces together.': 'The table is to the right of the green couch.',
};
const items = () => [F.fuse && !F.light && 'A fuse', save.choices.coin && !F.paid && 'A coin', F.key && !F.film && 'A small key', save.choices.figure && !save.choices.door && 'A gold star'].filter(Boolean);

return {
  rooms: { cafe, cinema, run, home }, town, drawTown, goal, items, nudge: g => nudges[g],
  start: { cafe: () => enterRoom('cafe'), park: tree, phone, cinema: () => enterRoom('cinema'), station },
};
};
