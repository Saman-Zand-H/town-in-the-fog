(() => {
'use strict';

/* ---------- language, saved progress ---------- */
const G = window.GAME;
const params = new URLSearchParams(location.search);
const LANG = params.get('lang') === 'fa' || (!params.get('lang') && G.lang === 'fa') ? 'fa' : 'en';
const RTL = LANG === 'fa';
const tr = v => (v == null ? '' : typeof v === 'string' || Array.isArray(v) ? v : v[LANG] ?? v.en ?? '');
const num = n => (RTL ? String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(n));
const $ = id => document.getElementById(id);
const T = {
  en: {
    title: 'A little mystery', intro: 'Something of yours is hidden in this town.\nFive clues. Only you can solve them.',
    start: 'Start', cont: 'Keep going', look: 'Look closer', goin: 'Go in', clue: (a, b) => `Clue ${a} of ${b}`,
    sample: 'sample clue', check: 'Check', play: '▶\uFE0E Listen', stop: '■\uFE0E Stop',
    wrong: ['Not quite. Here’s a hint.', 'Still no. One more hint.', 'Not that one.'], hint: 'Need a hint?', noidea: 'I have no idea',
    giveup: 'Show me the answer', was: a => `It was “${a}”.`, yes: 'Yes!', found: '3 pieces and a line of a riddle',
    walk: 'Keep walking', last: 'That’s all of them. Someone’s home.', home: 'Go home',
    notes: 'What you’ve found', pieces: n => `${n} of 15 pieces`, close: 'Close', empty: '· · ·', what: 'What am I?',
    door: 'You made it.', doorText: 'And you have all 15 pieces. Come in, it’s warm. Let’s see what they make.', doorBtn: 'Put them together',
    table: 'Put the pieces together', forYou: 'For', guess: 'Guess', again: 'Play again', code: '4 digits', answer: 'Your answer',
  },
  fa: {
    title: 'یه معمای کوچیک', intro: 'یه چیزی مال تو، توی این شهر قایم شده.\nپنج تا سرنخ. فقط خودت می‌تونی حلشون کنی.',
    start: 'شروع', cont: 'ادامه بده', look: 'از نزدیک ببین', goin: 'برو تو', clue: (a, b) => `سرنخ ${num(a)} از ${num(b)}`,
    sample: 'سرنخ نمونه', check: 'بررسی', play: '◀\uFE0E گوش بده', stop: '■\uFE0E توقف',
    wrong: ['نه دقیقاً. یه بار دیگه.', 'نه. بیا یه راهنمایی.', 'بازم نه. یه راهنمایی دیگه.', 'این نبود.'],
    giveup: 'جواب رو نشونم بده', was: a => `جوابش «${a}» بود.`, yes: 'آره!', found: '۳ تا تیکه و یه خط از معما',
    walk: 'به راهت ادامه بده', last: 'همه‌شون رو پیدا کردی. یکی خونه‌ست.', home: 'برو خونه',
    notes: 'چیزایی که پیدا کردی', pieces: n => `${num(n)} تیکه از ۱۵ تا`, close: 'بستن', empty: '· · ·', what: 'من چی‌ام؟',
    door: 'رسیدی.', doorText: 'هر ۱۵ تا تیکه رو هم داری. بیا تو، گرمه. ببینیم چی می‌سازن.', doorBtn: 'بچینشون کنار هم',
    table: 'تیکه‌ها رو کنار هم بچین', forYou: 'برای', guess: 'حدس بزن', again: 'دوباره بازی کن', code: '۴ رقم', answer: 'جواب تو',
  },
};
Object.assign(T, T.en, {
  read: 'Fold the letter', on: 'Go on', path: 'See your path', yours: 'Your path', locked: 'Locked', back: 'Back',
  ending: pet => (pet ? `Ending: Home (with ${tr(G.cat.name)})` : `Ending: Home (${tr(G.cat.name)} came anyway)`), stats: 'Players: 1. Players who got this ending: 100%.', guessWas: g => `Your guess: “${g}”. The answer is at home.`,
}, LANG === 'fa' ? T.fa : {});
if (G.title) { T.title = tr(G.title); T.intro = tr(G.intro); }
document.documentElement.lang = LANG;
document.documentElement.dir = RTL ? 'rtl' : 'ltr';
document.title = T.title;

const KEY = 'fog-town-v3';
let save = { solved: 0, x: 36, choices: {}, letter: false, flags: {}, notes: [] };
if (params.has('reset')) {
  localStorage.removeItem(KEY);
  params.delete('reset');
  history.replaceState(null, '', location.pathname + (String(params) ? '?' + params : ''));
}
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

/* ---------- sound ---------- */
let ac, out, music, muffle, drone, hiss, muted = false;
let fog = 1; // 1 = thick fog, 0 = clear night
function tone(freq, at, len, type = 'triangle', vol = .2, dest = out) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + .012);
  g.gain.exponentialRampToValueAtTime(.0008, at + len);
  o.connect(g).connect(dest); o.start(at); o.stop(at + len + .05);
}
const sfx = {
  tap: () => tone(520, ac.currentTime, .09, 'square', .05),
  no: () => [220, 185].forEach((f, i) => tone(f, ac.currentTime + i * .12, .18, 'square', .05)),
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, ac.currentTime + i * .09, .4, 'triangle', .2)),
  snap: () => [700, 1050].forEach((f, i) => tone(f, ac.currentTime + i * .05, .12, 'triangle', .2)),
  rustle: () => { for (let i = 0; i < 9; i++) tone(900 + Math.random() * 1800, ac.currentTime + i * .05, .05, 'sawtooth', .018); },
  thump: () => [0, .22].forEach((d, i) => { tone(62, ac.currentTime + d, .22, 'sine', .5 - i * .15); tone(124, ac.currentTime + d, .14, 'triangle', .16); }),
  scrape: () => { hiss.gain.cancelScheduledValues(0); hiss.gain.setValueAtTime(.001, ac.currentTime); hiss.gain.linearRampToValueAtTime(.075, ac.currentTime + .35); hiss.gain.linearRampToValueAtTime(.001, ac.currentTime + .8); },
  sneeze: () => { tone(420, ac.currentTime, .3, 'triangle', .16); tone(900, ac.currentTime + .32, .12, 'square', .09); tone(300, ac.currentTime + .36, .2, 'square', .07); },
  meow: () => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(880, t + .14); o.frequency.linearRampToValueAtTime(470, t + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .06); g.gain.linearRampToValueAtTime(0, t + .52); o.connect(g).connect(out); o.start(t); o.stop(t + .55); },
  big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, ac.currentTime + i * .1, 1.6, 'triangle', .17)),
};
const play = name => { if (ac && !muted) sfx[name](); };
// Silent Night (1818, public domain) on a music box. In the fog it is minor, detuned and keeps running down;
// every memory gives one of the flat notes back, so by the last house it's the song everyone knows.
const N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880, B: 987.77, c: 1046.5, d: 1174.66, e: 1318.51, f: 1396.91, '-': 0 };
const FLAT = { E: .6, e: .6, A: .45, B: .7 }; // flat while the fog is thicker than this
const SONG = 'G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 d2 d1 B3 c2 c1 G3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 d2 d1 f1.5 d.5 B1 c3 e3 c1.5 G.5 E1 G1.5 F.5 D1 C5 -4'
  .split(' ').map(s => [s[0], +s.slice(1)]);
let songAt = 0, songI = 0, eerie = 1, rush = false, wind = 1, spookAt = 0, echo = null, noiseBuf = null;
const heard = []; // what was played, for the test script
function mix(clear, hurry = false) { // clear: 0 = deep fog, 1 = clear night
  if (!ac) return; const t = ac.currentTime;
  eerie = 1 - clear; rush = hurry;
  muffle.frequency.setTargetAtTime(1000 + clear ** 2 * 8600, t, .4); echo.gain.setTargetAtTime(eerie * .85, t, .4);
}
function pump() {
  if (!ac || ac.state !== 'running') return;
  if (songAt < ac.currentTime) songAt = ac.currentTime + .1;
  while (songAt < ac.currentTime + 1.5) {
    const [name, beats] = SONG[songI], flat = eerie > (FLAT[name] ?? 2);
    if (eerie > .6 && !rush && wind === 1 && Math.random() < .06) wind = .85; // the spring starts to run out
    if (eerie <= .6 || rush) wind = 1;
    const f = N[name] * 2 ** (-((flat ? 100 : 0) + eerie * (10 + Math.random() * 34) + (1 - wind) * 330) / 1200);
    const beat = rush ? .3 : (.56 + eerie * .3) * (1 + (1 - wind) * 1.9), lost = eerie > .6 && wind === 1 && Math.random() < .1;
    if (f && !lost) {
      const v = 1.8 - eerie * .8; tone(f, songAt, 1.8, 'triangle', .1 * v, music); tone(f * 2, songAt, .9, 'sine', .04 * v, music); if (beats >= 2) tone(f / 4, songAt, 2.2, 'sine', .08 * v, music);
      if (eerie > .55) tone(f / 2 * 1.021, songAt + beat * .5, 2.4, 'sine', .055 * eerie, music); // a second box, a little late and a little wrong
      heard.push(name + (flat ? 'b' : '')); if (heard.length > 40) heard.shift();
    }
    songAt += beats * beat; songI = (songI + 1) % SONG.length;
    if (wind < 1 && (wind -= .15) < .2) { // it stops. then somebody winds it up again
      songAt += 2 + Math.random() * 2; for (let i = 0; i < 5; i++) tone(1500 + (i % 2) * 260, songAt + i * .17, .05, 'square', .035, music);
      songAt += 1.5; wind = 1; songI = 0; heard.push('wound');
    }
  }
  if (ac.currentTime > spookAt) { if (spookAt && eerie > .55 && !rush && !song) spook(); spookAt = ac.currentTime + 11 + Math.random() * 14; }
}
function spook(kind = Math.floor(Math.random() * 4)) { // far away, somewhere to the left or the right
  const t = ac.currentTime + .05, side = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (side.pan) side.pan.value = Math.random() < .5 ? -.75 : .75;
  side.connect(out); side.connect(echo.input); heard.push('spook' + kind);
  const swell = (node, len, vol) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .55); g.gain.linearRampToValueAtTime(0, t + len); node.connect(g).connect(side); };
  if (kind === 0) [0, .42, .84].forEach((d, i) => { tone(105 - i * 6, t + d, .3, 'triangle', .26, side); tone(212, t + d, .12, 'sine', .1, side); }); // knocking
  if (kind === 1) [0, 1.5].forEach(d => { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(d ? 520 : 760, t + d); b.frequency.linearRampToValueAtTime(d ? 340 : 980, t + d + 1.2); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.11, t + d + .6); g.gain.linearRampToValueAtTime(0, t + d + 1.3); n.connect(b).connect(g).connect(side); n.start(t + d); n.stop(t + d + 1.4); }); // breathing in, breathing out
  if (kind === 2) { const o = ac.createOscillator(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(92, t); o.frequency.linearRampToValueAtTime(61, t + 3.4); b.type = 'lowpass'; b.frequency.value = 420; o.connect(b); swell(b, 3.4, .13); o.start(t); o.stop(t + 3.5); } // something heavy, moving
  if (kind === 3) { const o = ac.createOscillator(), v = ac.createOscillator(), d = ac.createGain(); v.frequency.value = 5.2; d.gain.value = 5; v.connect(d).connect(o.frequency); [[392, 0], [415.3, .9], [392, 1.2], [311.1, 1.9]].forEach(([f, at]) => o.frequency.setTargetAtTime(f, t + at, .06)); o.frequency.setValueAtTime(392, t); swell(o, 4.2, .05); for (const n of [o, v]) { n.start(t); n.stop(t + 4.3); } } // someone humming the same song
}
// the song she has to name: it comes out of the static on the phone line
let song = null, songGain = null, songBuffer = null, songLoad = null;
const loadSong = () => fetch(G.song.file).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => ac.decodeAudioData(b)).then(b => { songBuffer = b; return true; }).catch(() => false);
const songReady = async () => { // false: no sound on this phone, or the file never came
  if (!ac) return false; if (songBuffer) return true;
  return Promise.race([songLoad.then(ok => ok || loadSong()), new Promise(r => setTimeout(r, 5000, false))]);
};
function playSong(level) { // 0 to 1, or null to hang up
  if (!ac || (level != null && !songBuffer)) return; const t = ac.currentTime;
  if (level == null) { if (song) { songGain.gain.setTargetAtTime(0, t, .12); song.stop(t + .8); song = null; music.gain.setTargetAtTime(.55, t + .6, .5); } return; }
  if (!song) {
    const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; lp.type = 'lowpass'; lp.frequency.value = 6500; // a phone line, but clear enough to know the song
    song = ac.createBufferSource(); songGain = ac.createGain(); songGain.gain.value = 0;
    Object.assign(song, { buffer: songBuffer, loop: true, loopStart: G.song.from, loopEnd: Math.min(G.song.to, songBuffer.duration) });
    song.connect(hp).connect(lp).connect(songGain).connect(out); song.start(0, G.song.from);
  }
  songGain.gain.setTargetAtTime(level * .42, t, .08); music.gain.setTargetAtTime(.55 * (1 - level), t, .1);
}
function unmute() { // she pressed play, so she wants to hear it, even with the iPhone's silent switch on
  try { navigator.audioSession.type = 'playback'; } catch {}
  if (muted) $('mute').onclick(); ac?.resume();
}
function startSound() {
  if (ac) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  out = ac.createGain(); out.connect(ac.destination);
  music = ac.createGain(); music.gain.value = .55;
  muffle = ac.createBiquadFilter(); muffle.type = 'lowpass'; music.connect(muffle).connect(out);
  const hall = ac.createConvolver(), tail = ac.createBuffer(2, ac.sampleRate * 2.8, ac.sampleRate); // the empty town answers
  for (const ch of [0, 1]) { const d = tail.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  hall.buffer = tail; echo = ac.createGain(); echo.gain.value = 0; echo.input = hall; muffle.connect(hall).connect(echo).connect(out);
  drone = ac.createGain(); drone.gain.value = 0; drone.connect(out);
  for (const f of [55, 58.3, 110.4, 164]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = f > 100 ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = f > 150 ? .25 : .6; o.connect(g).connect(drone); o.start(); }
  const noise = noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), band = ac.createBiquadFilter(); src.buffer = noise; src.loop = true; band.type = 'bandpass'; band.frequency.value = 1700; band.Q.value = .7;
  hiss = ac.createGain(); hiss.gain.value = 0; src.connect(band).connect(hiss).connect(out); src.start();
  ac.resume(); songLoad = loadSong(); setInterval(pump, 400); pump();
}
function drawMute() {
  $('mute').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>'}</svg>`;
}
$('mute').onclick = () => { muted = !muted; if (out) out.gain.value = muted ? 0 : 1; drawMute(); };
addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') ac.resume(); }, true);
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

/* ---------- small helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [16, 8, 0].map((s, i) => clamp(Math.round(((n >> s) & 255) * (k[i] ?? k)), 0, 255).toString(16).padStart(2, '0')).join('');
}
const FONT = { A: '010 101 111 101 101', C: '011 100 100 100 011', E: '111 100 110 100 111', F: '111 100 110 100 100', I: '1 1 1 1 1', N: '1001 1101 1011 1001 1001', M: '10001 11011 10101 10001 10001', S: '011 100 010 001 110', T: '111 010 010 010 010', O: '010 101 101 101 010', P: '110 101 110 100 100' };

/* ---------- the town ---------- */
const cv = $('world'), c = cv.getContext('2d');
let W, H, S, GY, cam = 0, now = 0;
let ctx = c; // drawing helpers write to this
const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function word(s, x, y, col) {
  for (const ch of s) {
    const rows = FONT[ch].split(' ');
    rows.forEach((row, j) => [...row].forEach((b, i) => b === '1' && r(x + i, y + j, 1, 1, col)));
    x += rows[0].length + 1;
  }
}
function glow(x, y, rad, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, col); g.addColorStop(1, 'transparent');
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
  ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); ctx.restore();
}
function pine(x, base, h, col, snow) {
  r(x - 1, base - 3, 3, 3, '#3a2a2a');
  const tiers = 3, th = (h - 3) / tiers;
  for (let k = 0; k < tiers; k++) {
    const w = (h * .62) * (1 - k * .26);
    for (let j = 0; j < th + 2; j++) {
      const ww = Math.max(1, w * (1 - j / (th + 3)));
      r(x - ww / 2, base - 3 - k * th - j, ww, 1, j > th * .55 && snow ? snow : col);
    }
  }
}
function lamp(x, on) {
  r(x, GY - 34, 2, 34, '#232a4a'); r(x - 2, GY - 2, 6, 2, '#232a4a');
  r(x - 2, GY - 41, 6, 7, on ? '#ffe3a0' : '#39436e'); r(x - 3, GY - 43, 8, 2, '#eef3ff'); r(x - 3, GY - 34, 8, 1, '#232a4a');
  if (on) glow(x + 1, GY - 37, 26, '#ffb347', .5);
}
const BULB = ['#ff5c5c', '#ffd25c', '#6fe08a', '#6fb7ff'];
function bulbs(x, y, w, sag = 4) {
  for (let i = 0; i <= w; i += 5) {
    const yy = y + Math.sin((i / w) * Math.PI) * sag, on = (Math.floor(now * 1.6) + i / 5) % 4 < 3;
    r(x + i, yy, 2, 2, on ? BULB[(i / 5) % 4] : '#3d4570');
  }
}
const win = (x, y, w, h, on) => { r(x - 1, y - 1, w + 2, h + 2, '#2a1b2e'); r(x, y, w, h, on ? '#ffc96b' : '#28325c'); if (on) r(x, y, w, h / 3, '#ffe09a'); r(x + w / 2, y, 1, h, '#2a1b2e'); r(x - 1, y + h + 1, w + 2, 1, '#eef3ff'); };
const snowcap = (x, y, w) => { r(x, y, w, 3, '#f4f8ff'); for (let i = 2; i < w - 3; i += 7) r(x + i, y + 3, 4, 1 + (i % 3), '#dbe6fb'); };

const draw = {
  cafe(x, on, party) {
    const y = GY - 58;
    r(x + 60, y - 16, 8, 14, '#5b3530'); r(x + 59, y - 18, 10, 3, '#f4f8ff');
    if (on) for (let i = 0; i < 3; i++) { const k = (now * .35 + i / 3) % 1; ctx.globalAlpha = .5 * (1 - k); r(x + 62 + Math.sin(k * 7 + i) * 3, y - 20 - k * 22, 4, 4, '#cdd6f2'); ctx.globalAlpha = 1; }
    r(x, y, 80, 58, on ? '#8b5242' : '#4a3850'); r(x, y + 52, 80, 6, on ? '#6b3c32' : '#3b2d45');
    snowcap(x - 3, y - 3, 86);
    r(x + 24, y + 5, 30, 9, '#2a1b2e'); word('CAFE', x + 32, y + 7, on ? '#ffe09a' : '#6d6a8c');
    for (let i = 0; i < 10; i++) r(x + 4 + i * 5, y + 18, 5, 7, i % 2 ? (on ? '#fff1d6' : '#77799c') : (on ? '#c8323f' : '#533452'));
    win(x + 7, y + 28, 42, 18, on);
    if (on) { r(x + 15, y + 40, 5, 5, '#fff'); r(x + 20, y + 41, 2, 3, '#fff'); r(x + 34, y + 40, 5, 5, '#fff'); r(x + 39, y + 41, 2, 3, '#fff'); }
    r(x + 57, y + 24, 16, 34, '#2a1b2e'); r(x + 58, y + 25, 14, 33, on ? '#a8643c' : '#3d3050'); r(x + 61, y + 29, 8, 11, on ? '#ffc96b' : '#28325c'); r(x + 69, y + 43, 2, 2, '#e8b84a');
    if (on) glow(x + 28, y + 40, 40, '#ff9d3c', .35);
    if (party) bulbs(x, y + 1, 78, 3);
  },
  park(x, on, party) {
    pine(x + 52, GY, 76, on ? '#2f6b52' : '#25365a', on ? '#e8f1ff' : '#6d7dab');
    if (on) for (let i = 0; i < 16; i++) { const yy = 12 + i * 3.6, w = (1 - yy / 76) * 20; if ((Math.floor(now * 2) + i) % 4) r(x + 52 + Math.sin(i * 2.4) * w, GY - yy, 2, 2, BULB[i % 4]); }
    if (on) { r(x + 51, GY - 82, 3, 7, '#ffe09a'); r(x + 49, GY - 80, 7, 3, '#ffe09a'); glow(x + 52, GY - 78, 20, '#ffd25c', .6); }
    r(x + 4, GY - 12, 26, 3, on ? '#9a6238' : '#3f3c5e'); r(x + 4, GY - 20, 26, 2, on ? '#9a6238' : '#3f3c5e'); r(x + 4, GY - 16, 26, 2, on ? '#9a6238' : '#3f3c5e');
    r(x + 6, GY - 9, 2, 9, '#232a4a'); r(x + 26, GY - 9, 2, 9, '#232a4a'); r(x + 4, GY - 14, 26, 2, '#f4f8ff');
    lamp(x, on);
    if (party) glow(x + 52, GY - 36, 44, '#ff9d3c', .3);
  },
  phone(x, on, party) {
    const ring = on && !party && (now % 1.6) < .7 ? Math.round(Math.sin(now * 60)) : 0;
    for (let i = 0; i < 80; i += 1) { const h = 10 + Math.sin(i * .5) * 2; r(x + i, GY - h, 1, h, on ? '#2f5d50' : '#25365a'); r(x + i, GY - h - 2, 1, 2, '#e8f1ff'); }
    const bx = x + 28 + ring, y = GY - 54;
    r(bx, y, 26, 54, '#2a1b2e'); r(bx + 1, y + 1, 24, 52, on ? '#c8323f' : '#533452'); r(bx + 4, y + 10, 18, 38, on ? '#ffd98a' : '#28325c');
    for (let i = 1; i < 4; i++) r(bx + 4, y + 10 + i * 9.5, 18, 1, on ? '#c8323f' : '#533452');
    r(bx + 12, y + 10, 1, 38, on ? '#c8323f' : '#533452'); r(bx + 4, y + 3, 18, 5, on ? '#fff1d6' : '#77799c');
    r(bx + 7, y + 18, 5, 8, '#2a1b2e'); r(bx - 1, y - 3, 28, 4, '#f4f8ff');
    if (on) glow(bx + 13, y + 28, 36, '#ff9d3c', .45);
    if (ring) { r(bx - 6, y + 14, 3, 1, '#ffe09a'); r(bx - 5, y + 20, 3, 1, '#ffe09a'); r(bx + 29, y + 14, 3, 1, '#ffe09a'); r(bx + 28, y + 20, 3, 1, '#ffe09a'); }
    lamp(x + 70, on);
    if (party) bulbs(x + 2, GY - 13, 76, 1);
  },
  cinema(x, on, party) {
    const y = GY - 72;
    r(x + 4, y, 78, 72, on ? '#5a3a78' : '#3a3360'); r(x + 30, y - 10, 26, 10, on ? '#6b4790' : '#443c6e'); snowcap(x + 28, y - 13, 30); snowcap(x + 1, y - 2, 28); snowcap(x + 57, y - 2, 28);
    r(x + 8, y + 8, 70, 15, '#2a1b2e'); r(x + 10, y + 10, 66, 11, on ? '#fff1d6' : '#6d6a8c'); word('CINEMA', x + 31, y + 13, '#7d1420');
    for (let i = 0; i < 15; i++) { const f = on && (Math.floor(now * 5) + i) % 3; r(x + 8 + i * 5, y + 6, 2, 2, f ? '#ffe09a' : '#4c4274'); r(x + 8 + i * 5, y + 23, 2, 2, f ? '#ffe09a' : '#4c4274'); }
    r(x, y + 25, 86, 4, on ? '#c8323f' : '#533452'); snowcap(x, y + 24, 8); snowcap(x + 78, y + 24, 8);
    r(x + 9, y + 35, 16, 22, '#2a1b2e'); r(x + 10, y + 36, 14, 20, on ? '#6fb7ff' : '#28325c'); r(x + 14, y + 44, 6, 8, on ? '#fff1d6' : '#3f3c5e');
    r(x + 61, y + 35, 16, 22, '#2a1b2e'); r(x + 62, y + 36, 14, 20, on ? '#ff9d7a' : '#28325c'); r(x + 65, y + 43, 8, 4, on ? '#fff1d6' : '#3f3c5e');
    r(x + 31, y + 36, 24, 36, '#2a1b2e'); r(x + 32, y + 37, 11, 35, on ? '#ffc96b' : '#28325c'); r(x + 44, y + 37, 10, 35, on ? '#ffc96b' : '#28325c');
    if (on) glow(x + 43, y + 40, 48, '#ff9d3c', .35);
    if (party) bulbs(x + 4, y + 30, 78, 3);
  },
  station(x, on, party) {
    const y = GY - 60;
    r(x + 6, y, 74, 60, on ? '#4b6a86' : '#343f68'); snowcap(x + 2, y - 3, 82);
    r(x + 32, y - 22, 22, 22, on ? '#5b7d9c' : '#3d4975'); snowcap(x + 30, y - 25, 26);
    r(x + 37, y - 18, 12, 12, '#2a1b2e'); r(x + 38, y - 17, 10, 10, on ? '#fff6e3' : '#77799c'); r(x + 43, y - 16, 1, 5, '#2a1b2e'); r(x + 43, y - 12, 4, 1, '#2a1b2e');
    r(x + 24, y + 5, 38, 9, '#2a1b2e'); word('STATION', x + 30, y + 7, on ? '#ffe09a' : '#6d6a8c');
    win(x + 12, y + 18, 14, 12, on); win(x + 60, y + 18, 14, 12, on);
    const tx = x - 6, ty = GY - 28;
    r(tx, ty, 78, 22, on ? '#2f6b52' : '#25365a'); r(tx, ty + 14, 78, 3, on ? '#e8b84a' : '#4a5380'); r(tx - 1, ty - 3, 80, 3, '#f4f8ff');
    for (let i = 0; i < 5; i++) { r(tx + 5 + i * 11, ty + 4, 8, 8, on ? '#ffd98a' : '#28325c'); }
    r(tx + 62, ty + 2, 11, 20, '#1e2a40'); r(tx + 63, ty + 3, 9, 19, on ? '#e8b84a' : '#3d3050');
    for (const w of [8, 20, 48, 60]) { r(tx + w, GY - 7, 8, 7, '#1a1f38'); r(tx + w + 2, GY - 5, 4, 3, '#8b98bf'); }
    if (on) glow(x + 34, ty + 8, 46, '#ff9d3c', .35);
    if (party) bulbs(x + 6, y + 1, 72, 3);
  },
  home(x, on) {
    const y = GY - 48;
    for (let j = 0; j < 28; j++) { const w = 92 * (1 - j / 30); r(x + 40 - w / 2, y - j, w, 1, j < 2 || (j % 9) < 2 ? '#dbe6fb' : '#f4f8ff'); }
    r(x + 60, y - 30, 9, 20, on ? '#8b5242' : '#4a3850'); r(x + 59, y - 32, 11, 3, '#f4f8ff');
    if (on) for (let i = 0; i < 3; i++) { const k = (now * .3 + i / 3) % 1; ctx.globalAlpha = .5 * (1 - k); r(x + 62 + Math.sin(k * 7 + i) * 3, y - 35 - k * 22, 5, 5, '#cdd6f2'); ctx.globalAlpha = 1; }
    r(x, y, 80, 48, on ? '#a8643c' : '#463a58'); for (let j = 6; j < 48; j += 7) r(x, y + j, 80, 1, on ? '#8b4f30' : '#3b304c');
    win(x + 7, y + 13, 18, 15, on); win(x + 56, y + 13, 18, 15, on);
    r(x + 32, y + 12, 18, 36, '#2a1b2e'); r(x + 33, y + 13, 16, 35, on ? '#7d1420' : '#33284a'); r(x + 46, y + 31, 2, 2, '#e8b84a');
    r(x + 38, y + 18, 7, 7, '#2f6b52'); r(x + 40, y + 20, 3, 3, on ? '#7d1420' : '#33284a'); r(x + 40, y + 24, 3, 2, '#ff5c5c');
    r(x + 28, GY - 3, 26, 3, '#8b98bf');
    const star = !!save.choices.door;
    if (on) { pine(x + 92, GY + 2, 46, '#2f6b52', '#4d8c70'); r(x + 104, GY - 10, 18, 9, '#6b4a78'); r(x + 107, GY - 13, 12, 4, '#7d5a8c'); r(x + 101, GY - 1, 25, 2, '#a8643c'); }
    if (on) { bulbs(x, y + 2, 78, 4); glow(x + 40, y + 20, 70, '#ff9d3c', .5); }
    if (star) { for (let i = 0; i < 12; i++) if ((Math.floor(now * 2) + i) % 4) r(x + 92 + Math.sin(i * 2.4) * (2 + i * .85), GY - 38 + i * 3, 2, 2, BULB[i % 4]); r(x + 91, GY - 49, 3, 7, '#ffe09a'); r(x + 89, GY - 47, 7, 3, '#ffe09a'); glow(x + 92, GY - 45, 46, '#ffd25c', .75); }
  },
};

function person(x, y, look, { walk = 0, face = 1, wave = false } = {}) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(face, 1);
  const st = walk ? Math.round(Math.sin(walk) * 3) : 0, bob = walk ? Math.abs(Math.round(Math.cos(walk))) : 0;
  const { coat, hair, skin, scarf, plaid } = look, dark = shade(coat, .74), light = shade(hair, 1.55), curly = look.hairStyle === 'curly';
  ctx.globalAlpha = .25; r(-7, -1, 14, 2, '#1b2350'); ctx.globalAlpha = 1;
  r(-4 - st, -5, 3, 5, '#2b2440'); r(-4 - st, -1, 4, 1, '#1a1428'); r(1 + st, -5, 3, 5, '#362d50'); r(1 + st, -1, 4, 1, '#1a1428');
  ctx.translate(0, -bob);
  r(-5, -15, 10, 10, coat); r(-6, -7, 12, 3, coat); r(-6, -5, 12, 1, dark); r(-5, -15, 1, 8, dark);
  if (look.zip) { r(3, -16, 1, 11, look.zip); r(3, -13, 1, 2, '#f2f4fa'); }
  if (wave) { const k = Math.sin(now * 8) > 0 ? 1 : 0; r(5, -20, 3, 7, dark); r(6 + k, -23, 3, 3, skin); } else { r(-2 + Math.round(st * .7), -13, 3, 6, dark); r(-2 + Math.round(st * .7), -7, 3, 2, skin); }
  r(-5, -25, 10, 10, skin); r(4, -20, 1, 1, shade(skin, .86));
  if (look.stubble) { r(-2, -17, 7, 2, look.stubble); r(-3, -19, 1, 3, look.stubble); r(3, -19, 2, 1, look.stubble); r(3, -18, 2, 1, '#c9766c'); }
  else { r(1, -19, 2, 1, '#eb9a8c'); r(3, -18, 2, 1, '#c4524f'); }
  r(2, -22, 1, 2, '#2a1b2e'); r(2, -24, 2, 1, hair);
  if (curly) { // messy curls, over the forehead and down the back of the neck
    r(-6, -27, 11, 2, hair); r(-7, -25, 4, 8, hair); r(-6, -17, 3, 2, hair); r(-8, -23, 1, 3, hair); r(-8, -19, 1, 2, hair);
    r(-5, -28, 3, 1, hair); r(-1, -29, 4, 2, hair); r(3, -28, 2, 2, hair); r(5, -26, 1, 2, hair); r(-3, -24, 2, 2, hair); r(-1, -25, 2, 1, hair);
    r(-4, -27, 2, 1, light); r(0, -28, 2, 1, light); r(-6, -23, 1, 2, light); r(-5, -19, 1, 1, light); r(3, -26, 1, 1, light);
  } else { // a short bob, tucked behind the ear
    r(-6, -27, 10, 2, hair); r(-5, -28, 8, 1, hair); r(-7, -26, 4, 11, hair); r(-8, -23, 1, 7, hair); r(-3, -25, 3, 1, hair); r(-3, -24, 2, 2, hair); r(4, -26, 1, 2, hair);
    r(-4, -27, 5, 1, light); r(-6, -24, 1, 5, light);
  }
  r(-2, -21, 1, 2, shade(skin, .86));
  if (scarf) { // big, warm and checked
    const [cream, orange] = plaid;
    r(-6, -16, 12, 4, scarf); r(-5, -12, 4, 8, scarf); r(-7, -15, 1, 2, scarf);
    r(-6, -14, 12, 1, orange); for (const i of [-4, 0, 4]) { r(i, -16, 1, 4, cream); } r(-3, -12, 1, 8, cream); r(-5, -9, 4, 1, orange); r(-5, -6, 4, 1, cream); r(-5, -4, 1, 1, cream); r(-3, -4, 1, 1, cream);
  } else r(-4, -16, 9, 2, dark); // a high collar
  ctx.restore();
}

function cat(x, y, face, sit, step = 0) { // a golden kitten: mostly fluff and eyes
  const { fur, cream, eyes } = G.cat, dk = shade(fur, .84), soft = shade(fur, 1.13), pink = '#f3b09c', st = step ? Math.round(Math.sin(step)) : 0;
  const dots = (col, list) => list.forEach(([a, b, w = 1, h = 1]) => r(a, b, w, h, col));
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(face, 1);
  if (sit) {
    dots(dk, [[-10, -4, 5, 4], [-11, -7, 4, 5], [-12, -6, 1, 3]]); dots(soft, [[-10, -7, 2, 1], [-9, -4, 2, 1]]); dots(cream, [[-11, -9, 2, 2], [-10, -8, 2, 1]]); // tail
    dots(fur, [[-6, -8, 11, 8], [-7, -6, 1, 6], [-5, -11, 9, 4], [-6, -10, 1, 1], [-8, -4, 1, 2]]);
    dots(dk, [[-6, -5, 1, 3], [-5, -2, 3, 1], [-4, -7, 1, 2], [-2, -5, 1, 2]]); dots(soft, [[-5, -9, 2, 1], [-3, -4, 1, 2], [-1, -8, 1, 2]]);
    dots(cream, [[0, -11, 6, 5], [6, -10, 1, 3], [1, -6, 4, 1], [2, -5, 2, 1], [-1, -10, 1, 2]]); // chest
    dots(fur, [[1, -4, 2, 3], [5, -5, 1, 4]]); dots(dk, [[3, -4, 1, 4]]); dots(cream, [[0, -1, 3, 1], [4, -1, 3, 1]]);
  } else {
    dots(fur, [[-10, -14, 4, 7], [-11, -13, 1, 5], [-9, -7, 3, 2]]); dots(dk, [[-7, -13, 1, 5], [-10, -10, 2, 1]]); dots(cream, [[-10, -16, 3, 2], [-11, -15, 1, 2]]);
    for (const [a, col] of [[-6 - st, fur], [-3 + st, dk], [0 + st, dk], [3 - st, fur]]) { r(a, -4, 3, 3, col); r(a, -1, 3, 1, cream); }
    dots(fur, [[-7, -10, 13, 7], [-8, -9, 1, 5], [-5, -11, 6, 1]]); dots(dk, [[-6, -8, 1, 2], [-3, -9, 1, 2], [-5, -5, 2, 1]]); dots(soft, [[-5, -10, 3, 1], [-1, -8, 1, 2], [-2, -6, 2, 1]]);
    dots(cream, [[2, -9, 5, 5], [7, -8, 1, 3], [-5, -3, 2, 1], [-1, -3, 2, 1], [-3, -4, 7, 1]]);
  }
  const hx = sit ? -4 : 1, hy = sit ? -18 : -17;
  for (const e of [0, 8]) { r(hx + e, hy - 2, 3, 3, fur); r(hx + e + (e ? 1 : 0), hy - 3, 2, 1, cream); r(hx + (e ? 10 : 0), hy - 2, 1, 2, cream); r(hx + 1 + e, hy - 2, 1, 2, pink); }
  dots(fur, [[hx, hy, 11, 6], [hx + 1, hy - 1, 9, 8]]); dots(soft, [[hx + 2, hy, 7, 1]]); dots(dk, [[hx + 4, hy - 1, 1, 2], [hx + 6, hy - 1, 1, 2], [hx, hy + 2], [hx + 10, hy + 2]]);
  dots(cream, [[hx - 1, hy + 3, 2, 3], [hx + 10, hy + 3, 2, 3], [hx, hy + 6, 2, 1], [hx + 9, hy + 6, 2, 1], [hx + 3, hy + 4, 5, 3]]); // fluffy cheeks and chin
  r(hx + 5, hy + 3, 1, 1, '#d9796c'); r(hx + 5, hy + 5, 1, 1, '#c98f7c');
  for (const e of [2, 7]) { if (now % 4 > 3.85) r(hx + e, hy + 3, 2, 1, dk); else { r(hx + e, hy + 1, 2, 3, eyes); r(hx + e + 1, hy + 1, 1, 1, '#fff'); } }
  ctx.globalAlpha = .55; dots('#fff', [[hx - 4, hy + 4, 3, 1], [hx - 3, hy + 6, 2, 1], [hx + 12, hy + 4, 3, 1], [hx + 12, hy + 6, 2, 1]]); ctx.globalAlpha = 1;
  ctx.restore();
}
const figure = { on: false, x: 0, walk: 0, stop: false };
function drawFigure() { // someone carrying a tree on their head, pulling a sled
  const col = '#252b4c', st = figure.stop ? 0 : Math.round(Math.sin(figure.walk) * 3), sh = figure.stop ? Math.round(Math.sin(now * 40)) : 0;
  ctx.save(); ctx.translate(Math.round(figure.x) + sh, GY + 1);
  r(-5 - st, -10, 5, 10, col); r(1 + st, -10, 5, 10, col); r(-7, -34, 14, 26, col);
  for (let j = 0; j < 40; j++) { const h = 24 * (1 - j / 42) + (j % 4 === 0 ? 3 : 0); r(-18 + j, -42 - h / 2, 1, h, col); }
  r(-24, -44, 6, 4, col); r(-26, -20, 20, 1, col); r(-48, -13, 20, 12, col); r(-51, -1, 27, 2, col); r(-52, -4, 2, 4, col);
  ctx.restore();
}
const fogTile = make(256, 200);
{ const g = fogTile.getContext('2d'), q = rng(11);
  for (let i = 0; i < 70; i++) { const x = q() * 256, y = 40 + q() * 150, rad = 18 + q() * 40;
    for (const dx of [-256, 0, 256]) { const k = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); k.addColorStop(0, 'rgba(176,184,212,.2)'); k.addColorStop(1, 'rgba(176,184,212,0)'); g.fillStyle = k; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2); } } }
const fogLayer = make(1, 1), fc = fogLayer.getContext('2d');
function drawFog() {
  if (fog < .01) return;
  if (fogLayer.width !== W || fogLayer.height !== H) { fogLayer.width = W; fogLayer.height = H; }
  fc.globalCompositeOperation = 'source-over'; fc.globalAlpha = 1; fc.clearRect(0, 0, W, H);
  const k = fc.createLinearGradient(0, 0, 0, H); k.addColorStop(0, 'rgba(92,100,136,.25)'); k.addColorStop(.42, 'rgba(118,126,160,.86)'); k.addColorStop(.72, 'rgba(136,144,178,.92)'); k.addColorStop(1, 'rgba(70,78,116,.6)');
  fc.globalAlpha = fog; fc.fillStyle = k; fc.fillRect(0, 0, W, H);
  for (const [v, y, a] of [[7, -8, .9], [-4, 14, .7]]) { fc.globalAlpha = fog * a; const o = (((now * v + cam * .8) % 256) + 256) % 256; for (let x = -o; x < W; x += 256) fc.drawImage(fogTile, x, GY - 150 + y); }
  fc.globalCompositeOperation = 'destination-out'; fc.globalAlpha = 1;
  const hole = (x, y, rad, a) => { const g = fc.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.45, `rgba(0,0,0,${a * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.fillStyle = g; fc.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  hole(me.x - cam, GY - 14, 54, .95);
  for (let i = 0; i < save.solved; i++) hole(spot(i) - cam, GY - 34, 96, 1);
  if (save.solved < G.places.length) hole(spot(save.solved) - cam, GY - 34, 60, .4);
  c.drawImage(fogLayer, 0, 0);
  const x = me.x - cam + me.face * 5, y = GY - 9, L = c.createLinearGradient(x, 0, x + me.face * 74, 0);
  L.addColorStop(0, `rgba(255,238,180,${.42 * fog})`); L.addColorStop(1, 'rgba(255,238,180,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = L; c.beginPath(); c.moveTo(x, y); c.lineTo(x + me.face * 74, y - 24); c.lineTo(x + me.face * 74, y + 15); c.fill(); c.restore();
  const v = c.createRadialGradient(W / 2, H * .55, H * .22, W / 2, H * .55, H * .62); v.addColorStop(0, 'rgba(5,7,24,0)'); v.addColorStop(1, `rgba(5,7,24,${.62 * fog})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
const FOGS = [1, .9, .8, .66, .48, 0];
const pal = { x: 0, face: 1, step: 0 }; // the cat, once it follows her
let radioLevel = -1;
function radio(dt) {
  const goal = save.solved >= G.places.length ? HOME + 50 : spot(save.solved), close = figure.on ? 1 : clamp(1 - Math.abs(me.x - goal) / 150, 0, 1);
  fog += (FOGS[save.solved] - fog) * Math.min(1, dt * .9);
  const lvl = Math.round(clamp(close * 5 + (Math.random() - .5) * 1.2, 0, 5));
  if (lvl !== radioLevel && Math.random() < .3) { radioLevel = lvl; $('radio').querySelectorAll('i').forEach((b, i) => b.classList.toggle('on', i < lvl)); }
  $('radio').style.visibility = fog < .05 ? 'hidden' : '';
  if (!ac) return;
  mix(1 - fog); drone.gain.value = screen === 'town' ? fog * .07 : 0;
  if (hissHold != null) hiss.gain.value = hissHold; else if (!figure.on) hiss.gain.value = screen === 'town' && !busy ? close * close * .05 * fog * (.5 + Math.random()) : 0;
}
const STEP = 165, FIRST = 110, HOME = FIRST + G.places.length * STEP + 6, END = HOME + 150;
const spot = i => FIRST + i * STEP + 40;
const seed = rng(7);
const stars = Array.from({ length: 90 }, () => [seed(), seed() * .55, seed()]);
const flakes = Array.from({ length: 90 }, () => ({ x: seed(), y: seed(), v: .5 + seed(), s: seed() < .25 ? 2 : 1 }));
const peak = x => 14 + 36 * Math.abs(((x / 52) % 2) - 1) + 14 * Math.abs(((x / 23 + .4) % 2) - 1);
const me = { x: save.x, face: 1, walk: 0 };
const keys = { left: false, right: false };
let screen = 'title', busy = false;

let room = null, townX = 0, hissHold = null, here = null; // here: what the action button does now
const posX = () => (room ? townX : me.x);
function move(dt, free, a, b) {
  const dir = free ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;
  if (dir) { me.x = clamp(me.x + dir * 64 * dt, a, b); me.face = dir; me.walk += dt * 11; } else me.walk = 0;
}
function nearest(free, list) {
  const best = free ? list.filter(s => Math.abs(s.x - me.x) <= (s.reach || 12)).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0] : null;
  here = best || null; const b = $('act');
  if (b.hidden === !!best) b.hidden = !best;
  if (best && b.textContent !== best.label) b.textContent = best.label;
}
function follow(dt) {
  if (!save.choices.cat) return;
  const gap = save.choices.cat === 'pet' ? 17 : 32, d = me.x - me.face * gap - pal.x; if (Math.abs(d) > 90) pal.x = me.x - me.face * gap;
  if (Math.abs(d) > 2) { pal.x += Math.sign(d) * Math.min(Math.abs(d), 62 * dt); pal.face = Math.sign(d); pal.step += dt * 14; } else { pal.step = 0; pal.face = me.face; }
  cat(pal.x, GY + 7, pal.face, !pal.step, pal.step);
}
const fadeIn = () => cv.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], 650);
function enterRoom(id) {
  townX = me.x; room = P.rooms[id]; room.begin?.(); me.x = room.start; me.face = 1; pal.x = me.x - 14; keys.left = keys.right = false;
  $('pad').hidden = !!room.auto; $('legs').hidden = !room.auto; fadeIn();
}
function leaveRoom() { if (!room) return; room = null; me.x = townX; pal.x = me.x - 14; $('pad').hidden = false; $('legs').hidden = true; fadeIn(); }
function drawRoom(dt) {
  const R = room, free = screen === 'town' && !busy;
  if (R.auto) { if (!busy) R.update(dt); if (room !== R) return; } else move(dt, free, 10, R.w - 10);
  cam = R.w < W ? Math.round((R.w - W) / 2) : Math.round(clamp(me.x - W * (R.auto ? .36 : .5), 0, R.w - W));
  r(0, 0, W, H, '#080b22'); ctx.save(); ctx.translate(-cam, 0); ctx.beginPath(); ctx.rect(0, 0, R.w, H); ctx.clip();
  R.draw();
  const list = R.auto ? [] : R.spots();
  if (free) for (const s of list) if (!s.quiet) { const y = GY - 58 + Math.sin(now * 4 + s.x) * 2, k = Math.abs(s.x - me.x) <= (s.reach || 12); r(s.x - 1, y, 3, 3, k ? '#ffe09a' : '#c9a84f'); if (k) { r(s.x - 2, y + 1, 5, 1, '#ffe09a'); r(s.x, y - 1, 1, 5, '#ffe09a'); } }
  if (R.pose) R.pose(); else { follow(dt); person(me.x, GY + 5, G.her, { walk: me.walk, face: me.face }); }
  R.over?.(); ctx.restore();
  if (R.dark?.()) drawDark();
  $('radio').style.visibility = 'hidden';
  if (ac) { hiss.gain.value = hissHold ?? 0; drone.gain.value = R.dark?.() ? .05 : 0; R.dark?.() ? mix(.08) : R.auto ? mix(.3, true) : mix(1); }
  nearest(free, list);
}
function drawDark() { // only the flashlight
  if (fogLayer.width !== W || fogLayer.height !== H) { fogLayer.width = W; fogLayer.height = H; }
  fc.globalCompositeOperation = 'source-over'; fc.globalAlpha = 1; fc.clearRect(0, 0, W, H); fc.fillStyle = 'rgba(5,6,22,.93)'; fc.fillRect(0, 0, W, H);
  fc.globalCompositeOperation = 'destination-out'; const x = me.x - cam, y = GY - 14, f = me.face;
  let g = fc.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.fillStyle = g; fc.fillRect(x - 40, y - 40, 80, 80);
  g = fc.createRadialGradient(x, y, 0, x, y, 92); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.6, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.fillStyle = g;
  fc.beginPath(); fc.moveTo(x, y); fc.lineTo(x + f * 92, y - 62); fc.lineTo(x + f * 92, y + 24); fc.fill();
  c.drawImage(fogLayer, 0, 0);
}
function drawWorld(dt) {
  ctx = c;
  if (room) return drawRoom(dt);
  const free = screen === 'town' && !busy;
  move(dt, free, 14, END - 20);
  cam = Math.round(clamp(me.x - W / 2, 0, Math.max(0, END - W)));

  const sky = ['#0b1030', '#111640', '#1a1d50', '#262660', '#36306c', '#4a3b76'];
  sky.forEach((col, i) => r(0, Math.floor(GY * i / 6), W, Math.ceil(GY / 6) + 1, col));
  for (const [a, b, p] of stars) if (Math.sin(now * (1 + p * 2) + p * 40) > -.6) r(a * W, b * GY, 1, 1, p > .8 ? '#ffe9b8' : '#c9d3ff');
  const mx = W * .76, my = GY * .2;
  glow(mx, my, 46, '#8fa4ff', .35);
  for (let j = -9; j <= 9; j++) { const w = Math.round(Math.sqrt(81 - j * j)); r(mx - w, my + j, w * 2, 1, '#fff3d0'); }
  r(mx - 4, my - 3, 3, 3, '#ecd9a8'); r(mx + 2, my + 2, 4, 3, '#ecd9a8'); r(mx + 1, my - 6, 2, 2, '#ecd9a8');
  for (let i = 0; i < W; i++) { const h = Math.round(peak(i + cam * .15)); r(i, GY - 22 - h, 1, h + 22, '#39407c'); if (h > 44) { ctx.globalAlpha = 1 - fog * .92; r(i, GY - 22 - h, 1, (h - 44) * .7 + 1 + (i + cam * 3) % 3, '#aab8ea'); ctx.globalAlpha = 1; } }
  const off = cam * .45;
  for (let k = Math.floor(off / 19) - 1; k < (off + W) / 19 + 1; k++) pine(k * 19 - off + ((k * 7) % 5), GY + 2, 24 + ((k * 13) % 5 + 5) % 5 * 4, '#202a58', '#5766a0');

  r(0, GY, W, H - GY, '#b9c7ea'); r(0, GY, W, 2, '#eef3ff'); r(0, GY + 7, W, 9, '#a3b3dd'); r(0, GY + 16, W, H, '#8495c6'); r(0, GY + 34, W, H, '#6677aa'); r(0, GY + 56, W, H, '#4c5b8f');

  ctx.save(); ctx.translate(-cam, 0);
  for (let i = 0; i < G.places.length; i++) {
    const x = FIRST + i * STEP;
    if (x > cam + W + 30 || x < cam - 130) continue;
    draw[G.places[i].type](x, i < save.solved || (i === save.solved && (G.places[i].type !== 'park' || save.flags.tree) && Math.sin(now * 13) + Math.sin(now * 7.3) > -1.55), i < save.solved);
    lamp(x + 118, i < save.solved); pine(x + 136, GY + 1, 30, '#28406a', '#c3d2f5');
  }
  const all = save.solved >= G.places.length;
  draw.home(HOME, all);
  r(62, GY - 9, 13, 9, '#f4f8ff'); r(64, GY - 17, 9, 8, '#f4f8ff'); r(66, GY - 22, 5, 6, '#f4f8ff'); r(65, GY - 23, 7, 1, '#2a1b2e'); r(66, GY - 27, 5, 4, '#2a1b2e'); r(69, GY - 20, 1, 1, '#2a1b2e'); r(71, GY - 19, 3, 1, '#ff9d3c'); r(65, GY - 17, 7, 2, '#c8323f');
  if (all) person(HOME + 77, GY + 3, G.me, { face: -1, wave: !busy && HOME + 77 - me.x > 26 });
  if (save.solved === 3 && !save.choices.cat) cat(FIRST + 2 * STEP + 152, GY + 4, -1, true);
  if (figure.on) { if (!figure.stop) { figure.x += dt * 27; figure.walk += dt * 5; } drawFigure(); }
  if (screen === 'town' && !busy) {
    const tx = all ? HOME + 50 : spot(save.solved), ty = GY - (all ? 92 : 104) + Math.sin(now * 4) * 2;
    r(tx - 6, ty, 13, 14, '#2a1b2e'); r(tx - 5, ty + 1, 11, 12, '#ffd25c'); r(tx - 1, ty + 14, 3, 2, '#2a1b2e');
    if (all) { r(tx - 3, ty + 4, 3, 3, '#b3202c'); r(tx + 1, ty + 4, 3, 3, '#b3202c'); r(tx - 3, ty + 6, 7, 2, '#b3202c'); r(tx - 2, ty + 8, 5, 1, '#b3202c'); r(tx - 1, ty + 9, 3, 1, '#b3202c'); r(tx, ty + 10, 1, 1, '#b3202c'); }
    else { r(tx - 1, ty + 3, 3, 5, '#2a1b2e'); r(tx - 1, ty + 9, 3, 2, '#2a1b2e'); }
  }
  P.drawTown(); follow(dt);
  person(me.x, GY + 5, G.her, { walk: me.walk, face: me.face });
  ctx.restore();
  radio(dt); drawFog();

  for (const f of flakes) {
    f.y += f.v * dt * .09; f.x += Math.sin(now + f.v * 9) * dt * .008;
    if (f.y > 1) { f.y = 0; f.x = Math.random(); }
    r((((f.x * W - cam * .3 * f.v) % W) + W) % W, f.y * H, f.s, f.s, '#f4f8ff');
  }

  if (free) for (const [id, sc] of Object.entries(G.scenes)) if (id !== 'door' && sc.after === save.solved && !save.choices[id] && me.x >= FIRST + (sc.after - 1) * STEP + 130) { play_scene(id); break; }
  nearest(free && !busy, [...P.town(), all ? { x: HOME + 66, reach: 24, label: T.goin, act: atDoor } : { x: spot(save.solved), reach: 34, label: T.look, act: () => P.start[G.places[save.solved].type]() }]);
}

/* ---------- the picture on the jigsaw ---------- */
const PW = 96, PH = 160;
const low = make(PW, PH), lc = low.getContext('2d');
const sceneRand = rng(21);
const pstars = Array.from({ length: 26 }, () => [sceneRand() * PW, 22 + sceneRand() * 60, sceneRand()]);
function scene(t, o = {}) {
  const { shake = 0, jump = 0 } = o; // jump: 0 = cat next to the gift, 1 = cat on top of it
  const g = G.gift, keep = ctx; ctx = lc;
  ['#0f1740', '#15205a', '#1d2c70', '#2a3b86', '#3a4c98'].forEach((col, i) => r(0, i * 26, PW, 27, col));
  for (const [x, y, p] of pstars) if (Math.sin(t * 2 + p * 30) > -.7) r(x, y, 1, 1, '#dfe6ff');
  for (let j = -8; j <= 8; j++) { const w = Math.round(Math.sqrt(64 - j * j)); r(74 - w, 42 + j, w * 2, 1, '#fff3d0'); }
  r(70, 39, 3, 3, '#ecd9a8'); r(76, 44, 3, 2, '#ecd9a8');
  for (let i = 0; i < PW; i++) { const h = Math.round(peak(i * 1.2 + 14) * .55); r(i, 112 - h, 1, h, '#4a5cab'); if (h > 23) r(i, 112 - h, 1, (h - 23) * .7 + 1 + i % 3, '#cdd8f7'); }
  [[7, 34], [90, 40], [80, 26], [22, 24]].forEach(([x, h]) => pine(x, 118, h, '#23395f', '#a9bce8'));
  r(2, 104, 15, 12, '#8b5242'); for (let j = 0; j < 7; j++) r(1 + j, 103 - j, 17 - j * 2, 1, '#f4f8ff'); r(5, 107, 4, 4, '#ffd98a'); r(11, 108, 4, 8, '#5b3530');
  r(0, 114, PW, 46, '#dfe8fb'); r(0, 114, PW, 2, '#ffffff'); r(0, 138, PW, 22, '#c3d1f0'); r(0, 150, PW, 10, '#aabce4');
  for (let i = 0; i < 6; i++) r(8 + i * 4 + (i % 2) * 2, 152 - i * 5, 2, 1, '#93a6d6');
  r(88, 138, 2, 14, '#fff'); r(83, 135, 7, 2, '#fff'); r(82, 137, 2, 3, '#fff'); [[88, 140], [88, 145], [85, 135]].forEach(([x, y]) => r(x, y, 2, 2, '#c8323f'));
  for (let i = 0; i < PW; i++) { const y = 7 + Math.sin(i / PW * Math.PI) * 9 + Math.sin(i * 1.9) * 2; r(i, 0, 1, y, '#1f5240'); r(i, y, 1, 3, i % 3 ? '#2f6b52' : '#1f5240'); if (i % 5 === 0) r(i, y - 2, 2, 1, '#e8f1ff'); }
  [[14, 17, '#c8323f'], [35, 22, '#e8b84a'], [58, 22, '#6fb7ff'], [82, 16, '#c8323f']].forEach(([x, y, col]) => { r(x + 2, y - 3, 1, 3, '#e8b84a'); r(x, y + 1, 5, 4, col); r(x + 1, y, 3, 6, col); r(x + 1, y + 1, 1, 2, '#fff'); });

  const sx = Math.round(Math.sin(t * 45) * shake * 2), bx = 20 + sx, by = 88, paper = g.paper, dk = shade(paper, .74);
  r(14, 133, 68, 4, '#93a6d6');
  r(bx, by, 56, 46, paper);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) { const px = bx + 2 + i * 8 + (j % 2) * 3, py = by + 4 + j * 7; r(px + 1, py, 1, 3, g.pattern); r(px, py + 1, 3, 1, g.pattern); }
  r(bx, by, 4, 46, shade(paper, 1.18)); r(bx + 52, by, 4, 46, dk); r(bx, by + 43, 56, 3, dk); r(bx, by, 56, 3, dk);
  const rib = g.ribbon, rd = shade(rib, [.86, .74, .6]);
  r(bx + 24, by, 8, 46, rib); r(bx + 31, by, 1, 46, rd); r(bx, by + 25, 56, 7, rib); r(bx, by + 31, 56, 1, rd);
  r(bx - 3, 78, 62, 12, paper); r(bx - 3, 88, 62, 2, dk); r(bx - 3, 78, 62, 2, shade(paper, 1.18));
  for (let i = 0; i < 7; i++) { r(bx + 1 + i * 9, 83, 3, 1, g.pattern); r(bx + 2 + i * 9, 82, 1, 3, g.pattern); }
  r(bx + 24, 78, 8, 12, rib);
  for (const s of [-1, 1]) {
    lc.save(); lc.translate(bx + 28, 78); lc.scale(s, 1);
    for (let i = 0; i < 5; i++) r(3 + i * 1.6, 1 + i * 2, 4, 3, i % 2 ? rib : rd);
    for (let i = 0; i < 15; i++) { const end = Math.max(0, i - 11), up = 2 + i * .7 - end * 2, dn = 2 + i * .25 - end; r(2 + i, -3 - up, 1, up + dn, rib); if (i > 2 && i < 13) r(2 + i, -3, 1, dn - 1, rd); }
    r(0, -7, 4, 8, rib); r(0, 0, 4, 1, rd);
    lc.restore();
  }
  const air = jump > 0 && jump < 1;
  cat(lerp(12, 48, jump) + (jump === 1 ? sx : 0), lerp(146, 79, jump) - Math.sin(jump * Math.PI) * 30, 1, !air, air ? 1.6 : 0);
  ctx = keep;
}
// The tag is drawn sharp, on top of the pixels, so the name is readable.
function tag(g, x, y, k) {
  g.save(); g.translate(x + 57 * k, y + 92 * k); g.rotate(-.09);
  g.strokeStyle = '#e8b84a'; g.lineWidth = k; g.beginPath(); g.moveTo(2 * k, 2 * k); g.lineTo(-7 * k, -13 * k); g.stroke();
  g.fillStyle = '#2a1b2e'; g.fillRect(-k, -k, 32 * k, 17 * k); g.fillStyle = '#fff6e3'; g.fillRect(0, 0, 30 * k, 15 * k);
  g.fillStyle = '#7d1420'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = RTL ? 'rtl' : 'ltr';
  let size = 7.5 * k; const s = `${T.forYou} ${tr(G.her.name)}`;
  g.font = `700 ${size}px Vazirmatn, sans-serif`;
  const w = g.measureText(s).width; if (w > 26 * k) g.font = `700 ${size * 26 * k / w}px Vazirmatn, sans-serif`;
  g.fillText(s, 15 * k, 8 * k); g.restore();
}
function picture(w) {
  const p = make(Math.round(w), Math.round(w / PW * PH)), g = p.getContext('2d');
  scene(1); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, p.width, p.height); tag(g, 0, 0, p.width / PW);
  return p;
}

/* ---------- jigsaw pieces ---------- */
const COLS = 3, ROWS = 5;
// the sky and corners first, the gift itself last
const ORDER = [0, 5, 12, 2, 3, 14, 1, 13, 6, 4, 9, 8, 11, 7, 10];
const er = rng(99), sign = () => (er() < .5 ? 1 : -1);
const across = Array.from({ length: ROWS }, () => Array.from({ length: COLS - 1 }, sign));
const down = Array.from({ length: ROWS - 1 }, () => Array.from({ length: COLS }, sign));
function outline(g, i, s) {
  const col = i % COLS, row = Math.floor(i / COLS);
  const side = (x, y, dx, dy, k) => {
    const P = (t, n) => [x + dx * t * s + dy * n * k * s, y + dy * t * s - dx * n * k * s];
    if (k) {
      g.lineTo(...P(.37, 0));
      g.bezierCurveTo(...P(.46, -.01), ...P(.28, .23), ...P(.5, .23));
      g.bezierCurveTo(...P(.72, .23), ...P(.54, -.01), ...P(.63, 0));
    }
    g.lineTo(...P(1, 0));
  };
  g.beginPath(); g.moveTo(0, 0);
  side(0, 0, 1, 0, row ? -down[row - 1][col] : 0);
  side(s, 0, 0, 1, col < COLS - 1 ? across[row][col] : 0);
  side(s, s, -1, 0, row < ROWS - 1 ? down[row][col] : 0);
  side(0, s, 0, -1, col ? -across[row][col - 1] : 0);
  g.closePath();
}
function pieceImage(pic, i, s) { // s: cell size in real pixels
  const m = s * .27, k = make(Math.ceil(s + m * 2), Math.ceil(s + m * 2)), g = k.getContext('2d');
  g.translate(m, m); g.save(); outline(g, i, s); g.clip();
  g.drawImage(pic, -(i % COLS) * s, -Math.floor(i / COLS) * s, COLS * s, ROWS * s);
  g.lineWidth = s * .035; g.strokeStyle = 'rgba(255,255,255,.4)'; g.translate(s * .012, s * .012); outline(g, i, s); g.stroke(); g.restore();
  outline(g, i, s); g.lineWidth = Math.max(1, s * .014); g.strokeStyle = 'rgba(20,12,30,.75)'; g.stroke();
  return k;
}

/* ---------- the table: jigsaw, then the gift ---------- */
const tv = $('table'), tc = tv.getContext('2d');
let cw, ch, dpr, cell, board, tray, pic, pieces = [], drag = null, sparks = [];
let mode = 'jig', modeAt = 0, cues = []; // cues: [seconds, what to do], on the same clock as the drawing

function layout() {
  cw = innerWidth; ch = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  tv.width = cw * dpr; tv.height = ch * dpr; tv.style.width = cw + 'px'; tv.style.height = ch + 'px';
  const wide = cw > ch * 1.05, top = 60;
  cell = Math.floor(wide ? Math.min((ch - top - 24) / ROWS, cw * .4 / COLS) : Math.min((ch - top) * .6 / ROWS, (cw - 40) / COLS));
  const bw = cell * COLS, bh = cell * ROWS;
  board = wide ? { x: Math.round(cw * .28 - bw / 2), y: top + 6 } : { x: Math.round((cw - bw) / 2), y: top };
  board.w = bw; board.h = bh;
  tray = wide ? { x: board.x + bw + 30, y: top + 6, w: cw - board.x - bw - 60, h: bh, n: 5 } : { x: 8, y: top + bh + 12, w: cw - 16, h: ch - top - bh - 22, n: 5 };
  tray.rows = 15 / tray.n; tray.s = Math.min(.95, Math.min(tray.w / tray.n, tray.h / tray.rows) / (cell * 1.3));
  pic = picture(cell * dpr * COLS);
  const slots = rng(5), order = [...Array(15).keys()].map(i => [slots(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const old = pieces;
  pieces = order.map((i, k) => {
    const tx = board.x + (i % COLS + .5) * cell, ty = board.y + (Math.floor(i / COLS) + .5) * cell;
    const locked = old.find(p => p.i === i)?.locked || false;
    const hx = tray.x + (k % tray.n + .5) * tray.w / tray.n, hy = tray.y + (Math.floor(k / tray.n) + .5) * tray.h / tray.rows;
    return { i, tx, ty, locked, x: locked ? tx : hx, y: locked ? ty : hy, s: locked ? 1 : tray.s, img: pieceImage(pic, i, cell * dpr), sh: null };
  });
  for (const p of pieces) {
    p.sh = make(p.img.width, p.img.height); const g = p.sh.getContext('2d');
    g.drawImage(p.img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#14060a'; g.fillRect(0, 0, p.sh.width, p.sh.height);
  }
  drag = null;
}
const at = e => ({ x: e.clientX, y: e.clientY });
tv.addEventListener('pointerdown', e => {
  if (mode !== 'jig') return;
  const p = at(e);
  for (let k = pieces.length - 1; k >= 0; k--) {
    const q = pieces[k], reach = Math.max(24, cell * q.s * .58);
    if (q.locked || q.fly || Math.abs(p.x - q.x) > reach || Math.abs(p.y - q.y) > reach) continue;
    drag = { q, dx: q.x - p.x, dy: q.y - p.y }; pieces.push(pieces.splice(k, 1)[0]);
    try { tv.setPointerCapture(e.pointerId); } catch {}
    play('tap'); break;
  }
});
tv.addEventListener('pointermove', e => { if (drag) { const p = at(e); drag.q.x = clamp(p.x + drag.dx, 10, cw - 10); drag.q.y = clamp(p.y + drag.dy, 10, ch - 10); } });
function lock(q) {
  q.locked = true; q.fly = false; q.x = q.tx; q.y = q.ty; q.s = 1; pieces.unshift(pieces.splice(pieces.indexOf(q), 1)[0]);
  save.placed = pieces.filter(p => p.locked).map(p => p.i); store();
  play('snap'); burst(q.x, q.y, 10);
  if (pieces.every(p => p.locked)) { $('catmove').hidden = true; setTimeout(() => setMode('zoom'), 450); }
}
function drop() {
  if (!drag) return;
  const q = drag.q; drag = null;
  if (Math.hypot(q.x - q.tx, q.y - q.ty) < cell * .4) lock(q);
}
$('catmove').onclick = () => { const q = mode === 'jig' && pieces.find(p => !p.locked && !p.fly && p !== drag?.q); if (q) { q.fly = true; play('meow'); } };
tv.addEventListener('pointerup', drop); tv.addEventListener('pointercancel', drop);
function burst(x, y, n, wide = 1) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (40 + Math.random() * 130) * wide; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * wide, life: 1, d: wide > 1 ? .35 : 1.4, c: [...BULB, '#fff6e3'][i % 5], s: 3 + Math.random() * 4 }); }
}
function setMode(m) {
  mode = m; modeAt = now; cues = [];
  if (m === 'zoom') { play('yes'); $('table-title').hidden = true; cues = [[2.2, askRiddle]]; }
  if (m === 'cat') { play('rustle'); cues = [[1.2, () => play('meow')], [2.1, () => { play('snap'); play('rustle'); burst(cw / 2, ch * .22, 16); }], [3, () => { play('big'); burst(cw / 2, ch * .25, 60, 2); }], [4.2, finale]]; }
}
function drawTable(dt) {
  const g = tc, t = now - modeAt;
  while (cues.length && t >= cues[0][0]) cues.shift()[1]();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#4a2c22'; g.fillRect(0, 0, cw, ch);
  for (let y = 0, k = 0; y < ch; y += 74, k++) { g.fillStyle = k % 2 ? '#513126' : '#472a20'; g.fillRect(0, y, cw, 74); g.fillStyle = '#38201a'; g.fillRect(0, y, cw, 3); g.fillRect((k * 173) % cw, y, 3, 74); }

  if (mode === 'jig') {
    g.fillStyle = '#38201a'; g.fillRect(board.x - 6, board.y - 6, board.w + 12, board.h + 12); g.fillStyle = '#5f3c2f'; g.fillRect(board.x, board.y, board.w, board.h);
    g.strokeStyle = 'rgba(30,14,10,.45)'; g.lineWidth = 1.5;
    for (let i = 0; i < 15; i++) { g.save(); g.translate(board.x + (i % COLS) * cell, board.y + Math.floor(i / COLS) * cell); outline(g, i, cell); g.stroke(); g.restore(); }
    for (const p of pieces) if (p.fly) { p.x = lerp(p.x, p.tx, Math.min(1, dt * 7)); p.y = lerp(p.y, p.ty, Math.min(1, dt * 7)); }
    const landed = pieces.find(p => p.fly && Math.hypot(p.x - p.tx, p.y - p.ty) < 2); if (landed) lock(landed);
    for (const p of pieces) {
      const held = drag?.q === p, over = p.y < board.y + board.h && p.x > board.x - cell * .3 && p.x < board.x + board.w + cell * .3;
      p.s = lerp(p.s, held || p.locked || over ? 1 : tray.s, Math.min(1, dt * 14));
      const w = p.img.width / dpr * p.s;
      if (!p.locked) { g.globalAlpha = held ? .35 : .5; g.drawImage(p.sh, p.x - w / 2 + (held ? 5 : 2), p.y - w / 2 + (held ? 10 : 4), w, w); g.globalAlpha = 1; }
      g.drawImage(p.img, p.x - w / 2, p.y - w / 2, w, w);
    }
  } else {
    const z = mode === 'zoom' ? ease(part(t, .3, 1.7)) : 1;
    const small = Math.min(cw, ch * .5 / PH * PW * 1.35);
    const ww = lerp(board.w, small, z), hh = ww / PW * PH;
    const x = lerp(board.x, (cw - small) / 2, z), y = lerp(board.y, -small / PW * 26 + (mode === 'cat' ? ease(part(t, 0, .8)) * ch * .07 : 0), z);
    const o = mode === 'cat'
      ? { jump: part(t, 1.4, 2.1), shake: part(t, .1, .3) * (1 - part(t, .7, .9)) + (t > 2.1 && t < 2.5 ? 1 : 0) }
      : { shake: mode === 'ask' && now % 3 > 2.4 ? .5 : 0 };
    scene(now, o);
    if (z > 0) { g.globalAlpha = z; g.fillStyle = '#0f1740'; g.fillRect(0, 0, cw, y + 2); g.fillStyle = '#aabce4'; g.fillRect(0, y + hh - 2, cw, ch); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, 1, PH, 0, y, cw, hh); g.globalAlpha = 1; }
    g.imageSmoothingEnabled = false; g.drawImage(low, x, y, ww, hh);
    const k = ww / PW; tag(g, x, y, k);
    if (mode === 'zoom' && t < 1) { g.globalAlpha = Math.max(0, .8 - t * .9); g.fillStyle = '#fff'; g.fillRect(x, y, ww, hh); g.globalAlpha = 1; }
    g.fillStyle = '#fff';
    for (const f of flakes) { f.y += f.v * dt * .07; if (f.y > 1) { f.y = 0; f.x = Math.random(); } g.globalAlpha = z * .9; g.fillRect(f.x * cw + Math.sin(now + f.v * 9) * 8, f.y * ch, f.s * 2.5, f.s * 2.5); }
    g.globalAlpha = 1;
  }
  sparks = sparks.filter(p => (p.life -= dt * p.d) > 0);
  for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); }
  g.globalAlpha = 1;
}

/* ---------- cards ---------- */
const card = $('card'), voice = $('voice');
function el(tagName, cls, text) { const e = document.createElement(tagName); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function show(...kids) { card.className = 'card'; card.replaceChildren(...kids.filter(Boolean)); $('overlay').hidden = false; $('overlay').classList.remove('low'); card.scrollTop = 0; busy = true; keys.left = keys.right = false; }
function hide() { stopVoice(); cv.classList.remove('up'); $('overlay').hidden = true; busy = false; }
function button(text, fn, cls = 'big') { const b = el('button', cls, text); b.type = 'button'; b.onclick = () => { play('tap'); fn(); }; return b; }
let voiceBtn = null;
function stopVoice() { voice.pause(); if (voiceBtn) voiceBtn.textContent = T.play; if (song) playSong(null); else if (music) music.gain.value = .55; }
voice.onended = stopVoice;

const norm = s => s.normalize('NFKC').toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[أإآ]/g, 'ا')
  .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function off(a, b) { // number of typos between two words
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function right(input, answers) {
  const a = norm(input), tight = a.replace(/ /g, '');
  if (!tight) return false;
  return answers.some(x => {
    const b = norm(x), bt = b.replace(/ /g, '');
    if (tight === bt) return true;
    return (' ' + a + ' ').includes(' ' + b + ' ') || (bt.length >= 5 && off(tight, bt) <= (bt.length >= 9 ? 2 : 1));
  });
}
function wheels(n, icons = []) {
  const box = el('div', 'wheels'), v = Array(n).fill(0); box.dir = 'ltr';
  v.forEach((_, i) => {
    const col = el('div'), digit = el('b', '', '0');
    const arrow = (d, path, name) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', name); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`; b.onclick = () => { v[i] = (v[i] + d + 10) % 10; digit.textContent = v[i]; play('tap'); }; return b; };
    if (icons.length) col.append(el('span', '', icons[i] || '\u00a0'));
    col.append(arrow(1, 'M12 6l9 11H3z', 'Up'), digit, arrow(-1, 'M12 18L3 7h18z', 'Down')); box.append(col);
  });
  Object.defineProperty(box, 'value', { get: () => v.join('') });
  return box;
}
function answerForm({ code, labels, label, answers, onRight, onWrong }) {
  if (code) {
    const f = el('form', 'lock'), w = wheels(answers[0].length, labels); f.append(w, el('button', 'big', label));
    f.onsubmit = e => { e.preventDefault(); if (answers.includes(w.value)) onRight(w.value); else { play('no'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); onWrong(); } };
    return f;
  }
  const f = el('form'), inp = el('input'), b = el('button', 'big', label);
  inp.dir = RTL ? 'rtl' : 'ltr';
  inp.placeholder = T.answer; inp.setAttribute('aria-label', T.answer);
  inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false;
  f.append(inp, b);
  f.onsubmit = e => {
    e.preventDefault();
    if (!inp.value.trim()) return inp.focus();
    if (!answers || right(inp.value, answers)) { inp.blur(); onRight(inp.value.trim()); } else { play('no'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); inp.select(); onWrong(inp.value); }
  };
  return f;
}

function hintLine(h) {
  const p = el('p', 'hint', tr(h.text || h));
  if (h.link) { const a = el('a', '', h.label); a.href = h.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(' ', a); }
  return p;
}
function openClue() {
  const n = save.solved, p = G.places[n];
  const meta = el('div', 'meta'); meta.append(el('span', '', T.clue(n + 1, G.places.length))); if (p.sample) meta.append(el('span', 'sample', T.sample));
  const media = [];
  let zoom = p.zoom || 5, zoomTo = zoom, repaint = () => {};
  if (p.photo) {
    const k = make(720, 540), g = k.getContext('2d'), im = new Image(); k.className = 'photo';
    repaint = () => {
      const base = Math.min(im.width / 4, im.height / 3), w = base * 4 / zoom, h = base * 3 / zoom, [fx, fy] = p.focus || [.5, .5];
      g.drawImage(im, clamp(fx * im.width - w / 2, 0, im.width - w), clamp(fy * im.height - h / 2, 0, im.height - h), w, h, 0, 0, 720, 540);
      if (Math.abs(zoom - zoomTo) > .01 && k.isConnected) { zoom = lerp(zoom, zoomTo, .1); requestAnimationFrame(repaint); }
    };
    im.onload = repaint; im.src = p.photo; media.push(k);
  }
  if (p.voice) {
    voice.src = p.voice;
    voiceBtn = button(T.play, () => { if (voice.paused) { voice.currentTime = 0; voice.play(); if (music) music.gain.value = .06; voiceBtn.textContent = T.stop; } else stopVoice(); }, 'play');
    media.push(voiceBtn);
  }
  if (p.emoji) media.push(el('div', 'emoji', p.emoji));
  const say = el('p', 'say'), hints = el('div'); say.setAttribute('aria-live', 'polite');
  let wrong = 0, given = 0;
  const more = button(T.hint, () => hint(), 'link'), all = p.hints.length;
  const hint = () => {
    if (given >= all) return reward(n, true);
    hints.append(hintLine(p.hints[given++])); if (given >= all) more.textContent = T.giveup;
  };
  const form = answerForm({
    code: p.code, labels: p.labels, label: T.check, answers: p.answers, onRight: () => reward(n),
    onWrong: () => {
      say.textContent = T.wrong[Math.min(++wrong, 3) - 1]; if (given < all) hint();
      if (p.photo) { zoomTo = Math.max(1, zoomTo * .68); repaint(); }
    },
  });
  const x = button(T.close, hide, 'link');
  show(meta, el('h2', '', tr(p.name)), el('p', '', tr(p.story)), ...media, el('p', 'q', tr(p.question)), form, say, hints, more, x);
}
function reward(n, gaveUp) {
  const p = G.places[n];
  stopVoice(); play('yes');
  save.solved = Math.max(save.solved, n + 1); save.x = posX(); store(); hud();
  const row = el('div', 'pieces'), big = picture(3 * 130);
  ORDER.slice(n * 3, n * 3 + 3).forEach(i => row.append(pieceImage(big, i, 130)));
  const face = el('div', 'tarot'); let art;
  if (p.photo) { art = el('img'); art.src = p.photo; art.alt = ''; }
  else { art = make(96, 90); const keep = ctx, gy = GY; ctx = art.getContext('2d'); GY = 82; r(0, 0, 96, 90, '#1d2560'); for (let i = 0; i < 24; i++) r((i * 37) % 96, (i * 23) % 60, 1, 1, '#dfe6ff'); r(0, 82, 96, 8, '#dfe8fb'); ctx.save(); ctx.translate(p.type === 'station' ? 10 : 7, 0); draw[p.type](0, true, true); ctx.restore(); ctx = keep; GY = gy; }
  face.append(art, el('b', '', tr(p.card)));
  const last = save.solved >= G.places.length;
  const fa = /[\u0600-\u06FF]/, shown = p.answers.find(a => fa.test(a) === RTL) || p.answers[0];
  show(face, gaveUp ? el('p', 'q center', T.was(p.reveal || shown)) : null, el('p', 'center', tr(p.after)), el('p', 'q center', T.found), row, el('p', 'riddle center', tr(p.riddle)), last ? el('p', '', T.last) : null, button(last ? T.home : T.walk, () => { hide(); leaveRoom(); if (last) { me.x = HOME - 44; pal.x = me.x - 14; save.x = me.x; store(); fadeIn(); } chapter(); }));
}
function chapter() {
  const n = save.solved, box = $('chapter'), last = n >= G.places.length;
  box.querySelector('small').textContent = last ? 'The last chapter' : `Chapter ${n + 1}`; box.querySelector('b').textContent = last ? 'Home' : tr(G.places[n].name);
  box.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 3200);
}
function pause(ms, next) { busy = true; setTimeout(() => { busy = false; next(); }, ms); }
function notes() {
  const ul = el('ul', 'lines');
  G.places.forEach((p, i) => ul.append(el('li', i < save.solved ? '' : 'empty', i < save.solved ? tr(p.riddle) : T.empty)));
  const bag = P.items(), kept = el('ul', 'lines'); save.notes.forEach(i => kept.append(el('li', '', tr(G.notes[i]))));
  show(el('h2', '', T.notes), el('p', '', T.pieces(save.solved * 3)), bag.length ? el('p', 'q', `In your pocket: ${bag.join(', ').toLowerCase()}`) : null, ul, el('p', 'q', T.what),
    save.notes.length ? el('p', 'q', `Notes: ${save.notes.length} of ${G.notes.length}`) : null, save.notes.length ? kept : null, button(T.close, hide));
}
const say_ = v => tr(v).replace(/\{me\}/g, tr(G.me.name)).replace(/\{cat\}/g, tr(G.cat.name)).replace(/\{guess\}/g, save.guess || '');
let toastOff;
function toast(text) { if (!text) return; const t = $('toast'); t.textContent = say_(text); t.classList.add('on'); clearTimeout(toastOff); toastOff = setTimeout(() => t.classList.remove('on'), 3800); }
function dark(...kids) { show(...kids); card.classList.add('dark'); $('overlay').classList.add('low'); cv.classList.add('up'); }
function letter() {
  const kids = G.letter.map(t => el('p', '', tr(t)));
  show(...kids, el('p', 'from', tr(G.letterFrom)), button(T.read, () => { save.letter = true; store(); hide(); chapter(); }));
  card.classList.add('letter');
}
function outcome(id, opt, next) {
  const sc = G.scenes[id];
  save.choices[id] = opt.id; save.x = posX(); store();
  if (id === 'cat') { pal.x = FIRST + 2 * STEP + 152; play('meow'); }
  const done = () => { figure.on = false; hide(); toast(opt.toast || sc.toast); next?.(); };
  dark(el('p', '', say_(opt.then)), sc.found ? el('p', '', say_(sc.found)) : null, button(T.on, done));
  if (id === 'door') play('yes');
}
function play_scene(id, next) {
  const sc = G.scenes[id];
  if (sc.hold) return breathe(id);
  if (id === 'noise') { [0, 900, 1800].forEach(d => setTimeout(() => play('scrape'), d)); }
  const bar = el('div', 'timer'), left = el('b'); left.style.animationDuration = '12s'; bar.append(left);
  left.onanimationend = () => outcome(id, sc.options.find(o => o.id === sc.silent), next);
  dark(el('p', '', say_(sc.text)), bar, ...sc.options.map(o => button(say_(o.label), () => outcome(id, o, next))));
}
function breathe(id) { // keep the button held until the figure has gone past
  const sc = G.scenes[id], NEED = 4.5;
  Object.assign(figure, { on: true, x: me.x - 72, walk: 0, stop: false });
  const b = el('button', 'big hold'), fill = el('b'); b.type = 'button'; b.append(fill, el('span', '', sc.hold));
  let held = 0, down = false, over = false, last = now, beat = 0; const born = now;
  const end = ok => {
    if (over) return; over = true;
    if (ok) return setTimeout(() => outcome(id, sc.options[0]), 500);
    figure.stop = true; b.disabled = true; setTimeout(() => play('sneeze'), 700); setTimeout(() => { figure.stop = false; outcome(id, sc.options[1]); }, 1700);
  };
  const press = e => { e.preventDefault(); down = true; }, let_go = e => { e.preventDefault(); if (down) { down = false; end(false); } };
  b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch {} press(e); });
  for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, let_go);
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); else if (e.repeat) e.preventDefault(); });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') let_go(e); });
  dark(el('p', '', say_(sc.text)), b); b.focus({ preventScroll: true });
  (function tick() {
    if (over) return;
    const d = now - last; last = now;
    if (down) { held += d; fill.style.transform = `scaleX(${Math.min(1, held / NEED)})`; }
    if ((beat -= d) <= 0) { beat = 1; play('thump'); play('scrape'); }
    if (held >= NEED) return end(true);
    if (!down && now - born > 6) return end(false);
    requestAnimationFrame(tick);
  })();
}
function atDoor() {
  const inside = () => { busy = false; enterRoom('home'); };
  save.choices.door ? inside() : play_scene('door', () => { busy = true; cv.classList.remove('up'); setTimeout(inside, 2600); });
}
function path() {
  const ol = el('ol', 'path');
  for (const [id, sc] of Object.entries(G.scenes)) {
    const took = save.choices[id], li = el('li', sc.options[1].id === took ? 'second' : ''), row = el('div');
    sc.options.forEach(o => row.append(el('span', o.id === took ? 'took' : '', o.id === took ? say_(o.label) : T.locked)));
    li.append(el('small', '', tr(sc.name)), row); ol.append(li);
  }
  show(el('h2', '', T.yours), ol, el('p', 'q', T.ending(save.choices.cat === 'pet')), el('p', '', `Notes found: ${save.notes.length} of ${G.notes.length}. ${T.stats}`), save.guess ? el('p', '', T.guessWas(save.guess)) : null, button(T.back, finale));
  card.classList.add('dark');
}
function toTable() {
  mix(1);
  $('goal').textContent = '';
  screen = 'table'; mode = 'jig'; modeAt = now; pieces = (save.placed || []).map(i => ({ i, locked: true })); sparks = []; layout(); save.table = true; store();
  $('catmove').hidden = false; if (pieces.every(p => p.locked)) { $('catmove').hidden = true; setMode('zoom'); }
  $('table').hidden = false; $('world').hidden = true; $('hud').hidden = true; $('pad').hidden = true;
  $('table-title').textContent = T.table; $('table-title').hidden = mode !== 'jig';
}
function askRiddle() {
  setMode('ask');
  const ul = el('ul', 'lines'); G.places.forEach(p => ul.append(el('li', '', tr(p.riddle))));
  const guess = v => { save.guess = v.replace(/[?!.؟\s]+$/, '').slice(0, 40) || v.slice(0, 40); store(); hide(); toast(G.gift.guessed); setMode('cat'); };
  show(ul, el('p', 'q', T.what), answerForm({ label: T.guess, onRight: guess }), button(T.noidea, () => guess(T.noidea), 'link'));
  $('overlay').classList.add('low');
}
function finale() {
  const [a, ...rest] = tr(G.gift.final);
  show(el('h2', '', a), ...rest.map(s => el('p', '', s)), el('p', 'sign', tr(G.gift.sign)), button(T.path, path, 'link'), button(T.again, () => { localStorage.removeItem(KEY); location.reload(); }, 'link'));
  card.classList.add('final', 'center'); $('overlay').classList.add('low');
}

/* ---------- controls ---------- */
function hud() { $('count').textContent = `${num(save.solved * 3)} / ${num(15)}`; }
function hold(id, side) {
  const b = $(id), set = v => e => { e.preventDefault(); keys[side] = v; };
  b.addEventListener('pointerdown', set(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, set(false));
  b.addEventListener('contextmenu', e => e.preventDefault());
}
hold('left', 'left'); hold('right', 'right');
const act = () => { keys.left = keys.right = false; play('tap'); here?.act(); };
$('act').onclick = act;
$('bag').onclick = () => { if (!busy && !room?.auto) notes(); };
for (const id of ['duck', 'jump']) $(id).addEventListener('pointerdown', e => { e.preventDefault(); room?.move?.(id); });
const typing = () => document.activeElement?.tagName === 'INPUT';
addEventListener('keydown', e => {
  if (typing() || screen !== 'town') return;
  if (room?.auto) { if (['ArrowUp', ' '].includes(e.key)) room.move('jump'); if (e.key === 'ArrowDown') room.move('duck'); return; }
  if (e.key === 'ArrowLeft') keys.left = true;
  if (e.key === 'ArrowRight') keys.right = true;
  if (e.key === 'Enter' && !busy && !$('act').hidden && document.activeElement !== $('act')) { e.preventDefault(); act(); }
});
addEventListener('keyup', e => { if (e.key === 'ArrowLeft') keys.left = false; if (e.key === 'ArrowRight') keys.right = false; });
addEventListener('blur', () => { keys.left = keys.right = false; });

if (params.has('test')) window.sound = () => ({ song: !!song, level: songGain?.gain.value, music: music?.gain.value, eerie, rush, cutoff: muffle?.frequency.value, echo: echo?.gain.value, heard: heard.join(' ') }), window.spook = spook;
const P = window.PLACES({
  G, save, me, r, word, glow, person, cat, pine, bulbs, shade, make, rng, clamp, lerp, part, el, button, show, dark, hide, toast, play, store, wheels, card,
  enterRoom, leaveRoom, openClue, outcome, toTable, answerForm, hintLine, play_scene, pause, say: say_, GY: () => GY, now: () => now, ctx: () => ctx, hiss: v => { hissHold = v; }, playSong, songReady, unmute, quiet: () => muted,
  on(g, fn) { const keep = ctx; ctx = g; fn(); ctx = keep; },
});
if (params.has('test')) window.game = { me, save, on: () => room }; // lets the test script see where she is
function enter() {
  fog = eerie = FOGS[save.solved]; startSound(); screen = 'town'; $('title').hidden = true; $('hud').hidden = false; $('pad').hidden = false; hud(); drawMute();
  pal.x = me.x - 17;
  if (save.table && !params.get('see')) return toTable();
  if (!save.letter && !params.get('see')) letter();
}
$('t-title').textContent = T.title; $('t-text').textContent = T.intro; $('t-start').textContent = save.letter ? T.cont : T.start;
$('t-start').onclick = enter;

function fit() {
  const vh = innerHeight; S = Math.max(2, Math.round(vh / 270)); W = Math.ceil(innerWidth / S); H = Math.ceil(vh / S); GY = Math.round(H * .7);
  cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  if (screen === 'table') layout();
}
function keyboard() { // keep cards above the phone keyboard
  const v = window.visualViewport; if (!v) return;
  document.documentElement.style.setProperty('--vh', v.height + 'px'); document.documentElement.style.setProperty('--vtop', v.offsetTop + 'px');
}
let lastW = innerWidth;
addEventListener('resize', () => { if (typing() && innerWidth === lastW) return; lastW = innerWidth; fit(); });
visualViewport?.addEventListener('resize', keyboard); visualViewport?.addEventListener('scroll', keyboard);
fit(); keyboard();
if (params.get('see')) { save.solved = G.places.length; save.choices = { noise: 'call', figure: 'moved', cat: 'pet', radio: 'food', door: 'hug' }; enter(); toTable(); if (params.get('see') === 'gift') { pieces.forEach(p => { p.locked = true; }); setMode('zoom'); } }

let prev = performance.now(), nudgeAt = 1e9;
function frame(ts) {
  const dt = Math.min(.1, (ts - prev) / 1000); prev = ts; now += dt;
  screen === 'table' ? drawTable(dt) : drawWorld(dt);
  if (screen === 'town') { const g = !save.letter ? '' : room ? room.goal() : P.goal(); if ($('goal').textContent !== g) { $('goal').textContent = g; nudgeAt = now + 40; } if (busy) nudgeAt = Math.max(nudgeAt, now + 15); else if (now > nudgeAt) { nudgeAt = now + 40; toast(P.nudge(g)); } }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.fonts?.load('700 20px Vazirmatn').then(() => { if (screen === 'table' && mode === 'jig') layout(); });
})();
