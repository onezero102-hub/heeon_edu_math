/* 화면 바꾸기, 손가락 하나만 받기, 윗줄(집·남은 양·지는 해), 하루 시간 */
(() => {
  'use strict';
  const NS = window.NS, { C, S, G, T, at, key, cls, icon, store } = NS, stage = document.getElementById('stage'), base = document.getElementById('base'), fx = document.getElementById('fx'), inset = document.getElementById('inset');
  let sc = null, bonus5 = false, run = 0, P = null, guard = 0, idle = 0, L = null;
  const layout = () => { const c = getComputedStyle(inset), p = (k) => parseFloat(c['padding' + k]) || 0, W = innerWidth, H = innerHeight, small = Math.min(W, H) < 500, t = p('Top'), b = small ? 46 : 62; return { W, H, small, wide: W > H, t, bot: H - p('Bottom'), l: p('Left'), r: W - p('Right'), b, pad: small ? 10 : 18, top: t + (small ? 8 : 16) + b }; };
  const draw = () => { if (!sc) return; P = null; if (sc.release) sc.release(); L = layout(); stage.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`); paint(); };
  // 하늘 장식. 낮에는 구름, 밤에는 별. 세는 화면에는 쓰지 않는다
  const cloud = (x, y, s, o = 1) => S('path', { d: 'M-50 18a18 18 0 01-2-36 26 26 0 0148-10 20 20 0 0132 12 17 17 0 012 34z', transform: `translate(${x} ${y}) scale(${s})`, fill: C.cloud, opacity: o });
  const star = (x, y, r, o = 1) => S('path', { d: 'M0-1Q.16-.16 1 0 .16.16 0 1-.16.16-1 0-.16-.16 0-1z', transform: `translate(${x} ${y}) scale(${r})`, fill: '#FFE9A8', opacity: o });
  const air = (W, H) => C.night ? [[.2, .07, 9], [.36, .47, 6], [.07, .5, 10], [.62, .5, 8], [.8, .08, 7], [.94, .45, 6]].map(([x, y, r]) => star(W * x, H * y, r, .8)) : [cloud(W * .3, H * .085, Math.min(W, H) / 900), cloud(W * .1, H * .52, Math.min(W, H) / 700)];
  const paint = () => { base.replaceChildren(S('rect', { width: L.W, height: L.H, fill: sc.bg }), ...(sc.air ? air(L.W, L.H) : [])); sc.draw(L, base); };
  // f 는 화면이 바뀌면 부르지 않는다
  const later = (ms, f) => { const r = run; return setTimeout(() => { if (r === run) f(); }, ms); }, safe = (f) => { const r = run; return (...a) => { if (r === run) f(...a); }; };
  // 마지막으로 머문 큰 화면. 놀이를 하다가 뒤로 가면 거기로 돌아간다
  let hub = null; NS.hub = (name, f) => { hub = { name, f }; }; NS.back = () => sc.leave ? sc.leave() : hub && hub.name !== 'home' && sc.name !== hub.name ? hub.f() : NS.home();
  const go = (s) => { run++; NS.hush(); fx.replaceChildren(); if (bonus5 && !['round', 'end'].includes(s.name)) bonus5 = false; sc = s; NS.scene = s; guard = Date.now() + 320; document.querySelectorAll('.over,#parent').forEach(e => e.remove()); draw(); wake(); if (s.enter) s.enter(); };
  // 3초 쉬면 다음에 만질 것 하나만 세 번 움직이고 8초 쉰다
  const wake = (ms = 3000) => { clearTimeout(idle); idle = later(ms, () => { const e = !P && sc.hint && !sc.busy && sc.hint(); if (e) cls(e, 'pulse'); wake(11300); }); };

  stage.addEventListener('pointerdown', (e) => { wake(); if (sc.poke && Date.now() >= guard) { const k = e.target.closest('[data-k],[data-d]'), n = k && k.getAttribute('data-k'); if (!['back', 'time', 'eq'].includes(n)) sc.poke(!!k && !sc.busy); } if (P || !sc.down || sc.busy || Date.now() < guard) return; const el = e.target.closest('[data-d]'); if (!el) return; P = { id: e.pointerId, k: el.getAttribute('data-d'), x: e.clientX, y: e.clientY, moved: false }; try { stage.setPointerCapture(e.pointerId); } catch {} sc.down(P); });
  stage.addEventListener('pointermove', (e) => { if (!P || e.pointerId !== P.id) return; if (Math.hypot(e.clientX - P.x, e.clientY - P.y) > 12) P.moved = true; if (sc.move) sc.move(P, e.clientX, e.clientY); });
  const up = (ok) => (e) => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; sc.up(p, e.clientX, e.clientY, ok); }; stage.addEventListener('pointerup', up(true)); stage.addEventListener('pointercancel', up(false));
  stage.addEventListener('click', (e) => { const el = e.target.closest('[data-k]'); if (!el || Date.now() < guard) return; const k = el.getAttribute('data-k'); if (k === 'time') return NS.askTime(); if (k === 'gear') return NS.askParent(); if (k === 'back') { NS.tick(); return NS.back(); } if (k === 'home') { NS.tick(); return NS.home(); } if (!sc.busy && sc.tap) sc.tap(k, el); });
  document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
  ['contextmenu', 'dblclick', 'gesturestart'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (L && L.W === innerWidth && L.H === innerHeight) return; fx.replaceChildren(); draw(); }, 150); });

  // ---- 남은 시간: 홈에서는 글자와 줄어드는 막대, 판에서는 해와 분 ----
  const mins = () => Math.max(0, Math.ceil(left() / 60)) + '분';
  function sun(x, y, w, h, wide) {
    const g = S('g', { transform: `translate(${x} ${y})`, id: 'sun', 'data-w': 0, 'data-k': 'time' }); g.append(S('rect', { width: w, height: h, rx: h / 2, fill: wide ? '#fff' : '#fff' })); const z = h * .42, num = (tx, a) => { const t = T(tx, h / 2, mins(), z); t.setAttribute('class', 'left'); t.style.textAnchor = a; g.append(t); };
    if (!wide) { num(w / 2, 'middle'); g.lastChild.dataset.t = ' 남음'; g.lastChild.setAttribute('font-size', h * .34); setSun(g); return g; }
    const a = T(h * .55, h / 2, '남은 시간', z); a.style.textAnchor = 'start'; a.setAttribute('class', 'ko'); const x0 = h * .55 + z * 4.5, x1 = w - h * .5 - z * 2.6; g.append(a, S('rect', { x: x0, y: h * .33, width: x1 - x0, height: h * .34, rx: h * .17, fill: '#E3E8F4' }), S('rect', { x: x0, y: h * .33, height: h * .34, rx: h * .17, fill: C.yellow, class: 'bar' })); g.dataset.w = x1 - x0; num(w - h * .5, 'end'); setSun(g); return g;
  }
  const setSun = (g = document.getElementById('sun')) => { if (!g) return; const m = g.querySelector('.left'); if (m) m.textContent = mins() + (m.dataset.t || ''); const b = g.querySelector('.bar'); if (b) b.setAttribute('width', Math.max(0, Math.min(1, left() / total())) * g.dataset.w); };

  // 윗줄. n 칸 가운데 done 칸이 찼다
  function hud(L, g, n, done) {
    const y = L.top - L.b / 2, hx = L.l + L.pad + L.b / 2, sw = L.b * 2; g.append(key(at(hx, y, S('circle', { r: L.b / 2, fill: '#fff' }), icon('back', 0, 0, L.b * .56)), 'back'), sun(L.r - L.pad - sw, y - L.b / 2, sw, L.b)); L.home = [hx, y];
    if (!n) return; const x0 = hx + L.b * .8, x1 = L.r - L.pad - sw - L.b * .35, five = n === 10 ? .5 : 0, st = Math.min((x1 - x0) / (n + five), L.b * .72), r = st * .4, m = (x0 + x1) / 2 - st * (n - 1 + five) / 2; L.pip = (i) => [m + st * (i + (i > 4 ? five : 0)), y, r];
    { const [a] = L.pip(0), [b] = L.pip(n - 1); g.append(S('rect', { x: a - r * 1.5, y: y - r * 1.5, width: b - a + r * 3, height: r * 3, rx: r * 1.5, fill: C.pill })); }
    for (let i = 0; i < n; i++) { const [x] = L.pip(i); g.append(S('g', { transform: `translate(${x} ${y})`, class: 'pip' + (i < done ? ' on' : '') }, i < done ? NS.coin(r) : S('circle', { r, fill: i === done ? '#fff' : C.pip }))); }
  }
  // 맞힌 자리에서 얼굴 동전이 윗줄 칸으로 날아간다
  function toPip(i, x, y) { if (!L.pip) return; const [px, py, r] = L.pip(i), z = Math.min(L.W, L.H) * .034, o = at(px, py, NS.coin(z)); fx.append(o); try { o.in.animate([{ transform: `translate(${x - px}px,${y - py}px) scale(.3)` }, { transform: `translate(${x - px}px,${y - py - z}px) scale(1.2)`, offset: .35 }, { transform: `translate(0,0) scale(${r / z})` }], { duration: 750, easing: 'ease-in-out', fill: 'forwards' }); } catch {} setTimeout(() => o.remove(), 760); }
  function confetti() { const c = [C.orange, C.yellow, C.cyan, C.pink]; for (let i = 0; i < 12; i++) { const o = at(L.W * (.1 + .8 * i / 11), -20, S('rect', { x: -7, y: -10, width: 14, height: 20, rx: 5, fill: c[i % 4] })); fx.append(o); try { o.in.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${L.H + 60}px) rotate(${360 + i * 40}deg)` }], { duration: 1500, delay: i % 4 * 80, easing: 'ease-in', fill: 'both' }); } catch {} setTimeout(() => o.remove(), 1900); } }

  // ---- 하루 시간 ----
  const limit = () => +(store.get('limit') || 30) * 60, newDay = () => ({ d: NS.today(), used: 0, extra: 0, end: false }); let day = store.json('day'), last = performance.now(), late = 0;
  if (!day || day.d !== NS.today()) day = newDay(); const keep = () => store.set('day', JSON.stringify(day)); keep();
  const total = () => limit() + day.extra, left = () => total() - day.used, over = () => day.end || left() <= 0;
  NS.tick = () => {
    if (day.d !== NS.today()) { day = newDay(); keep(); NS.snap(); late = 0; if (sc && ['lock', 'bye', 'home'].includes(sc.name)) NS.home(); return; }
    const n = performance.now(); if (n - last < 700) return; last = n; if (document.hidden || !sc || sc.free || document.querySelector('.over,#parent')) return;
    if (!over()) { day.used++; keep(); setSun(); } if (over() && !bonus5) { late++; if (!sc.finish || late > 60) NS.bye(); }
  };
  // 문제 하나가 끝날 때마다 부른다. 시간이 다 됐으면 마무리로 간다
  const timeUp = () => { if (!over() || bonus5) return false; NS.bye(); return true; };
  NS.day = { get used() { return day.used; }, left, over, limit, setLimit(m) { store.set('limit', m); setSun(); }, more(m) { day.extra = Math.max(day.extra, day.used - limit()) + m * 60; day.end = false; late = 0; keep(); setSun(); }, stop() { day.end = true; keep(); }, get run() { return bonus5; }, set run(v) { bonus5 = v; }, offer: () => over() && !day.end && !day.bonus && !!NS.prog.b, grant() { day.extra = Math.max(day.extra, day.used - limit()) + 300; day.bonus = true; bonus5 = false; late = 0; keep(); setSun(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { NS.hush(); keep(); NS.save(); } else NS.tick(); });
  Object.assign(NS, { cloud, star, go, draw, paint, later, safe, wake, sun, hud, toPip, confetti, timeUp, lay: () => L, resetLate: () => { late = 0; } });
})();
