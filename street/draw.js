/* 소리, 말하기, 그리기 도우미. 얼굴과 도형은 new/draw.js 에서 가져옴 */
(() => {
  'use strict';
  const NS = window.NS, SVG = 'http://www.w3.org/2000/svg', store = NS.store;
  const C = { face: '#16181F', white: '#fff', orange: '#FF5A1F', oLine: '#C93C08', oSoft: '#FFCDB3', yellow: '#FFC81E', yLine: '#B87900', ySoft: '#FFE27A', violet: '#9A6BF0', vSoft: '#DCCBFF', cyan: '#19A8F0', pink: '#FF6DB0', gSoft: '#A6E8BF', tray: '#FFFFFF', hole: '#8089B5', pit: '#C3CAE0', cream: '#FFF3D6' };
  // 낮: 밝은 하늘에 진한 색이 무게를 잡는다. 밤: 남색 하늘에 밝은 판. on = 바탕 위 글자, ink = 흰 판 위 글자
  const SKY = { day: { ink: '#26315C', on: '#26315C', sky: '#DDF1FA', road: '#A9D8EE', pill: '#23406E', pip: '#3B5C93', hill: '#0F7A55', back: '#8FD9B6', cell: '#0A5C40', ghost: '#2C9A72', ten: '#23406E', green: '#0E9C62', yard: '#2E6BE6', blank: '#C3E3F2', mark: '#23406E', desk: '#FFC81E', deskOn: '#26315C', frame: '#FFF6E8', tree: '#1C9A6C', cloud: '#FFFFFF' },
    night: { ink: '#26315C', on: '#FFFFFF', sky: '#24427A', road: '#3C5F9F', pill: '#16294F', pip: '#34558F', hill: '#0F6B4C', back: '#1F7F62', cell: '#0A4F38', ghost: '#2C8A68', ten: '#3F7BFF', green: '#12B273', yard: '#5B8DEF', blank: '#4B6CA8', mark: '#8FB8FF', desk: '#24427A', deskOn: '#FFFFFF', frame: '#16294F', tree: '#155F49', cloud: '#34558F' } };
  const isNight = () => { const m = store.get('sky'), h = new Date().getHours(); return m === 'night' || m !== 'day' && (h >= 19 || h < 6); }, theme = () => { C.night = isNight(); Object.assign(C, SKY[C.night ? 'night' : 'day']); document.body.style.background = C.frame; }; Object.assign(C, SKY.day);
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
  const OPS = { '+': ['plus', '더하기'], '−': ['minus', '빼기'], '×': ['times', '곱하기'] };
  const words = (q) => [0, 1].map(k => q.xs[0] + q.ops.map((o, i) => ` ${OPS[o][k]} ${q.xs[i + 1]}`).join(''));
  const V = { eun,
    ask: (q) => q.xs ? [`${words(q)[0]} equals?`, `${words(q)[1]}${eun(q.xs[2])}?`] : [`${q.a} ${OPS[q.op][0]} ${q.b} equals?`, `${q.a} ${OPS[q.op][1]} ${q.b}${eun(q.b)}?`],
    full: (q) => q.xs ? [`${words(q)[0]} equals ${q.v}!`, `${words(q)[1]}${eun(q.xs[2])} ${q.v}!`] : [`${q.a} ${OPS[q.op][0]} ${q.b} equals ${q.v}!`, `${q.a} ${OPS[q.op][1]} ${q.b}${eun(q.b)} ${q.v}!`],
    no: (n) => [`Not ${n}. Try again!`, `${n} 아니야. 다시 해 보자!`], nope: ['Not that one. Try again!', '그거 아니야. 다시 해 보자!'],
    same: ['Not the same. Try again!', '답이 달라. 다시 해 보자!'], list: (a) => [a.join(', ') + '!', a.join(', ') + '!'], two: (a) => [a.join(', ') + '...', a.join(', ') + '...'],
    num: (n) => [String(n), String(n)], cut: (n, a) => [`${n} is ${a} and...`, `${n}${eun(n)} ${a}하고...`], cutFull: (n, a, v) => [`${n} is ${a} and ${v}!`, `${n}${eun(n)} ${a}하고 ${v}!`], mix: (a, b) => [`${a} and ${b} make...`, `${a}하고 ${b}, 모으면?`], mixFull: (n, a, v) => [`${a} and ${v} make ${n}!`, `${a}하고 ${v}${eun(v)} ${n}!`], done: ['Great job!', '참 잘했어!'], bye: ['Great day! See you tomorrow!', '오늘도 즐거웠어! 내일 또 만나!'], first: ['Not yet. Little ones first!', '아직이야. 작은 것 먼저!'], yes: ['Yes!', '맞아!'], stay: ['Ten stays closed!', '10은 그대로 있어!'], opened: ['Open!', '열렸다!']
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
  // 면에는 테두리도 그림자도 없다. 테두리는 고른 것(C.ink) 하나뿐. 모서리는 28 아니면 20
  const box = (w, h, fill, o = {}) => { const m = Math.min(w, h), pick = o.line === C.ink; return S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: o.rx === undefined ? Math.min(m < 100 ? 20 : 28, m * .28) : o.rx, fill, stroke: pick ? C.ink : 'none', 'stroke-width': pick ? 6 : 0 }); };
  // "같이 놀자" 친구들의 비율. 작은 눈과 입이 가운데 모여 있다. 몸 폭 100 에 .8 배로 얹으면 원본과 같다
  const E2 = (x, y = -8) => [S('circle', { cx: x, cy: y, r: 14.4, fill: '#fff' }), S('circle', { cx: x + 2.6, cy: y, r: 7.2, fill: C.face })], EYES = () => G(E2(-19.5), E2(19.5));
  const SMILE = () => S('path', { d: 'M-27 15q27 36 54 0q-27 12-54 0z', fill: '#fff', stroke: C.face, 'stroke-width': 4.4, 'stroke-linejoin': 'round' }), CHEEK = () => [-34, 34].map(x => S('ellipse', { cx: x, cy: 12, rx: 7.5, ry: 4.5, fill: '#FF7E9D', opacity: .65 }));
  const FACES = {
    up: () => [EYES(), S('path', { d: 'M-22 15q22 33 44 0z', fill: C.face }), S('path', { d: 'M-6 15h12v8.5h-12z', fill: '#fff' })],
    grin: () => [EYES(), SMILE()],
    look: () => [EYES(), S('rect', { x: -14, y: 17, width: 28, height: 9, rx: 4.5, fill: C.face })],
    wink: () => [G(E2(19.5)), CHEEK(), S('path', { d: 'M-34 -4q13 -17 27 0M-24 16q24 21 48 0', class: 'ln' })].flat(),
    yum: () => [S('path', { d: 'M-33 -4q13 -17 27 0M6 -4q13 -17 27 0', class: 'ln' }), CHEEK(), SMILE()].flat(),
    sly: () => [G([-21, 21].map(x => [S('path', { d: `M${x - 17} 0a17 17 0 0134 0z`, fill: '#fff' }), S('path', { d: `M${x - 6} 0a8.500 8.500 0 0117 0z`, fill: C.face })])), S('path', { d: 'M-22 13q22 35 44 0z', fill: C.face }), S('path', { d: 'M-8 13h7.500v8h-7.500zM.5 13h7.500v8H.5z', fill: '#fff' })],
    calm: () => [S('path', { d: 'M-32 -8q12 13 25 0M7 -8q12 13 25 0M-14 17q14 11 28 0', class: 'ln' })],
    squint: () => [G([-19.5, 19.5].map(x => [S('path', { d: `M${x - 15} -6a15 15 0 0130 0z`, fill: '#fff' }), S('circle', { cx: x + 1, cy: -10, r: 5.5, fill: C.face })])), S('path', { d: 'M-11 22q11 -9 22 0', class: 'ln' })]
  };
  // 몸: 물결 머리, 둥근 머리, 머리띠 두른 키다리
  const SHAPES = {
    wave: (f) => S('path', { d: 'M246 252V160c4-26 24-28 32-14 6-22 28-24 34-4 6-20 28-18 34 4 8-14 28-12 32 14v92q0 14-14 14H260q-14 0-14-14z', transform: 'scale(.757) translate(-312 -200)', fill: f }),
    arch: (f) => S('path', { d: 'M-48 38V-2a48 48 0 0196 0V38q0 11-11 11H-37q-11 0-11-11z', fill: f }),
    tall: (f) => G(S('path', { d: 'M-36 39V-14a36 36 0 0172 0V39q0 11-11 11H-25q-11 0-11-11z', fill: f }), S('path', { d: 'M-35 -21q35-12 70 0v10q-35-12-70 0z', fill: '#fff' }))
  };
  const face = (k, x, y, s) => { const f = FACES[k](), g = S('g', { transform: `translate(${x} ${y}) scale(${s})`, 'pointer-events': 'none' }, f); if (f[0].tagName === 'g') { f[0].setAttribute('class', 'lid'); f[0].style.animationDelay = -Math.random() * 4 + 's'; } g.querySelectorAll('.ln').forEach(p => { for (const [a, b] of [['fill', 'none'], ['stroke', C.face], ['stroke-width', 7], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(a, b); }); return g; };
  const MOODS = ['up', 'grin', 'sly', 'yum', 'wink'];

  // 10 은 늘 같은 한 덩어리, 낱개는 늘 같은 동그라미. 둘 다 얼굴이 없다. s = 한 칸
  const plank = (s, f) => S('rect', { x: -s * .08, y: -s * .08, width: s * 5.16, height: s * 2.16, rx: Math.min(28, s * .55), fill: f });
  // 꽉 찬 열 칸: 구슬 열 개가 그대로 보이고 판이 진해지며 위에 10 이름표가 붙는다. own = 처음부터 있던 주황의 수
  const ten = (s, own = 10) => G(plank(s, C.ten), Array.from({ length: 10 }, (_, i) => S('circle', { cx: (i % 5 + .5) * s, cy: ((i / 5 | 0) + .5) * s, r: s * .4, fill: i < own ? C.orange : C.yellow })), S('rect', { x: s * 1.72, y: -s * .46, width: s * 1.56, height: s * .78, rx: s * .39, fill: '#fff', stroke: C.ten, 'stroke-width': s * .08 }), T(s * 2.5, -s * .07, '10', s * .62));
  const bit = (r, fill = C.orange, line) => S('circle', { r, fill, stroke: line === C.ink ? C.ink : 'none', 'stroke-width': line === C.ink ? Math.max(3, r * .12) : 0 });
  const hole = (r) => S('circle', { r, fill: C.pit });
  const spot = (i, s) => [((i % 5) + .5) * s, ((i / 5 | 0) + .5) * s];

  // 몬스터: 단순한 덩어리에 큰 표정 하나. 팔·다리·귀·무늬를 붙이지 않는다. plate: 몸에 적을 것
  const BODY = [['wave', -8, .56], ['arch', -8, .58], ['tall', 3, .5]];
  function mon(i, size, o = {}) {
    const sk = o.skin || [C.orange, C.green, '#FFA800'][i % 3], mood = o.mood || MOODS[i % 5], num = o.plate !== undefined;
    if (num) return S('g', { transform: `scale(${size / 108})` }, SHAPES[i % 2 ? 'arch' : 'wave'](sk), face(mood, 0, -18, .46), T(0, 25, o.plate, String(o.plate).length > 3 ? 31 : String(o.plate).length > 2 ? 38 : 47, sk === '#FFA800' || sk === C.yellow ? C.ink : '#fff'));
    const [b, y0, z] = BODY[i % 3], y = y0; return S('g', { transform: `scale(${size / 108})` }, SHAPES[b](sk), face(mood, 0, y, z));
  }
  // 받은 숫자: 닫힌 열 칸이 한 줄씩 몸이 된다. 30 은 세 줄, 100 은 열 줄. 100 이 넘으면 백 덩어리가 아래에 깔린다
  const coin = (r, mood = 'grin') => G(S('circle', { r, fill: C.yellow }), r < 22 ? null : face(mood, 0, 0, r * .0135));
  function tower(n, size, o = {}) {
    const k = n ? (n - 1) % 100 / 10 | 0 : -1, rows = k + 1, hun = (n - rows * 10) / 100, W = 150, rh = 17, H = 92 + rows * rh + hun * 30 + 16, top = -H / 2, sk = o.shade || [C.orange, C.green, '#2F7BFF', C.pink, C.violet][hun % 5], g = G(S('path', { d: `M${-W / 2} ${top + 72}a75 72 0 01150 0V${H / 2 - 20}q0 20 -20 20H${-W / 2 + 20}q-20 0 -20 -20z`, fill: sk }), face(o.mood || 'grin', 0, top + 52, .7));
    for (let r = 0; r < rows; r++) { const y = top + 96 + r * rh; g.append(S('rect', { x: -64, y: y - 7, width: 128, height: 14, rx: 7, fill: C.tray })); if (!o.shade) for (let i = 0; i < 10; i++) g.append(S('circle', { cx: -56 + i * 12 + (i > 4 ? 4 : 0), cy: y, r: 4.6, fill: C.yellow})); }
    for (let i = 0; i < hun; i++) { const y = top + 92 + rows * rh + i * 30; g.append(S('rect', { x: -64, y: y - 3, width: 128, height: 26, rx: 9, fill: C.ten }), T(0, y + 10, 100, 21, '#fff')); }
    return S('g', { transform: `scale(${size / Math.max(H, W)})` }, g);
  }
  // 답을 든 몬스터. 생김새는 답과 상관없다
  const holder = (n, w, h, i = 0) => G(S('rect', { x: -w * .54, y: -h * .5, width: w * 1.08, height: h, fill: 'transparent' }), mon(i, Math.min(w, h) * 1.04, { plate: n }));

  // 식. ans: undefined 빈칸, {n, ok}
  const wOf = (n, z) => z * (.62 * String(n).length + .42);
  function equation(q, cx, cy, z, ans) {
    const ns = q.xs || [q.a, q.b], os = q.ops || [q.op], wv = wOf(88, z), o = z * .72, tot = ns.reduce((s, n) => s + wOf(n, z), 0) + wv + o * ns.length, h = z * 1.16, g = G(); let x = cx - tot / 2;
    const num = (w, n, f, l) => { const e = at(x + w / 2, cy, box(f === 'none' ? w : w * .88, h, f, l || {}), n === '' ? null : T(0, 0, n, f !== 'none' && String(n).length > 2 ? z * .78 : z, f === 'none' ? C.on : C.ink)); x += w; g.append(e); return e; }, sym = (s) => { g.append(T(x + o / 2, cy - z * .02, s, z * .8, C.on)); x += o; };
    ns.forEach((n, i) => { if (i) sym(os[i - 1]); num(wOf(n, z), n, 'none'); }); sym('='); g.ans = num(wv, ans ? ans.n : '', ans && ans.ok ? C.gSoft : '#fff', ans && ans.ok ? {} : { line: C.hole, dash: ans ? null : '10 8' }); if (ans && ans.n !== '' && ans.ok === false) { cls(g.ans, 'no'); g.ans.in.append(S('path', { d: `M${-wv * .34} ${h * .3}L${wv * .34} ${-h * .3}`, stroke: C.hole, 'stroke-width': z * .07, 'stroke-linecap': 'round', opacity: .75 })); } return g;
  }
  const eqEm = (q) => q.xs ? q.xs.reduce((s, n) => s + .62 * String(n).length + .42 + .72, 1.66) : .62 * (String(q.a).length + String(q.b).length) + .84 + 1.66 + 1.44;
  // 열 칸 판(폭 5칸, 높이 2칸) n 개를 w x h 안에 가장 크게 놓는다. 가운데가 (0,0). 돌려주는 것은 한 칸 크기와 판마다 왼쪽 위
  const fit = (n, w, h, max = 104) => { let best = null; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(w / (5.35 * c), h / (2.6 * r), max); if (!best || s > best.s + .5) best = { s, c, r }; } const { s: z, c, r } = best; const put = (c, r) => (i) => [((i % c) - (c - 1) / 2) * z * 5.35 - z * 2.5, ((i / c | 0) - (r - 1) / 2) * z * 2.6 - z]; return { s: z, pos: put(c, r), now: (m) => put(Math.min(c, m), Math.ceil(m / c)) }; };
  const tray = (s) => plank(s, C.tray);
  const cross = (r, c = C.violet) => S('path', { d: `M${-r} ${r}L${r} ${-r}`, stroke: c, 'stroke-width': r * .4, 'stroke-linecap': 'round' });
  // 도움 그림: 식을 그대로 보인다. 닫힌 10 은 닫힌 채, 넘거나 여는 곳만 낱개로. 뺀 것은 금을 긋는다
  function picture(q, w, h) {
    const plus = q.op === '+', a1 = q.a % 10, b1 = q.b % 10, open = !plus && a1 < b1, whole = (q.a / 10 | 0) - (open ? 1 : 0), b10 = q.b / 10 | 0, ones = plus ? a1 + b1 : a1 + (open ? 10 : 0), bl = []; for (let i = 0; i < whole; i++) bl.push(!plus && i >= whole - b10 ? 'out' : 'ten'); if (plus) for (let i = 0; i < b10; i++) bl.push('ten'); const f0 = bl.length, n = f0 + Math.max(1, Math.ceil(ones / 10)), f = fit(n, w - 16, h - 16, 60), s = f.s, g = G(S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: C.tray }));
    bl.forEach((k, i) => { const [x, y] = f.pos(i); g.append(S('g', { transform: `translate(${x} ${y})`, opacity: k === 'out' ? .4 : 1 }, ten(s))); if (k === 'out') g.append(S('g', { transform: `translate(${x + s * 2.5} ${y + s})` }, cross(s * .8, C.ink))); });
    for (let i = 0; i < (n - f0) * 10; i++) { const [x, y] = f.pos(f0 + (i / 10 | 0)), [u, v] = spot(i % 10, s), old = plus ? i < a1 : i < ones - b1, e = i >= ones ? hole(s * .4) : plus ? bit(s * .4, old ? C.orange : C.yellow, old ? C.oLine : C.yLine) : old ? bit(s * .4) : G(S('circle', { r: s * .4, fill: '#DCCBFF' }), cross(s * .2)); e.setAttribute('transform', `translate(${x + u} ${y + v})`); g.append(e); }
    return g;
  }
  const ICON = { go: 'M8 5l9 7-9 7z', ok: 'M5 13l4.5 4.5L19 7', del: 'M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5', home: 'M4 12l8-8 8 8M6.5 10.5V20h11v-9.5', back: 'M20 12H5M11.5 5L4.5 12l7 7', lock: 'M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z' };
  const icon = (k, x, y, z, c = C.ink) => S('g', { transform: `translate(${x - z / 2} ${y - z / 2}) scale(${z / 24})` }, S('path', { d: ICON[k], fill: k === 'go' ? c : 'none', stroke: c, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const h = (t, c = '', ...k) => { const e = document.createElement(t); if (c) e.className = c; if (t === 'button') e.type = 'button'; k.flat().forEach(x => x !== null && x !== undefined && e.append(x)); return e; };
  Object.assign(NS, { C, tone, good, bad, tick, tada, say, hush, V, both, S, G, T, at, key, grab, cls, fly, goBack, box, face, MOODS, ten, bit, hole, spot, theme, coin, tower, mon, holder, equation, eqEm, fit, tray, picture, icon, h });
  // Object.assign 는 get/set 을 옮기지 못하므로 따로 단다
  Object.defineProperties(NS, Object.getOwnPropertyDescriptors({ get sound() { return sound; }, set sound(v) { sound = v; store.set('sound', v ? 1 : 0); if (!v) hush(); }, get lang() { return lang; }, set lang(v) { lang = v; store.set('lang', v); } }));
})();
