/* 숫자 친구들: 메뉴도 채점도 없이, 색 블록을 누르면 바로 놀이 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a, pick = (a) => a[rnd(0, a.length - 1)];
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (n) => n.toLocaleString('en-US');
  const store = { get(k) { try { return localStorage.getItem('nf_' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('nf_' + k, String(v)); } catch {} } };
  const INK = '#434870', W_ = '#fff';
  const C = { orange: '#F2814F', pink: '#EC7690', cyan: '#5DBBD0', navy: '#5A62AC', cream: '#F6DDB3', yellow: '#F6CB57', green: '#55AD7C', rose: '#F2ACC7', violet: '#A78DDA', blue: '#6293E0' };
  const BG = { tap: '#FFF6DC', table: '#E3F4F7', join: '#FDEBE0', train: '#E2F2E7', dots: '#FCE8ED', clock: '#E7E9F6', money: '#FBF1DF', tan: '#EEE8F9' };
  const ROW = [C.orange, C.yellow, C.green, C.cyan, C.violet, C.pink, C.blue, C.rose, C.cream, C.navy];

  // ---- 소리 ----
  let sound = store.get('sound') !== '0', lang = store.get('lang') || 'en', ac;
  const tone = (f, d = .13, v = .13, at = 0) => {
    if (!sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch {}
  };
  const SC = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], note = (i) => tone(SC[((i % 10) + 10) % 10]), tada = () => [0, 2, 4, 5, 7].forEach((n, i) => tone(SC[n], .2, .13, i * .09));
  const speech = window.speechSynthesis;
  const speak = (en, ko, cut = true) => { if (!sound || !speech) return; if (cut) speech.cancel(); const u = new SpeechSynthesisUtterance(String(lang === 'en' ? en : ko === undefined ? en : ko)); u.lang = lang === 'en' ? 'en-US' : 'ko-KR'; u.rate = .95; u.pitch = 1.15; speech.speak(u); };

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

  // ==== 놀이 무대 ====
  const stage = $('stage'), tools = $('tools'), line = $('say');
  let W = 0, H = 0, run = 0, timers = [], cur = null, on = {};
  const later = (ms, f) => { const r = run; timers.push(setTimeout(() => r === run && f(), ms)); };
  const title = (big, small = '') => { line.textContent = big; if (small) { const e = document.createElement('small'); e.textContent = small; line.append(e); } fit(big); };
  // 식은 화면 폭이 허락하는 만큼 크게
  const fit = (t) => { const m = Math.min(innerWidth, innerHeight), side = innerWidth <= 560 ? 36 : 190, len = [...String(t)].reduce((n, c) => n + (/[가-힣×+=−?…]/.test(c) ? .86 : /[ ,.:!]/.test(c) ? .27 : .62), 0); line.style.fontSize = Math.max(26, Math.min(m * (innerWidth <= 560 ? .19 : .14), (innerWidth - side) / len)) + 'px'; };
  const bar = (items, active, fn, many) => { tools.className = many ? 'many' : ''; tools.replaceChildren(...items.map(([t, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.v = v; b.classList.toggle('on', v === active); b.onclick = () => { [...tools.children].forEach(x => x.classList.toggle('on', x === b && active !== null)); fn(v, b); }; return b; })); };
  const pt = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => { e.preventDefault(); if (on.down) { try { stage.setPointerCapture(e.pointerId); } catch {} on.down(...pt(e), e); } });
  stage.addEventListener('pointermove', (e) => on.move && on.move(...pt(e), e));
  ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, (e) => on.up && on.up(...pt(e), e)));
  function party() { tada(); for (let i = 0; i < 34; i++) { const s = S('path', { d: pick(SHAPES), fill: pick([C.yellow, C.orange, C.cyan]) }), g = G(s); g.style.pointerEvents = 'none'; const x = rnd(0, W), z = rnd(12, 26) / 100; put(g, x, -40, z, rnd(0, 360)); g.style.transition = `transform ${rnd(14, 26) / 10}s cubic-bezier(.3,.2,.6,1)`; stage.append(g); void g.getBoundingClientRect(); put(g, x + rnd(-90, 90), H + 60, z, rnd(360, 900)); setTimeout(() => g.remove(), 2800); } }
  const sayTop = () => W <= 560 ? 96 : H < 500 ? 16 : H > W ? H * .1 : H * .085;
  const area = () => { const top = sayTop() + Math.max(W <= 560 ? 112 : 80, Math.min(W, H) * .185), low = (W <= 560 && tools.className === 'many' ? 124 : Math.max(86, Math.min(W, H) * .13)) + 10; return { x: 16, y: top, w: W - 32, h: H - top - low }; };

  const GAMES = {
    // 1. 톡톡: 누를 때마다 하나씩. 10이면 한 줄, 100이면 판, 1000이면 상자
    tap: { name: '톡톡 세기', color: C.yellow, start() {
      let n = 0, step = 1, busy = false, cells = [];
      const board = G(), side = G(); let a, c, bx, by, wide, sideN = 0;
      bar([['+1', 1], ['+10', 10], ['+100', 100]], 1, v => { step = v; tone(440); });
      const layout = () => { a = area(); wide = W > H; const sw = wide ? Math.min(210, a.w * .2) : 0, sh = wide ? 0 : 92; c = Math.min((a.w - sw * (wide ? 2.2 : 0)) / 10, (a.h - sh) / 10); bx = a.x + (a.w - c * 10) / 2; by = a.y + sh + (a.h - sh - c * 10) * (wide ? .5 : .25); };
      layout(); stage.append(S('rect', { x: bx - 8, y: by - 8, width: c * 10 + 16, height: c * 10 + 16, rx: c * .5, fill: W_ }), board, side);
      const xy = (i) => [bx + c * (i % 10 + .5), by + c * (Math.floor(i / 10) + .5)];
      const add = (i, fx, fy) => { const r = Math.floor(i / 10), g = G(G(S('path', { d: SHAPES[r % 2 ? 3 : 0], fill: r < 5 ? C.orange : C.cyan, transform: `scale(${c * .0088})` }), c > 26 ? face(KINDS[(i + r) % 9], 0, 0, c * .0062) : null)); if (i % 10 === 0) cells.slice(-10, -1).forEach(q => q.firstChild.childNodes[1] && q.firstChild.childNodes[1].remove()); put(g, ...(fx === undefined ? xy(i) : [fx, fy])); g.classList.add('mv'); board.append(g); cells.push(g); if (fx !== undefined) { void g.getBoundingClientRect(); put(g, ...xy(i)); } else g.firstChild.classList.add('pop'); };
      const sideDraw = () => { side.replaceChildren(); const h = Math.floor(n / 100) % 10, k = Math.floor(n / 1000), s = wide ? Math.min(74, a.h / 6.5) : 58, list = [...Array(Math.min(k, 20)).fill(1000), ...Array(h).fill(100)];
        list.forEach((v, i) => { const per = wide ? 2 : Math.floor(a.w / (s * .8)), g = G(G(S('rect', { x: -s * .46, y: -s * .46, width: s * .92, height: s * .92, rx: s * .2, fill: v === 1000 ? C.violet : C.cyan }), T(0, 0, v, s * (v === 1000 ? .33 : .4), W_))); if (wide) put(g, a.x + s * (i % 2 + .55), a.y + a.h - s * (Math.floor(i / 2) + .55)); else put(g, a.x + s * .8 * (i % per + .6), a.y + 40, .8); side.append(g); if (i === list.length - 1 && list.length !== sideN) g.firstChild.classList.add('pop'); }); sideN = list.length; };
            const roll = () => { busy = true; tada(); board.classList.add('mv'); board.style.transformOrigin = '0 0'; const tx = wide ? a.x + 40 : a.x + 40, ty = wide ? a.y + a.h - 40 : a.y + 40; board.style.transform = `translate(${tx - bx * .07}px,${ty - by * .07}px) scale(.07)`; later(430, () => { board.replaceChildren(); board.classList.remove('mv'); board.style.transform = ''; cells = []; sideDraw(); busy = false; if (n % 1000 === 0) party(); }); };
      const one = (x, y) => { const i = n % 100; n++; add(i, x, y); if (n % 100 === 0) later(260, roll); return n % 100 === 0; };
      on.down = (x, y) => {
        if (busy) return; const before = n; store.set('lastTap', '1');
        if (step === 1) one(x, y);
        else if (step === 10) { for (let k = 0; k < 10; k++) { const i = n % 100; n++; add(i); if (n % 100 === 0) { board.replaceChildren(...cells); roll(); for (let j = k + 1; j < 10; j++) n++; const rest = n % 100; later(460, () => { for (let j = 0; j < rest; j++) add(j); }); break; } } }
        else { n += 100; sideDraw(); if (n % 1000 === 0) party(); }
        note(Math.floor(n / step) - 1); speak(n); const eq = `${fmt(before)} + ${step} = ${fmt(n)}`; if (step > 1) title(eq); else title(fmt(n), eq);
        if (step === 1 && n % 10 === 0) later(200, () => cells.slice(-10).forEach((g, i) => later(i * 35, () => again(g.firstChild, 'boing'))));
      };
      title('톡!', '아무 데나 눌러요'); speak('Tap!', '톡톡 눌러요!');
    } },

    // 2. 구구단: 한 번 누르면 n명이 한 줄로. 끝자리 색이 되풀이된다
    table: { name: '구구단', color: C.cyan, start(n = rnd(2, 12)) {
      let k = 0; const layer = G();
      bar(Array.from({ length: 12 }, (_, i) => [String(i + 1), i + 1]), n, v => begin(v), true);
      const a = area(), lab = Math.min(52, a.h * .13), cw = a.w / 12, s = Math.min(cw, (a.h - lab - 12) / n, 88), by = a.y + (a.h - lab - 12 - s * n) * (a.h > a.w ? .28 : .5) + s * n;
      const tag = (e, c) => { if (c) e.classList.add(c); return e; };
      stage.append(S('rect', { x: a.x - 4, y: by - s * n - 10, width: a.w + 8, height: s * n + lab + 24, rx: 26, fill: W_ }), layer);
      const slots = Array.from({ length: 12 }, (_, i) => { const r = S('rect', { x: a.x + cw * i + 2, y: by + 6, width: cw - 4, height: lab, rx: Math.min(14, cw * .25), fill: '#EEF6F8' }); layer.append(r); return r; });
      title(`${n} × ?`, '눌러요!'); speak(`${n} times table!`, `${n}단!`);
      on.down = () => {
        if (k === 12) return begin(rnd(2, 12)); k++; const x = a.x + cw * (k - .5), c = [C.orange, C.cyan, C.violet][Math.floor((k - 1) / 5)], p = n * k, g = G(); layer.querySelectorAll('.fc').forEach(q => q.remove());
        for (let i = 0; i < n; i++) g.append(put(G(S('path', { d: SHAPES[Math.floor((k - 1) / 5) ? 3 : 0], fill: c, transform: `scale(${s * .0089})` }), s > 25 ? tag(face(KINDS[(k + i) % 9], 0, 0, s * .0062), i === n - 1 ? '' : 'fc') : null), x, by - s * (i + .5)));
        g.classList.add('pop'); if (p % 10 === 0) slots[k - 1].setAttribute('fill', C.yellow); layer.append(g, T(x, by + 6 + lab / 2, p, Math.min(lab * .74, cw * (p > 99 ? .52 : .66))));
        title(`${n} × ${k} = ${p}`); note(k - 1); speak(`${n} times ${k} is ${p}`, `${n} 곱하기 ${k}, ${p}`);
        if (k === 12) { layer.classList.add('dance'); later(500, party); later(1600, () => title(`${n} × 12 = ${n * 12}`, '한 번 더 누르면 다른 단!')); }
      };
    } },

    // 3. 합체: 끌어다 붙이면 더하기, 두 번 톡톡 하면 갈라지기
    join: { name: '합체!', color: C.orange, start() {
      let u = 1, list = [], held = null, lastTap = 0, lastWho = null; const a = area(), cs = Math.min(84, a.w / 9.5, a.h / 7), COLR = [0, C.rose, C.yellow, C.cyan, C.green, C.cream, C.violet, C.blue, C.pink, '#C5F06B', W_];
      const make = (n, x, y) => { const o = { n, x, y, g: G(), w: Math.min(n, 5) * cs, h: Math.ceil(n / 5) * cs }; paint(o); o.g.classList.add('mv'); clamp(o); put(o.g, o.x, o.y); stage.append(o.g); list.push(o); return o; };
      const clamp = (o) => { o.x = Math.max(o.w / 2 + 8, Math.min(W - o.w / 2 - 8, o.x)); o.y = Math.max(a.y + o.h / 2 + 24, Math.min(a.y + a.h - o.h / 2, o.y)); };
      const paint = (o) => { const f = o.n >= 10 ? C.yellow : [C.rose, C.orange, C.cyan][o.n < 3 ? 0 : o.n < 6 ? 1 : 2], b = G(); for (let i = 0; i < o.n; i++) { const x = -o.w / 2 + cs * (i % 5), y = -o.h / 2 + cs * Math.floor(i / 5); b.append(S('rect', { x: x - .5, y: y - .5, width: cs + 1, height: cs + 1, rx: cs * .24, fill: o.n > 10 && i >= 10 ? C.orange : f, stroke: INK, 'stroke-opacity': .16, 'stroke-width': 2 })); }
        const v = o.n * u; b.append(face(KINDS[o.n % 9], 0, o.n > 5 ? -o.h / 2 + cs * .55 : 2, Math.min(cs * .0095, o.w * .0085)), G(S('rect', { x: -cs * (.36 + .14 * fmt(v).length), y: -o.h / 2 - cs * .66, width: cs * (.72 + .28 * fmt(v).length), height: cs * .74, rx: cs * .37, fill: INK }), T(0, -o.h / 2 - cs * .29, fmt(v), cs * .58, W_))); o.g.replaceChildren(b); };
      const hit = (x, y, skip) => list.filter(o => o !== skip && Math.abs(o.x - x) < o.w / 2 + 14 && y > o.y - o.h / 2 - cs * .8 && y < o.y + o.h / 2 + 14).pop();
      bar([['1', 1], ['10', 10], ['100', 100]], 1, v => { u = v; list.forEach(o => { paint(o); again(o.g.firstChild, 'boing'); }); tone(523); });
      const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '＋ 친구'; plus.onclick = () => { if (list.reduce((s, o) => s + o.n, 0) > 34) { tone(220); return; } const n = rnd(1, 5), w = n * cs; let bx = W / 2, by = a.y + a.h * .8, bd = -1e9; for (let t = 0; t < 60; t++) { const x = rnd(w / 2 + 10, Math.max(w / 2 + 11, W - w / 2 - 10)), y = rnd(a.y + cs * 1.6, a.y + a.h - cs * .6), d = Math.min(...list.map(q => Math.max(Math.abs(q.x - x) - (q.w + w) / 2, Math.abs(q.y - y) - (q.h + cs) / 2 - cs * .8)), 60); if (d > bd) { bd = d; bx = x; by = y; } } const o = make(n, bx, by); o.g.firstChild.classList.add('pop'); speak(o.n * u); note(o.n); }; tools.append(plus);
      const p = rnd(1, 4); make(p, W * .3, a.y + a.h * .55); make(rnd(1, 5 - Math.min(p, 4) + 1), W * .7, a.y + a.h * .55);
      on.down = (x, y) => { const o = hit(x, y); if (!o) return; held = { o, dx: o.x - x, dy: o.y - y, x, y, moved: false }; o.g.classList.remove('mv'); stage.append(o.g); };
      on.move = (x, y) => { if (!held) return; if (Math.hypot(x - held.x, y - held.y) > 9) held.moved = true; const o = held.o; o.x = x + held.dx; o.y = y + held.dy; clamp(o); put(o.g, o.x, o.y, 1.05); };
      on.up = () => {
        if (!held) return; const { o, moved } = held; held = null; o.g.classList.add('mv'); put(o.g, o.x, o.y);
        const t = moved && list.find(q => q !== o && Math.abs(q.x - o.x) < (q.w + o.w) / 2 && Math.abs(q.y - o.y) < (q.h + o.h) / 2 + 10);
        if (t) {
          if (t.n + o.n > 20) { tone(200); o.y += 140; clamp(o); put(o.g, o.x, o.y); return; }
          const s = t.n + o.n, eq = `${fmt(t.n * u)} + ${fmt(o.n * u)} = ${fmt(s * u)}`; list = list.filter(q => q !== o && q !== t); o.g.remove(); t.g.remove(); const m = make(s, t.x, t.y); m.g.firstChild.classList.add('boing');
          title(eq); note(s - 1); speak(`${t.n * u} plus ${o.n * u} equals ${s * u}!`, `${t.n * u} 더하기 ${o.n * u}는 ${s * u}!`); if (s === 10) party();
        } else if (!moved) {
          const now = Date.now();
          if (lastWho === o && now - lastTap < 480 && o.n > 1) { const p = rnd(1, o.n - 1), q = o.n - p; list = list.filter(z => z !== o); o.g.remove(); const d = Math.max(110, (p + q) * cs * .35), A = make(p, o.x, o.y), B = make(q, o.x, o.y); void A.g.getBoundingClientRect(); A.x -= d; B.x += d; clamp(A); clamp(B); if (Math.abs(A.x - B.x) < (A.w + B.w) / 2) { B.y += (A.h + B.h) / 2 + cs; clamp(B); if (Math.abs(A.y - B.y) < (A.h + B.h) / 2 + 12) { A.y = B.y - (A.h + B.h) / 2 - cs; clamp(A); } } put(A.g, A.x, A.y); put(B.g, B.x, B.y); title(`${fmt((p + q) * u)} = ${fmt(p * u)} + ${fmt(q * u)}`); tone(330); tone(440, .13, .13, .08); speak(`${(p + q) * u} is ${p * u} and ${q * u}`, `${(p + q) * u}은 ${p * u}하고 ${q * u}`); lastWho = null; }
          else { lastTap = now; lastWho = o; again(o.g.firstChild, 'boing'); note(o.n); title(fmt(o.n * u), o.n > 1 ? '두 번 톡톡 하면 갈라져요' : ''); speak(o.n * u); }
        }
      };
      title('붙여 봐!', '친구를 끌어다 합체!'); speak('Put them together!', '친구를 붙여 봐요!');
    } },

    // 4. 기차 다리: 빈칸을 채워 10을 만들면 기차가 건너간다
    train: { name: '기차 다리', color: C.green, start(u = 1) {
      let have = rnd(3, 9); while (String(have) === store.get('have')) have = rnd(3, 9); store.set('have', have); let n = have, over = false;
      bar([['1', 1], ['10', 10], ['100', 100]], u, v => begin(v)); const a = area(), wide = W > H, cols = wide ? 10 : 5, rows = 10 / cols, p = Math.min(a.w / (cols + (wide ? .3 : .5)), a.h / (rows * 1.9 + .6), 150), x0 = (W - p * cols) / 2;
      const rowY = (r) => a.y + a.h * (wide ? .62 : .36 + r * .42);
      for (let r = 0; r < rows; r++) stage.append(S('rect', { x: 0, y: rowY(r) + p * .5, width: W, height: p * (wide ? 3 : .55), fill: '#BDE3EC' }), S('rect', { x: 0, y: rowY(r) - p * .42, width: Math.max(0, x0), height: p * (wide ? 4 : 1.5), fill: '#9CCFAE' }), S('rect', { x: x0 + p * cols, y: rowY(r) - p * .42, width: W, height: p * (wide ? 4 : 1.5), fill: '#9CCFAE' }));
      const cells = Array.from({ length: 10 }, (_, i) => { const x = x0 + p * (i % cols + .5), y = rowY(Math.floor(i / cols)), g = put(G(), x, y), o = { full: false, x, y, g }; stage.append(g); return o; });
      const draw = (o, i, fresh) => { const c = o.full ? (fresh ? C.yellow : C.orange) : W_; const b = G(S('rect', { x: -p * .46, y: -p * .42, width: p * .92, height: p * .92, rx: p * .2, fill: c, ...(o.full ? {} : { 'fill-opacity': .8, stroke: C.green, 'stroke-width': 5, 'stroke-dasharray': '13 11' }) }), o.full ? face(KINDS[(i * 4 + have) % 9], 0, u > 1 ? -p * .1 : p * .04, p * .0068) : null, o.full && u > 1 ? T(0, p * .3, u, p * .27) : null); o.g.replaceChildren(b); if (fresh) b.classList.add('pop'); };
      cells.forEach((o, i) => { o.full = i < have; draw(o, i); });
      const hint = () => cells.forEach((o, i) => o.g.firstChild.classList.toggle('hint', !over && !o.full && i === cells.findIndex(q => !q.full)));
      const train = () => { const cars = 4, tw = p * 1.02, g = G(); for (let i = 0; i <= cars; i++) g.append(put(G(S('rect', { x: -tw * .46, y: -p * (i ? .8 : 1), width: tw * .92, height: p * (i ? .72 : .92), rx: p * .18, fill: i ? [C.violet, C.rose][i % 2] : C.navy }), S('circle', { cx: -tw * .24, cy: -p * .06, r: p * .13, fill: INK }), S('circle', { cx: tw * .24, cy: -p * .06, r: p * .13, fill: INK }), face(KINDS[(i + n) % 9], 0, -p * (i ? .44 : .56), p * .006, i ? INK : W_)), -tw * i, 0)); return g; };
      hint(); title(`${fmt(have * u)} + ? = ${fmt(10 * u)}`, '빈칸을 채워 줘요'); speak(`${have * u}! Fix the bridge!`, `${have * u}! 빈칸을 채워 줘요!`);
      on.down = (x, y) => {
        if (over) return; const i = cells.findIndex(o => !o.full && Math.abs(o.x - x) < p / 2 && Math.abs(o.y - y) < p * .62); if (i < 0) return;
        cells[i].full = true; n++; draw(cells[i], i, true); hint(); note(n - 1); title(`${fmt(have * u)} + ${fmt((n - have) * u)} = ${fmt(n * u)}`); speak(n * u);
        if (n < 10) return; over = true; hint(); later(900, () => speak(`${have * u} plus ${(10 - have) * u} equals ${10 * u}!`, `${have * u} 더하기 ${(10 - have) * u}은 ${10 * u}!`));
        for (let r = 0; r < rows; r++) later(700 + r * 1900, () => { const t = train(); put(t, -p, rowY(r) - p * .4); t.style.transition = 'transform 2.6s cubic-bezier(.45,.1,.6,.9)'; stage.append(t); void t.getBoundingClientRect(); put(t, W + p * 6, rowY(r) - p * .4); [0, 1, 2].forEach(k => tone(392, .09, .1, k * .2)); });
        later(900 + rows * 1900, () => { party(); later(1500, () => begin(u)); });
      };
    } },

    // 5. 점 잇기: n단으로 이으면 그림이 살아난다
    dots: { name: '점 잇기', color: C.pink, start(n = rnd(1, 12)) {
      const D = '고양이:10,8 30,22 50,24 70,22 90,8 94,34 94,60 80,82 58,94 42,94 20,82 6,60 6,34|토끼:30,4 41,20 42,38 58,38 59,20 70,4 82,16 78,40 88,58 84,80 66,95 34,95 16,80 12,58 22,40 18,16|물고기:4,50 18,32 36,22 56,24 72,38 94,20 88,50 94,80 72,62 56,76 36,78 18,68|고래:6,58 10,38 26,26 46,26 62,38 74,52 81,36 70,20 86,26 97,12 98,34 94,56 84,74 66,84 42,86 20,78|로켓:50,2 64,16 70,34 70,56 88,74 88,94 66,82 50,92 34,82 12,94 12,74 30,56 30,34 36,16|집:50,4 72,24 95,46 80,50 80,72 80,95 60,95 60,70 40,70 40,95 20,95 20,72 20,50 5,46 28,24|자동차:4,68 6,50 24,42 36,22 60,22 72,42 94,50 96,68 80,80 62,72 40,72 22,80|나무:50,2 72,28 57,36 84,58 66,63 94,86 61,85 61,99 39,99 39,85 6,86 34,63 16,58 43,36 28,28|하트:50,28 62,12 80,8 94,22 94,44 80,64 64,80 50,95 36,80 20,64 6,44 6,22 20,8 38,12|왕관:8,92 5,60 4,26 28,50 38,30 50,8 62,30 72,50 96,26 95,60 92,92 64,92 36,92|배:4,66 24,64 44,64 44,34 44,5 64,26 84,48 62,50 62,64 80,64 96,66 84,84 66,95 34,95 16,84|나비:50,30 62,12 82,6 96,20 92,42 74,52 90,68 84,88 66,92 50,72 34,92 16,88 10,68 26,52 8,42 4,20 18,6 38,12|아이스크림:50,99 40,78 30,58 14,52 12,34 24,16 42,6 58,6 76,16 88,34 86,52 70,58 60,78|버섯:8,50 10,30 24,14 42,6 58,6 76,14 90,30 92,50 66,54 64,74 68,95 32,95 36,74 34,54|오리:4,32 18,24 26,8 44,5 58,18 56,38 67,51 82,46 96,34 94,58 84,78 64,90 40,90 22,78 18,58 28,44 14,45|달:62,4 40,8 20,24 10,48 18,72 38,90 62,96 84,86 62,78 48,60 46,38 52,20|#1:28,24 48,5 68,5 68,28 68,50 68,74 90,74 90,95 64,95 38,95 14,95 14,74 42,74 42,54 42,36|#2:10,30 20,12 42,4 66,6 84,20 86,40 72,58 52,75 88,75 88,96 62,96 36,96 10,96 10,77 32,58 52,42 58,28 43,22 32,34|#4:60,4 80,4 80,30 80,57 97,57 97,77 80,77 80,97 60,97 60,77 34,77 6,77 6,57 25,38 43,20|#7:8,6 34,6 62,6 90,6 90,28 77,50 65,72 54,95 28,95 38,72 50,50 62,28 34,28 8,28'.split('|').map(t => { const [k, v] = t.split(':'); return [k, v.split(' ').map(p => p.split(',').map(Number))]; });
      const spiky = (k, q) => Array.from({ length: k * 2 }, (_, i) => { const t = Math.PI / k * i - Math.PI / 2, d = i % 2 ? q : 49; return [50 + Math.cos(t) * d, 50 + Math.sin(t) * d]; }); D.push(['별', spiky(5, 24)], ['해', spiky(8, 32)], ['눈송이', spiky(6, 27)]);
      let bag = (store.get('bag') || '').split(',').filter(x => D.some(d => d[0] === x)); if (!bag.length) bag = mix(D.map(d => d[0])); const nm = bag.shift(); store.set('bag', bag.join());
      bar(Array.from({ length: 12 }, (_, i) => [String(i + 1), i + 1]), n, v => begin(v), true);
      const flip = nm[0] !== '#' && Math.random() < .5, a = area(), R = Math.min(40, Math.max(15, Math.min(a.w, a.h) * .052)), z = Math.min(a.w - R * 2.4, a.h - R * 2.2), ox = a.x + (a.w - z) / 2, oy = a.y + (a.h - z) / 2;
      const P = D.find(d => d[0] === nm)[1].map(([x, y]) => [ox + (flip ? 100 - x : x) * z / 100, oy + y * z / 100]); if (flip) P.reverse(); const N = P.length;
      // 얼굴은 그림 안에서 가장 넓은 자리에
      const edge = (x, y) => { let m = 1e9, c = false; for (let i = 0, j = N - 1; i < N; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], l = (bx - ax) ** 2 + (by - ay) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)); m = Math.min(m, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) c = !c; } return c ? m : -1; };
      let F = [0, 0, -1]; for (let i = 2; i < 48; i++) for (let j = 2; j < 48; j++) { const x = ox + z * i / 50, y = oy + z * j / 50, d = edge(x, y); if (d > F[2] + 1) F = [x, y, d]; }
      const fill = pick([C.yellow, C.cyan, C.green, C.orange, C.violet, C.blue]), art = G(S('polygon', { points: P.map(p => p.join()).join(' '), fill, stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }), face(pick(HAPPY), F[0], F[1], F[2] * .0165)); art.style.display = 'none';
      const ink = S('polyline', { fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); stage.append(ink, art);
      let k = 0, miss = 0, over = false; const ds = P.map((p, i) => { const v = n * (i + 1), g = put(G(G(S('circle', { r: R, fill: W_, stroke: C.pink, 'stroke-width': 4 }), T(0, 0, v, R * (v > 99 ? .86 : 1.12)))), ...p); stage.append(g); return g; });
      const wait = () => { const at = k; later(miss > 1 ? 60 : k ? 3000 : 900, () => { if (at === k && !over) ds[k].firstChild.classList.add('hint'); }); };
      const go = (i) => { ds[i].firstChild.classList.remove('hint'); ds[i].firstChild.firstChild.setAttribute('fill', C.yellow); again(ds[i].firstChild, 'boing'); k = i + 1; miss = 0; ink.setAttribute('points', P.slice(0, k).map(p => p.join()).join(' ')); title(`${n} × ${k} = ${n * k}`); note(i); speak(n * k);
        if (k < N) return wait(); over = true; later(500, () => { ds.forEach(d => d.remove()); ink.remove(); art.style.display = ''; art.classList.add('pop'); party(); title(nm.replace('#', '숫자 ') + '!', '누르면 다른 그림!'); speak(nm[0] === '#' ? `Number ${nm[1]}!` : 'Wow! You did it!', nm.replace('#', '숫자 ') + '!', false); later(400, () => { art.classList.remove('pop'); art.classList.add('dance'); on.down = () => begin(); }); }); };
      title(`${n}, ${n * 2}, ${n * 3}…`, '차례로 이어요'); speak(n === 1 ? 'Count by ones!' : `Count by ${n}s!`, `${n}씩 이어요!`); wait();
      let live = false; const near = (x, y, d) => k < N && Math.hypot(P[k][0] - x, P[k][1] - y) < d;
      on.down = (x, y) => { live = true; if (over) return; if (near(x, y, R * 1.5)) return go(k); const w = P.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < R * 1.1); if (w > k) { miss++; again(ds[w].firstChild, 'boing'); tone(220, .1, .07); wait(); } };
      on.move = (x, y) => { if (live && !over && k && near(x, y, R * 1.15)) go(k); }; on.up = () => { live = false; };
    } },

    // 6. 시계: 바늘을 직접 돌려서 시간을 맞춘다
    clock: { name: '시계', color: C.navy, start(m = 60) {
      bar([['몇 시', 60], ['30분', 30], ['5분', 5]], m, v => begin(v)); const a = area(), R = Math.min(a.w, a.h) / 2 - 4, cx = W / 2, cy = a.y + R + 4 + (a.h - 2 * R - 8) * .35;
      const show = (t) => { const q = ((t % 720) + 720) % 720, h = Math.floor(q / 60) || 12, x = q % 60; return [h, x, `${h}:${String(x).padStart(2, '0')}`]; }, voice = (t, tail = '') => { const [h, x] = show(t); speak((x === 0 ? `${h} o'clock` : x === 30 ? `half past ${h}` : `${h} ${x === 5 ? 'oh five' : x}`) + tail, `${h}시${x ? ' ' + x + '분' : ''}` + tail); };
      const goalOf = (now) => { let g; do g = rnd(0, 720 / m - 1) * m; while (g === now || String(g) === store.get('goal')); store.set('goal', g); return g; };
      let t = rnd(0, 11) * 60, goal = goalOf(t), over = false, drag = false;
      stage.append(S('circle', { cx, cy, r: R, fill: W_ }), face(pick(HAPPY), cx, cy + R * .3, R * .0062));
      for (let i = 1; i <= 12; i++) { const q = i * Math.PI / 6, sx = cx + Math.sin(q) * R * .8, sy = cy - Math.cos(q) * R * .8; stage.append(S('circle', { cx: sx, cy: sy, r: R * .155, fill: i % 3 ? '#E4EAF8' : C.yellow }), T(sx, sy, i, R * .2, INK)); if (m < 60) stage.append(T(cx + Math.sin(q) * R * .575, cy - Math.cos(q) * R * .575, i * 5 % 60 || '00', R * .085, '#7B7E9C')); }
      const hh = S('line', { x1: 0, y1: 0, x2: 0, y2: -R * .4, stroke: C.pink, 'stroke-width': R * .085, 'stroke-linecap': 'round' }), mh = S('line', { x1: 0, y1: 0, x2: 0, y2: -R * .6, stroke: C.blue, 'stroke-width': R * .055, 'stroke-linecap': 'round' }), hg = G(hh), mg = G(mh); stage.append(hg, mg, S('circle', { cx, cy, r: R * .065, fill: INK }));
      const draw = () => { put(hg, cx, cy, 1, t * .5); put(mg, cx, cy, 1, t * 6); title(show(goal)[2], `지금 ${show(t)[2]}`); };
      const ask = () => { draw(); const [h, x] = show(goal); speak(x ? `Make it ${h} ${x === 5 ? 'oh five' : x}!` : `Make it ${h} o'clock!`, `${h}시${x ? ' ' + x + '분' : ''}을 만들어요!`); }; ask();
      const turn = (x, y) => { const q = (Math.atan2(x - cx, cy - y) * 180 / Math.PI + 360) % 360; let v; if (m === 60) v = Math.round(q / 30) % 12 * 60; else { const now = ((t % 60) + 60) % 60, nx = Math.round(q / 6 / m) * m % 60; let d = nx - now; if (d > 30) d -= 60; if (d < -30) d += 60; if (m === 30 && Math.abs(d) === 30) d = 30 * (Math.sin((q - now * 6) * Math.PI / 180) >= 0 ? 1 : -1); v = t + d; } v = ((v % 720) + 720) % 720; if (v === t) return; t = v; draw(); note(t / m); if (t !== goal) voice(t); };
      on.down = (x, y) => { if (over) return; drag = true; turn(x, y); }; on.move = (x, y) => { if (drag && !over && Math.hypot(x - cx, y - cy) > R * .12) turn(x, y); };
      on.up = () => { if (!drag) return; drag = false; if (over || t !== goal) return; over = true; title(show(t)[2]); voice(t, '!'); later(300, party); later(2600, () => { goal = goalOf(t); over = false; ask(); }); };
    } },

    // 7. 가게: 돈을 놓아 값을 딱 맞춘다
    money: { name: '가게', color: C.cream, start(big = 0) {
      bar([['100원대', 0], ['1,000원대', 1]], big, v => begin(v)); const a = area(), kinds = big ? [5000, 1000, 500, 100] : [500, 100, 50, 10], wide = W > H;
      let price; do price = big ? rnd(1, 9) * 1000 + pick([0, 0, 500, 100, 200, 300, 600]) : pick([rnd(1, 9) * 100, rnd(1, 9) * 100 + 50, rnd(1, 9) * 100 + rnd(1, 4) * 10]); while (String(price) === store.get('price')); store.set('price', price);
      const GOODS = [['M-34-10h68l-34 62zM-36-10a36 36 0 0172 0z', C.rose], [SHAPES[1], C.violet], ['M-44 40v-46q0-34 44-34t44 34v46z', C.orange], [SHAPES[5], C.green], [SHAPES[0], C.blue]], [gd, gc] = pick(GOODS); let sum = 0, over = false; const on2 = [];
      const th = Math.min(74, a.h * .16), gs = Math.min(a.h * (wide ? .0029 : .0021), a.w * .0026), gx = wide ? a.x + a.w * .15 : W * .3, gy = a.y + a.h * (wide ? .2 : .13), good = G(G(S('path', { d: gd, fill: gc }), face(pick(HAPPY), 0, -8, .62))); put(good, gx, gy, gs); stage.append(good, S('rect', { x: wide ? gx - a.w * .115 : W * .52, y: wide ? gy + gs * 62 : gy - th / 2, width: wide ? a.w * .23 : a.w * .42, height: th, rx: th * .35, fill: INK }), T(wide ? gx : W * .52 + a.w * .21, wide ? gy + gs * 62 + th / 2 : gy, fmt(price) + '원', Math.min(th * .68, wide ? a.w * .05 : a.w * .09), W_));
      const tray = wide ? { x: a.x + a.w * .31, y: a.y, w: a.w * .69, h: a.h * .6 } : { x: a.x, y: a.y + a.h * .3, w: a.w, h: a.h * .42 }; stage.append(S('rect', { x: tray.x, y: tray.y, width: tray.w, height: tray.h, rx: 30, fill: W_ }));
      const s = Math.min(wide ? a.h * .3 : a.h * .2, a.w * (wide ? .17 : .23), 150), coin = (v, q) => { const note = v >= 1000; return G(note ? S('rect', { x: -q * .56, y: -q * .33, width: q * 1.12, height: q * .66, rx: q * .1, fill: v === 5000 ? C.orange : C.cyan, stroke: INK, 'stroke-opacity': .25, 'stroke-width': 3 }) : S('circle', { r: q * ({ 500: .46, 100: .42, 50: .38, 10: .35 })[v], fill: v === 50 ? '#F2C14E' : v === 10 ? '#E39A5B' : '#D5DBE8', stroke: INK, 'stroke-opacity': .28, 'stroke-width': 4 }), T(0, 0, fmt(v), q * (note ? .3 : v === 500 || v === 100 ? .32 : .32))); };
      const by = wide ? a.y + a.h * .81 : a.y + a.h * .87, bx = (i) => W / 2 + (i - 1.5) * (wide ? Math.min(a.w * .22, 230) : a.w * .245), src = kinds.map((v, i) => { const g = put(G(coin(v, s)), bx(i), by); stage.append(g); return g; });
      const place = () => { const q = Math.min(s, 104), c = Math.floor((tray.w - 16) / (q * 1.16)), rw = Math.ceil(on2.length / c) || 1, rh = Math.min(q, (tray.h - 16) / rw); on2.forEach((o, i) => put(o.g, tray.x + 8 + q * 1.16 * (i % c + .5), tray.y + 8 + rh * (Math.floor(i / c) + .5), Math.min(1, q / s))); };
      const hint = () => { const left = price - sum, i = kinds.findIndex(v => v <= left); src.forEach((g, j) => g.firstChild.classList.toggle('hint', !over && j === i)); };
      const stuck = () => { const at = sum; later(on2.length ? 4500 : 1600, () => at === sum && hint()); };
      const goal = `${fmt(price)}원을 만들어요`; title(`? = ${fmt(price)}`, goal); speak(`${price} won, please!`, `${price}원 주세요!`); stuck();
      on.down = (x, y) => {
        if (over) return; const i = kinds.findIndex((_, i) => Math.abs(bx(i) - x) < s * .62 && Math.abs(by - y) < s * .6), was = sum;
        if (i >= 0) { const v = kinds[i]; again(src[i].firstChild, 'boing'); if (on2.length >= 24) return tone(200); const g = put(G(coin(v, s)), bx(i), by); g.classList.add('mv'); stage.append(g); void g.getBoundingClientRect(); on2.push({ v, g }); sum += v; place(); title(`${fmt(was)} + ${fmt(v)} = ${fmt(sum)}`, goal); }
        else { const o = on2.slice().reverse().find(o => { const m = new DOMMatrix(o.g.style.transform); return Math.hypot(m.e - x, m.f - y) < 56; }); if (!o) return; on2.splice(on2.indexOf(o), 1); o.g.remove(); sum -= o.v; place(); title(`${fmt(was)} − ${fmt(o.v)} = ${fmt(sum)}`, goal); }
        src.forEach(g => g.firstChild.classList.remove('hint')); note(on2.length - 1); speak(sum); if (sum > price) { line.append(' '); const e = line.lastElementChild; e.textContent = '너무 많아요! 돈을 눌러서 빼요'; }
        if (sum === price) { over = true; good.firstChild.classList.add('dance'); later(500, party); later(900, () => speak('Thank you!', '고맙습니다!')); later(3000, () => begin(big)); } else stuck();
      };
    } },

    // 8. 칠교: 가까이 가져가면 스스로 돌아가고, 같은 모양이면 어느 칸이든 붙는다
    tan: { name: '조각 맞추기', color: C.violet, start() {
      const DEF = [[[-100, -33.33], [100, -33.33], [0, 66.67]], [[-33.33, -100], [-33.33, 100], [66.67, 0]], [[-66.67, 33.33], [33.33, 33.33], [33.33, -66.67]], [[16.67, -50], [-33.33, 0], [16.67, 50]], [[0, -33.33], [-50, 16.67], [50, 16.67]], [[-50, 0], [0, -50], [50, 0], [0, 50]], [[-75, 25], [-25, -25], [75, -25], [25, 25]]];
      const PZ = { 네모: [[0, 0, -66.67, 0], [1, -66.67, 0, 0], [2, 66.67, 66.67, 0], [3, 83.33, -50, 0], [4, 0, 33.33, 0], [5, 50, 0, 0], [6, -25, 75, 0]], 산: [[0, 33.33, 0, 270], [1, 100, 66.67, 270], [2, -33.33, 66.67, 0], [3, -16.67, -50, 0], [4, -100, 33.33, 0], [5, -50, 0, 0], [6, -125, 75, 0]], 집: [[0, 0, -33.33, 180], [0, 0, 66.67, 180], [2, -66.67, 33.33, 180], [4, 50, 16.67, 180], [3, 83.33, 50, 0]], 물고기: [[0, 0, -33.33, 180], [0, 0, 33.33, 0], [2, 147.14, 0, 135]], 돛단배: [[5, 0, 0, 45], [3, -58.93, -11.79, 135], [3, 58.93, -11.79, 45], [0, 47.14, -82.5, 45], [2, -33.33, -68.69, 0]], '기운 네모': [[0, 200, -66.67, 0], [1, 133.33, 0, 0], [2, 66.67, 66.67, 0], [3, 83.33, -50, 0], [4, 0, 33.33, 0], [5, 50, 0, 0], [6, -25, 75, 0]] };
      const names = Object.keys(PZ), nm = pick(names.filter(x => x !== store.get('tan')) ); store.set('tan', nm);
      bar([['다른 모양', 0]], null, () => begin()); const a = area(), COLR = [C.orange, C.cyan, C.yellow, C.green, C.rose, C.violet, C.cyan], KIND = [0, 0, 2, 3, 3, 5, 6];
      const rot = ([x, y], d) => { const t = d * Math.PI / 180; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; };
      const slots = PZ[nm].map(([d, x, y, r]) => ({ d, x, y, r, used: false })), all = slots.flatMap(s => DEF[s.d].map(p => { const q = rot(p, s.r); return [q[0] + s.x, q[1] + s.y]; }));
      const mn = [0, 1].map(i => Math.min(...all.map(p => p[i]))), mx = [0, 1].map(i => Math.max(...all.map(p => p[i]))), wide = W > H, bw = wide ? a.w * .37 : a.w * .64, bh = wide ? a.h * .82 : a.h * .4;
      const z = Math.min(bw / (mx[0] - mn[0]), bh / (mx[1] - mn[1])), cx = wide ? W / 2 : W / 2, cy = wide ? a.y + a.h / 2 : a.y + bh / 2, ox = cx - (mn[0] + mx[0]) / 2 * z, oy = cy - (mn[1] + mx[1]) / 2 * z;
      const poly = (d, f) => S('polygon', { points: DEF[d].map(p => p.map(v => v * z).join()).join(' '), ...f });
      slots.forEach(s => { s.X = ox + s.x * z; s.Y = oy + s.y * z; s.g = put(G(poly(s.d, { fill: W_, 'fill-opacity': .75, stroke: '#C3B2E8', 'stroke-width': 4, 'stroke-linejoin': 'round' })), s.X, s.Y, 1, s.r); stage.append(s.g); });
      // 같은 모양끼리의 각도 차이
      const turn = (p, s) => s.r + (p === s.d ? 0 : p === 0 ? -90 : p === 1 ? 90 : p === 3 ? 90 : -90);
      const spots = wide ? [[.15, .16], [.09, .7], [.9, .17], [.78, .5], [.92, .5], [.86, .84], [.24, .9]] : [[.27, .6], [.84, .7], [.6, .6], [.1, .8], [.34, .8], [.58, .8], [.36, .95]];
      const need = slots.map(s => KIND[s.d]), use = DEF.map((_, i) => { const at = need.indexOf(KIND[i]); if (at < 0) return false; need.splice(at, 1); return true; }), all7 = slots.length;
      const ps = DEF.map((d, i) => { const o = { i, x: a.x + a.w * spots[i][0], y: a.y + a.h * spots[i][1], r: 0, in: null, g: G(G(poly(i, { fill: COLR[i], stroke: COLR[i], 'stroke-width': 5, 'stroke-linejoin': 'round' }), face(KINDS[(i * 2 + 1) % 9], i === 3 ? -4 * z : i === 6 ? 0 : i === 2 ? 9 * z : i === 1 ? -4 * z : 0, i === 0 ? -8 * z : i === 4 ? 0 : i === 2 ? 9 * z : 0, z * (i < 2 ? .62 : i === 2 || i === 5 ? .46 : .32)))) }; o.g.classList.add('mv'); if (use[i]) stage.append(o.g); return o; }).filter((_, i) => use[i]);
      const lay = (o, s = 1) => put(o.g, o.x, o.y, s, o.r), near = (r, t) => { while (t - r > 180) t -= 360; while (t - r < -180) t += 360; return t; };
      ps.forEach(o => { const e = o.i < 2 ? (o.i ? 72 : 104) * z : o.i === 6 ? 78 * z : 60 * z; o.x = Math.max(e, Math.min(W - e, o.x)); lay(o); });
      let held = null, n = 0; const best = (o) => slots.filter(s => !s.used && KIND[s.d] === KIND[o.i]).map(s => [Math.hypot(s.X - o.x, s.Y - o.y), s]).sort((p, q) => p[0] - q[0])[0];
      const inside = (o, x, y) => { const [u, v] = rot([x - o.x, y - o.y], -o.r), q = DEF[o.i].map(p => p.map(t => t * z)); let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > v) !== (q[j][1] > v) && u < (q[j][0] - q[i][0]) * (v - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
      const grab = (x, y) => { const f = ps.filter(o => !o.in); return f.filter(o => inside(o, x, y)).pop() || f.map(o => [Math.hypot(o.x - x, o.y - y), o]).filter(q => q[0] < 56).sort((p, q) => p[0] - q[0]).map(q => q[1])[0]; };
      on.down = (x, y) => { const o = grab(x, y); if (!o) return; held = { o, dx: o.x - x, dy: o.y - y }; stage.append(o.g); o.g.style.transition = 'transform .12s linear'; lay(o, 1.06); tone(392); };
      on.move = (x, y) => { if (!held) return; const o = held.o; o.x = Math.max(20, Math.min(W - 20, x + held.dx)); o.y = Math.max(a.y - 10, Math.min(H - 40, y + held.dy)); const b = best(o); slots.forEach(s => s.g.firstChild.setAttribute('fill', W_)); if (b && b[0] < 150 * z) { o.r = near(o.r, turn(o.i, b[1])); b[1].g.firstChild.setAttribute('fill', '#FFEDB8'); } lay(o, 1.06); };
      on.up = () => { if (!held) return; const o = held.o; held = null; o.g.style.transition = ''; slots.forEach(s => s.g.firstChild.setAttribute('fill', W_)); const b = best(o);
        if (b && b[0] < 95 * z) { const s = b[1]; s.used = true; o.in = s; o.x = s.X; o.y = s.Y; o.r = near(o.r, turn(o.i, s)); lay(o); n++; again(o.g.firstChild, 'boing'); note(n - 1); title(n, n < all7 ? '' : `${nm} 완성!`); speak(n); if (n === all7) { party(); ps.forEach((p, i) => later(500 + i * 80, () => p.g.firstChild.classList.add('dance'))); speak('You did it!', '완성!', false); } } else lay(o); };
      title(nm, '조각을 가까이 가져가요'); speak('Bring the pieces home!', '조각을 가까이 가져가요!');
    } }
  };

  const clear = () => { run++; line.style.color = ''; timers.forEach(clearTimeout); timers = []; on = {}; stage.replaceChildren(); tools.replaceChildren(); tools.className = ''; if (speech) speech.cancel(); };
  function begin(arg) { clear(); W = innerWidth; H = innerHeight; stage.setAttribute('viewBox', `0 0 ${W} ${H}`); line.style.top = sayTop() + 'px'; GAMES[cur].start(arg); }
  function open(k, el) {
    cur = k; tone(523); const c = GAMES[k].color; $('play').style.setProperty('--c', c);
    const go = () => { $('play').hidden = false; requestAnimationFrame(() => $('play').style.setProperty('--c', BG[k])); $('home').hidden = true; begin(); };
    if (!el) return go();
    const r = el.getBoundingClientRect(); Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); el.classList.add('lift'); void el.offsetWidth; el.classList.add('grown'); setTimeout(go, 400);
  }

  // ==== 홈: 열 때마다 배치·표정이 바뀌는 색 블록 ====
  function home() {
    clear(); cur = null; $('play').hidden = true; const h = $('home'); h.hidden = false;
    const tall = innerHeight > innerWidth, fs = mix(KINDS), f = (i) => fs[i % fs.length];
    const layouts = tall ? ['"t t q" 1fr "t t c" .8fr "d d c" 1fr "r r j" .9fr "n m j" 1fr / 1fr 1fr 1.05fr', '"q t t" 1fr "c t t" .8fr "c d d" 1fr "j r r" .9fr "j m n" 1fr / 1.05fr 1fr 1fr'] : ['"t t q d d" 1fr "t t q c c" .95fr "r r j n m" 1.1fr / 1fr 1fr 1.05fr 1fr 1fr', '"m d d t t" .95fr "q d d t t" 1fr "n j c r r" 1.1fr / 1.05fr 1fr 1fr 1fr 1fr'];
    h.style.gridTemplate = pick(layouts); h.replaceChildren();
    const art = {
      t: ['tap', 0, (g) => { g.append(...[0, 1, 2].map(i => { const p = put(G(S('path', { d: SHAPES[[0, 1, 5][i]], fill: [C.orange, C.pink, C.green][i] }), face(f(i), 0, 0, .72)), [-88, 4, 92][i], [10, -26, 14][i], .92); return S('g', { class: 'sway', style: `animation-delay:${-i}s` }, p); })); }],
      q: ['table', 0, (g) => { for (let i = 0; i < 9; i++) g.append(put(G(S('path', { d: SHAPES[Math.floor(i / 3) + 1], fill: [C.yellow, W_, C.yellow][Math.floor(i / 3)] }), face(f(i + 3), 0, 0, .7)), -62 + i % 3 * 62, -66 + Math.floor(i / 3) * 62, .56)); }],
      j: ['join', 0, (g) => { g.append(S('g', { class: 'sway' }, G(...[0, 1, 2].map(i => S('rect', { x: -112, y: -62 + i * 46 - 30, width: 78, height: 48, rx: 14, fill: C.yellow, stroke: INK, 'stroke-opacity': .15, 'stroke-width': 2 }))), face(f(5), -73, -18, .62)), S('g', { class: 'sway', style: 'animation-delay:-1.6s' }, G(...[0, 1].map(i => S('rect', { x: 34, y: -16 + i * 46 - 30, width: 78, height: 48, rx: 14, fill: C.cyan, stroke: INK, 'stroke-opacity': .15, 'stroke-width': 2 }))), face(f(6), 73, 2, .62)), S('path', { d: 'M-14 0h28M0 -14v28', stroke: W_, 'stroke-width': 11, 'stroke-linecap': 'round' })); }],
      d: ['dots', 0, (g) => { const p = [[0, -84], [24, -28], [84, -26], [38, 12], [54, 72], [0, 38], [-54, 72], [-38, 12], [-84, -26], [-24, -28]]; g.append(S('polygon', { points: p.map(q => q.join()).join(' '), fill: C.yellow, stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' }), ...p.filter((_, i) => i % 2 === 0).map(q => S('circle', { cx: q[0], cy: q[1], r: 12, fill: W_, stroke: INK, 'stroke-width': 6 })), face(f(6), 0, 2, .56)); }],
      c: ['clock', 0, (g) => { g.append(S('circle', { r: 86, fill: W_ }), ...Array.from({ length: 12 }, (_, i) => S('circle', { cx: Math.sin(i * Math.PI / 6) * 68, cy: -Math.cos(i * Math.PI / 6) * 68, r: 8, fill: i % 3 ? '#D5DDF2' : C.yellow })), S('path', { d: 'M0 0V-50', stroke: C.blue, 'stroke-width': 10, 'stroke-linecap': 'round' }), S('path', { d: 'M0 0L30 -16', stroke: C.pink, 'stroke-width': 14, 'stroke-linecap': 'round' }), face(f(7), 0, 28, .5)); }],
      m: ['money', 0, (g) => { g.append(S('circle', { cx: -34, cy: 22, r: 50, fill: '#F2C14E' }), S('circle', { cx: 44, cy: -20, r: 58, fill: W_ }), face(f(8), -36, 22, .55), face(f(2), 46, -20, .68)); }],
      n: ['tan', 0, (g) => { g.append(S('path', { d: 'M-120 50L-30 -40 60 50z', fill: C.orange }), face(f(7), -30, 16, .56), S('path', { d: 'M-22 -48L68 42V-48z', fill: C.yellow }), face(f(8), 38, -18, .4), S('path', { d: 'M78 -20l42 35-42 35z', fill: C.green })); }],
      r: ['train', 0, (g) => { [0, 1, 2].forEach(i => g.append(S('rect', { x: -128 + i * 86, y: (i === 2 ? -44 : -26) - 6, width: 80, height: i === 2 ? 84 : 66, rx: 17, fill: [C.pink, C.yellow, C.orange][i] }), S('circle', { cx: -108 + i * 86, cy: 42, r: 12, fill: INK }), S('circle', { cx: -68 + i * 86, cy: 42, r: 12, fill: INK }), face(f(i + 4), -88 + i * 86, i === 2 ? -8 : 0, .6))); g.append(S('path', { d: 'M-140 60h280', stroke: W_, 'stroke-width': 9 })); }]
    };
    Object.entries(art).forEach(([k, [id, , draw]]) => {
      const b = document.createElement('button'), svg = S('svg', { viewBox: '-140 -112 280 236', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }), g = G();
      b.type = 'button'; b.className = 'block'; b.style.gridArea = k; b.style.setProperty('--c', GAMES[id].color); if (id === 'clock') b.style.setProperty('--ink', W_); b.dataset.k = id;
      g.setAttribute('transform', 'translate(0 -6) scale(.92)'); draw(g); svg.append(g); const t = document.createElement('b'); t.textContent = GAMES[id].name; b.append(svg, t);
      b.onclick = () => { if (!cur) open(id, b); };
      h.append(b);
    });
    const gear = document.createElement('button'); gear.type = 'button'; gear.id = 'gear'; gear.setAttribute('aria-label', '어른 설정'); gear.innerHTML = '<i></i>'; gear.onclick = () => $('set').showModal(); h.append(gear);
    h.querySelectorAll('.block').forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight - 4) b.classList.add('bottom'); });
  }
  $('close').onclick = () => { tone(330); home(); };
  const lab = () => { $('setSound').textContent = '소리: ' + (sound ? '켜짐' : '꺼짐'); $('setLang').textContent = '말하기: ' + (lang === 'en' ? '영어' : '한국어'); };
  $('setSound').onclick = () => { sound = !sound; store.set('sound', sound ? 1 : 0); if (!sound && speech) speech.cancel(); lab(); tone(523); };
  $('setLang').onclick = () => { lang = lang === 'en' ? 'ko' : 'en'; store.set('lang', lang); lab(); speak('One, two, three!', '하나, 둘, 셋!'); };
  $('setClose').onclick = () => $('set').close(); lab();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === W && innerHeight === H && cur) return; cur ? begin() : home(); }, 180); });
  ['contextmenu', 'dblclick', 'gesturestart'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  window.NF = { FACES, face, SHAPES, C, S, G, put }; // 아이콘을 그릴 때 같은 그림을 쓴다
  home();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
