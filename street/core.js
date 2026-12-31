/* 화면 바꾸기, 손가락 하나만 받기, 윗줄(집·남은 양·지는 해), 하루 시간 */
(() => {
  'use strict';
  const NS = window.NS, { C, S, G, T, at, key, cls, icon, store } = NS, stage = document.getElementById('stage'), base = document.getElementById('base'), fx = document.getElementById('fx'), inset = document.getElementById('inset');
  let sc = null, run = 0, P = null, guard = 0, idle = 0, L = null;
  const layout = () => { const c = getComputedStyle(inset), p = (k) => parseFloat(c['padding' + k]) || 0, W = innerWidth, H = innerHeight, small = Math.min(W, H) < 500, t = p('Top'), b = small ? 46 : 62; return { W, H, small, wide: W > H, t, bot: H - p('Bottom'), l: p('Left'), r: W - p('Right'), b, pad: small ? 10 : 18, top: t + (small ? 8 : 16) + b }; };
  const draw = () => { if (!sc) return; P = null; if (sc.release) sc.release(); L = layout(); stage.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`); paint(); };
  // 하늘 아래 언덕 두 겹. top = 앞 언덕이 시작하는 높이(0~1)
  const hills = (W, H, top) => [S('path', { d: `M0 ${H * (top + .02)}Q${W * .22} ${H * (top - .09)} ${W * .5} ${H * (top + .01)}T${W} ${H * (top - .06)}V${H}H0z`, fill: '#9BE6B4' }), S('path', { d: `M0 ${H * (top + .06)}Q${W * .3} ${H * (top - .03)} ${W * .62} ${H * (top + .055)}T${W} ${H * (top + .03)}V${H}H0z`, fill: '#4FCF86' })];
  const paint = () => { base.replaceChildren(S('rect', { width: L.W, height: L.H, fill: sc.bg }), ...(sc.hill ? hills(L.W, L.H, sc.hill) : [])); sc.draw(L, base); };
  // f 는 화면이 바뀌면 부르지 않는다
  const later = (ms, f) => { const r = run; return setTimeout(() => { if (r === run) f(); }, ms); }, safe = (f) => { const r = run; return (...a) => { if (r === run) f(...a); }; };
  const go = (s) => { run++; NS.hush(); fx.replaceChildren(); sc = s; NS.scene = s; guard = Date.now() + 320; document.querySelectorAll('.over,#parent').forEach(e => e.remove()); draw(); wake(); if (s.enter) s.enter(); };
  // 3초 쉬면 다음에 만질 것 하나만 세 번 움직이고 8초 쉰다
  const wake = (ms = 3000) => { clearTimeout(idle); idle = later(ms, () => { const e = !P && sc.hint && !sc.busy && sc.hint(); if (e) cls(e, 'pulse'); wake(11300); }); };

  stage.addEventListener('pointerdown', (e) => { wake(); if (P || !sc.down || sc.busy || Date.now() < guard) return; const el = e.target.closest('[data-d]'); if (!el) return; P = { id: e.pointerId, k: el.getAttribute('data-d'), x: e.clientX, y: e.clientY, moved: false }; try { stage.setPointerCapture(e.pointerId); } catch {} sc.down(P); });
  stage.addEventListener('pointermove', (e) => { if (!P || e.pointerId !== P.id) return; if (Math.hypot(e.clientX - P.x, e.clientY - P.y) > 12) P.moved = true; if (sc.move) sc.move(P, e.clientX, e.clientY); });
  const up = (ok) => (e) => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; sc.up(p, e.clientX, e.clientY, ok); }; stage.addEventListener('pointerup', up(true)); stage.addEventListener('pointercancel', up(false));
  stage.addEventListener('click', (e) => { const el = e.target.closest('[data-k]'); if (!el || Date.now() < guard) return; const k = el.getAttribute('data-k'); if (k === 'home') { NS.tick(); return NS.home(); } if (!sc.busy && sc.tap) sc.tap(k, el); });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
  ['contextmenu', 'dblclick', 'gesturestart'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (L && L.W === innerWidth && L.H === innerHeight) return; fx.replaceChildren(); draw(); }, 150); });

  // ---- 지는 해: 위에서 언덕 뒤로 내려간다 ----
  let nSun = 0;
  function sun(x, y, w, h, strip) { if (strip) return band(x, y, w, h); const id = 'sc' + (++nSun), r = Math.min(w, h) * .2, g = S('g', { transform: `translate(${x} ${y})`, id: 'sun', 'data-h': h, 'data-r': r }, S('clipPath', { id }, S('rect', { width: w, height: h, rx: Math.min(w, h) * .26 })), S('g', { 'clip-path': `url(#${id})` }, S('rect', { width: w, height: h, class: 'sky' }), S('circle', { cx: w / 2, r, fill: C.yellow, stroke: '#E0A93A', 'stroke-width': r * .12, class: 'orb' }), S('path', { d: `M0 ${h * .78}Q${w * .3} ${h * .6} ${w * .58} ${h * .76}T${w} ${h * .72}V${h}H0z`, fill: '#8C9AD0' }))); setSun(g); return g; }
  // 홈의 해 띠: 왼쪽 하늘에서 오른쪽 언덕 뒤로
  function band(x, y, w, h) { const id = 'sc' + (++nSun), r = h * .3, g = S('g', { transform: `translate(${x} ${y})`, id: 'sun', 'data-h': h, 'data-r': r, 'data-w': w }, S('clipPath', { id }, S('rect', { width: w, height: h, rx: h * .3 })), S('g', { 'clip-path': `url(#${id})` }, S('rect', { width: w, height: h, class: 'sky' }), S('path', { d: `M${r * 2} ${h * .42}Q${w * .6} ${h * .3} ${w - r * 3} ${h}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '1 14', 'stroke-linecap': 'round', class: 'path' }), S('circle', { r, fill: C.yellow, stroke: '#E0A93A', 'stroke-width': r * .12, class: 'orb' }), S('path', { d: `M${w * .7} ${h}Q${w * .8} ${h * .42} ${w * .9} ${h * .55}T${w} ${h * .5}V${h}z`, fill: '#8C9AD0' }))); setSun(g); return g; }
  const lerp = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const setSun = (g = document.getElementById('sun')) => { if (!g) return; const t = 1 - Math.max(0, Math.min(1, left() / total())), h = +g.dataset.h, r = +g.dataset.r; const w = +g.dataset.w, o = g.querySelector('.orb'), z = (a, b, c) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c; if (w) { o.setAttribute('cx', z(r * 2, w * .6, w - r * 3)); o.setAttribute('cy', z(h * .42, h * .3, h * 1.02)); } else o.setAttribute('cy', r * 1.25 + t * (h * .82 - r * .4)); g.querySelector('.sky').setAttribute('fill', t < .6 ? lerp('#8FD8FF', '#FBE3B4', t / .6) : lerp('#FBE3B4', '#F4B7A0', (t - .6) / .4)); };

  // 윗줄. n 칸 가운데 done 칸이 찼다
  function hud(L, g, n, done) {
    const y = L.top - L.b / 2, hx = L.l + L.pad + L.b / 2, sw = L.b * 1.5; g.append(key(at(hx, y, S('circle', { r: L.b / 2, fill: '#fff' }), icon('home', 0, 0, L.b * .6)), 'home'), sun(L.r - L.pad - sw, y - L.b / 2, sw, L.b)); L.home = [hx, y];
    if (!n) return; const x0 = hx + L.b * .8, x1 = L.r - L.pad - sw - L.b * .35, five = n === 10 ? .5 : 0, st = Math.min((x1 - x0) / (n + five), L.b * .72), r = st * .4, m = (x0 + x1) / 2 - st * (n - 1 + five) / 2; L.pip = (i) => [m + st * (i + (i > 4 ? five : 0)), y, r];
    for (let i = 0; i < n; i++) { const [x] = L.pip(i); g.append(S('g', { transform: `translate(${x} ${y})`, class: 'pip' + (i < done ? ' on' : '') }, i < done ? NS.coin(r) : S('circle', { r: r * .92, fill: '#fff', opacity: .85, stroke: i === done ? C.ink : '#A9B2D6', 'stroke-width': r * (i === done ? .22 : .14) }))); }
  }
  // 맞힌 자리에서 얼굴 동전이 윗줄 칸으로 날아간다
  function toPip(i, x, y) { if (!L.pip) return; const [px, py, r] = L.pip(i), z = Math.min(L.W, L.H) * .06, o = at(px, py, NS.coin(z)); fx.append(o); try { o.in.animate([{ transform: `translate(${x - px}px,${y - py}px) scale(.3)` }, { transform: `translate(${x - px}px,${y - py - z}px) scale(1.2)`, offset: .35 }, { transform: `translate(0,0) scale(${r / z})` }], { duration: 750, easing: 'ease-in-out', fill: 'forwards' }); } catch {} setTimeout(() => o.remove(), 760); }
  function confetti() { const c = [C.orange, C.yellow, C.cyan, C.pink]; for (let i = 0; i < 12; i++) { const o = at(L.W * (.1 + .8 * i / 11), -20, S('rect', { x: -7, y: -10, width: 14, height: 20, rx: 5, fill: c[i % 4] })); fx.append(o); try { o.in.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${L.H + 60}px) rotate(${360 + i * 40}deg)` }], { duration: 1500, delay: i % 4 * 80, easing: 'ease-in', fill: 'both' }); } catch {} setTimeout(() => o.remove(), 1900); } }

  // ---- 하루 시간 ----
  const limit = () => +(store.get('limit') || 30) * 60, newDay = () => ({ d: NS.today(), used: 0, extra: 0, end: false }); let day = store.json('day'), last = performance.now(), late = 0;
  if (!day || day.d !== NS.today()) day = newDay(); const keep = () => store.set('day', JSON.stringify(day)); keep();
  const total = () => limit() + day.extra, left = () => total() - day.used, over = () => day.end || left() <= 0;
  NS.tick = () => {
    if (day.d !== NS.today()) { day = newDay(); keep(); late = 0; if (sc && ['lock', 'bye', 'home'].includes(sc.name)) NS.home(); return; }
    const n = performance.now(); if (n - last < 700) return; last = n; if (document.hidden || !sc || sc.free || document.querySelector('.over,#parent')) return;
    if (!over()) { day.used++; keep(); setSun(); } if (over()) { late++; if (!sc.finish || late > 60) NS.bye(); }
  };
  // 문제 하나가 끝날 때마다 부른다. 시간이 다 됐으면 마무리로 간다
  const timeUp = () => { if (!over()) return false; NS.bye(); return true; };
  NS.day = { get used() { return day.used; }, left, over, limit, setLimit(m) { store.set('limit', m); setSun(); }, more(m) { day.extra = Math.max(day.extra, day.used - limit()) + m * 60; day.end = false; late = 0; keep(); setSun(); }, stop() { day.end = true; keep(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { NS.hush(); keep(); NS.save(); } else NS.tick(); });
  Object.assign(NS, { hills, go, draw, paint, later, safe, wake, sun, hud, toPip, confetti, timeUp, lay: () => L, resetLate: () => { late = 0; } });
})();
