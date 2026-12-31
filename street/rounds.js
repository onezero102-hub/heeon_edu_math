/* 한 묶음의 다섯 판: 딱 맞게 떼기, 선 잇기, 떼어 내기, 가로세로 셈(끝 두 문제는 숫자판), 같은 답 잇기 */
(() => {
  'use strict';
  const NS = window.NS, { C, S, G, T, at, key, grab, cls, fly, goBack, box, ten, bit, hole, spot, tower, mon, holder, equation, eqEm, fit, tray, picture, icon, V, say, good, bad, tick, both } = NS;
  let cur, sc, IT, t; // t: 지금 문제의 상태

  // 판을 연다. 판마다 제 열 칸을 따로 갖고, 하던 판이면 하던 문제부터
  const roundOf = (c) => NS.bundleOf(c.b).rounds[c.no], isPath = (c) => NS.BUNDLES.some(b => b.id === c.b), isToday = (c) => c.b === NS.prog.b && c.no === NS.prog.r;
  const doneNow = () => { const p = cur.items[cur.i]; return cur.items.slice(0, cur.i).reduce((s, x) => s + NS.weigh(x), 0) + (!p ? 0 : p.L || p.fill ? NS.filled(p) : t.ok ? 1 : 0); };
  NS.doneOf = (k) => { const c = NS.prog.curs[k]; return c ? c.items.slice(0, c.i).reduce((s, x) => s + NS.weigh(x), 0) + (c.items[c.i] ? NS.filled(c.items[c.i]) : 0) : 0; };
  NS.play = (b, no = 0) => {
    if (NS.timeUp()) return; const go = NS.prog, k = b + '.' + no, r = NS.bundleOf(b).rounds[no]; cur = go.curs[k] = go.curs[k] || { b, no, i: 0, items: NS.build(r), help: [], hard: 0, streak: 0, miss: 0, sec: 0 }; go.been[k] = 1; NS.save(); let t0 = NS.day.used;
    const line = r.play === 'lines' || r.play === 'pairs';
    sc = { name: 'round', finish: true, bg: r.play === 'comb' ? NS.HONEY().bg : C.sky, enter: () => ask(), draw(L, g) { NS.hud(L, g, NS.count(cur.items), doneNow()); IT.draw(L, g); }, tap: (k, e) => IT.tap && IT.tap(k, e), down: p => IT.down && IT.down(p), move: (...a) => IT.move && IT.move(...a), up: (...a) => IT.up && IT.up(...a), release: () => IT.release && IT.release(), hint: () => IT.hint && IT.hint(), clock() { cur.sec += Math.max(0, NS.day.used - t0); t0 = NS.day.used; } };
    load(); NS.go(sc);
  };
  const load = () => { t = { miss: 0, it: cur.items[cur.i] }; sc.busy = false; const p = roundOf(cur).play; IT = p === 'hop' ? Hop : p === 'split' ? Split : p === 'stair' ? Stair : p === 'comb' ? Comb : p === 'join' ? Join : p === 'take' ? Take : p === 'cross' ? (t.it.t === 'pad' ? Pad : Cross) : Lines; if (IT.init) IT.init(); };
  const ask = () => { if (IT.ask) IT.ask(); };
  const wrong = (text) => { t.miss++; cur.miss++; bad(); say(text); NS.wake(4000); }, hold = (ms, f) => { sc.busy = true; NS.later(ms, () => { sc.busy = false; f(); }); };
  // 도움 그림이 나온 문제를 적어 둔다. 한 식은 한 번만
  const helped = (q) => { t.aided = true; const k = q.a + q.op + q.b; if (!cur.help.includes(k)) { cur.help.push(k); if (!t.it.n && NS.crosses(q)) cur.hard++; NS.save(); } };
  // 맞음: 식을 끝까지 읽고 동전이 칸으로 간 뒤 다음으로. 둘 다 끝나야 넘어간다
  function right(qs, x, y) { sc.busy = true; t.ok = true; good(); NS.paint(); NS.toPip(doneNow() - 1, x, y); let n = 2; const f = NS.safe(() => { if (--n) return; step(); }); NS.later(1200, f); say(qs.map(q => q.say || V.full(q)).reduce(both), f); }
  function step() { cur.streak = t.aided ? cur.streak + 1 : 0; cur.i++; sc.clock(); NS.save(); if (cur.i >= cur.items.length) return finish(); if (NS.timeUp()) return; if (cur.streak >= 2 && !cur.asked && isPath(cur) && !isToday(cur)) return choice(); load(); NS.paint(); ask(); NS.wake(); }
  // 골라서 연 판이 어려울 때만: 계속할지, 오늘 판으로 갈지 아이가 고른다. 찬 칸은 그대로 남는다
  function choice() { cur.asked = true; NS.save(); const c = cur, go = NS.prog; NS.go({ name: 'choice', air: true, bg: C.sky, enter() { say(['Keep going? Or this one?', '계속할까? 이거 할까?']); }, tap(k) { if (k === 'keep') NS.play(c.b, c.no); if (k === 'today') NS.play(go.b, go.r); },
    draw(L, g) { NS.hud(L, g, 0, 0); const z = Math.min(L.W * .4, L.H * .5), v = !L.wide, put = (k, i, r, m) => g.append(key(at(L.W / 2 + (v ? 0 : (i - .5) * L.W * .46), L.top + (L.bot - L.top) * (v ? .27 + i * .46 : .5), box(z * 1.06, z * 1.06, '#fff'), S('g', { transform: `translate(0 ${-z * .1})` }, mon(i ? 0 : 1, z * .62, { mood: m })), T(0, z * .36, r.sign, z * .22)), k)); put('keep', 0, roundOf(c), 'wink'); put('today', 1, NS.bundleOf(go.b).rounds[go.r] || roundOf(c), 'up'); } }); }
  // 도움이 넷 이상이거나 10 을 넘는 식에서 둘 이상 막히면 오늘 판을 한 번 더(두 번까지). 숫자는 열 칸을 채울 때마다 받는다
  function finish() {
    const go = NS.prog, k = cur.b + '.' + cur.no, path = isPath(cur); delete go.curs[k]; if (!path) { NS.save(); const { b, no } = cur; return NS.finale(b === 'split' ? 'split' : 'times', () => NS.play(b, no)); }
    NS.addLog({ d: NS.today(), b: cur.b, no: cur.no, miss: cur.miss, sec: cur.sec, help: cur.help }); if (isToday(cur)) { if ((cur.help.length >= 4 || cur.hard >= 2) && go.again < 2) go.again++; else { go.again = 0; [go.b, go.r] = NS.nextOf(go.b, go.r); } go.day = NS.today(); } go.done[k] = 1; go.got += 10; NS.save();
    let ph = 0; const n = go.got, end = { name: 'end', bg: C.sky, air: true, busy: true, enter() { NS.tone(523); NS.later(900, () => { ph = 1; NS.paint(); cls(end.o, 'pop'); NS.tada(); if (n % 100 === 0) NS.confetti(); say([n + '!', n + '!'], NS.safe(() => { ph = 2; end.busy = false; NS.paint(); })); }); },
      tap(k) { if (k === 'more') go.b ? NS.play(go.b, go.r) : NS.home(); if (k === 'got') say(V.num(n)); }, hint: () => end.big,
      draw(L, g) { NS.hud(L, g, 0, 0); const H = L.bot - L.top, side = L.wide && L.small, z = Math.min(H * (side ? .62 : .46), L.W * .5), cx = side ? L.W * .34 : L.W / 2, cy = L.top + H * (side ? .5 : .43), v = ph ? n : n - 10; if (!side) g.append(T(cx, L.top + H * .08, v || '', H * .13, C.on)); else g.append(T(L.W * .68, L.top + H * .28, v || '', H * .3, C.on));
        end.o = key(at(cx, cy, tower(v, z, { mood: ph ? 'yum' : 'up' })), 'got'); g.append(end.o); if (!ph) { const r = Math.min(L.W / 26, H * .035), y = side ? L.top + H * .9 : L.top + H * .82; g.append(at(L.W / 2, y, box(r * 22.8, r * 3, C.pill, { rx: r * 1.5 }), NS.range(0, 9).map(i => S('g', { transform: `translate(${(i - 4.5) * r * 2.12 + (i > 4 ? 1 : -1) * r * .25} 0)` }, NS.coin(r))))); end.o.nextSibling.id = 'row'; try { g.lastChild.in.animate([{ transform: 'none' }, { transform: 'scale(1.06)', offset: .5 }, { transform: `translate(${cx - L.W / 2}px,${cy + z * .3 - y}px) scale(.35)` }], { duration: 900, easing: 'ease-in', fill: 'forwards' }); } catch {} }
        if (ph < 2) return; const b = Math.min(H * .17, 130, L.W * .26), y = side ? L.top + H * .72 : L.top + H * .85, x = side ? L.W * .68 : L.W / 2; end.big = key(at(x - (go.b ? b * .7 : 0), y, box(b * 1.25, b, '#fff'), icon('home', 0, 0, b * .56)), 'home'); g.append(end.big); if (go.b) g.append(key(at(x + b * .7, y, box(b * 1.25, b, C.yellow), icon('go', b * .03, 0, b * .62)), 'more')); } }; NS.go(end);
  }

  // ---- 수 길: 몬스터가 N 칸씩 뛴다. 다음에 앉을 칸을 짚는다. 두 번 틀리면 사이 칸에 1, 2, 3 이 뜬다 ----
  const Hop = {
    init() { const it = t.it; t.v = it.list[it.i]; t.from = it.list[it.i - 1]; t.demo = it.i === 2; t.spot = t.demo ? it.list[0] : t.from; t.slide = t.demo ? 0 : it.step; },
    ask() { const it = t.it, N = Math.abs(it.step), two = () => say(V.two(it.list.slice(it.i - 2, it.i))); const settle = () => { sc.busy = true; NS.later(500, () => { sc.busy = false; }); }; if (!t.demo) { settle(); return two(); } say([`Jump by ${N}!`, `${N}씩 뛰어 봐!`]); sc.busy = true; NS.later(1000, () => { t.prev = t.spot; t.spot = t.from; NS.tone(523, .2); NS.paint(); NS.later(1100, () => { t.demo = false; t.slide = it.step; NS.paint(); settle(); two(); NS.wake(); }); }); },
    draw(L, g) {
      const it = t.it, N = Math.abs(it.step), sgn = Math.sign(it.step), sg = (sgn > 0 ? '+' : '−') + N, flat = L.small && L.wide, H = L.bot - L.top, show = it.list.slice(Math.max(0, it.i - 3), it.i), n = show.length + 1, z = Math.min(H * (flat ? .2 : .14), (L.W - 24) / 7.2), gap = z * 1.95, cy = L.top + H * (flat ? .27 : .22);
      // 위: 수와 수 사이를 점선으로 잇고 +N 을 적는다
      const xs = (i) => L.W / 2 + (i - (n - 1) / 2) * gap; for (let i = 0; i < n - 1; i++) { const x0 = xs(i) + z * .12, x1 = xs(i + 1) - z * .12, y = cy - z * .58, m = (x0 + x1) / 2, on = i === n - 2, c = on ? C.orange : C.mark; g.append(S('path', { d: `M${x0} ${y}Q${m} ${y - z * .62} ${x1} ${y}`, fill: 'none', stroke: c, 'stroke-width': z * .075, 'stroke-linecap': 'round', 'stroke-dasharray': `.1 ${z * .165}` }), S('path', { d: `M${x1 - z * .2} ${y - z * .05}L${x1 + z * .02} ${y + z * .03}L${x1 - z * .02} ${y - z * .22}`, fill: 'none', stroke: c, 'stroke-width': z * .075, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), T(m, y - z * .56, sg, z * .46, on ? C.orange : C.on)); }
      show.concat(t.ok ? t.v : '').forEach((v, i) => g.append(at(xs(i), cy, box(z * (String(v).length > 2 ? 1.3 : 1.1), z, i < n - 1 ? 'none' : t.ok ? C.gSoft : '#fff'), v === '' ? null : T(0, 0, v, z * (String(v).length > 2 ? .6 : .74), i < n - 1 ? C.on : C.ink))));
      // 아래: 줄이 바뀌지 않는 한 줄짜리 수 길. 서 있는 칸이 늘 같은 자리에 오도록 길이 옆으로 흐른다
      const V = Math.max(6, N + 3), tw = Math.min((L.W - 8) / V, 170), base = t.demo ? it.list[0] : t.from, first = sgn > 0 ? base - 1 : base - V + 2, x0 = L.W / 2 - tw * V / 2, top = cy + z * .75, area = L.bot - H * .03 - top, th = Math.min(tw * 1.05, area * .34, 130), mz = Math.min(area * .46, Math.max(tw * 1.5, th * .9), th * 1.5, 170), yy = top + area * (flat ? .98 : .72) - th / 2, pos = (v) => [x0 + tw * (v - first + .5), yy], done = it.list.slice(0, it.i).concat(t.ok ? t.v : []), strip = S('g', { class: 'a' });
      strip.append(S('rect', { x: x0 - L.W, y: yy + th * .5 + 6, width: L.W * 3, height: Math.max(6, th * .09), rx: 4, fill: C.road })); for (let v = first - N - 1; v <= first + V + 1; v++) { if (v < 1) continue; const [x, y] = pos(v), on = done.includes(v) && !(t.demo && v !== it.list[0] && v !== t.spot), ten = v % 10 === 0, o = at(x, y, box(tw * .92, th, on ? C.orange : ten ? C.ten : '#fff', { rx: Math.min(20, tw * .24) }), T(0, 0, v, Math.min(th * .6, tw * (v > 99 ? .42 : .54)), ten || on ? '#fff' : C.ink)); if (v >= first && v < first + V) key(o, 'h' + v); strip.append(o); if (t.bad === v) cls(o, 'no'); }
      g.append(strip); if (t.slide) { const s0 = t.slide * tw; t.slide = 0; try { strip.animate([{ transform: `translateX(${s0}px)` }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' }); } catch {} }
      const up = ([x, y]) => [x, y - th / 2 - mz * .47], dots = (a, b) => { for (let i = 1, v = a + sgn; v * sgn <= b * sgn; v += sgn, i++) { const [x, y] = pos(v), r = Math.min(mz * .2, tw * .3); strip.append(at(x, y - th / 2 - r - 6, S('circle', { r, fill: C.yellow }), T(0, 0, i, r * 1.3))); } };
      if (t.demo && t.prev) dots(t.prev, t.spot - sgn); if (t.help && !t.ok) dots(t.from + 0, t.v);
      const p = up(pos(t.spot)), m = at(p[0], p[1], mon(it.step > 0 ? 0 : 1, mz, { skin: it.step > 0 ? C.green : C.violet, plate: sg, mood: t.ok ? 'yum' : t.bad ? 'squint' : 'up' })); m.setAttribute('pointer-events', 'none'); m.id = 'hopper'; strip.append(m); t.h = m;
      if (t.prev) { const q = up(pos(t.prev)), dx = q[0] - p[0]; t.prev = 0; const hi = Math.min(mz * .75, p[1] - mz / 2 - cy - z * .5 + mz * .3), pop = at(p[0] + dx / 2, p[1] - Math.max(hi, mz * .3) - mz * .42, T(0, 0, sg, mz * .5, C.orange)); strip.append(pop); try { pop.in.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .35 }, { transform: 'scale(1)', opacity: 1, offset: .75 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' }); m.in.animate([{ transform: `translate(${dx}px,0)` }, { transform: `translate(${dx / 2}px,${-Math.max(hi, mz * .3)}px)`, offset: .5 }, { transform: 'translate(0,0)' }], { duration: 640, easing: 'ease-in-out' }); } catch {} }
    },
    hint: () => t.h,
    tap(k) { if (k[0] !== 'h' || t.ok) return; const n = +k.slice(1), it = t.it; if (n === t.from) return;
      if (n !== t.v) { t.bad = n; wrong(V.no(n)); if (t.miss >= 2) { t.help = true; helped({ a: t.from, op: it.step > 0 ? '+' : '−', b: Math.abs(it.step) }); } NS.paint(); return hold(800, () => { t.bad = 0; NS.paint(); }); }
      sc.busy = true; t.ok = true; t.prev = t.from; t.spot = n; good(); NS.paint(); const last = it.i === it.list.length - 1, L0 = NS.lay(); let c = 2; const f = NS.safe(() => { if (!--c) step(); }); NS.toPip(doneNow() - 1, L0.W / 2, L0.H * .25); NS.later(last ? 1500 : 850, f); say(V.list(last && it.list.length < 8 ? it.list : it.list.slice(Math.max(0, it.i - 2), it.i + 1)), f); }
  };

  // ---- 가르기: 위의 수가 두 그릇으로 갈라진다. 왼쪽 몫을 떼어 주면 나머지가 오른쪽으로 간다. hide: 오른쪽은 친구가 숨긴다 ----
  const Split = {
    init() { const it = t.it; t.stage = it.beads && !it.hide ? 0 : 1; t.sel = t.give = 0; }, release() { t.sel = 0; },
    ask() { const it = t.it; say(it.hide ? V.hid(it.n, it.a) : V.cut(it.n, it.a)); },
    draw(L, g) {
      const it = t.it, H = L.bot - L.top, X = L.W / 2, z = Math.min(H * .17, L.W * .2), y0 = L.top + H * .13, bw = Math.min(L.W * .44, H * .62), bh = Math.min(H * .3, bw * .8), y1 = L.top + H * .5, dx = bw * .5 + Math.min(L.W * .03, 24), y2 = L.top + H * .85, open = it.beads || t.help, line = t.ok ? C.green : C.road, wide = Math.min(L.W, L.H) < 500 ? 10 : 16;
      g.append(S('path', { d: `M${X - dx} ${y1}V${y0 + z * .95}Q${X - dx} ${y0} ${X - dx + z * .8} ${y0}H${X + dx - z * .8}Q${X + dx} ${y0} ${X + dx} ${y0 + z * .95}V${y1}`, fill: 'none', stroke: line, 'stroke-width': wide }));
      const top = at(X, y0, box(z * 1.5, z, C.ten), T(0, 0, it.n, z * .8, '#fff')); g.append(top); t.top = [X, y0];
      const s = Math.min(bw / 5.5, bh * .29), spots = (n, x, y, big) => { const rows = Math.ceil(n / 5); return NS.range(0, n - 1).map(i => { const r = i / 5 | 0, c = r < rows - 1 ? 5 : n - 5 * (rows - 1); return [x + (i % 5 - (c - 1) / 2) * s, y + (r - (rows - 1) / 2) * s]; }); };
      const bowl = (x, num, n, col, pit, full = 0) => { g.append(at(x, y1, box(bw, bh, '#fff'))); const bare = n === null, ny = bare ? y1 : y1 - bh * .29; if (num !== null) g.append(T(x, ny, num, bare ? bh * .6 : bh * .36, num === '?' ? C.hole : C.ink)); if (bare) return []; const at0 = spots(n, x, num === null ? y1 : y1 + bh * .19); at0.forEach(([a, b], i) => g.append(at(a, b, pit && i >= full ? hole(s * .42) : bit(s * .42, col)))); return at0; };
      t.left = bowl(X - dx, it.hide && !t.ok ? null : it.a, open ? it.a : null, C.orange, t.stage === 0, t.give);
      const known = t.ok ? it.v : '?', shown = t.ok ? open : it.hide ? t.help : open && t.stage === 1; if (it.hide && !t.ok && !t.help) { const m = at(X + dx, y1 - bh * .06, mon(1, Math.min(bh * 1.12, bw), { plate: '?', mood: t.bad ? 'squint' : 'wink' })); g.append(m); t.right = []; } else t.right = bowl(X + dx, known, shown ? it.v : null, C.yellow, false);
      const row = S('g', { class: 'a' }); t.h = row; g.append(row); if (t.ok) return;
      if (t.stage === 0) { const b = Math.min((L.W - 60) / it.n, H * .15, 92), x0 = X - b * (it.n - 1) / 2; t.row = { b, x0, y: y2 }; row.append(S('rect', { x: x0 - b / 2 - 8, y: y2 - b / 2 - 8, width: b * it.n + 16, height: b + 16, rx: Math.min(28, b * .5), fill: '#fff' })); for (let i = 0; i < it.n - t.give; i++) { const on = i < t.sel, o = grab(at(x0 + b * i, y2 - (on ? b * .12 : 0), S('rect', { x: -b / 2, y: -b / 2 - 8, width: b, height: b + 16, fill: 'transparent' }), bit(b * .42, C.orange, on ? C.ink : undefined)), 'b' + (i + 1)); if (t.back && i < t.back) goBack(o, X - dx - x0 - b * i, y1 - y2); row.append(o); } if (t.miss >= 2) row.append(S('path', { d: `M${x0 - b / 2 + b * (it.a - t.give)} ${y2 - b * .62}v${b * 1.24}`, stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' })); t.back = 0; return; }
      if (t.wait) return; const hh = H * .25, w = Math.min((L.W - 30) / 3.25, hh * 1.3); t.pos = {}; it.opts.forEach((n, i) => { t.pos[n] = [X + (i - 1) * w * 1.14, y2]; row.append(key(at(...t.pos[n], holder(n, w, hh, i)), 'n' + n)); });
    },
    hint: () => t.h,
    down(p) { if (t.stage) return; t.sel = 1; tick(); NS.paint(); }, move(p, x, y) { if (t.stage || !p.moved) return; const { b, x0, y: y2 } = t.row; if (Math.abs(y - y2) > b * .75) return; const n = Math.max(1, Math.min(t.it.n - t.give, Math.floor((x - x0) / b + .5) + 1)); if (n !== t.sel) { t.sel = n; tick(); NS.paint(); } },
    up(p, x, y, ok) { if (t.stage) return; const k = t.sel, it = t.it, { b, x0, y: y2 } = t.row; t.sel = 0; if (!k || !ok || y > y2 + b * 1.3) return NS.paint(); if (t.give + k > it.a) { t.back = k; wrong(V.no(k)); if (t.miss >= 2) helped({ a: it.n, op: '−', b: it.a }); NS.paint(); return hold(850, () => NS.paint()); }
      const go = (list, off) => list.forEach(([a, c], i) => { const o = at(a, c, bit(b * .42, C.orange)); document.getElementById('fx').append(o); fly(o, x0 + b * (off + i) - a, y2 - c, 420); setTimeout(() => o.remove(), 430); }), had = t.give; t.give += k; if (t.give < it.a) { sc.busy = true; t.miss = 0; tick(); NS.paint(); go(t.left.slice(had, t.give), 0); return NS.later(260, () => { sc.busy = false; NS.wake(); }); }
      t.stage = 1; t.wait = true; t.miss = 0; sc.busy = true; NS.tone(587, .2); NS.paint(); go(t.left.slice(had), 0); go(t.right, it.a - had); NS.later(620, () => { t.wait = false; sc.busy = false; NS.paint(); NS.wake(); }); },
    tap(k) { if (k[0] !== 'n' || t.stage !== 1 || t.ok) return; const n = +k.slice(1), it = t.it;
      if (n !== it.v) { t.bad = true; wrong(V.no(n)); if (t.miss >= 2) { t.help = true; helped({ a: it.n, op: '−', b: it.a }); } NS.paint(); const e = document.querySelector(`[data-k="${k}"]`); if (e) cls(e, 'no'); return hold(900, () => { t.bad = false; NS.paint(); }); }
      const [x, y] = t.pos[n]; right([{ say: it.hide ? V.hidFull(it.n, it.a, it.v) : V.cutFull(it.n, it.a, it.v) }], x, y); [...t.left, ...t.right].forEach(([a, c]) => { const o = at(t.top[0], t.top[1], bit(12, C.yellow)), f = document.getElementById('fx'); NS.later(450, () => { f.append(o); fly(o, a - t.top[0], c - t.top[1], 480); setTimeout(() => o.remove(), 490); }); }); }
  };

  // ---- 계단: 더하는 수만큼 칸이 있다. 답을 먼저 고르면 친구가 세며 올라가 확인해 준다. 틀렸을 때만 한 칸씩 밟아 볼 수 있고 마지막 칸은 남긴다 ----
  const Stair = {
    init() { t.at = 0; t.free = false; t.last = 0; }, ask() { say(V.ask(t.it.q)); },
    draw(L, g) {
      const { q, opts } = t.it, N = q.b, up = q.op === '+', H = L.bot - L.top, side = L.small && L.wide, cy = L.top + H * (side ? .13 : .13), z = Math.min((L.W - 36) / Math.max(5.6, eqEm(q)), H * (side ? .2 : .17)); g.append(key(equation(q, L.W / 2, cy, z, t.ans), 'eq'));
      const hh = H * .23, hy = L.bot - H * .02 - hh / 2, y1 = hy - hh / 2 - H * .045, y0 = cy + z * .66, sw = Math.min((L.W - 24) / (N + 1), 150), x0 = L.W / 2 - sw * (N + 1) / 2, mz = Math.min(sw * 1.02, (y1 - y0) * .34), low = Math.max(Math.min(sw * .62, (y1 - y0) * .24), (y1 - y0) * .17), rise = (y1 - y0 - mz - low) / N, topOf = (i) => y1 - low - rise * (up ? i : N - i), xOf = (i) => x0 + sw * (i + .5), num = (i) => q.a + (up ? i : -i);
      const st = S('g', {}); for (let i = 0; i <= N; i++) { const y = topOf(i), v = num(i), seen = i <= t.at, ten = seen && v === 10, last = i === N; st.append(S('rect', { x: xOf(i) - sw / 2 + 2, y, width: sw - 4, height: y1 - y, rx: Math.min(14, sw * .16), fill: ten ? C.ten : i === t.at ? C.orange : seen ? '#FFB48F' : last ? C.yellow : '#fff' })); if (seen) st.append(T(xOf(i), y + low * .5, v, Math.min(low * .62, sw * .52), ten || i === t.at ? '#fff' : C.ink)); else if (last) st.append(T(xOf(i), y + low * .5, '?', Math.min(low * .62, sw * .52))); }
      st.append(S('rect', { x: x0, y: y0, width: sw * (N + 1), height: y1 - y0, fill: 'transparent' })); g.append(key(st, 'step'));
      const px = xOf(t.at), py = topOf(t.at) - mz * .46, m = at(px, py, mon(1, mz, { skin: up ? C.green : C.violet, mood: t.ok ? 'yum' : t.ans ? 'squint' : 'up' })); m.setAttribute('pointer-events', 'none'); m.id = 'walker'; g.append(m);
      if (t.from !== undefined) { const dx = xOf(t.from) - px, dy = topOf(t.from) - topOf(t.at), far = Math.abs(t.at - t.from) > 1, hi = Math.min(0, dy) - mz * (far ? .7 : .4); t.from = undefined; try { m.in.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${hi}px)`, offset: .5 }, { transform: 'none' }], { duration: far ? 650 : 320, easing: 'ease-in-out' }); } catch {} }
      const w = Math.min((L.W - 30) / 3.25, hh * 1.3), row = S('g', { class: 'a' }); t.pos = {}; opts.forEach((n, i) => { t.pos[n] = [L.W / 2 + (i - 1) * w * 1.14, hy]; if (!t.ok && !t.walk) row.append(key(at(...t.pos[n], holder(n, w, hh, i)), 'n' + n)); }); g.append(row); t.h = t.free && t.at < N - 1 ? st : row;
    },
    hint: () => t.h,
    tap(k) { const { q } = t.it, N = q.b; if (t.ok) return; if (k === 'eq') return this.ask();
      if (k === 'step') { const now = Date.now(); if (!t.free || t.at >= N - 1 || now - t.last < 420) return; t.last = now; t.from = t.at; t.at++; const v = q.a + (q.op === '+' ? t.at : -t.at); NS.tone(v % 10 === 0 ? 660 : 440, .1, .08); say(V.num(v)); return NS.paint(); }
      if (k[0] !== 'n') return; const n = +k.slice(1); if (n === q.v) return this.win(); t.ans = { n, ok: false }; t.free = true; wrong(V.no(n)); if (t.miss >= 2) helped(q); NS.paint(); hold(900, () => { t.ans = null; NS.paint(); }); },
    // 맞으면 남은 칸을 하나씩 올라간 다음 식을 읽는다
    win() { const { q } = t.it, N = q.b, ms = Math.max(170, 330 - N * 16); t.walk = sc.busy = true; const go = () => { if (t.at === N) { t.ans = { n: q.v, ok: true }; return right([q], ...t.pos[q.v]); } t.from = t.at; t.at++; const v = q.a + (q.op === '+' ? t.at : -t.at); NS.tone(v % 10 === 0 ? 660 : 400 + t.at * 24, .1, .08); NS.paint(); NS.later(ms, go); }; go(); }
  };

  // ---- 벌집에서 답 찾기: 벌은 옆 칸으로만 간다. 답이 이어져 열 문제가 꿀길 하나가 된다 ----
  const Comb = {
    init() { const { board } = t.it, last = cur.i ? board.indexOf(cur.items[cur.i - 1].q.v) : -1, full = cur.items.slice(0, cur.i).map(p => p.q.v); t.near = (last < 0 ? [0, 5, 10] : NS.beside(last)).map(i => board[i]).filter(n => !full.includes(n)); t.off = []; }, ask() { say(V.ask(t.it.q)); },
    draw(L, g) {
      const { q, board } = t.it, Q = NS.HONEY(), H = L.bot - L.top, side = L.small && L.wide, tall = !L.wide, cy = L.top + H * .13, z = Math.min((L.W - 36) / Math.max(5.6, eqEm(q)), H * (side ? .2 : .17)); g.append(key(equation(q, L.W / 2, cy, z, t.ans), 'eq'));
      // 세로 화면에서는 같은 벌집을 옆으로 눕힌다. 이웃은 그대로
      const y0 = cy + z * (tall ? 1.05 : .8), y1 = L.bot - H * .02, aw = L.W - (tall ? 24 : L.small ? 90 : 150), ah = y1 - y0, long = 5.5 * 1.732, short = 5, r = Math.min(tall ? aw / short : aw / long, tall ? ah / long : ah / short), w = r * 1.732, ox = L.W / 2 + (tall ? 0 : L.small ? 26 : 44), oy = (y0 + y1) / 2, pos = (i) => { const a = (i % 5 + (i / 5 | 0) % 2 / 2 - 2.25) * w, b = ((i / 5 | 0) - 1) * r * 1.5; return tall ? [ox + b, oy + a] : [ox + a, oy + b]; }, hex = 'M' + NS.range(0, 5).map(i => { const a = i * Math.PI / 3 + (tall ? Math.PI / 6 : 0); return `${Math.sin(a) * r * .9} ${-Math.cos(a) * r * .9}`; }).join('L') + 'z';
      const full = cur.items.slice(0, cur.i + (t.ok ? 1 : 0)).map(p => p.q.v), spotOf = (n) => pos(board.indexOf(n)); if (full.length > 1) g.append(S('path', { d: 'M' + full.map(n => spotOf(n)).join('L'), fill: 'none', stroke: Q.full, 'stroke-width': r * .7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      t.cells = {}; board.forEach((n, i) => { const on = full.includes(n), can = t.near.includes(n) && !t.off.includes(n), [x, y] = pos(i), o = key(at(x, y, S('path', { d: hex, fill: on ? Q.full : can ? Q.cell : Q.far, stroke: on ? Q.full : can ? Q.cell : Q.far, 'stroke-width': r * .08, 'stroke-linejoin': 'round' }), T(0, 0, n, r * .78, on ? '#fff' : can ? '#3A2A1A' : Q.dim)), 'h' + n); t.cells[n] = o; g.append(o); });
      const last = cur.i ? cur.items[cur.i - 1].q.v : null, mid = pos(5), rest = tall ? [ox, pos(5)[1] - w * .95] : [Math.max(L.l + r * .55, mid[0] - w * 1.12), mid[1]], home = last === null ? rest : spotOf(last), here = t.ok ? spotOf(q.v) : home, br = r * (last === null && !t.ok ? .55 : .8), b = at(here[0], here[1], S('g', { class: 'hover' }, NS.beeArt(br, t.ok ? q.v : last === null ? undefined : last, { sad: t.sad }))); b.setAttribute('pointer-events', 'none'); b.id = 'bee'; g.append(b); t.h = b;
      if (t.ok && !t.flew) { t.flew = true; try { b.in.animate([{ transform: `translate(${home[0] - here[0]}px,${home[1] - here[1]}px)` }, { transform: `translate(${(home[0] - here[0]) / 2}px,${(home[1] - here[1]) / 2 - r * .5}px) rotate(8deg)`, offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); } catch {} } if (t.bump !== undefined) { const [bx, by] = spotOf(t.bump); t.bump = undefined; try { b.in.animate([{ transform: 'none' }, { transform: `translate(${(bx - here[0]) * .5}px,${(by - here[1]) * .5}px)`, offset: .4 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); } catch {} } t.pos = spotOf(q.v);
    },
    hint: () => t.h,
    tap(k) { if (t.ok) return; if (k === 'eq') return this.ask(); if (k[0] !== 'h') return; const n = +k.slice(1), { q } = t.it; if (!t.near.includes(n) || t.off.includes(n)) return cls(t.cells[n], 'no'); if (n === q.v) { t.ans = { n, ok: true }; return right([q], ...t.pos); }
      t.ans = { n, ok: false }; t.bump = n; t.sad = true; wrong(V.no(n)); if (t.miss >= 2) { helped(q); t.off = t.near.filter(x => x !== q.v).sort((a, b) => Math.abs(b - q.v) - Math.abs(a - q.v)).slice(0, Math.max(0, t.near.length - 2)); } NS.paint(); cls(t.cells[n], 'no'); hold(900, () => { t.ans = null; t.sad = false; NS.paint(); }); }
  };

  // ---- 떼기 판이 함께 쓰는 자리. n = 열 칸 판이 몇 개 놓이나 ----
  const spaces = (L, q, n, now = n) => { const cy = L.H * (L.small && L.wide ? .265 : .27), z = Math.min((L.W - 36) / Math.max(5.6, eqEm(q)), L.H * .165), hh = L.H * (L.wide ? .235 : .17), hy = L.H * (L.wide ? .845 : .86), f0 = cy + z * .66, f1 = hy - hh / 2 - L.H * .02, w = L.W - 30, h = f1 - f0, f = fit(Math.max(2, n), w, h), cx = L.W / 2, my = (f0 + f1) / 2; return { cy, z, hh, hy, s: f.s, w, h, cx, my, pos: (i) => { const [x, y] = f.now(Math.max(1, now))(i); return [cx + x, my + y]; } }; };
  const cell = (p, b, i) => { const [x, y] = p.pos(b), [u, v] = spot(i, p.s); return [x + u, y + v]; };
  const closed = (p, b) => { const [x, y] = p.pos(b), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, ten(p.s))); o.in = o.firstChild; return o; };
  const trayAt = (g, p, b) => { const [x, y] = p.pos(b); g.append(S('g', { transform: `translate(${x} ${y})` }, tray(p.s))); };
  // 손 자리: 10 덩어리 n10 개와 낱개 n1 개를 한 줄로
  const handRow = (L, p, n10, n1) => { const s = Math.min(p.s, p.hh * .92, (L.W - 40) / (n1 + n10 * 2.4)), w = s * (n1 + n10 * 2.4), x0 = L.W / 2 - w / 2; return { s, w, x0, y: p.hy, one: (i) => [x0 + s * (n10 * 2.4 + i + .5), p.hy], big: (i) => [x0 + s * 2.4 * i, p.hy - s * .45] }; };
  // 곁에서 지켜보는 몬스터 한 명. 셈의 자리를 가리지 않는 넓은 화면에서만
  const mate = (L, g) => { if (!L.wide || L.small || (t.stage === 1 && !t.ok)) return; const z = Math.min(L.H * .2, L.W * .15), sad = t.ans && !t.ans.ok || t.back; g.append(at(L.l + 32 + z * .46, L.bot - 32 - z * .47, mon(cur.no, z, { mood: t.ok ? 'yum' : sad ? 'squint' : 'up' }))); };
  const speakEq = (L, g, p, q, ans) => { mate(L, g, p); const e = key(equation(q, L.W / 2, p.cy, p.z, ans), 'eq'); g.append(e); return e; };
  const options = (L, g, p, opts) => { const w = Math.min((L.W - 30) / 3.25, p.hh * 1.35), gap = w * 1.12, row = S('g', { class: 'a' }); opts.forEach((n, i) => { row.append(key(at(L.W / 2 + (i - 1) * gap, p.hy, holder(n, w, p.hh, i)), 'n' + n)); t.pos = t.pos || {}; t.pos[n] = [L.W / 2 + (i - 1) * gap, p.hy]; }); g.append(row); return row; };
  function choose(k) { const q = t.it.q; if (k === 'eq') return say(V.ask(q)); if (k[0] !== 'n' || t.stage !== 1) return; const n = +k.slice(1); if (n === q.v) { t.ans = { n, ok: true }; return right([q], ...t.pos[n]); } t.ans = { n, ok: false }; wrong(V.no(n)); if (t.miss >= 2) { t.help = true; helped(q); } NS.paint(); hold(900, () => { t.ans = null; NS.paint(); }); }

  // 떼어 채우기: 노란 덩어리에서 몇 개를 뗄지 한 번에 정해 판의 빈자리에 딱 맞춘다. 더하는 수에 10 이 있으면 그 10 은 통째로
  const Join = {
    init() { const q = t.it.q; Object.assign(t, { stage: 0, moved: 0, moved10: 0, sel: 0, a10: q.a / 10 | 0, a1: q.a % 10, b10: q.b / 10 | 0, b1: q.b % 10 }); }, ask() { say(V.ask(t.it.q)); }, need: () => Math.min(t.b1, 10 - t.a1), release() { t.sel = 0; },
    draw(L, g) {
      const q = t.it.q, sum = t.a1 + t.b1, over = sum > 10, p = t.p = spaces(L, q, t.a10 + 1 + t.b10 + (over ? 1 : 0)), H = t.H = handRow(L, p, t.b10, t.b1), mid = t.a10, extra = mid + 1 + t.b10, shut = t.closed || (t.ok && sum === 10); speakEq(L, g, p, q, t.ans); t.lid = null;
      const land = (o, x, y, i) => { const [hx, hy] = H.one(i); fly(o, hx - x, hy - y, 450); }, yel = (b, i, n) => { const [x, y] = cell(p, b, i), o = at(x, y, bit(p.s * .4, C.yellow, C.yLine), n ? T(0, 0, n, p.s * .42) : null); g.append(o); return [o, x, y]; };
      for (let i = 0; i < t.a10; i++) g.append(closed(p, i)); for (let i = 0; i < t.moved10; i++) { const o = closed(p, mid + 1 + i); g.append(o); if (t.just10 && i === t.moved10 - 1) { const [x, y] = p.pos(mid + 1 + i), [hx, hy] = H.big(i); fly(o, hx - x, hy - y); } }
      if (shut) { t.lid = closed(p, mid); g.append(t.lid); }
      else { trayAt(g, p, mid); for (let i = 0; i < 10; i++) { const [x, y] = cell(p, mid, i); if (i >= t.a1 && i < t.a1 + t.moved) { const r = yel(mid, i, t.help && t.stage ? i + 1 + t.a10 * 10 : 0); if (t.just && i >= t.a1 + t.moved - t.just) land(...r, i - t.a1 - t.moved + t.just); } else g.append(at(x, y, i < t.a1 ? bit(p.s * .4) : hole(p.s * .4))); } }
      if (t.stage === 0) { // 노란 덩어리
        const n = t.b1 - t.moved, s = H.s, b = S('g', { class: 'a' }); for (let i = t.moved10; i < t.b10; i++) { const [x, y] = H.big(i), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, ten(s * .45))); o.in = o.firstChild; b.append(key(o, 'ten' + i)); } const [x0] = H.one(0); if (n) b.append(S('rect', { x: x0 - s / 2 - 6, y: p.hy - s / 2 - 6, width: s * t.b1 + 12, height: s + 12, rx: Math.min(28, s * .5), fill: '#fff' }));
        for (let i = 0; i < n; i++) { const [x, y] = H.one(i), on = i < t.sel, o = grab(at(x, y - (on ? s * .12 : 0), S('rect', { x: -s / 2, y: -s / 2 - 8, width: s, height: s + 16, fill: 'transparent' }), bit(s * .4, C.yellow, on ? C.ink : C.yLine)), 'b' + (i + 1)); if (t.back && i < t.back) { const [tx, ty] = cell(p, mid, Math.min(9, t.a1 + t.moved + i)); goBack(o, tx - x, ty - y); } b.append(o); }
        if (t.miss >= 2 && n) b.append(S('path', { d: `M${x0 - s / 2 + s * (this.need() - t.moved)} ${p.hy - s * .62}v${s * 1.24}`, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' })); g.append(b); t.h = b;
      } else { if (over) { trayAt(g, p, extra); for (let i = 0; i < sum - 10; i++) { const r = yel(extra, i, t.help ? q.v - sum + 11 + i : 0); if (t.just2) land(...r, 10 - t.a1 + i); } } if (!t.wait && !t.ok) t.h = options(L, g, p, t.it.opts); }
      t.back = 0; t.just = t.just2 = t.just10 = false;
    },
    tap(k) { if (k.slice(0, 3) !== 'ten') return choose(k); if (t.stage) return; t.moved10++; t.just10 = true; NS.tone(587, .2); NS.paint(); this.after(); }, hint: () => t.h,
    down(p) { if (t.stage) return; t.sel = 1; tick(); NS.paint(); }, move(p, x, y) { if (t.stage || !p.moved) return; const s = t.H.s, [x0, y0] = t.H.one(0); if (Math.abs(y - y0) > s * .75) return; const n = Math.max(1, Math.min(t.b1 - t.moved, Math.floor((x - x0) / s + .5) + 1)); if (n !== t.sel) { t.sel = n; tick(); NS.paint(); } },
    up(p, x, y, ok) { if (t.stage) return; const k = t.sel; t.sel = 0; if (!k || !ok || y > t.p.hy + t.H.s * 1.2) return NS.paint(); if (t.moved + k > this.need()) { t.back = k; wrong(V.no(k)); if (t.miss >= 2) helped(t.it.q); NS.paint(); return hold(850, () => NS.paint()); } t.moved += k; t.just = k; t.miss = 0; tick(); NS.paint(); this.after(); },
    after() { sc.busy = true; const over = t.a1 + t.b1 > 10; if (t.moved10 < t.b10 || t.moved < this.need()) return NS.later(260, () => { sc.busy = false; }); t.wait = true; NS.later(620, () => { t.stage = 1; if (over) { t.closed = t.just2 = true; NS.tone(659, .25); } NS.paint(); if (over) cls(t.lid, 'ok'); NS.later(over ? 550 : 60, () => { t.wait = false; sc.busy = false; NS.paint(); NS.wake(); }); }); }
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
      if (live) { const s = H.s; g.append(S('rect', { x: H.x0 - s * .06, y: p.hy - s * .56, width: H.w + s * .12, height: s * 1.12, rx: Math.min(28, s * .5), fill: '#fff' }));
        for (let i = 0; i < t.b10; i++) { const [x, y] = H.big(i), o = S('g', { transform: `translate(${x} ${y})` }, S('g', { class: 'a' }, i < t.out10 ? ten(s * .45) : S('rect', { x: s * .06, y: s * .04, width: s * 2.14, height: s * .82, rx: s * .2, fill: '#DCCBFF' }))); o.in = o.firstChild; g.append(o); }
        for (let i = 0; i < t.b1; i++) { const [x, y] = H.one(i), o = at(x, y, i < t.out ? bit(s * .4) : S('circle', { r: s * .4, fill: '#DCCBFF' })); g.append(o); if (t.just && i >= t.out - t.just && i < t.out) { const [fx, fy] = cell(p, t.T, Math.min(9, t.U + i - t.out + t.just)); fly(o, fx - x, fy - y); } } }
      else if (!t.ok) t.h = options(L, g, p, t.it.opts);
      t.just = 0; t.back = 0;
    },
    tap(k) { if (k.slice(0, 3) !== 'ten') return choose(k); if (t.stage) return; const lid = t.lids[+k.slice(3)], r1 = t.b1 - t.out, no = (v) => { bad(); say(v); cls(lid, 'no'); NS.wake(); };
      if (t.out10 < t.b10) { t.T--; t.out10++; NS.tone(587, .2); NS.paint(); return this.after(); } if (t.U >= r1) return no(V.stay); if (t.U) return no(V.first); t.T--; t.U = 10; t.U0 = 10; t.miss = 0; NS.tone(587, .2); say(V.opened); NS.paint(); NS.wake(); }, hint: () => t.h,
    down(p) { if (t.stage) return; t.sel = 1; tick(); NS.paint(); }, move(p, x, y) { if (t.stage || !p.moved) return; for (let i = 0; i < t.U; i++) { const [cx, cy] = cell(t.p, t.T, i); if (Math.abs(cx - x) < t.p.s / 2 && Math.abs(cy - y) < t.p.s / 2 && t.sel !== t.U - i) { t.sel = t.U - i; tick(); return NS.paint(); } } },
    up(p, x, y, ok) { if (t.stage) return; const k = t.sel; t.sel = 0; if (!k || !ok || y < t.p.my - t.p.h * .7) return NS.paint(); if (k > this.need()) { t.back = k; wrong(V.no(k)); if (t.miss >= 2) helped(t.it.q); NS.paint(); return hold(850, () => NS.paint()); } t.out += k; t.U -= k; t.just = k; t.miss = 0; tick(); NS.paint(); this.after(); },
    after() { sc.busy = true; const last = t.out === t.b1 && t.out10 === t.b10; NS.later(last ? 650 : 260, () => { sc.busy = false; if (!last) return NS.wake(); if (t.out === t.b1 && t.out10 === t.b10) { t.stage = 1; t.just = 1; } NS.paint(); NS.wake(); }); }
  };

  // 판 2·5: 선 잇기. 오른쪽에는 짝 없는 카드가 하나 있어 마지막 하나도 셈해야 한다
  const Lines = {
    init() { t.sel = null; }, release() { t.sel = null; t.pt = null; },
    draw(L, g) {
      const pg = t.it, pair = !!t.it.R[0].q, aidH = L.wide ? 0 : L.H * .15, y0 = L.top + L.H * (L.small && L.wide ? .02 : .05), y1 = L.bot - L.H * (L.wide ? .04 : .05) - aidH, col = (n) => { const gp = (y1 - y0) / n; return { gp, h: Math.min((y1 - y0) / pg.R.length * .84, 100) }; }, a = col(pg.L.length), b = col(pg.R.length), lw = Math.min(L.W * (L.wide ? .33 : .42), a.h * 2.9), rw = pair ? lw : Math.min(L.W * .27, a.h * 1.7), off = L.W * (L.wide ? .33 : .36), lx = Math.max(L.l + lw / 2 + 10, L.W / 2 - off), rx = Math.min(L.r - rw / 2 - 10, L.W / 2 + off);
      const wires = G(); g.append(wires); t.geo = {}; const w0 = Math.min(L.W, L.H) < 500 ? 11 : 17, wire = (p, q, c, d) => { const m = (q[0] - p[0]) * .45; return S('path', { d: `M${p}C${p[0] + m} ${p[1]} ${q[0] - m} ${q[1]} ${q}`, fill: 'none', stroke: c, 'stroke-width': w0, 'stroke-linecap': 'round', 'stroke-dasharray': d }); };
      const card = (k, c, x, y, w, h, q, v) => { const sel = t.sel === k, em = q ? .62 * (String(q.a).length + String(q.b).length) + 1.25 : 0, z = q ? Math.min(h * .74, w * .92 / Math.max(em, 2.75)) : Math.min(h * .78, w * .72), o = grab(at(x, y, box(w, h, c.done ? C.gSoft : '#fff', { line: sel ? C.ink : 'none', sw: 6 }), q ? (() => { const la = .31 * String(q.a).length, lb = .31 * String(q.b).length; return [T(z * (la - em / 2), 0, q.a, z), T(z * (la - lb), -z * .02, q.op, z * .78), T(z * (em / 2 - lb), 0, q.b, z)]; })() : T(0, 0, v, z)), k); t.geo[k] = { x, y, w, h, o, c }; g.append(o); };
      pg.L.forEach((q, i) => card('L' + i, q, lx, y0 + a.gp * (i + .5), lw, a.h, q)); pg.R.forEach((r, i) => card('R' + i, r, rx, y0 + b.gp * (i + .5), rw, b.h, pair ? r.q : null, r.v)); t.wire = wire; const pL = (o) => [o.x + o.w / 2, o.y], pR = (o) => [o.x - o.w / 2, o.y]; t.end = (k) => k[0] === 'L' ? pL(t.geo[k]) : pR(t.geo[k]);
      pg.L.forEach((q, i) => { if (q.done) wires.append(wire(t.end('L' + i), t.end('R' + pg.R.findIndex(r => r.v === q.v)), C.green)); }); if (t.bad) { const w = wire(t.end(t.bad[0]), t.end(t.bad[1]), C.road); w.id = 'badwire'; wires.append(w); } if (t.pt && t.sel) { const e = t.end(t.sel); wires.append(t.sel[0] === 'L' ? wire(e, t.pt, C.yellow) : wire(t.pt, e, C.yellow)); }
      if (t.aid) { const w = L.wide ? Math.min(rx - rw / 2 - lx - lw / 2 - 24, 340) : Math.min(L.W - 24, aidH * 4), hh = L.wide ? Math.min(w * .95, L.H * .5) : aidH * .96, x = L.wide ? (lx + lw / 2 + rx - rw / 2) / 2 : L.W / 2, y = L.wide ? (y0 + y1) / 2 : y1 + aidH / 2 + L.H * .015; g.append(S('g', { transform: `translate(${x} ${y})`, id: 'aid' }, picture(t.aid, w, hh))); }
    },
    hint: () => { const i = t.it.L.findIndex(q => !q.done); return t.sel || i < 0 ? null : t.geo['L' + i].o; },
    down(p) { const c = t.geo[p.k].c; if (c.done) { p.skip = true; return; } if (t.sel && t.sel !== p.k && t.sel[0] !== p.k[0]) { p.skip = true; const s = t.sel; return this.join(s, p.k); } p.was = t.sel === p.k; t.sel = p.k; t.aid = null; NS.tone(392, .08); const q = c.q || (c.a && c); if (q) say(V.ask(q)); else say(V.num(c.v)); NS.paint(); },
    move(p, x, y) { if (p.skip || !p.moved || !t.sel) return; t.pt = [x, y]; NS.paint(); },
    up(p, x, y, ok) { if (p.skip) return; t.pt = null; if (!p.moved) { if (p.was) { t.sel = null; } return NS.paint(); } const k = ok && Object.keys(t.geo).find(k => k[0] !== p.k[0] && Math.abs(t.geo[k].x - x) < t.geo[k].w / 2 + 20 && Math.abs(t.geo[k].y - y) < t.geo[k].h / 2 + 4 && !t.geo[k].c.done); if (k) return this.join(p.k, k); t.sel = null; NS.paint(); },
    join(a, b) { if (a[0] === 'R') [a, b] = [b, a]; const q = t.geo[a].c, r = t.geo[b].c; t.sel = t.pt = null; if (q.done || r.done) return NS.paint();
      if (q.v !== r.v) { q.miss = (q.miss || 0) + 1; t.bad = [a, b]; if (q.miss >= 2) { t.aid = q; helped(q); } wrong(r.q ? V.same : V.no(r.v)); NS.paint(); [a, b].forEach(k => cls(t.geo[k].o, 'no')); return hold(800, () => { t.bad = null; NS.paint(); }); }
      q.done = r.done = 1; t.aid = null; good(); NS.save(); NS.paint(); [a, b].forEach(k => cls(t.geo[k].o, 'ok')); const L = NS.lay(), all = t.it.L.every(x => x.done), e = t.geo[b]; NS.toPip(doneNow() - 1, e.x, e.y); const text = r.q ? both(V.full(q), V.full(r.q)) : V.full(q);
      sc.busy = true; if (!all) { say(text); return NS.later(500, () => { sc.busy = false; }); } let n = 2; const f = NS.safe(() => { if (!--n) step(); }); NS.later(1200, f); say(text, f); }
  };

  // 판 4: 가로세로 셈. 두 식이 한 칸을 함께 쓴다
  const LAY = { same: [0, 4, 4, 0], open: [0, 0, 0, 0], chain: [0, 4, 0, 0] }; // 가로식 시작 열·행, 세로식 시작 열·행
  function grid(it) { const [hx, hy, vx, vy] = LAY[it.t], m = {}, blank = it.t === 'open' ? [0, 0] : [4, 4]; const put = (q, x, y, dx, dy, b, name) => [q.a, q.op, q.b, '=', q.v].forEach((v, i) => { const k = (x + dx * i) + ',' + (y + dy * i), num = i % 2 === 0; m[k] = m[k] || { x: x + dx * i, y: y + dy * i, v, sym: !num, of: [], role: i }; m[k].of.push(name); if (i === b) m[k].blank = true; }); put(it.v, vx, vy, 0, 1, blank[1], 'v'); put(it.h, hx, hy, 1, 0, blank[0], 'h'); if (it.t === 'chain') m['0,4'].blank = true; return m; }
  NS.grid = grid;
  const Cross = {
    init() { t.m = grid(t.it); t.fill = t.it.fill; t.sel = -1; }, release() { t.sel = -1; t.pt = null; }, ask() { const v = t.it.v, h = t.it.h; say(t.it.t === 'open' ? [`Something ${h.op === '+' ? 'plus' : 'minus'} ${h.b} equals ${h.v}`, `어떤 수 ${h.op === '+' ? '더하기' : '빼기'} ${h.b}${V.eun(h.b)} ${h.v}`] : V.ask(v)); },
    draw(L, g) {
      const side = L.wide && L.small, n = t.it.tiles.length, rack = side ? 0 : L.H * (L.wide ? .19 : .15), y0 = L.top + L.H * (L.wide ? .025 : .06), y1 = L.bot - L.H * (side ? .03 : .05) - rack, s = Math.min((y1 - y0) / 5, (L.W * (side ? .5 : .92)) / 5, 118), gx = (side ? L.l + L.W * .34 : L.W / 2) - s * 2.5, gy = (y0 + y1) / 2 - s * 2.5; t.g = { s, gx, gy };
      const cell = (c) => { const k = c.x + ',' + c.y, f = t.fill[k], w = t.wrong && t.wrong.k === k ? t.wrong.n : null, o = at(gx + (c.x + .5) * s, gy + (c.y + .5) * s); c.o = o; if (c.sym) o.in.append(T(0, -s * .02, c.v, s * .62, C.on)); else { const col = c.blank ? (f ? C.gSoft : '#fff') : 'none'; o.in.append(box(s * .94, s * .94, col, c.blank && !f ? { line: c.of.length > 1 ? C.ten : C.hole, sw: c.of.length > 1 ? 5 : 3.5, dash: '10 8' } : {})); const x = c.blank ? f || w : c.v; if (x) o.in.append(T(0, 0, x, s * .66, c.blank ? C.ink : C.on)); if (w) cls(o, 'no'); } if (c.blank && !f) key(o, 'c' + k); g.append(o); }; Object.values(t.m).forEach(cell);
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
      good(); NS.paint(); NS.toPip(doneNow() - 1, ...o); cls(t.m[k].o, 'ok'); if (full(t.it.v, 'v')) say(V.full(t.it.v)); else if (full(t.it.h, 'h')) say(V.full(t.it.h)); else say(V.yes); NS.wake(); }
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
