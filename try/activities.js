/* 활동에 쓰는 그림 모델(10칸 판, 기차 다리, 계단)과 벌집. 문항과 단계만 받아 그린다.
   set(0) 처음, set(1) 첫 걸음까지, set(2) 끝까지. 답을 고르기 전에는 화면이 set(2)를 부르지 않는다. */
(() => {
  'use strict';
  const NF = window.NF, K = NF.C, D = NF.D, { S, G, T, put, face, SHAPES, INK } = D, u = K.u, t = K.t;
  const YEL = D.C.yellow, SOFT = '#fff', PAL = (a) => a;
  const box = (host) => { const W = Math.max(120, host.clientWidth), H = Math.max(80, host.clientHeight), g = S('svg', { class: 'draw', width: W, height: H, viewBox: `0 0 ${W} ${H}` }); host.replaceChildren(g); return { W, H, g }; };
  const rr = (x, y, w, h, r, f, o = {}) => S('rect', { x, y, width: w, height: h, rx: r, fill: f, ...o });
  const mover = (g) => { g.classList.add('mv'); return g; };
  const quick = (g, on) => g.classList.toggle('still', !!on);

  // ==== 10칸 판 ====
  function frame(host, q, col) {
    const { W, H, g } = box(host), f = K.firstStep(q), [x, y] = q.t === 'add' ? K.base(q) : [q.a, q.b], down = q.t === 'sub' || q.t === 'sub3' || q.t === 'downto';
    let T0 = Math.floor(x / 10), ones = u(x), B = 0, B2 = 0, BT = 0, holes = 0;
    if (q.t === 'part') { if (x > 10 && y !== 10) { T0 = t(x); } if (x <= 10) { T0 = 0; ones = x; } }
    if (down && ones === 0 && y < 10 && x > 0) { T0--; ones = 10; }
    if (x === 10 && q.t !== 'add') { T0 = 0; ones = 10; }
    if (q.t === 'add') { BT = t(y); B = u(y); } if (q.t === 'add3') { B = q.b; B2 = q.c; }
    if (q.t === 'sub' && y < 10) holes = y; if (q.t === 'sub3') holes = q.b + q.c;
    const A = []; if (T0) A.push('tens'); if (ones || !T0) A.push('ones'); if (BT) A.push('tensB'); if (B) A.push('b'); if (B2) A.push('c'); if (holes) A.push('bin');
    let c = 0, cols = 1; for (let n = 1; n <= A.length; n++) { const r = Math.ceil(A.length / n), z = Math.min((W - 12) / (n * 5.7 - .3), (H - 8) / (r * 2.6 - .1), 96); if (z > c + .5) { c = z; cols = n; } }
    const rows = Math.ceil(A.length / cols), at = {}, bw = 5.4 * c, bh = 2.4 * c;
    A.forEach((n, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, A.length - r * cols), w = inRow * bw + (inRow - 1) * .3 * c; at[n] = { x: (W - w) / 2 + (i % cols) * (bw + .3 * c), y: (H - rows * bh - (rows - 1) * .2 * c) / 2 + r * (bh + .2 * c) }; });
    const cell = (n, i) => [at[n].x + .2 * c + c * (i % 5 + .5), at[n].y + .2 * c + c * (Math.floor(i / 5) + .5)];
    A.forEach(n => { const p = at[n], tens = n === 'tens' || n === 'tensB'; if (n === 'b' || n === 'c' || (tens && T0 !== 1)) return; g.append(rr(p.x, p.y, bw, bh, c * .36, SOFT, n === 'bin' ? { 'fill-opacity': .55 } : {}));
      if (n === 'bin') for (let i = 0; i < holes; i++) { const [a, b] = cell(n, i); g.append(S('circle', { cx: a, cy: b, r: c * .38, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': '7 6', opacity: .75 })); } else if (n === 'ones' || n === 'tens') for (let i = 0; i < 10; i++) { const [a, b] = cell(n, i); g.append(S('circle', { cx: a, cy: b, r: c * .38, fill: INK, opacity: .07 })); } });
    const tok = (n, i, fill, sh, kind) => { const p = mover(put(G(G(S('path', { d: SHAPES[sh], fill, transform: `scale(${c * .0083})` }), kind ? face(kind, 0, 0, c * .0058) : null)), ...cell(n, i))); p.home = cell(n, i); g.append(p); return p; };
    const lid = (n, v) => { const p = at[n], z = G(rr(p.x, p.y, bw, bh, c * .36, col), face('calm', p.x + bw / 2, p.y + bh * .7, c * .008), T(p.x + bw / 2, p.y + bh * .34, v, c * 1, '#fff')); z.classList.add('fade'); return z; };
    const card = (n, v) => { const p = at[n], z = G(rr(p.x, p.y, bw, bh, c * .36, col), T(p.x + bw / 2, p.y + bh / 2, v, c * 1.25, '#fff')); z.classList.add('fade'); g.append(z); return [z]; };
    const bars = (n, k) => { if (k > 9) return card(n, k * 10); const p = at[n], w = bw / Math.max(k, 5), out = []; for (let i = 0; i < k; i++) { const X = p.x + (bw - w * k) / 2 + w * i, z = G(rr(X + w * .1, p.y, w * .8, bh, w * .3, col), ...Array.from({ length: 9 }, (_, j) => S('path', { d: `M${X + w * .24} ${p.y + bh * (j + 1) / 10}h${w * .52}`, stroke: '#fff', 'stroke-width': 2.5, opacity: .5 }))); z.classList.add('fade'); g.append(z); out.push(z); } return out; };
    const shift = (p, n, i) => { put(p, ...cell(n, i)); };
    const crossSub = f && !f.tens && down, ten = crossSub || (q.t === 'sub3') ? Array.from({ length: 10 }, (_, i) => { const p = tok(T0 === 1 && at.tens ? 'tens' : 'ones', i, col, 0, i === 9 ? 'look' : null); p.classList.add('fade'); return p; }) : [];
    const oneT = at.ones ? Array.from({ length: ones }, (_, i) => q.t === 'part' && x <= 10 ? tok('ones', i, i < y ? col : YEL, i < y ? 0 : 3, i === 0 ? 'calm' : i === x - 1 ? 'look' : null) : tok('ones', i, col, 0, i === ones - 1 ? 'look' : null)) : [];
    let tensEl = []; if (T0 === 1) { const z = lid('tens', 10); g.append(z); tensEl = [z]; } else if (T0) tensEl = bars('tens', T0);
    const tensB = BT ? bars('tensB', BT) : [], bT = at.b ? Array.from({ length: B }, (_, i) => tok('b', i, YEL, 3, i === B - 1 ? 'up' : null)) : [], cT = at.c ? Array.from({ length: B2 }, (_, i) => tok('c', i, YEL, 3, i === B2 - 1 ? 'up' : null)) : [];
    const top = at.ones && !down ? lid('ones', 10) : null; if (top) { top.style.opacity = 0; g.append(top); }
    const set = (s, still) => {
      quick(g, still); void g.getBoundingClientRect(); const op = (e, v) => { if (e) e.style.opacity = v; };
      if (down) {
        const out1 = s >= 1 && f && !f.tens ? ones : 0; ten.forEach(p => op(p, s >= 1 ? 1 : 0)); if (crossSub || q.t === 'sub3') op(tensEl[tensEl.length - 1], s >= 1 ? 0 : 1);
        const gone = f && !f.tens ? out1 : s === 2 && holes ? y : 0; oneT.forEach((p, i) => { const j = oneT.length - 1 - i; if (j < gone) shift(p, 'bin', j); else put(p, ...p.home); });
        if (f && !f.tens) ten.forEach((p, i) => { const j = 9 - i; if (s === 2 && j < f.rest) shift(p, 'bin', out1 + j); else put(p, ...p.home); });
        if (!holes && s === 2 && q.t === 'sub') { tensEl.slice(-t(y)).forEach(e => op(e, .15)); oneT.slice(oneT.length - u(y)).forEach(e => op(e, .15)); }
      } else {
        const mv = f && !f.tens && s >= 1 ? f.n : 0, join = !f && s === 2 && q.t === 'add' && at.ones && ones + B <= 10 && y < 10 ? B : mv;
        bT.forEach((p, i) => { if (i < join) shift(p, 'ones', ones + i); else shift(p, 'b', i - join); });
        op(top, (f && !f.tens && s >= 1) || (s === 2 && ones + B === 10 && y < 10 && !B2) ? 1 : 0); if (q.t === 'upto' && s === 2) op(top, 1);
      }
    };
    set(0, true); return { set, used: [(H - rows * bh - (rows - 1) * .2 * c) / 2 - 2, (H + rows * bh + (rows - 1) * .2 * c) / 2 + 2] }; // 실제로 쓰는 높이
  }

  // ==== 길: 계단과 다리가 함께 쓴다. 층수는 출발점과 쉼터(몇십)에만 적는다 ====
  function track(g, R, q, col, flat) {
    const isGoal = q.t === 'part' || q.t === 'upto', down = q.t.startsWith('sub') || q.t === 'downto', [x] = q.t === 'add' ? K.base(q) : q.t === 'part' ? [q.b] : [q.a], end = isGoal ? (q.t === 'part' ? q.a : q.b) : q.t === 'downto' ? q.b : q.ans, f = K.firstStep(q);
    let lo = Math.floor(Math.min(x, end) / 10) * 10, hi = Math.ceil(Math.max(x, end) / 10) * 10; if (down && x % 10 === 0 && lo === x) lo -= 10; if (hi - lo < 20 && (f || flat || hi - lo < 10)) { if (hi === lo) hi += 10; if (f) { down ? lo = Math.max(0, hi - 20) : hi = lo + 20; } }
    if (hi - lo <= 10 && !isGoal) down && lo >= 10 ? lo -= 10 : hi += 10; // 쉼터가 앞뒤로 보이게(답을 알려 주지 않도록 늘 두 구간)
    const big = 2.4, wid = (v) => v % 10 === 0 ? big : 1, tot = Array.from({ length: hi - lo + 1 }, (_, i) => wid(lo + i)).reduce((a, b) => a + b, 0), dx = R.w / tot, r = flat ? Math.min(R.h * .17, R.w * .05, 34) : Math.min(R.h * .1, R.w * .05, 34) + 8, fs = Math.max(16, Math.min(44, r * 1.15, big * dx * .72));
    const rise = flat ? 0 : (R.h - r * 4.4) / (hi - lo), left = (v) => { let s = 0; for (let i = lo; i < v; i++) s += wid(i); return R.x + s * dx; }, X = (v) => left(v) + wid(v) * dx / 2, base = flat ? R.y + R.h * .66 : R.y + R.h - fs * 1.45 - 9, Y = (v) => base - (v - lo) * rise;
    let d = `M${R.x} ${R.y + R.h}`; for (let v = lo; v <= hi; v++) d += `V${Y(v)}H${left(v) + wid(v) * dx}`; g.append(S('path', { d: d + `V${R.y + R.h}Z`, fill: '#fff' })); if (!flat) g.append(S('path', { d: d.slice(d.indexOf('V')).replace('V', `M${R.x} `), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: .45 }));
    for (let v = lo; v <= hi; v += 10) { g.append(rr(left(v) + 2, Y(v), big * dx - 4, flat ? Math.max(8, R.h * .07) : 9, 4, col)); if (v !== x || true) g.append(T(X(v), Y(v) + 9 + fs * .75, v, fs)); }
    if (flat) for (let v = lo + 1; v < hi; v++) if (v % 10) g.append(rr(X(v) - dx * .3, Y(v), dx * .6, 6, 3, col, { opacity: .35 }));
    const arcs = G(), tag = (v, n, cls) => { const w = fs * (.7 + String(n).length * .62), z = put(G(rr(-w / 2, -fs * .62, w, fs * 1.24, fs * .5, cls === 'goal' ? YEL : INK), T(0, 0, n, fs, cls === 'goal' ? INK : '#fff')), X(v), Y(v) - r * 2.55); return z; };
    const st0 = tag(x, x), goal = isGoal ? tag(end, end, 'goal') : null, fin = tag(end, end, 'goal'), me = mover(put(G(G(S('path', { d: SHAPES[0], fill: YEL, transform: `scale(${r / 50})` }), face('look', 0, 0, r / 66))), X(x), Y(x) - r));
    fin.classList.add('fade'); st0.classList.add('fade'); g.append(arcs, st0, ...(goal ? [goal] : []), fin, me);
    const arc = (a, b) => { const m = (X(a) + X(b)) / 2, top = Math.min(Y(a), Y(b)) - r * 2 - Math.min(40, R.h * .12), e = S('path', { d: `M${X(a)} ${Y(a) - r * 2}Q${m} ${top - 10} ${X(b)} ${Y(b) - r * 2}`, fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '2 11' }); arcs.append(e); };
    const go = (s) => { arcs.replaceChildren(); const to = s === 0 ? x : s === 1 && f ? f.at : s === 1 ? x : end; if (s >= 1 && f) arc(x, f.at); if (s === 2) arc(f ? f.at : x, end); put(me, X(to), Y(to) - r); st0.style.opacity = to === x ? 1 : Math.abs(X(to) - X(x)) < fs * 1.4 ? 0 : .9; fin.style.opacity = s === 2 && !goal ? 1 : 0; };
    go.top = Math.max(0, Math.min(Y(hi) - 6, ...[x, end, f ? f.at : x].map(v => Y(v) - r * 2.55 - fs * .75)) - 4); return go;
  }
  function stairs(host, q, col) { const { W, H, g } = box(host), w = Math.min(W - 8, H * 2.9), go = track(g, { x: (W - w) / 2, y: 0, w, h: H }, q, col, false); const set = (s, still) => { quick(g, still); void g.getBoundingClientRect(); go(s); }; set(0, true); return { set, used: [go.top, H] }; }

  // ==== 기차 다리 ====
  function train(host, q, col, ask, zone) {
    const { W, H, g } = box(host), f = K.firstStep(q), load = zone <= 1 || q.t === 'part' || q.t === 'upto', down = q.t.startsWith('sub');
    // 짐: 묶음 10 과 낱개
    let w1 = 0, w2 = 0, total, two = ask || !!q.c || load;
    if (load) { if (q.t === 'part') { w1 = q.b; w2 = q.a - q.b; } else if (q.t === 'upto') { w1 = q.a; w2 = q.b - q.a; } else if (q.t === 'add') { w1 = q.a; w2 = q.b; } else { if (q.a > 10) { w1 = 10; w2 = u(q.a); } else { w1 = q.a - q.b; w2 = q.b; } } } else { total = q.c ? q.b + q.c : q.t === 'add' ? K.base(q)[1] : q.b; w1 = f ? f.n : total; w2 = total - w1; }
    const lineH = load ? 0 : Math.min(H * .44, 190), TH = H - lineH, n = two ? 2 : 1, s = Math.min((W - 16) / (n * 5.9 + 4), TH / 5.7, 70), wide = s * (n * 5.9 + 3.8), x0 = (W - wide) / 2, yW = (TH - s * 5.5) / 2 + s * 2.35;
    const eng = G(rr(0, -s * .5, s * 3.4, s * 2.9, s * .6, INK), rr(s * .35, -s * 1.1, s * .9, s * .8, s * .2, INK), face('look', s * 1.7, s * .9, s * .017, '#fff')); put(eng, down && !load ? x0 : x0 + n * 5.9 * s, yW); // 앞으로 갈 때는 오른쪽이 앞
    const wx = (i) => (down && !load ? x0 + 3.8 * s : x0) + i * 5.9 * s, cars = Array.from({ length: n }, (_, i) => { const k = down && !load ? i : n - 1 - i, m = load ? i : k; const z = G(rr(wx(m), yW, s * 5.5, s * 2.4, s * .4, '#fff', { stroke: col, 'stroke-width': 4 }), S('circle', { cx: wx(m) + s * 1.3, cy: yW + s * 2.6, r: s * .42, fill: INK }), S('circle', { cx: wx(m) + s * 4.2, cy: yW + s * 2.6, r: s * .42, fill: INK })); z.x = wx(m); z.classList.add('fade'); return z; });
    [0.8, 2.6].forEach(k => eng.append(S('circle', { cx: s * k, cy: s * 2.6, r: s * .42, fill: D.C.yellow }))); g.append(...cars, eng);
    const slot = (X, Y, tens, i, isTen) => { const w = tens > 4 ? 1.25 : tens ? Math.min(2.4, 5 / Math.min(tens, 4)) : 1; return isTen ? [X + s * (.25 + (tens > 4 ? 1.25 * (i % 4 + .5) : w * (i + .5))), Y + s * (tens > 4 ? .7 + Math.floor(i / 4) : 1.2)] : [X + s * (.75 + i % 5), Y + s * (.7 + Math.floor(i / 5))]; };
    const make = (v, fill, sh, shown) => { const T0 = t(v), us = u(v), out = []; for (let i = 0; i < T0; i++) { const w = T0 > 4 ? 1.1 : 2, z = mover(G(rr(-s * w / 2, -s * .45, s * w, s * .9, s * .25, fill), T(0, 0, 10, s * .62, fill === col ? '#fff' : INK))); z.k = [T0, i, true]; out.push(z); } for (let i = 0; i < us; i++) { const z = mover(G(G(S('path', { d: SHAPES[sh], fill, transform: `scale(${s * .0085})` }), shown && i === us - 1 && s > 24 ? face('look', 0, 0, s * .0058) : null))); z.k = [0, i, false]; out.push(z); } out.forEach(z => g.append(z)); return out; };
    const plain = !load && !q.c, a = make(w1, plain ? YEL : col, plain ? 3 : 0, !plain), b = make(w2, YEL, 3, true); // 나누기 전에는 두 몫이 똑같아 보여야 한다
    const place = (arr, X, Y) => arr.forEach(z => put(z, ...slot(X, Y, ...z.k))), above = yW - s * 2.6;
    // 처음에는 짐 전체가 한 덩어리로 위에 있다(쪼갠 수가 보이지 않게)
    const heap = () => { const all = [...a, ...b], tens = all.filter(z => z.k[2]), ones = all.filter(z => !z.k[2]), cx = x0 + (n * 5.9 * s) / 2 + (down && !load ? 3.8 * s : 0); tens.forEach((z, i) => put(z, cx - s * 5 + i * s * 2.1, above + s * .7)); const c = Math.min(ones.length, ones.length > 10 ? 9 : 5), sh = tens.length ? s * 2.2 : 0; ones.forEach((z, i) => put(z, cx + sh - s * (c - 1) / 2 + s * (i % c), above + s * (.6 + Math.floor(i / c)))); };
    const holes = q.t === 'upto' ? Array.from({ length: w2 }, (_, i) => { const [X, Y] = slot(wx(1), yW, 0, i, false), z = S('circle', { cx: X, cy: Y, r: s * .38, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': '6 5' }); g.append(z); return z; }) : [];
    const go = load ? null : track(g, { x: 6, y: TH, w: W - 12, h: lineH }, q, col, true);
    const paint = (split) => { a.forEach(z => { const e = z.firstChild.tagName === 'g' ? z.firstChild.firstChild : z.firstChild; e.setAttribute('fill', split ? col : YEL); }); };
    const set = (st, still) => {
      quick(g, still); void g.getBoundingClientRect();
      if (load) {
        place(a, wx(0), yW); paint(true);
        if (q.t === 'part') place(b, wx(1), st === 2 ? yW : above); else if (q.t === 'upto') { place(b, wx(1), yW); b.forEach(z => { z.classList.add('fade'); z.style.opacity = st === 2 ? 1 : 0; }); } else place(b, wx(1), yW);
        if (q.t === 'sub') { const goneCar = q.a > 10 ? (q.b === 10 ? 0 : 1) : 1; [cars[goneCar], ...(goneCar ? b : a)].forEach(z => { z.classList.add('fade'); z.style.opacity = st === 2 ? .15 : 1; }); if (q.a <= 10) paint(true); }
      } else {
        const first = down ? 0 : n - 1, second = down ? 1 : 0; // 기관차에 가까운 칸이 첫 걸음
        if (q.c || (f && st >= 1)) { place(a, wx(first), yW); place(b, wx(second), yW); paint(true); }
        else if (st === 0) { ask ? heap() : place([...a, ...b], wx(0), yW); paint(false); }
        else { place([...a, ...b], wx(first), yW); paint(false); }
        go(st);
      }
    };
    set(0, true); return { set, used: [Math.max(0, (load && q.t !== 'part' ? yW - s * 1.1 : above) - 4), load ? yW + s * 3.1 : H] };
  }

  // ==== 벌집 ====
  const rngOf = (seed) => { let s = seed; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  function hivePath(n, seed) {
    const rng = rngOf(seed + 7), rows = (c) => c % 2 ? 2 : 3, cells = []; for (let c = 0; c <= n; c++) for (let r = 0; r < rows(c); r++) cells.push([c, r]);
    const id = (c, r) => cells.findIndex(q => q[0] === c && q[1] === r), near = (i) => { const [c, r] = cells[i], o = c % 2 ? [[c + 1, r], [c + 1, r + 1], [c, r - 1], [c, r + 1], [c - 1, r], [c - 1, r + 1]] : [[c + 1, r - 1], [c + 1, r], [c, r - 1], [c, r + 1], [c - 1, r - 1], [c - 1, r]]; return o.map(q => id(...q)).filter(j => j >= 0); };
    const path = [id(0, 1)]; for (let k = 1; k <= n; k++) { const [c, r] = cells[path[k - 1]], a = rng() < .5; path.push(c % 2 ? id(c + 1, k === n ? (a ? r : r + 1) : 1) : id(c + 1, a ? r - 1 : r)); }
    const opts = (k) => { const p = near(path[k]).filter(j => !path.slice(0, k + 1).includes(j)); return p.slice(0, 5).includes(path[k + 1]) ? p.slice(0, 5) : [path[k + 1], ...p.slice(0, 4)]; };
    return { cells, path, opts, n };
  }
  // vals[i] 는 opts 칸에 적힐 수
  const hiveVals = (P, k, ans) => { const o = P.opts(k), w = K.options(ans, o.length).filter(v => v !== ans); let j = 0; return o.map(c => c === P.path[k + 1] ? ans : w[j++]); };
  function hive(host, P, { k, vals, seen, col, pick }) {
    const { W, H, g } = box(host), n = P.n, r = Math.min(W / (1.5 * n + 4.7), H / 5.3, 120), w = (1.5 * n + 2) * r, x0 = (W - w) / 2 + r, y0 = (H - 5.196 * r) / 2 + r * .866, pos = (i) => { const [c, q] = P.cells[i]; return [x0 + 1.5 * r * c, y0 + 1.732 * r * (q + (c % 2 ? .5 : 0))]; };
    const hex = (R) => Array.from({ length: 6 }, (_, i) => `${Math.cos(i * Math.PI / 3) * R},${Math.sin(i * Math.PI / 3) * R}`).join(' '), O = P.opts(k), els = {};
    const [ex, ey] = pos(P.path[0]), gx = x0 + 1.5 * r * n + r * 1.45;
    // 입구 화살표와, 마지막 줄 전체에 걸친 출구 문
    g.append(put(G(S('path', { d: 'M-34 -9h34v-17l30 26-30 26v-17h-34z', fill: INK }), T(-4, 46, '입구', 26)), ex - r * 1.6, ey, Math.max(.5, r / 78)));
    g.append(rr(gx - r * .28, y0 - r * .5, r * .9, 5.196 * r - r * .75, r * .3, INK), put(G(S('path', { d: 'M-15 -6h16v-13l22 19-22 19v-13h-16z', fill: '#fff' })), gx + r * .14, H / 2 - r * .5, r / 74), T(gx + r * .17, H / 2 + r * .3, '출구', r * .38, '#fff'));
    P.cells.forEach((_, i) => { const at = P.path.indexOf(i), past = at >= 0 && at <= k, oi = O.indexOf(i), z = put(G(S('polygon', { points: hex(r * .95), fill: past ? col : oi >= 0 ? '#fff' : '#fff', 'fill-opacity': past || oi >= 0 ? 1 : .4, stroke: oi >= 0 ? col : 'none', 'stroke-width': 4, 'stroke-linejoin': 'round' })), ...pos(i)), inn = z; els[i] = z;
      if (past) { const v = seen[at]; if (at === k) { inn.append(S('circle', { r: r * .78, fill: YEL })); inn.append(v === null ? face('look', 0, 0, r * .0095) : T(0, 0, v, r * (String(v).length > 2 ? .62 : .8))); } else inn.append(v === null ? face('yum', 0, 0, r * .009, '#fff') : T(0, 0, v, r * (String(v).length > 2 ? .62 : .78), '#fff')); }
      if (oi >= 0) { inn.append(T(0, 0, vals[oi], r * (String(vals[oi]).length > 2 ? .66 : .86))); z.style.cursor = 'pointer'; z.setAttribute('class', 'opt'); }
      g.append(z); });
    // 누름은 칸 하나하나의 click 대신 판 전체에서 받아 가장 가까운 칸을 찾는다.
    // 아이패드 Safari 는 CSS transform 으로 옮긴 SVG 칸의 click 을 놓치거나 엉뚱한 칸에 줄 때가 있다
    const spots = O.map((c, oi) => [c, oi, ...pos(c)]);
    if (host._tap) host.removeEventListener('pointerdown', host._tap);
    host._tap = (e) => {
      if (e.isPrimary === false) return; e.preventDefault();
      const b = g.getBoundingClientRect(), x = (e.clientX - b.left) * (b.width ? W / b.width : 1), y = (e.clientY - b.top) * (b.height ? H / b.height : 1);
      let best = null, bd = r * 1.05; spots.forEach((o) => { const d = Math.hypot(o[2] - x, o[3] - y); if (d < bd) { bd = d; best = o; } });
      if (best) pick(vals[best[1]], els[best[0]]);
    };
    host.addEventListener('pointerdown', host._tap);
    return { used: [y0 - r * .87, y0 + r * 4.34], mark: (v) => { const i = P.path[k + 1], z = els[i]; z.querySelector('polygon').setAttribute('fill', YEL); D.again(z.querySelector('text'), 'pop'); void v; } };
  }
  const FIRST_KIND = { frame: 'n', train: 'pair', stairs: 'floor' };
  const asks = (it) => { const l = K.L[it.src]; if (!l || !['frame', 'train', 'stairs'].includes(it.act) || !l.ask) return null; if (it.role !== 'easy' && it.role !== 'core') return null; return l.zone === 8 ? (it.q.b >= 10 && K.u(it.q.b) ? 'value' : null) : FIRST_KIND[it.act]; };
  const model = (host, kind, q, col, o = {}) => kind === 'train' ? train(host, q, col, o.ask, o.zone) : kind === 'stairs' ? stairs(host, q, col) : frame(host, q, col);
  NF.A = { model, hive, hivePath, hiveVals, asks, FIRST_KIND };
})();
