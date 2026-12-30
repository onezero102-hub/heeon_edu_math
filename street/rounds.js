/* 한 묶음의 다섯 판: 딱 맞게 떼기, 선 잇기, 떼어 내기, 가로세로 셈(끝 두 문제는 숫자판), 같은 답 잇기 */
(() => {
  'use strict';
  const NS = window.NS, { C, S, G, T, at, key, grab, cls, fly, goBack, box, ten, bit, hole, spot, buddy, mon, holder, equation, eqEm, fit, tray, picture, icon, V, say, good, bad, tick, both } = NS;
  const BG = ['#E0F1F6', '#E6EDFB', '#EEE9F9', '#E0F1F6', '#E6EDFB'];
  let cur, sc, IT, t; // t: 지금 문제의 상태

  // 오늘 판을 연다. 하던 판이 있으면 하던 문제부터. extra: 묶음을 마친 뒤의 섞어 하기(진도는 그대로)
  NS.play = (no, extra) => {
    const go = NS.prog, r = NS.bundle().rounds[no]; if (!go.cur || go.cur.b !== go.b || go.cur.no !== no) { go.cur = { b: go.b, no, extra: !!extra, i: 0, items: NS.build(r), met: [], help: [], miss: 0, sec: 0 }; NS.save(); } cur = go.cur; let t0 = NS.day.used;
    const line = r.play === 'lines' || r.play === 'pairs', bg = BG[no % 5];
    sc = { name: 'round', finish: true, bg, enter: () => ask(), draw(L, g) { const done = line ? cur.items.reduce((s, p) => s + p.L.filter(q => q.done).length, 0) : cur.i + (t.ok ? 1 : 0); NS.hud(L, g, NS.count(cur.items), done); IT.draw(L, g); }, tap: (k, e) => IT.tap && IT.tap(k, e), down: p => IT.down && IT.down(p), move: (...a) => IT.move && IT.move(...a), up: (...a) => IT.up && IT.up(...a), release: () => IT.release && IT.release(), hint: () => IT.hint && IT.hint(), clock() { cur.sec += Math.max(0, NS.day.used - t0); t0 = NS.day.used; } };
    load(); NS.go(sc);
  };
  const load = () => { t = { miss: 0, it: cur.items[cur.i] }; sc.busy = false; const p = NS.bundle().rounds[cur.no].play; IT = p === 'join' ? Join : p === 'take' ? Take : p === 'cross' ? (t.it.t === 'pad' ? Pad : Cross) : Lines; if (IT.init) IT.init(); };
  const ask = () => { if (IT.ask) IT.ask(); };
  const wrong = (text) => { t.miss++; cur.miss++; bad(); say(text); NS.wake(4000); }, hold = (ms, f) => { sc.busy = true; NS.later(ms, () => { sc.busy = false; f(); }); };
  // 도움 그림이 나온 문제를 적어 둔다
  const helped = (q) => { const k = q.a + q.op + q.b; if (!cur.help.includes(k)) { cur.help.push(k); NS.save(); } };
  const learned = (q) => { NS.fact(q); if (!cur.met.includes(q.v)) cur.met.push(q.v); };
  // 맞음: 식을 끝까지 읽고 친구가 인사한 뒤 다음으로. 둘 다 끝나야 넘어간다
  function right(qs, x, y) { sc.busy = true; t.ok = true; qs.forEach(learned); good(); NS.paint(); NS.greet(qs[qs.length - 1].v, x, y); let n = 2; const f = NS.safe(() => { if (--n) return; step(); }); NS.later(1900, f); say(qs.map(V.full).reduce(both), f); }
  function step() { cur.i++; sc.clock(); NS.save(); if (cur.i >= cur.items.length) return finish(); if (NS.timeUp()) return; load(); NS.paint(); ask(); NS.wake(); }
  // 세 문제 이상 도움을 받았으면 같은 판을 한 번 더(두 번째에는 넘어감). 묶음이 끝나면 새 묶음은 다음 날
  function finish() {
    const go = NS.prog, met = cur.met.slice().sort((a, b) => a - b), rs = NS.bundle().rounds, bg = BG[cur.no % 5]; NS.addLog({ d: NS.today(), b: go.b, no: cur.no, miss: cur.miss, sec: cur.sec, help: cur.help });
    if (!cur.extra) { if (cur.help.length >= 3 && !go.again) go.again = true; else { go.again = false; go.r = cur.no + 1; go.top = Math.max(go.top, go.r); } } go.day = NS.today(); go.cur = null; NS.save(); const more = go.r < rs.length;
    NS.go({ name: 'end', bg, enter() { NS.confetti(); NS.tada(); say(V.done); }, tap(k) { if (k === 'more' && !NS.timeUp()) NS.play(go.r); },
      draw(L, g) { NS.hud(L, g, 0, 0); const n = met.length, cols = L.wide ? Math.min(n, 6) : Math.min(n, 3), rows = Math.ceil(n / cols), s = Math.min((L.W - 40) / cols, (L.H * .56) / rows, 210), y0 = L.top + (L.H * .7 - L.top) / 2; met.forEach((v, i) => { const r = i / cols | 0, inRow = r < rows - 1 ? cols : n - cols * (rows - 1); g.append(at(L.W / 2 + (i % cols - (inRow - 1) / 2) * s, y0 + (r - (rows - 1) / 2) * s, buddy(v, s * .86))); });
        const z = Math.min(L.H * .2, 150, L.W * .28), y = L.H * .85, dx = more ? z * .55 : 0; this.big = key(at(L.W / 2 - dx, y, box(z * 1.5, z, C.orange), icon('home', 0, 0, z * .66)), 'home'); g.append(this.big); if (more) g.append(key(at(L.W / 2 + z * .95, y, S('circle', { r: z * .33, fill: '#fff' }), icon('go', z * .02, 0, z * .42)), 'more')); }, hint() { return this.big; } });
  }

  // ---- 떼기 판이 함께 쓰는 자리. n = 열 칸 판이 몇 개 놓이나 ----
  const spaces = (L, q, n, now = n) => { const cy = L.H * (L.small && L.wide ? .265 : .27), z = Math.min((L.W - 36) / Math.max(5.6, eqEm(q)), L.H * .165), hh = L.H * (L.wide ? .235 : .17), hy = L.H * (L.wide ? .845 : .86), f0 = cy + z * .66, f1 = hy - hh / 2 - L.H * .02, w = L.W - 30, h = f1 - f0, f = fit(Math.max(2, n), w, h), cx = L.W / 2, my = (f0 + f1) / 2; return { cy, z, hh, hy, s: f.s, w, h, cx, my, pos: (i) => { const [x, y] = f.now(Math.max(1, now))(i); return [cx + x, my + y]; } }; };
  const cell = (p, b, i) => { const [x, y] = p.pos(b), [u, v] = spot(i, p.s); return [x + u, y + v]; };
  const closed = (p, b) => { const [x, y] = p.pos(b), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, ten(p.s))); o.in = o.firstChild; return o; };
  const trayAt = (g, p, b) => { const [x, y] = p.pos(b); g.append(S('g', { transform: `translate(${x} ${y})` }, tray(p.s))); };
  // 손 자리: 10 덩어리 n10 개와 낱개 n1 개를 한 줄로
  const handRow = (L, p, n10, n1) => { const s = Math.min(p.s, p.hh * .92, (L.W - 40) / (n1 + n10 * 2.4)), w = s * (n1 + n10 * 2.4), x0 = L.W / 2 - w / 2; return { s, w, x0, y: p.hy, one: (i) => [x0 + s * (n10 * 2.4 + i + .5), p.hy], big: (i) => [x0 + s * 2.4 * i, p.hy - s * .45] }; };
  // 곁에서 지켜보는 몬스터 한 명. 셈의 자리를 가리지 않는 넓은 화면에서만
  const mate = (L, g, p) => { if (!L.wide || L.small || (t.stage === 1 && !t.ok)) return; const z = Math.min(L.H * .25, L.W * .19), sad = t.ans && !t.ans.ok || t.back; g.append(at(L.l + z * .56, L.H * .84, mon(cur.no * 2 + 1, z, { mood: t.ok ? 'yum' : sad ? 'squint' : 'look', wave: t.ok }))); };
  const speakEq = (L, g, p, q, ans) => { mate(L, g, p); const e = key(equation(q, L.W / 2, p.cy, p.z, ans), 'eq'); g.append(e); return e; };
  const options = (L, g, p, opts) => { const w = Math.min((L.W - 30) / 3.25, p.hh * 1.35), gap = w * 1.12, row = S('g', { class: 'a' }); opts.forEach((n, i) => { row.append(key(at(L.W / 2 + (i - 1) * gap, p.hy, holder(n, w, p.hh, (cur.i + i * 2) % 7)), 'n' + n)); t.pos = t.pos || {}; t.pos[n] = [L.W / 2 + (i - 1) * gap, p.hy]; }); g.append(row); return row; };
  function choose(k) { const q = t.it.q; if (k === 'eq') return say(V.ask(q)); if (k[0] !== 'n' || t.stage !== 1) return; const n = +k.slice(1); if (n === q.v) { t.ans = { n, ok: true }; return right([q], ...t.pos[n]); } t.ans = { n, ok: false }; wrong(V.no(n)); if (t.miss >= 2) { t.help = true; helped(q); } NS.paint(); hold(900, () => { t.ans = null; NS.paint(); }); }

  // 떼어 채우기: 노란 덩어리에서 몇 개를 뗄지 한 번에 정해 판의 빈자리에 딱 맞춘다. 더하는 수에 10 이 있으면 그 10 은 통째로
  const Join = {
    init() { const q = t.it.q; Object.assign(t, { stage: 0, moved: 0, moved10: 0, sel: 0, a10: q.a / 10 | 0, a1: q.a % 10, b10: q.b / 10 | 0, b1: q.b % 10 }); }, ask() { say(V.ask(t.it.q)); }, need: () => Math.min(t.b1, 10 - t.a1), release() { t.sel = 0; },
    draw(L, g) {
      const q = t.it.q, sum = t.a1 + t.b1, over = sum > 10, p = t.p = spaces(L, q, t.a10 + 1 + t.b10 + (over ? 1 : 0)), H = t.H = handRow(L, p, t.b10, t.b1), mid = t.a10, extra = mid + 1 + t.b10, shut = t.closed || (t.ok && sum === 10); speakEq(L, g, p, q, t.ans); t.lid = null;
      const land = (o, x, y, i) => { const [hx, hy] = H.one(i); fly(o, hx - x, hy - y, 450); }, yel = (b, i, n) => { const [x, y] = cell(p, b, i), o = at(x, y, bit(p.s * .4, C.yellow, C.yLine), n ? T(0, 0, n, p.s * .42) : null); g.append(o); return [o, x, y]; };
      for (let i = 0; i < t.a10; i++) g.append(closed(p, i)); for (let i = 0; i < t.moved10; i++) { const o = closed(p, mid + 1 + i); g.append(o); if (t.just10 && i === t.moved10 - 1) { const [x, y] = p.pos(mid + 1 + i), [hx, hy] = H.big(i); fly(o, hx - x, hy - y); } }
      if (shut) { t.lid = closed(p, mid); g.append(t.lid); }
      else { trayAt(g, p, mid); for (let i = 0; i < 10; i++) { const [x, y] = cell(p, mid, i); if (i >= t.a1 && i < t.a1 + t.moved) { const r = yel(mid, i, t.help && t.stage ? i + 1 + t.a10 * 10 : 0); if (t.just) land(...r, i - t.a1); } else g.append(at(x, y, i < t.a1 ? bit(p.s * .4) : hole(p.s * .4))); } }
      if (t.stage === 0) { // 노란 덩어리
        const n = t.b1 - t.moved, s = H.s, b = S('g', { class: 'a' }); for (let i = t.moved10; i < t.b10; i++) { const [x, y] = H.big(i), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, ten(s * .45))); o.in = o.firstChild; b.append(key(o, 'ten' + i)); } const [x0] = H.one(0); if (n) b.append(S('rect', { x: x0 - s / 2 - 6, y: p.hy - s / 2 - 6, width: s * t.b1 + 12, height: s + 12, rx: s * .5, fill: C.ySoft }));
        for (let i = 0; i < n; i++) { const [x, y] = H.one(i), on = i < t.sel, o = grab(at(x, y - (on ? s * .12 : 0), S('rect', { x: -s / 2, y: -s / 2 - 8, width: s, height: s + 16, fill: 'transparent' }), bit(s * .42, C.yellow, on ? C.ink : C.yLine)), 'b' + (i + 1)); if (t.back && i < t.back) { const [tx, ty] = cell(p, mid, Math.min(9, t.a1 + i)); goBack(o, tx - x, ty - y); } b.append(o); }
        if (t.miss >= 2 && n) b.append(S('path', { d: `M${x0 - s / 2 + s * this.need()} ${p.hy - s * .62}v${s * 1.24}`, stroke: C.ink, 'stroke-width': 5, 'stroke-dasharray': '9 8', 'stroke-linecap': 'round' })); g.append(b); t.h = b;
      } else { if (over) { trayAt(g, p, extra); for (let i = 0; i < sum - 10; i++) { const r = yel(extra, i, t.help ? q.v - sum + 11 + i : 0); if (t.just2) land(...r, 10 - t.a1 + i); } } if (!t.wait && !t.ok) t.h = options(L, g, p, t.it.opts); }
      t.back = 0; t.just = t.just2 = t.just10 = false;
    },
    tap(k) { if (k.slice(0, 3) !== 'ten') return choose(k); if (t.stage) return; t.moved10++; t.just10 = true; NS.tone(587, .2); NS.paint(); this.after(); }, hint: () => t.h,
    down(p) { if (t.stage) return; t.sel = +p.k.slice(1); tick(); NS.paint(); }, move(p, x, y) { if (t.stage) return; const s = t.H.s, [x0, y0] = t.H.one(0); if (Math.abs(y - y0) > s * .75) return; const n = Math.max(1, Math.min(t.b1, Math.floor((x - x0) / s + .5) + 1)); if (n !== t.sel) { t.sel = n; tick(); NS.paint(); } },
    up(p, x, y, ok) { if (t.stage) return; const k = t.sel; t.sel = 0; if (!k || !ok || y > t.p.hy + t.H.s * 1.2) return NS.paint(); if (k !== this.need()) { t.back = k; wrong(V.no(k)); if (t.miss >= 2) helped(t.it.q); NS.paint(); return hold(850, () => NS.paint()); } t.moved = k; t.just = true; t.miss = 0; tick(); NS.paint(); this.after(); },
    after() { sc.busy = true; const over = t.a1 + t.b1 > 10; if (t.moved10 < t.b10 || t.moved < this.need()) return NS.later(480, () => { sc.busy = false; NS.paint(); }); t.wait = true; NS.later(620, () => { t.stage = 1; if (over) { t.closed = t.just2 = true; NS.tone(659, .25); } NS.paint(); if (over) cls(t.lid, 'ok'); NS.later(over ? 550 : 60, () => { t.wait = false; sc.busy = false; NS.paint(); NS.wake(); }); }); }
  };

  // 떼어 내기: 보라 빈자리만큼 한 번에 떼어 낸다. 낱개로 되면 10 은 닫힌 채, 모자라면 낱개를 먼저 빼고 10 을 열어 마저. 남은 것은 덮개 속에 있다가 답을 맞히면 보인다
  const Take = {
    init() { const q = t.it.q; Object.assign(t, { stage: 0, out: 0, out10: 0, sel: 0, T: q.a / 10 | 0, U: q.a % 10, U0: q.a % 10, b10: q.b / 10 | 0, b1: q.b % 10, n: (q.a / 10 | 0) + (q.a % 10 ? 1 : 0) }); }, ask() { say(V.ask(t.it.q)); }, release() { t.sel = 0; },
    need: () => Math.min(t.U, t.b1 - t.out),
    draw(L, g) {
      const q = t.it.q, p = t.p = spaces(L, q, t.n, t.T + (t.U0 || t.U ? 1 : 0)), H = t.H = handRow(L, p, t.b10, t.b1), live = t.stage === 0; speakEq(L, g, p, q, t.ans); t.h = null;
      if (!live && !t.ok && !t.help) { const c = at(p.cx, p.my, box(Math.min(p.w, p.s * 10.6), Math.min(p.h, p.s * 4.4) * .9, '#B9C4EC', { rx: p.s * .55 }), S('path', { d: `M${-p.s * .5} 0h${p.s}`, stroke: '#fff', 'stroke-width': p.s * .16, 'stroke-linecap': 'round' })); g.append(c); if (t.just) cls(c, 'pop'); }
      else {
        t.lids = []; for (let i = 0; i < t.T; i++) { const o = closed(p, i); if (live) key(o, 'ten' + i); g.append(o); t.lids.push(o); } const max = Math.max(t.U0, t.U);
        if (max) { trayAt(g, p, t.T); const grp = S('g', { class: 'a' }); for (let i = 0; i < max; i++) { const [x, y] = cell(p, t.T, i); if (i >= t.U) { g.append(at(x, y, hole(p.s * .4))); continue; } const on = live && t.sel && i >= t.U - t.sel, o = at(x, y - (on ? p.s * .1 : 0), S('rect', { x: -p.s / 2, y: -p.s / 2, width: p.s, height: p.s, fill: 'transparent' })); if (live && t.miss >= 2 && i >= t.U - this.need()) o.in.append(S('circle', { r: p.s * .48, fill: C.vSoft })); o.in.append(bit(p.s * .4, C.orange, on ? C.ink : C.oLine)); if (live) grab(o, 'c' + i); if (t.back && i >= t.U - t.back) { const [hx, hy] = H.one(Math.min(t.b1 - 1, i - t.U + t.back + t.out)); goBack(o, hx - x, hy - y); } if (t.help && !live) o.in.append(T(0, 0, t.T * 10 + i + 1, p.s * .42)); grp.append(o); } g.append(grp); if (live && t.U && t.b1 > t.out) t.h = grp; }
        if (live && !t.h && t.T) t.h = t.lids[t.T - 1];
      }
      if (live) { const s = H.s; g.append(S('rect', { x: H.x0 - s * .06, y: p.hy - s * .56, width: H.w + s * .12, height: s * 1.12, rx: s * .5, fill: C.vSoft }));
        for (let i = 0; i < t.b10; i++) { const [x, y] = H.big(i), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, i < t.out10 ? ten(s * .45) : S('rect', { x: s * .06, y: s * .04, width: s * 2.14, height: s * .82, rx: s * .2, fill: '#fff', stroke: C.violet, 'stroke-width': 3, 'stroke-dasharray': '8 6' }))); o.in = o.firstChild; g.append(o); }
        for (let i = 0; i < t.b1; i++) { const [x, y] = H.one(i), o = at(x, y, i < t.out ? bit(s * .4) : S('circle', { r: s * .36, fill: '#fff', stroke: C.violet, 'stroke-width': 3, 'stroke-dasharray': '8 6' })); g.append(o); if (t.just && i >= t.out - t.just && i < t.out) { const [fx, fy] = cell(p, t.T, Math.min(9, t.U + i - t.out + t.just)); fly(o, fx - x, fy - y); } } }
      else if (!t.ok) t.h = options(L, g, p, t.it.opts);
      t.just = 0; t.back = 0;
    },
    tap(k) { if (k.slice(0, 3) !== 'ten') return choose(k); if (t.stage) return; const lid = t.lids[+k.slice(3)], r1 = t.b1 - t.out, no = (v) => { bad(); say(v); cls(lid, 'no'); NS.wake(); };
      if (t.out10 < t.b10) { t.T--; t.out10++; NS.tone(587, .2); NS.paint(); return this.after(); } if (t.U >= r1) return no(V.stay); if (t.U) return no(V.first); t.T--; t.U = 10; t.U0 = 10; t.miss = 0; NS.tone(587, .2); say(V.opened); NS.paint(); NS.wake(); }, hint: () => t.h,
    down(p) { if (t.stage) return; t.sel = t.U - +p.k.slice(1); tick(); NS.paint(); }, move(p, x, y) { if (t.stage) return; for (let i = 0; i < t.U; i++) { const [cx, cy] = cell(t.p, t.T, i); if (Math.abs(cx - x) < t.p.s / 2 && Math.abs(cy - y) < t.p.s / 2 && t.sel !== t.U - i) { t.sel = t.U - i; tick(); return NS.paint(); } } },
    up(p, x, y, ok) { if (t.stage) return; const k = t.sel; t.sel = 0; if (!k || !ok || y < t.p.my - t.p.h * .7) return NS.paint(); if (k !== this.need()) { t.back = k; wrong(V.no(k)); if (t.miss >= 2) helped(t.it.q); NS.paint(); return hold(850, () => NS.paint()); } t.out += k; t.U -= k; t.just = k; t.miss = 0; tick(); NS.paint(); this.after(); },
    after() { sc.busy = true; NS.later(650, () => { sc.busy = false; if (t.out === t.b1 && t.out10 === t.b10) { t.stage = 1; t.just = 1; } NS.paint(); NS.wake(); }); }
  };

  // 판 2·5: 선 잇기. 오른쪽에는 짝 없는 카드가 하나 있어 마지막 하나도 셈해야 한다
  const Lines = {
    init() { t.sel = null; }, release() { t.sel = null; t.pt = null; },
    draw(L, g) {
      const pg = t.it, pair = !!t.it.R[0].q, aidH = L.wide ? 0 : L.H * .15, y0 = L.top + L.H * (L.small && L.wide ? .02 : .05), y1 = L.bot - L.H * (L.wide ? .04 : .05) - aidH, col = (n) => { const gp = (y1 - y0) / n; return { gp, h: Math.min(gp * .84, 128) }; }, a = col(pg.L.length), b = col(pg.R.length), lw = Math.min(L.W * (L.wide ? .33 : .42), a.h * 2.9), rw = pair ? lw : Math.min(L.W * .27, a.h * 1.7), off = L.W * (L.wide ? .33 : .36), lx = Math.max(L.l + lw / 2 + 10, L.W / 2 - off), rx = Math.min(L.r - rw / 2 - 10, L.W / 2 + off);
      const wires = G(); g.append(wires); t.geo = {}; const w0 = Math.min(L.W, L.H) < 500 ? 9 : 14, wire = (p, q, c, d) => { const m = (q[0] - p[0]) * .45; return S('path', { d: `M${p}C${p[0] + m} ${p[1]} ${q[0] - m} ${q[1]} ${q}`, fill: 'none', stroke: c, 'stroke-width': w0, 'stroke-linecap': 'round', 'stroke-dasharray': d }); };
      const card = (k, c, x, y, w, h, q, v) => { const sel = t.sel === k, em = q ? .62 * (String(q.a).length + String(q.b).length) + 1.25 : 0, z = q ? Math.min(h * .74, w * .92 / Math.max(em, 2.75)) : Math.min(h * .78, w * .72), o = grab(at(x, y, box(w, h, c.done ? C.gSoft : q ? (q.op === '+' ? '#F9AE88' : '#C3B3EA') : '#fff', { line: sel ? C.ink : 'none', sw: 6 }), q ? (() => { const la = .31 * String(q.a).length, lb = .31 * String(q.b).length; return [T(z * (la - em / 2), 0, q.a, z), T(z * (la - lb), -z * .02, q.op, z * .78), T(z * (em / 2 - lb), 0, q.b, z)]; })() : T(0, 0, v, z)), k); t.geo[k] = { x, y, w, h, o, c }; g.append(o); };
      pg.L.forEach((q, i) => card('L' + i, q, lx, y0 + a.gp * (i + .5), lw, a.h, q)); pg.R.forEach((r, i) => card('R' + i, r, rx, y0 + b.gp * (i + .5), rw, b.h, pair ? r.q : null, r.v)); t.wire = wire; const pL = (o) => [o.x + o.w / 2, o.y], pR = (o) => [o.x - o.w / 2, o.y]; t.end = (k) => k[0] === 'L' ? pL(t.geo[k]) : pR(t.geo[k]);
      pg.L.forEach((q, i) => { if (q.done) wires.append(wire(t.end('L' + i), t.end('R' + pg.R.findIndex(r => r.v === q.v)), C.green)); }); if (t.bad) { const w = wire(t.end(t.bad[0]), t.end(t.bad[1]), '#A9B2D6', '4 24'); w.id = 'badwire'; wires.append(w); } if (t.pt && t.sel) { const e = t.end(t.sel); wires.append(t.sel[0] === 'L' ? wire(e, t.pt, C.yellow) : wire(t.pt, e, C.yellow)); }
      if (t.aid) { const w = L.wide ? Math.min(rx - rw / 2 - lx - lw / 2 - 24, 340) : Math.min(L.W - 24, aidH * 4), hh = L.wide ? Math.min(w * .95, L.H * .5) : aidH * .96, x = L.wide ? (lx + lw / 2 + rx - rw / 2) / 2 : L.W / 2, y = L.wide ? (y0 + y1) / 2 : y1 + aidH / 2 + L.H * .015; g.append(S('g', { transform: `translate(${x} ${y})`, id: 'aid' }, picture(t.aid, w, hh))); }
    },
    hint: () => { const i = t.it.L.findIndex(q => !q.done); return t.sel || i < 0 ? null : t.geo['L' + i].o; },
    down(p) { const c = t.geo[p.k].c; if (c.done) { p.skip = true; return; } if (t.sel && t.sel !== p.k && t.sel[0] !== p.k[0]) { p.skip = true; const s = t.sel; return this.join(s, p.k); } p.was = t.sel === p.k; t.sel = p.k; t.aid = null; NS.tone(392, .08); const q = c.q || (c.a && c); if (q) say(V.ask(q)); else say(V.num(c.v)); NS.paint(); },
    move(p, x, y) { if (p.skip || !p.moved || !t.sel) return; t.pt = [x, y]; NS.paint(); },
    up(p, x, y, ok) { if (p.skip) return; t.pt = null; if (!p.moved) { if (p.was) { t.sel = null; } return NS.paint(); } const k = ok && Object.keys(t.geo).find(k => k[0] !== p.k[0] && Math.abs(t.geo[k].x - x) < t.geo[k].w / 2 + 20 && Math.abs(t.geo[k].y - y) < t.geo[k].h / 2 + 4 && !t.geo[k].c.done); if (k) return this.join(p.k, k); t.sel = null; NS.paint(); },
    join(a, b) { if (a[0] === 'R') [a, b] = [b, a]; const q = t.geo[a].c, r = t.geo[b].c; t.sel = t.pt = null; if (q.done || r.done) return NS.paint();
      if (q.v !== r.v) { q.miss = (q.miss || 0) + 1; t.bad = [a, b]; if (q.miss >= 2) { t.aid = q; helped(q); } wrong(r.q ? V.same : V.no(r.v)); NS.paint(); [a, b].forEach(k => cls(t.geo[k].o, 'no')); return hold(800, () => { t.bad = null; NS.paint(); }); }
      q.done = r.done = 1; t.aid = null; learned({ a: q.a, op: q.op, b: q.b, v: q.v }); if (r.q) learned(r.q); good(); NS.save(); NS.paint(); [a, b].forEach(k => cls(t.geo[k].o, 'ok')); const L = NS.lay(), all = t.it.L.every(x => x.done), e = t.geo[b]; NS.greet(q.v, L.W / 2, e.y, Math.min(L.W, L.H) * .2); const text = r.q ? both(V.full(q), V.full(r.q)) : V.full(q);
      sc.busy = true; if (!all) { say(text); return NS.later(500, () => { sc.busy = false; }); } let n = 2; const f = NS.safe(() => { if (!--n) step(); }); NS.later(1900, f); say(text, f); }
  };

  // 판 4: 가로세로 셈. 두 식이 한 칸을 함께 쓴다
  const LAY = { same: [0, 4, 4, 0], open: [0, 0, 0, 0], chain: [0, 4, 0, 0] }; // 가로식 시작 열·행, 세로식 시작 열·행
  function grid(it) { const [hx, hy, vx, vy] = LAY[it.t], m = {}, blank = it.t === 'open' ? [0, 0] : [4, 4]; const put = (q, x, y, dx, dy, b, name) => [q.a, q.op, q.b, '=', q.v].forEach((v, i) => { const k = (x + dx * i) + ',' + (y + dy * i), num = i % 2 === 0; m[k] = m[k] || { x: x + dx * i, y: y + dy * i, v, sym: !num, of: [], role: i }; m[k].of.push(name); if (i === b) m[k].blank = true; }); put(it.v, vx, vy, 0, 1, blank[1], 'v'); put(it.h, hx, hy, 1, 0, blank[0], 'h'); if (it.t === 'chain') m['0,4'].blank = true; return m; }
  NS.grid = grid;
  const Cross = {
    init() { t.m = grid(t.it); t.fill = t.it.fill; t.sel = -1; }, release() { t.sel = -1; t.pt = null; }, ask() { const v = t.it.v, h = t.it.h; say(t.it.t === 'open' ? [`Something ${h.op === '+' ? 'plus' : 'minus'} ${h.b} equals ${h.v}`, `어떤 수 ${h.op === '+' ? '더하기' : '빼기'} ${h.b}${V.eun(h.b)} ${h.v}`] : V.ask(v)); },
    draw(L, g) {
      const side = L.wide && L.small, n = t.it.tiles.length, rack = side ? 0 : L.H * (L.wide ? .19 : .15), y0 = L.top + L.H * (L.wide ? .025 : .06), y1 = L.bot - L.H * (side ? .03 : .05) - rack, s = Math.min((y1 - y0) / 5, (L.W * (side ? .5 : .92)) / 5, 118), gx = (side ? L.l + L.W * .34 : L.W / 2) - s * 2.5, gy = (y0 + y1) / 2 - s * 2.5; t.g = { s, gx, gy };
      const cell = (c) => { const k = c.x + ',' + c.y, f = t.fill[k], w = t.wrong && t.wrong.k === k ? t.wrong.n : null, o = at(gx + (c.x + .5) * s, gy + (c.y + .5) * s); c.o = o; if (c.sym) o.in.append(T(0, -s * .02, c.v, s * .62)); else { const col = c.blank ? (f ? C.gSoft : '#fff') : c.role === 0 ? C.oSoft : c.role === 2 ? (t.it[c.of[0]].op === '+' ? C.ySoft : C.vSoft) : C.cream; o.in.append(box(s * .94, s * .94, col, c.blank && !f ? { line: c.of.length > 1 ? C.ten : C.hole, sw: c.of.length > 1 ? 5 : 3.5, dash: '10 8' } : {})); const x = c.blank ? f || w : c.v; if (x) o.in.append(T(0, 0, x, s * .66)); if (w) cls(o, 'no'); } if (c.blank && !f) key(o, 'c' + k); g.append(o); }; Object.values(t.m).forEach(cell);
      if (t.help) { const pos = t.it.t === 'same' ? [2, 2] : t.it.t === 'open' ? [3, 3] : [3, 2]; g.append(S('g', { transform: `translate(${gx + pos[0] * s} ${gy + pos[1] * s})`, id: 'aid' }, picture(t.help, s * 3.8, s * 3.6))); }
      const tw = side ? Math.min(L.W * .15, 92) : Math.min((L.W - 30) / 4.5, rack * .72, 130); t.tiles = t.it.tiles.map((v, i) => { const x = side ? L.W * .78 + (i % 2 - .5) * tw * 1.2 : L.W / 2 + (i - (n - 1) / 2) * tw * 1.13, y = side ? L.top + (L.bot - L.top) / 2 + ((i / 2 | 0) - .5) * tw * 1.2 : y1 + rack * .62; return { v, x, y }; }); const row = S('g', { class: 'a' }); g.append(row); t.h = row; t.tw = tw;
      t.tiles.forEach((d, i) => { if (Object.values(t.fill).includes(d.v)) return; const sel = t.sel === i, p = sel && t.pt ? t.pt : [d.x, d.y - (sel ? 6 : 0)], o = grab(at(p[0], p[1], box(tw, tw, '#fff', { line: sel ? C.ink : C.ten, sw: sel ? 6 : 3 }), T(0, 0, d.v, tw * .62)), 't' + i); (sel ? g : row).append(o); });
    },
    hint: () => t.h, tap(k) { if (k[0] !== 'c' || t.sel < 0) return; const i = t.sel; t.sel = -1; this.put(i, k.slice(1)); },
    blanks: () => Object.entries(t.m).filter(([k, c]) => c.blank && !t.fill[k]).map(e => e[0]),
    down(p) { const i = +p.k.slice(1); p.was = t.sel === i; t.sel = i; tick(); NS.paint(); }, move(p, x, y) { if (!p.moved) return; t.pt = [x, y]; NS.paint(); },
    up(p, x, y, ok) { const i = +p.k.slice(1), b = this.blanks(); t.pt = null; if (!ok) { t.sel = -1; return NS.paint(); } if (!p.moved) { if (b.length === 1) { t.sel = -1; return this.put(i, b[0]); } if (p.was) t.sel = -1; return NS.paint(); } t.sel = -1; const { s, gx, gy } = t.g, k = b.find(k => { const c = t.m[k]; return Math.hypot(gx + (c.x + .5) * s - x, gy + (c.y + .5) * s - y) < s * .85; }); if (k) this.put(i, k); else NS.paint(); },
    put(i, k) { const d = t.tiles[i], c = t.m[k], n = d.v; if (n !== c.v) { t.wrong = { n, k }; c.miss = (c.miss || 0) + 1; if (c.miss >= 2) t.help = t.it.t === 'chain' && k === '4,4' ? t.it.h : t.it.t === 'open' ? t.it.h : t.it.v; if (c.miss >= 2) helped(t.help); wrong(V.no(n)); NS.paint(); return hold(900, () => { t.wrong = null; NS.paint(); }); }
      t.fill[k] = n; t.help = null; NS.save(); const o = [t.g.gx + (c.x + .5) * t.g.s, t.g.gy + (c.y + .5) * t.g.s], full = (q, key2) => !Object.values(t.m).some(x => x.blank && x.of.includes(key2) && !t.fill[x.x + ',' + x.y]); if (!this.blanks().length) { cls(c.o, 'ok'); const v = t.it.v, h = t.it.h; t.last = 1; const L = NS.lay(); return right([v, h], L.W / 2, L.wide && L.small ? L.H * .5 : L.H * .86); }
      good(); NS.paint(); cls(t.m[k].o, 'ok'); if (full(t.it.v, 'v')) say(V.full(t.it.v)); else if (full(t.it.h, 'h')) say(V.full(t.it.h)); else say(V.yes); NS.wake(); }
  };
  // 판 4 의 끝 두 문제: 숫자판
  const Pad = {
    init() { t.v = ''; }, ask() { say(V.ask(t.it.q)); },
    draw(L, g) {
      const side = L.wide && L.small, k = side ? Math.min((L.bot - L.top - 22) / 4, 72) : Math.min(L.H * (L.wide ? .118 : .098), (L.W - 50) / 3.6, 112), kw = k * (side ? 1.15 : 1.35), z = side ? Math.min(L.W * .56 / Math.max(5.6, eqEm(t.it.q)), L.H * .2) : Math.min((L.W - 36) / Math.max(5.6, eqEm(t.it.q)), L.H * .165), cx = side ? L.l + L.W * .32 : L.W / 2, cy = L.H * (side ? .34 : L.wide ? .235 : .25), px = side ? L.r - 14 - kw * 1.5 - 8 : L.wide && t.help ? L.W * .7 : L.W / 2, y1 = L.bot - L.H * (side ? .02 : L.wide ? .035 : .06), q = t.it.q; g.append(key(equation(q, cx, cy, z, t.ans || (t.v ? { n: t.v } : undefined)), 'eq'));
      const pad = S('g', { class: 'a' }); t.h = pad; ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].forEach((c, i) => { const x = px + (i % 3 - 1) * kw * 1.06, y = y1 - (3.5 - (i / 3 | 0)) * k; pad.append(key(at(x, y, box(kw, k * .9, c === 'ok' ? C.orange : c === 'del' ? '#D5DDF5' : '#fff'), c === 'ok' || c === 'del' ? icon(c, 0, 0, k * .56) : T(0, 0, c, k * .56)), 'k' + c)); }); if (!t.ok) g.append(pad);
      if (t.help && !t.ok) { const a = cy + z * .68, w = side ? L.W * .52 : L.wide ? L.W * .42 : L.W - 40, hh = side ? L.bot - a - 14 : L.wide ? k * 3.4 : y1 - k * 4 - a - 14, x = side ? cx : L.wide ? L.W * .25 : L.W / 2, y = side || !L.wide ? a + hh / 2 + 4 : y1 - k * 2; g.append(S('g', { transform: `translate(${x} ${y})`, id: 'aid' }, picture(q, w, hh))); }
    },
    hint: () => t.h,
    tap(k) { if (k === 'eq') return say(V.ask(t.it.q)); if (k[0] !== 'k') return; const c = k.slice(1); if (c === 'del') { t.v = t.v.slice(0, -1); tick(); return NS.paint(); } if (c !== 'ok') { if (t.v.length < 2 && !(t.v === '' && c === '0')) t.v += c; tick(); return NS.paint(); } if (!t.v) return; const n = +t.v, q = t.it.q, L = NS.lay(); if (n === q.v) { t.ans = { n, ok: true }; return right([q], L.W / 2, L.H * .68); } t.ans = { n, ok: false }; t.v = ''; wrong(V.no(n)); if (t.miss >= 2) { t.help = true; helped(q); } NS.paint(); hold(900, () => { t.ans = null; NS.paint(); }); }
  };
  NS.peek = () => ({ cur, t, sc });
})();
