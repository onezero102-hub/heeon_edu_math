/* 그리기, 소리, 말하기 도우미 */
(() => {
  'use strict';
  const NF = window.NF, NS = 'http://www.w3.org/2000/svg', store = NF.E.store;
  const rnd = NF.C.R, pick = (a) => a[rnd(0, a.length - 1)], mix = NF.C.mixup;
  const fmt = (n) => n.toLocaleString('en-US');
  const INK = '#434870', W_ = '#fff';
  const C = { orange: '#F2814F', pink: '#EC7690', cyan: '#5DBBD0', navy: '#5A62AC', cream: '#F6DDB3', yellow: '#F6CB57', green: '#55AD7C', rose: '#F2ACC7', violet: '#A78DDA', blue: '#6293E0' };
  const BG = { plus: '#FFF6DC', times: '#FCE8ED', tap: '#FFF6DC', table: '#E3F4F7', join: '#FDEBE0', train: '#E2F2E7', dots: '#E8EFFB', clock: '#E7E9F6', money: '#FBF1DF', tan: '#EEE8F9' };
  const ROW = [C.orange, C.yellow, C.green, C.cyan, C.violet, C.pink, C.blue, C.rose, C.cream, C.navy];
  // ---- 소리 ----
  let sound = store.get('sound') !== '0', lang = store.get('lang') || 'en', ac, touched = false;
  const tone = (f, d = .13, v = .13, at = 0) => {
    if (!sound || !touched) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch {}
  };
  const SC = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], note = (i) => tone(SC[((i % 10) + 10) % 10]), tada = () => [0, 2, 4, 5, 7].forEach((n, i) => tone(SC[n], .2, .13, i * .09));
  // 말하기. 끝나면 end 를 한 번만 부른다. 소리가 없거나 실패해도 시간이 되면 부르므로 진행이 막히지 않는다.
  const speech = window.speechSynthesis; let now = null;
  const hush = () => { if (now) { now.dead = true; clearTimeout(now.tm); clearTimeout(now.go); now = null; } try { if (speech && (speech.speaking || speech.pending)) { speech.cancel(); return true; } } catch {} return false; };
  function say(pair, end) {
    const [en, ko] = Array.isArray(pair) ? pair : [pair, pair], text = String(lang === 'en' ? en : ko === undefined ? en : ko), was = hush(), me = { dead: false }; now = me;
    const fin = () => { if (me.dead) return; me.dead = true; clearTimeout(me.tm); if (now === me) now = null; if (end) end(); };
    if (!sound || !touched || !speech || typeof SpeechSynthesisUtterance === 'undefined') { me.tm = setTimeout(fin, 120); return; }
    me.tm = setTimeout(fin, 1500 + text.length * 120);
    const go = () => { if (me.dead) return; try { const w = me.u = new SpeechSynthesisUtterance(text); w.lang = lang === 'en' ? 'en-US' : 'ko-KR'; w.rate = .92; w.pitch = 1.12; w.onend = w.onerror = fin; speech.speak(w); } catch { fin(); } };
    if (was) me.go = setTimeout(go, 70); else go();
  }
  // iPadOS 는 첫 터치 안에서 소리를 열어야 한다
  document.addEventListener('pointerdown', () => { touched = true; }, { capture: true });
  document.addEventListener('click', () => { touched = true; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} }, { capture: true });

  // ---- 그리기 ----
  const S = (t, at = {}, ...kids) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); kids.flat().forEach(k => k && e.append(k)); return e; };
  const G = (...k) => S('g', {}, ...k);
  const T = (x, y, s, size, fill = INK) => { const t = S('text', { x, y: y + size * .355, 'font-size': size, fill }); t.textContent = s; return t; };
  const put = (g, x, y, s = 1, r = 0) => { g.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; return g; };
  const again = (e, c) => { e.classList.remove(c); void e.getBoundingClientRect(); e.classList.add(c); };

  // 얼굴 9가지. (0,0) 중심, 폭 약 100
  const FACES = {
    calm: () => [S('path', { d: 'M-42 -8q15 18 30 0M12 -8q15 18 30 0M-34 20q34 30 68 0', class: 'ln' })],
    look: () => [G(S('circle', { cx: -24, cy: -6, r: 19, fill: W_ }), S('circle', { cx: 24, cy: -6, r: 19, fill: W_ }), S('circle', { cx: -16, cy: -3, r: 9, fill: INK }), S('circle', { cx: 32, cy: -3, r: 9, fill: INK })), S('path', { d: 'M-16 26q16 14 32 0', class: 'ln' })],
    up: () => [G(S('circle', { cx: -23, cy: -8, r: 20, fill: W_ }), S('circle', { cx: 23, cy: -8, r: 20, fill: W_ }), S('circle', { cx: -20, cy: -18, r: 9, fill: INK }), S('circle', { cx: 26, cy: -18, r: 9, fill: INK })), S('path', { d: 'M-26 20q26 34 52 0z', fill: INK })],
    grin: () => [G(S('circle', { cx: -28, cy: -14, r: 7, fill: INK }), S('circle', { cx: 28, cy: -14, r: 7, fill: INK })), S('path', { d: 'M-40 6q40 52 80 0z', fill: INK }), S('path', { d: 'M-13 6h26v10q-13 6-26 0z', fill: W_ })],
    wink: () => [G(S('circle', { cx: 24, cy: -8, r: 18, fill: W_ }), S('circle', { cx: 27, cy: -6, r: 9, fill: INK })), S('path', { d: 'M-42 -4q15 -18 30 0M-26 22q28 22 52 -3', class: 'ln' })],
    squint: () => [S('path', { d: 'M-40 -18l22 10-22 10M40 -18l-22 10 22 10M-15 24q15 -12 30 0', class: 'ln' })],
    lazy: () => [G(S('path', { d: 'M-44 -10h36a18 18 0 01-36 0zM8 -10h36a18 18 0 01-36 0z', fill: W_ }), S('circle', { cx: -26, cy: -4, r: 7, fill: INK }), S('circle', { cx: 26, cy: -4, r: 7, fill: INK })), S('path', { d: 'M-47 -10h42M5 -10h42M-14 26h28', class: 'ln' })],
    side: () => [G(S('rect', { x: -44, y: -24, width: 40, height: 30, rx: 15, fill: W_ }), S('rect', { x: 4, y: -24, width: 40, height: 30, rx: 15, fill: W_ }), S('circle', { cx: -34, cy: -9, r: 9, fill: INK }), S('circle', { cx: 14, cy: -9, r: 9, fill: INK })), S('path', { d: 'M-24 24q20 12 38 -4', class: 'ln' })],
    yum: () => [S('path', { d: 'M-42 -8q15 -18 30 0M12 -8q15 -18 30 0', class: 'ln' }), S('path', { d: 'M-30 12q30 44 60 0z', fill: INK }), S('ellipse', { cx: 6, cy: 28, rx: 13, ry: 8, fill: '#FF7E9D' })]
  };
  const KINDS = Object.keys(FACES), HAPPY = ['up', 'grin', 'yum', 'wink', 'calm', 'look'];
  function face(kind, x, y, s, ink) {
    const k = FACES[kind](), g = G(k); g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
    g.querySelectorAll('.ln').forEach(p => { p.setAttribute('fill', 'none'); p.setAttribute('stroke', ink || INK); p.setAttribute('stroke-width', 7); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); });
    if (k[0].tagName === 'g') { k[0].setAttribute('class', 'lid'); k[0].style.animationDelay = -Math.random() * 4 + 's'; }
    g.style.pointerEvents = 'none'; return g;
  }
  const SHAPES = [
    'M-50 0a50 50 0 11100 0 50 50 0 11-100 0', 'M0-24C-14-54-54-48-46-14-44-4-44 4-46 14-54 48-14 54 0 24 14 54 54 48 46 14 44 4 44-4 46-14 54-48 14-54 0-24',
    'M-48 48V-2a48 48 0 0196 0v50z', 'M-30-48h60a18 18 0 0118 18v60a18 18 0 01-18 18h-60a18 18 0 01-18-18v-60a18 18 0 0118-18z',
    'M-8-46q8-10 16 0l44 78q6 14-10 14h-84q-16 0-10-14z', 'M-48-30q6-24 24-14Q0-62 24-44q18-10 24 14v52q0 26-48 26t-48-26z', 'M-24-46h48l26 46-26 46h-48l-26-46z'
  ];
  const h = (t, cls = '', ...kids) => { const e = document.createElement(t); if (cls) e.className = cls; if (t === 'button') e.type = 'button'; kids.flat().forEach(k => k !== null && k !== undefined && k !== false && e.append(k)); return e; };
  const pal = (shape, fill, kind, s = 1) => { const g = G(S('path', { d: SHAPES[shape % 7], fill }), kind ? face(kind, 0, shape % 7 === 4 ? 14 : 0, .72) : null); g.setAttribute('transform', `scale(${s})`); return G(g); };
  const svg = (vb, cls, ...k) => S('svg', { viewBox: vb, class: cls || '', 'aria-hidden': 'true' }, ...k);
  const friend = (shape, fill, kind, cls = '') => svg('-56 -58 112 116', 'friend ' + cls, pal(shape, fill, kind));
  const ICON = { x: 'M6 6l12 12M18 6L6 18', go: 'M8 5l9 7-9 7z', ok: 'M5 13l4.5 4.5L19 7', del: 'M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5', lock: 'M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z', back: 'M14 6l-6 6 6 6' };
  const icon = (n) => { const s = svg('0 0 24 24', 'ic ic-' + n, S('path', { d: ICON[n] })); return s; };
  NF.D = { store, rnd, pick, mix, fmt, INK, W_, C, BG, ROW, tone, note, tada, say, hush, S, G, T, put, again, FACES, KINDS, HAPPY, face, SHAPES, h, pal, svg, friend, icon,
    get sound() { return sound; }, set sound(v) { sound = v; store.set('sound', v ? 1 : 0); if (!v) hush(); }, get lang() { return lang; }, set lang(v) { lang = v; store.set('lang', v); } };
})();
