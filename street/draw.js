/* 소리, 말하기, 그리기 도우미. 얼굴과 도형은 new/draw.js 에서 가져옴 */
(() => {
  'use strict';
  const NS = window.NS, SVG = 'http://www.w3.org/2000/svg', store = NS.store;
  const C = { ink: '#434870', white: '#fff', orange: '#F2814F', oLine: '#C2521F', oSoft: '#FBD0B9', yellow: '#F6CB57', yLine: '#B07A10', ySoft: '#FBE6AC', ten: '#5A62AC', violet: '#A78DDA', vSoft: '#DCD1F4', cyan: '#5DBBD0', pink: '#EC7690', green: '#55AD7C', gSoft: '#BDE5CC', tray: '#FFF8EA', hole: '#8089B5', cream: '#FFF3D6' };
  let sound = store.get('sound') !== '0', lang = store.get('lang') || 'en', ac, touched = false;
  const tone = (f, d = .13, v = .12, at = 0) => { if (!sound || !touched) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch {} };
  const good = () => { tone(523); tone(784, .2, .1, .1); }, bad = () => tone(220, .2), tick = () => tone(440, .07, .08), tada = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, .12, i * .1));
  const speech = window.speechSynthesis; let now = null;
  const hush = () => { if (now) { now.dead = true; clearTimeout(now.tm); clearTimeout(now.go); now = null; } try { if (speech && (speech.speaking || speech.pending)) { speech.cancel(); return true; } } catch {} return false; };
  // 말이 끝나면 end 를 한 번만 부른다. 소리가 없어도 시간이 되면 부르므로 진행이 막히지 않는다
  function say([en, ko], end) {
    const text = String(lang === 'en' ? en : ko), was = hush(), me = { dead: false }; now = me; if (NS.heard) NS.heard.push(text);
    const fin = () => { if (me.dead) return; me.dead = true; clearTimeout(me.tm); if (now === me) now = null; if (end) end(); };
    if (!sound || !touched || !speech || typeof SpeechSynthesisUtterance === 'undefined') { me.tm = setTimeout(fin, 120); return; }
    me.tm = setTimeout(fin, 1500 + text.length * 120);
    const go = () => { if (me.dead) return; try { const w = me.u = new SpeechSynthesisUtterance(text); w.lang = lang === 'en' ? 'en-US' : 'ko-KR'; w.rate = .92; w.pitch = 1.12; w.onend = w.onerror = fin; speech.speak(w); } catch { fin(); } };
    if (was) me.go = setTimeout(go, 70); else go();
  }
  document.addEventListener('pointerdown', () => { touched = true; }, { capture: true });
  ['click', 'touchend'].forEach(n => document.addEventListener(n, () => { touched = true; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {} }, { capture: true }));
  // 문장. 한 문장은 한 언어
  const eun = (n) => '136780'.includes(String(n).slice(-1)) ? '은' : '는';
  const V = { eun,
    ask: (q) => [`${q.a} ${q.op === '+' ? 'plus' : 'minus'} ${q.b}`, `${q.a} ${q.op === '+' ? '더하기' : '빼기'} ${q.b}`],
    full: (q) => [`${q.a} ${q.op === '+' ? 'plus' : 'minus'} ${q.b} equals ${q.v}!`, `${q.a} ${q.op === '+' ? '더하기' : '빼기'} ${q.b}${eun(q.b)} ${q.v}!`],
    no: (n) => [`Not ${n}. Try again!`, `${n} 아니야. 다시 해 보자!`], nope: ['Not that one. Try again!', '그거 아니야. 다시 해 보자!'],
    same: ['Not the same. Try again!', '답이 달라. 다시 해 보자!'], list: (a) => [a.join(', ') + '!', a.join(', ') + '!'], two: (a) => [a.join(', ') + '...', a.join(', ') + '...'],
    num: (n) => [String(n), String(n)], done: ['Great job!', '참 잘했어!'], bye: ['Great day! See you tomorrow!', '오늘도 즐거웠어! 내일 또 만나!'], first: ['Not yet. Little ones first!', '아직이야. 작은 것 먼저!'], yes: ['Yes!', '맞아!'], stay: ['Ten stays closed!', '10은 그대로 있어!'], opened: ['Open!', '열렸다!']
  }, both = (x, y) => [x[0] + ' ' + y[0], x[1] + ' ' + y[1]];

  // ---- SVG ----
  const S = (t, a = {}, ...k) => { const e = document.createElementNS(SVG, t); for (const i in a) if (a[i] !== undefined && a[i] !== null) e.setAttribute(i, a[i]); k.flat(9).forEach(x => x && e.append(x)); return e; };
  const G = (...k) => S('g', {}, ...k);
  const T = (x, y, s, z, f = C.ink) => { const t = S('text', { x, y: y + z * .355, 'font-size': z, fill: f }); t.textContent = s; return t; };
  // 자리는 바깥 g, 움직임은 안쪽 g 가 맡는다
  const at = (x, y, ...k) => { const i = S('g', { class: 'a' }, ...k), o = S('g', { transform: `translate(${x} ${y})` }, i); o.in = i; return o; };
  const key = (g, k) => { g.setAttribute('data-k', k); return g; }, grab = (g, k) => { g.setAttribute('data-d', k); return g; };
  const cls = (o, c) => { const b = o.in || o; b.classList.remove('no', 'ok', 'hop', 'pop', 'pulse'); void b.getBoundingClientRect(); b.classList.add(c); };
  const fly = (o, dx, dy, ms = 450, delay = 0) => { try { (o.in || o).animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: ms, delay, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' }); } catch {} };
  const goBack = (o, dx, dy, ms = 800) => { try { (o.in || o).animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)`, offset: .4 }, { transform: `translate(${dx}px,${dy}px)`, offset: .6 }, { transform: 'translate(0,0)' }], { duration: ms, easing: 'ease-in-out' }); } catch {} };
  const box = (w, h, fill, o = {}) => S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: o.rx === undefined ? Math.min(w, h) * .26 : o.rx, fill, stroke: o.line, 'stroke-width': o.sw || 4, 'stroke-dasharray': o.dash });
  const FACES = {
    look: () => [S('circle', { cx: -24, cy: -6, r: 19, fill: '#fff' }), S('circle', { cx: 24, cy: -6, r: 19, fill: '#fff' }), S('circle', { cx: -18, cy: -3, r: 9, fill: C.ink }), S('circle', { cx: 30, cy: -3, r: 9, fill: C.ink }), S('path', { d: 'M-16 26q16 14 32 0', class: 'ln' })],
    up: () => [S('circle', { cx: -23, cy: -8, r: 19, fill: '#fff' }), S('circle', { cx: 23, cy: -8, r: 19, fill: '#fff' }), S('circle', { cx: -20, cy: -15, r: 9, fill: C.ink }), S('circle', { cx: 26, cy: -15, r: 9, fill: C.ink }), S('path', { d: 'M-22 20q22 28 44 0z', fill: C.ink })],
    grin: () => [S('circle', { cx: -28, cy: -10, r: 7, fill: C.ink }), S('circle', { cx: 28, cy: -10, r: 7, fill: C.ink }), S('path', { d: 'M-30 8q30 38 60 0z', fill: C.ink })],
    wink: () => [S('circle', { cx: 24, cy: -8, r: 18, fill: '#fff' }), S('circle', { cx: 27, cy: -6, r: 9, fill: C.ink }), S('path', { d: 'M-42 -4q15 -18 30 0M-24 22q26 20 48 -3', class: 'ln' })],
    squint: () => [S('path', { d: 'M-40 -18l22 10-22 10M40 -18l-22 10 22 10M-14 24q14 -10 28 0', class: 'ln' })],
    calm: () => [S('path', { d: 'M-42 -8q15 16 30 0M12 -8q15 16 30 0M-20 22q20 16 40 0', class: 'ln' })],
    yum: () => [S('path', { d: 'M-42 -8q15 -18 30 0M12 -8q15 -18 30 0', class: 'ln' }), S('path', { d: 'M-24 14q24 34 48 0z', fill: C.ink })]
  };
  const face = (k, x, y, s) => { const g = S('g', { transform: `translate(${x} ${y}) scale(${s})`, 'pointer-events': 'none' }, FACES[k]()); g.querySelectorAll('.ln').forEach(p => { for (const [a, b] of [['fill', 'none'], ['stroke', C.ink], ['stroke-width', 7], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(a, b); }); return g; };
  const MOODS = ['up', 'grin', 'look', 'yum', 'wink'], SKIN = [C.orange, C.cyan, C.pink, C.violet, '#7FA9E6'];

  // 10 은 늘 같은 한 덩어리, 낱개는 늘 같은 동그라미. 둘 다 얼굴이 없다. s = 한 칸
  const ten = (s) => G(S('rect', { x: s * .06, y: s * .06, width: s * 4.88, height: s * 1.88, rx: s * .5, fill: C.ten }), T(s * 2.5, s, '10', s * 1.35, '#fff'));
  const bit = (r, fill = C.orange, line = C.oLine) => S('circle', { r, fill, stroke: line, 'stroke-width': Math.max(1.5, r * .09) });
  const hole = (r) => S('circle', { r: r * .92, fill: 'none', stroke: C.hole, 'stroke-width': Math.max(2, r * .09), 'stroke-dasharray': `${r * .3} ${r * .26}` });
  const spot = (i, s) => [((i % 5) + .5) * s, ((i / 5 | 0) + .5) * s];

  // 숫자 친구: 배 주머니에 10 덩어리와 낱개를 넣고 다니는 아이. 얼굴은 하나. 가운데가 (0,0), 폭 1 에 맞춰 돌려줌
  function buddy(n, size, o = {}) {
    const tens = n / 10 | 0, u = n % 10, two = tens > 2, c = two ? 10 : 20, tr = two ? Math.ceil(tens / 2) : tens, bh = (tr * 2 + Math.ceil(u / 5)) * c + 14, H = 66 + bh + 12, W = 140, sk = o.shade || SKIN[n % 5], g = G(), top = -H / 2, k = size / Math.max(H + 26, W);
    const ear = [() => [S('circle', { cx: -44, cy: top + 6, r: 17, fill: sk }), S('circle', { cx: 44, cy: top + 6, r: 17, fill: sk })], () => [S('path', { d: `M0 ${top + 4}q-2 -18 14 -20`, fill: 'none', stroke: sk, 'stroke-width': 8, 'stroke-linecap': 'round' }), S('circle', { cx: 17, cy: top - 16, r: 8, fill: sk })], () => [S('path', { d: `M-58 ${top + 24}l4 -38 30 18zM58 ${top + 24}l-4 -38 -30 18z`, fill: sk, stroke: sk, 'stroke-width': 6, 'stroke-linejoin': 'round' })], () => [S('path', { d: `M-26 ${top + 6}q4 -26 20 -12q8 -20 20 0q14 -10 16 12z`, fill: sk })]][n % 4]();
    g.append(...ear, S('path', { d: `M-34 ${H / 2 - 4}v10M34 ${H / 2 - 4}v10`, stroke: sk, 'stroke-width': 22, 'stroke-linecap': 'round' }), S('rect', { x: -W / 2, y: top, width: W, height: H, rx: 46, fill: sk }));
    if (!o.shade) {
      g.append(face(o.mood || MOODS[(n * 3) % 5], 0, top + 32, .62), S('rect', { x: -57, y: top + 62, width: 114, height: bh, rx: 15, fill: C.tray }));
      for (let t = 0; t < tens; t++) g.append(S('g', { transform: `translate(${two && t % 2 ? 0 : -50} ${top + 69 + (two ? t / 2 | 0 : t) * c * 2})` }, ten(c)));
      for (let i = 0; i < u; i++) { const [x, y] = spot(i, c); g.append(S('g', { transform: `translate(${-50 + x} ${top + 69 + tr * 2 * c + y})` }, bit(c * .42))); }
    }
    return S('g', { transform: `scale(${k})`, 'data-n': n }, g);
  }
  // 몬스터: 셈과 상관없는 자리에서 반겨 주는 아이들. 폭·높이 약 1 에 맞춰 돌려줌. plate: 배에 적을 것
  const DARK = { [C.orange]: '#D9652F', [C.cyan]: '#3F9FB6', [C.pink]: '#D15A76', [C.violet]: '#8A6CC4', '#7FA9E6': '#5F8ACB', [C.yellow]: '#DBA92E', [C.green]: '#3F9366' };
  function mon(i, size, o = {}) {
    const sk = o.skin || [C.cyan, C.pink, C.violet, C.orange, C.green, '#7FA9E6', C.yellow][i % 7], dk = DARK[sk] || C.ink, g = G(), st = (d, w) => S('path', { d, fill: 'none', stroke: sk, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), p = (d, f = sk) => S('path', { d, fill: f });
    const top = [ // 머리 모양 일곱 가지
      () => [p('M-46 -34q-14 -30 -2 -44q20 6 26 28zM46 -34q14 -30 2 -44q-20 6 -26 28z', '#FFF3D6'), p('M-50 -20q0 -34 50 -34t50 34z')],
      () => [p('M-58 -14l2 -46 32 20 24 -24 24 24 32 -20 2 46z')],
      () => [st('M-22 -46q-6 -26 -22 -26M22 -46q6 -26 22 -26', 8), S('circle', { cx: -46, cy: -72, r: 10, fill: C.yellow }), S('circle', { cx: 46, cy: -72, r: 10, fill: C.yellow })],
      () => [p('M-40 -42q-4 -26 12 -26q6 -16 28 -16t28 16q16 0 12 26z', dk)],
      () => [p('M-30 -44l10 -26 12 22zM-8 -46l12 -30 12 30zM18 -46l14 -22 6 28z', dk)],
      () => [S('circle', { cx: -46, cy: -44, r: 20, fill: sk }), S('circle', { cx: 46, cy: -44, r: 20, fill: sk }), S('circle', { cx: -46, cy: -44, r: 9, fill: dk }), S('circle', { cx: 46, cy: -44, r: 9, fill: dk })],
      () => [p('M-6 -48q-24 -34 14 -36q-8 18 18 14q-4 20 -20 24z', dk)]
    ][i % 7]();
    const arm = o.wave ? 'M-56 14q-22 4 -20 26M56 6q26 -8 24 -36' : 'M-56 14q-20 6 -18 26M56 14q20 6 18 26';
    g.append(...top, st(arm, 15), st('M-24 66v14M24 66v14', 20), S('rect', { x: -60, y: -52, width: 120, height: 124, rx: 48, fill: sk }));
    if (o.plate === undefined) g.append(S('ellipse', { cx: 0, cy: 40, rx: 34, ry: 24, fill: '#fff', opacity: .32 }), [[-46, 22, 6], [-40, 40, 4], [46, 30, 5]].map(([x, y, r]) => S('circle', { cx: x, cy: y, r, fill: dk, opacity: .6 })), face(o.mood || MOODS[i % 5], 0, -10, .74));
    else g.append(face(o.mood || MOODS[i % 5], 0, -23, .5), S('rect', { x: -48, y: 1, width: 96, height: 60, rx: 22, fill: '#fff' }), T(0, 31, o.plate, String(o.plate).length > 2 ? 40 : 54));
    return S('g', { transform: `scale(${size / 168})` }, g);
  }
  // 답을 든 몬스터. 생김새는 답과 상관없다
  const holder = (n, w, h, i = 0) => mon(i, Math.min(w, h) * 1.04, { plate: n });

  // 식. ans: undefined 빈칸, {n, ok}
  const wOf = (n, z) => z * (.62 * String(n).length + .42);
  function equation(q, cx, cy, z, ans) {
    const wa = wOf(q.a, z), wb = wOf(q.b, z), wv = wOf(88, z), o = z * .72, tot = wa + wb + wv + o * 2, h = z * 1.16, g = G(); let x = cx - tot / 2;
    const num = (w, n, f, l) => { const e = at(x + w / 2, cy, box(w, h, f, l || {}), n === '' ? null : T(0, 0, n, z)); x += w; g.append(e); return e; }, sym = (s) => { g.append(T(x + o / 2, cy - z * .02, s, z * .8)); x += o; };
    num(wa, q.a, C.oSoft); sym(q.op); num(wb, q.b, q.op === '+' ? C.ySoft : C.vSoft); sym('='); g.ans = num(wv, ans ? ans.n : '', ans && ans.ok ? C.gSoft : '#fff', ans && ans.ok ? {} : { line: C.hole, dash: ans ? null : '10 8' }); if (ans && ans.n !== '' && ans.ok === false) { cls(g.ans, 'no'); g.ans.in.append(S('path', { d: `M${-wv * .34} ${h * .3}L${wv * .34} ${-h * .3}`, stroke: C.hole, 'stroke-width': z * .07, 'stroke-linecap': 'round', opacity: .75 })); } return g;
  }
  const eqEm = (q) => .62 * (String(q.a).length + String(q.b).length) + .84 + 1.66 + 1.44;
  // 열 칸 판(폭 5칸, 높이 2칸) n 개를 w x h 안에 가장 크게 놓는다. 가운데가 (0,0). 돌려주는 것은 한 칸 크기와 판마다 왼쪽 위
  const fit = (n, w, h, max = 104) => { let best = null; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(w / (5.35 * c), h / (2.35 * r), max); if (!best || s > best.s + .5) best = { s, c, r }; } const { s: z, c, r } = best; const put = (c, r) => (i) => [((i % c) - (c - 1) / 2) * z * 5.35 - z * 2.5, ((i / c | 0) - (r - 1) / 2) * z * 2.35 - z]; return { s: z, pos: put(c, r), now: (m) => put(Math.min(c, m), Math.ceil(m / c)) }; };
  const tray = (s) => S('rect', { x: -s * .08, y: -s * .08, width: s * 5.16, height: s * 2.16, rx: s * .55, fill: C.tray });
  const cross = (r, c = C.violet) => S('path', { d: `M${-r} ${r}L${r} ${-r}`, stroke: c, 'stroke-width': r * .4, 'stroke-linecap': 'round' });
  // 도움 그림: 식을 그대로 보인다. 닫힌 10 은 닫힌 채, 넘거나 여는 곳만 낱개로. 뺀 것은 금을 긋는다
  function picture(q, w, h) {
    const plus = q.op === '+', a1 = q.a % 10, b1 = q.b % 10, open = !plus && a1 < b1, whole = (q.a / 10 | 0) - (open ? 1 : 0), b10 = q.b / 10 | 0, ones = plus ? a1 + b1 : a1 + (open ? 10 : 0), bl = []; for (let i = 0; i < whole; i++) bl.push(!plus && i >= whole - b10 ? 'out' : 'ten'); if (plus) for (let i = 0; i < b10; i++) bl.push('ten'); const f0 = bl.length, n = f0 + Math.max(1, Math.ceil(ones / 10)), f = fit(n, w - 16, h - 16, 60), s = f.s, g = G(S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: C.tray, stroke: C.yellow, 'stroke-width': 4 }));
    bl.forEach((k, i) => { const [x, y] = f.pos(i); g.append(S('g', { transform: `translate(${x} ${y})`, opacity: k === 'out' ? .4 : 1 }, ten(s))); if (k === 'out') g.append(S('g', { transform: `translate(${x + s * 2.5} ${y + s})` }, cross(s * .8, C.ink))); });
    for (let i = 0; i < (n - f0) * 10; i++) { const [x, y] = f.pos(f0 + (i / 10 | 0)), [u, v] = spot(i % 10, s), old = plus ? i < a1 : i < ones - b1, e = i >= ones ? hole(s * .36) : plus ? bit(s * .4, old ? C.orange : C.yellow, old ? C.oLine : C.yLine) : old ? bit(s * .4) : G(S('circle', { r: s * .37, fill: '#fff', stroke: C.violet, 'stroke-width': s * .07 }), cross(s * .2)); e.setAttribute('transform', `translate(${x + u} ${y + v})`); g.append(e); }
    return g;
  }
  const ICON = { go: 'M8 5l9 7-9 7z', ok: 'M5 13l4.5 4.5L19 7', del: 'M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5', home: 'M4 12l8-8 8 8M6.5 10.5V20h11v-9.5', lock: 'M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z' };
  const icon = (k, x, y, z, c = C.ink) => S('g', { transform: `translate(${x - z / 2} ${y - z / 2}) scale(${z / 24})` }, S('path', { d: ICON[k], fill: k === 'go' ? c : 'none', stroke: c, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const h = (t, c = '', ...k) => { const e = document.createElement(t); if (c) e.className = c; if (t === 'button') e.type = 'button'; k.flat().forEach(x => x !== null && x !== undefined && e.append(x)); return e; };
  Object.assign(NS, { C, tone, good, bad, tick, tada, say, hush, V, both, S, G, T, at, key, grab, cls, fly, goBack, box, face, MOODS, ten, bit, hole, spot, buddy, mon, holder, equation, eqEm, fit, tray, picture, icon, h });
  // Object.assign 는 get/set 을 옮기지 못하므로 따로 단다
  Object.defineProperties(NS, Object.getOwnPropertyDescriptors({ get sound() { return sound; }, set sound(v) { sound = v; store.set('sound', v ? 1 : 0); if (!v) hush(); }, get lang() { return lang; }, set lang(v) { lang = v; store.set('lang', v); } }));
})();
