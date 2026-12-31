/* 시계: 몇 시 → 몇 시 반 → 5분씩. 읽기와 찾기를 번갈아 여덟 문제 */
(() => {
  'use strict';
  const NS = window.NS, { C, S, G, T, at, key, cls, box, V, say, good, bad, mix, pick, range } = NS;
  // 시곗바늘은 실제처럼 짧은바늘도 분만큼 움직인다. help: 5, 10, 15 를 둘레에 적는다
  function dial(h, m, r, o = {}) {
    const p = (a, l) => [Math.sin(a) * l, -Math.cos(a) * l], ah = (h % 12 + m / 60) * Math.PI / 6, am = m * Math.PI / 30, hand = (a, l, w, c) => { const [x, y] = p(a, l); return S('path', { d: `M0 0L${x} ${y}`, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }); }, g = G(S('circle', { r, fill: o.rim || C.orange }), S('circle', { r: r * .88, fill: '#fff' }));
    for (let i = 1; i <= 12; i++) { const [x, y] = p(i * Math.PI / 6, r * .72), hot = o.help && (m === 0 ? i === (h % 12 || 12) : i * 5 === m); if (hot) g.append(S('circle', { cx: x, cy: y, r: r * .13, fill: C.yellow })); g.append(T(x, y, i, r * .19)); if (o.help && m && i * 5 <= m) { const [u, w] = p(i * Math.PI / 6, r * 1.14); g.append(T(u, w, i * 5, r * .15, C.oLine)); } }
    g.append(hand(ah, r * .4, r * .1, C.orange), hand(am, r * .6, r * .062, C.ten), S('circle', { r: r * .07, fill: C.ink })); return g;
  }
  NS.dial = dial;
  const text = (q) => q.h + ':' + String(q.m).padStart(2, '0'), voice = (q) => [q.m ? `${q.h} ${q.m}` : `${q.h} o'clock`, q.m ? `${q.h}시 ${q.m}분` : `${q.h}시`];
  function items(lv) { // 0 몇 시, 1 몇 시 반, 2 5분씩
    const hs = mix(range(1, 12)).slice(0, 8), near = (h) => [h % 12 + 1, (h + 10) % 12 + 1];
    return hs.map((h, i) => { const m = lv === 0 ? 0 : lv === 1 ? (i % 4 === 3 ? 0 : 30) : pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), q = { h, m }, o = [q], push = (x) => { if (o.length < 3 && !o.some(y => text(y) === text(x))) o.push(x); }; // 틀린 보기: 바늘을 바꿔 읽은 것, 옆 시각
      if (lv === 2) push({ h, m: m === 55 ? 50 : m + 5 }); else if (lv === 1) push({ h, m: 30 - m }); mix(near(h)).forEach(x => push({ h: x, m })); return { q, find: i % 2 === 1, opts: mix(o) }; });
  }
  NS.clockItems = items;
  NS.clock = (lv) => {
    if (NS.timeUp()) return; const t = { lv, items: items(lv), i: 0, miss: 0, all: 0 }, it = () => t.items[t.i], ask = () => say(it().find ? voice(it().q) : ['What time is it?', '몇 시일까?']);
    const sc = { name: 'clock', finish: true, bg: '#E9DEFF', hill: .9, t, enter: ask, hint: () => t.h,
      draw(L, g) { const { q, find, opts } = it(), side = L.wide && L.small, top = L.top + 6, H = L.bot - top; NS.hud(L, g, t.items.length, t.i + (t.ok ? 1 : 0)); t.h = S('g', { class: 'a' });
        if (find) { const z = Math.min(H * (side ? .26 : .19), L.W * .24); g.append(key(at(L.W / 2, top + H * (side ? .16 : .17), box(z * 2.5, z * 1.1, t.ok ? C.gSoft : C.ySoft), T(0, 0, text(q), z * .82)), 'ask')); const col = !L.wide, r = col ? Math.min(H * .1, L.W * .28) : Math.min(L.W * .138, H * (side ? .25 : .26)); opts.forEach((o, i) => { const x = L.W / 2 + (col ? 0 : (i - 1) * r * 2.35), y = col ? top + H * (.385 + i * .24) : top + H * (side ? .68 : .64), e = key(at(x, y, dial(o.h, o.m, r, { rim: t.ok && o === q ? C.green : t.bad === i ? C.hole : [C.orange, C.cyan, C.pink][i], help: t.help && o === q })), 'o' + i); if (t.bad === i) cls(e, 'no'); t.h.append(e); }); g.append(t.h); return; }
        const r = side ? Math.min(H * .38, L.W * .22) : Math.min(H * .25, L.W * .36), cx = side ? L.W * .3 : L.W / 2, cy = side ? top + H * .48 : top + H * .47; if (!side) g.append(at(cx, cy - r * .95, NS.mon(1, r * 1.75, { high: 1, mood: t.ok ? 'yum' : t.bad !== undefined ? 'squint' : 'up', skin: C.green }))); g.append(key(at(cx, cy, dial(q.h, q.m, r, { help: t.help })), 'ask'));
        const w = side ? Math.min(L.W * .3, 220) : Math.min((L.W - 40) / 3.3, 230), hh = side ? H * .26 : Math.min(H * .19, w * .62); opts.forEach((o, i) => { const e = key(at(side ? L.W * .75 : L.W / 2 + (i - 1) * w * 1.1, side ? top + H * (.18 + i * .31) : top + H * .85, box(w, hh, t.ok && o === q ? C.gSoft : t.bad === i ? '#E3E6F5' : '#fff', { line: C.ten, sw: 4 }), T(0, 0, text(o), Math.min(hh * .62, w * .34))), 'o' + i); if (t.bad === i) cls(e, 'no'); t.h.append(e); }); g.append(t.h); },
      tap(k) { if (k === 'ask') return ask(); if (k[0] !== 'o' || t.ok) return; const i = +k.slice(1), o = it().opts[i], v = voice(o);
        if (o !== it().q) { t.miss++; t.all++; t.bad = i; bad(); if (t.miss >= 2) t.help = true; say([`Not ${v[0]}. Try again!`, `${v[1]} 아니야. 다시 해 보자!`]); NS.paint(); sc.busy = true; return NS.later(900, () => { sc.busy = false; t.bad = undefined; NS.paint(); NS.wake(4000); }); }
        t.ok = true; good(); sc.busy = true; NS.paint(); let n = 2; const f = NS.safe(() => { if (!--n) next(); }); NS.later(1300, f); say([v[0] + '!', v[1] + '!'], f); } };
    function next() { if (t.i === t.items.length - 1) { const go = NS.prog; if (lv === go.ck && t.all <= 2) { if (++go.cw >= 3 && lv < 2) { go.ck++; go.cw = 0; } } NS.save(); return NS.finale('clock', () => NS.clock(lv)); } if (NS.timeUp()) return; Object.assign(t, { i: t.i + 1, miss: 0, ok: false, help: false }); sc.busy = false; NS.paint(); ask(); NS.wake(); }
    NS.go(sc);
  };
})();
