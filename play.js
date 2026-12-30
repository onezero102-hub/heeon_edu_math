/* 놀이터: 채점 없이 직접 움직여서 완성하는 수 놀이 8가지 */
(() => {
  'use strict';
  const TT = window.TT, $ = (id) => document.getElementById(id), store = TT.store;
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[rnd(0, a.length - 1)];
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (n) => n.toLocaleString('en-US');
  const bat = (n) => !/[2459]$/.test(String(n)); // 받침 있는 수: 0 1 3 6 7 8

  // ---- 목소리: 안내는 한국어, 숫자는 설정에 따라 영어/한국어 ----
  let numLang = store.get('tk_num_lang') || 'en';
  const speech = window.speechSynthesis;
  function speak(parts, cut = true) {
    if (!speech || store.get('hm_sound') === '0') return;
    if (cut) speech.cancel();
    parts.forEach(p => {
      const both = p && typeof p === 'object', isN = both || typeof p === 'number', en = isN && numLang === 'en';
      const u = new SpeechSynthesisUtterance(String(both ? (en ? p.en : p.ko) : p));
      u.lang = en ? 'en-US' : 'ko-KR'; u.rate = isN ? .95 : 1; u.pitch = 1.15;
      speech.speak(u);
    });
  }

  // ---- SVG 도우미 ----
  const NS = 'http://www.w3.org/2000/svg';
  function S(tag, at = {}, ...kids) {
    const e = document.createElementNS(NS, tag);
    Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v));
    kids.flat().forEach(k => e.append(k));
    return e;
  }
  const G = (...k) => S('g', {}, ...k);
  const Tx = (x, y, s, size, fill = '#14171F') => { const t = S('text', { x, y: y + size * .35, 'text-anchor': 'middle', 'font-size': size, fill }); t.textContent = s; return t; };
  const put = (g, x, y, s = 1) => { g.style.transform = `translate(${x}px,${y}px) scale(${s})`; return g; };
  const tap = (g, fn) => { g.classList.add('tap'); g.addEventListener('click', fn); return g; };
  const poke = (g, c) => { const b = g.firstChild; if (!b || !b.classList) return; b.classList.remove(c); void b.getBoundingClientRect(); b.classList.add(c); };
  const OR = '#FF511C', GR = '#00A859', AM = '#F59E0B', TE = '#3D9E99', VI = '#8B6CF0', INK = '#14171F';
  const COL = [OR, TE, AM, GR, VI];

  // 손님: 1이면 얼굴만, 10·100이면 숫자를 든 친구
  function guest(color, r, unit = 1) {
    const e = r * .24, y = unit > 1 ? -r * .3 : -r * .12;
    const g = G(S('rect', { x: -r, y: -r, width: r * 2, height: r * 2, rx: unit > 1 ? r * .42 : r, fill: color }),
      ...[-1, 1].flatMap(d => [S('circle', { cx: d * r * .36, cy: y, r: e, fill: '#fff' }), S('circle', { cx: d * r * .36 + e * .2, cy: y, r: e * .5, fill: INK })]));
    if (unit > 1) g.append(Tx(0, r * .42, unit, r * (unit >= 1000 ? .62 : unit >= 100 ? .94 : 1.16), color === AM ? INK : '#fff'));
    else g.append(S('path', { d: `M${-r * .3} ${r * .3}Q0 ${r * .68} ${r * .3} ${r * .3}`, fill: 'none', stroke: INK, 'stroke-width': r * .13, 'stroke-linecap': 'round' }));
    return G(g);
  }

  // ---- 놀이들: start(c) 에서 c.W, c.H 크기 안에 그린다 ----
  const STEPS = [...Array.from({ length: 12 }, (_, i) => [String(i + 1), i + 1]), ['100', 100]];
  const GAMES = {
    hive: {
      name: '벌집 길', bg: '#CFEFFF', levels: STEPS,
      start(c, step) {
        const { W, H } = c, tall = H > W, K = 12, sx = tall ? 0 : 96, sy = tall ? 62 : 4;
        const r = tall ? 70 : 66, hw = r * Math.sqrt(3), vh = r * 1.5;
        const cols = Math.floor((W - 2 * sx - 16 - hw / 2) / hw), rows = Math.min(tall ? 7 : 5, Math.floor((H - 2 * sy - 2 * r) / vh) + 1);
        const ox = (W - (cols + .5) * hw) / 2 + hw / 2, oy = (H - ((rows - 1) * vh + 2 * r)) / 2 + r;
        const id = (q, w) => w * cols + q, at = (i) => { const w = Math.floor(i / cols), q = i % cols; return [ox + q * hw + (w % 2 ? hw / 2 : 0), oy + w * vh]; };
        const near = (i) => { const w = Math.floor(i / cols), q = i % cols, o = w % 2 ? 1 : 0; return [[q - 1, w], [q + 1, w], [q - 1 + o, w - 1], [q + o, w - 1], [q - 1 + o, w + 1], [q + o, w + 1]].filter(([a, b]) => a >= 0 && a < cols && b >= 0 && b < rows).map(([a, b]) => id(a, b)); };
        const goal = (i) => tall ? i >= cols * (rows - 1) : i % cols === cols - 1; let tries = 0;
        const walk = (p) => { if (p.length === K) return goal(p[K - 1]) ? p : null; if (++tries > 4000) return null; for (const n of mix(near(p[p.length - 1]))) if (!p.includes(n)) { const f = walk([...p, n]); if (f) return f; } return null; };
        let path = null; while (!path) { tries = 0; path = walk([tall ? rnd(0, cols - 1) : rnd(0, rows - 1) * cols]); }
        const hex = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 3 * k + Math.PI / 6; return `${(Math.cos(a) * (r - 4)).toFixed(1)},${(Math.sin(a) * (r - 4)).toFixed(1)}`; }).join(' ');
        const cells = []; let pos = 0;
        const other = () => { for (;;) { const n = step === 1 ? rnd(13, 30) : step === 100 ? rnd(11, 119) * 10 : rnd(1, 12 * step); if (step === 1 || n % step) return n; } };
        const mark = () => cells.forEach((x, i) => x.toggleAttribute('data-next', i === path[pos + 1]));
        for (let i = 0; i < cols * rows; i++) {
          const k = path.indexOf(i), v = k >= 0 ? (k + 1) * step : other();
          const g = G(G(S('polygon', { points: hex, class: 'hex' }), Tx(0, 0, fmt(v), r * (v >= 1000 ? .6 : v >= 100 ? .8 : 1))));
          put(g, ...at(i)); c.svg.append(g); cells.push(g);
          tap(g, () => {
            if (i === path[pos + 1]) {
              pos++; g.classList.add('full'); put(bee, at(i)[0] + r * .5, at(i)[1] - r * .62); c.num(v, pos + 1); mark(); c.eq(`${fmt(step)} × ${pos + 1} = ${fmt(v)}`);
              if (pos === K - 1) c.done(`${fmt(step)}씩 세어서 ${fmt(v)}까지 왔어요`, [{ en: `${v}! You did it!`, ko: `${v}까지 왔어요!` }]);
            } else if (path.indexOf(i) > pos + 1 || k < 0) { poke(g, 'shake'); c.oops(); }
          });
        }
        const bee = G(S('ellipse', { cx: -7, cy: -24, rx: 11, ry: 17, fill: '#fff', stroke: INK, 'stroke-width': 3, transform: 'rotate(-20)' }), S('ellipse', { cx: 0, cy: 0, rx: 28, ry: 20, fill: '#FFC21A', stroke: INK, 'stroke-width': 3 }), S('path', { d: 'M-8 -18V18M6 -19V19', stroke: INK, 'stroke-width': 7 }), S('circle', { cx: 18, cy: -4, r: 3.5, fill: INK }));
        bee.classList.add('mv'); put(bee, at(path[0])[0] + r * .5, at(path[0])[1] - r * .62); bee.style.pointerEvents = 'none';
        const sign = (i, t, col, d) => { const [x, y] = at(i), g = G(S('rect', { x: -44, y: -25, width: 88, height: 50, rx: 18, fill: col }), Tx(0, 0, t, 28, '#fff'), S('path', { d: tall ? 'M-13 32h26l-13 17z' : 'M50 -13v26l17 -13z', fill: col })); g.style.pointerEvents = 'none'; put(g, tall ? x : x + d * (hw / 2 + 70) - (d > 0 ? 0 : 0), tall ? y + d * (r + 56) + (d > 0 ? 16 : 0) : y); if (d > 0) g.lastChild.remove(); return g; };
        c.svg.append(sign(path[0], '출발', GR, -1), sign(path[K - 1], '도착', OR, 1)); cells[path[K - 1]].classList.add('goal');
        cells[path[0]].classList.add('full'); c.svg.append(bee); mark();
        c.say(`${step}부터 ${step}씩, 차례로 눌러요!`);
      }
    },

    train: {
      name: '숫자 기차', bg: '#BFE6FF', levels: [['5까지', [5, 1]], ['10까지', [10, 1]], ['10씩', [10, 10]], ['100씩', [10, 100]]],
      start(c, [max, u]) {
        const { W, H } = c, tall = H > W, [a, b] = TT.fresh('train' + max + u, () => { const t = u > 1 ? rnd(3, max) : max > 5 ? rnd(6, max) : rnd(3, max), f = rnd(1, t - 1); return [f, t - f]; }, String), n = a + b;
        const p = tall ? 82 : 112, r = p * .42, cw = p * 5 + 30, ew = tall ? 118 : 190, x0 = (W - cw - ew - 10) / 2, ty = tall ? H * .1 : 20, ch = p * 2 + 24;
        const seat = (i) => [x0 + ew + 10 + 15 + p * (i % 5 + .5), ty + 12 + p * (Math.floor(i / 5) + .5)];
        c.svg.append(S('path', { d: `M0 ${ty + ch + 52}H${W}`, stroke: '#6B7A90', 'stroke-width': 8 }));
        const sign = Tx(x0 + ew / 2, ty + ch * .42, '0', tall ? 52 : 82);
        const wheel = (x) => S('circle', { cx: x, cy: ty + ch + 26, r: 22, fill: INK, stroke: '#fff', 'stroke-width': 6 });
        const train = G(S('path', { d: `M${x0} ${ty + ch}V${ty + ch * .2}q0 -14 14 -14H${x0 + ew}V${ty + ch}z`, fill: OR }), S('rect', { x: x0 + 12, y: ty + ch * .2, width: ew - 24, height: ch * .45, rx: 14, fill: '#fff' }), sign,
          S('rect', { x: x0 + ew + 10, y: ty, width: cw, height: ch, rx: 22, fill: '#fff' }), S('rect', { x: x0 + ew + 10, y: ty + ch - 8, width: cw, height: 16, rx: 8, fill: '#2A8CFF' }),
          ...Array.from({ length: max }, (_, i) => S('circle', { cx: seat(i)[0], cy: seat(i)[1], r: r + 3, fill: '#EAF3FB' })), wheel(x0 + 30), wheel(x0 + ew - 24), wheel(x0 + ew + 70), wheel(x0 + ew + cw - 50));
        train.classList.add('mv', 'slow'); c.svg.append(train);
        const eq = Tx(W / 2, ty + ch + 96, '', tall ? 62 : 72); c.svg.append(eq);
        const gy = ty + ch + (tall ? 210 : 138), ppl = [];
        let k = 0; const mark = () => { const f = ppl.find(x => !x.in); ppl.forEach(x => x.g.toggleAttribute('data-next', x === f)); };
        const group = (cnt, col, cx) => { const per = tall ? 3 : 5; for (let i = 0; i < cnt; i++) {
          const o = { g: guest(col, r, u) }, row = Math.floor(i / per), inRow = Math.min(per, cnt - row * per);
          o.g.classList.add('mv'); put(o.g, cx + (i % per - (inRow - 1) / 2) * p * .88, gy + row * p * .92); ppl.push(o);
          tap(o.g, () => {
            if (o.in) return; o.in = 1; put(o.g, ...seat(k)); k++; train.append(o.g); sign.textContent = fmt(k * u); c.num(k * u, k); mark(); c.eq(`${fmt((k - 1) * u)} + ${fmt(u)} = ${fmt(k * u)}`);
            if (k === n) { eq.textContent = `${fmt(a * u)} + ${fmt(b * u)} = ${fmt(n * u)}`; c.after(1500, () => put(train, -W * 1.4, 0)); c.done(`${fmt(a * u)}하고 ${fmt(b * u)}, 모두 ${fmt(n * u)}!`, [{ en: `${a * u} plus ${b * u} equals ${n * u}!`, ko: `${a * u} 더하기 ${b * u}, 모두 ${n * u}!` }], 2300); }
          });
          c.svg.append(o.g);
        } };
        group(a, OR, W * .26); group(b, TE, W * .74); mark();
        c.say('친구들을 기차에 태워요. 다 타면 출발!');
      }
    },

    garden: {
      name: '구구단 꽃밭', bg: '#CFEFFF', levels: Array.from({ length: 12 }, (_, i) => [String(i + 1), i + 1]),
      start(c, n) {
        const { W, H } = c, tall = H > W, eqH = tall ? 130 : 96, labH = 54, btnH = 118, cw = (W - 24) / 12, s = Math.min(cw, (H - eqH - labH - btnH) / n, tall ? 50 : 76), by = eqH + (H - eqH - labH - btnH + s * n) / 2;
        // 끝자리마다 색이 정해져 있어서 2·4·6·8·0 같은 되풀이가 눈에 보인다
        const TINT = ['#FFE84D', '#FFB3C9', '#A9DCFF', '#C6F0B8', '#FFCFA3', '#D8CBFF', '#9FE8DC', '#FFD0F0', '#D7E37D', '#FFB9A0'];
        c.svg.append(S('rect', { x: 4, y: by - s * n - 10, width: W - 8, height: s * n + labH + 18, rx: 26, fill: '#fff', opacity: .9 }));
        const eq = Tx(W / 2, eqH / 2, `${n} × ? `, tall ? 96 : 84); c.svg.append(eq); let k = 0;
        const btn = G(G(S('rect', { x: -170, y: -46, width: 340, height: 92, rx: 32, fill: OR }), Tx(0, 0, `+${n}`, 62, '#fff'))); put(btn, W / 2, H - 56); c.svg.append(btn); btn.toggleAttribute('data-next', true);
        const grow = () => {
          if (k === 12) return; k++; const x = 12 + cw * (k - .5), col = COL[(k - 1) % 5], g = G();
          for (let i = 0; i < n; i++) { const y = by - s * (i + .5), q = s * .24; g.append(...[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => S('circle', { cx: x + a * q * .8, cy: y + b * q * .8, r: q, fill: col })), S('circle', { cx: x, cy: y, r: q * .72, fill: '#FFE84D' })); }
          g.setAttribute('class', 'hopp');
          const p = n * k; c.svg.append(g, S('rect', { x: x - cw / 2 + 2, y: by + 6, width: cw - 4, height: labH - 6, rx: 12, fill: TINT[p % 10] }), Tx(x, by + 6 + (labH - 6) / 2, p, Math.min(cw * (p > 99 ? .5 : .62), 42)));
          eq.textContent = `${n} × ${k} = ${p}`; c.num(p, k, { en: `${n} times ${k} is ${p}`, ko: `${n} 곱하기 ${k}, ${p}` }); poke(btn, 'hopp');
          if (k === 12) { btn.remove(); c.done(`${n}단을 12까지 다 심었어요`, [{ en: `${n} times 12 is ${n * 12}!`, ko: `${n} 곱하기 12는 ${n * 12}!` }], 2600); }
        };
        tap(btn, grow); c.say(`+${n}을 눌러서 꽃을 심어요!`);
      }
    },

    rocket: {
      name: '로켓 나눠 타기', bg: '#B3A5F7', levels: [['5명', [2, 5, 1]], ['9명', [6, 9, 1]], ['10씩', [3, 9, 10]], ['100씩', [3, 9, 100]]],
      start(c, [lo, hi, u]) {
        const { W, H } = c, tall = H > W, n = TT.fresh('rocket' + lo + '-' + u, () => rnd(lo, hi), String);
        const p = tall ? 62 : 66, r = p * .43, rw = p * 3 + 34, rh = p * 3 + 60, top = tall ? 130 : 78, cnt = [0, 0], signs = [], rk = [], ppl = [];
        let left = n;
        const X = [W * (tall ? .26 : .3), W * (tall ? .74 : .7)], C = [OR, TE];
        X.forEach((x, s) => {
          const sg = Tx(0, tall ? -34 : -28, '0', 60, '#fff'); signs.push(sg);
          const g = G(G(S('path', { d: `M${-rw / 2} ${rh}V20Q${-rw / 2} -46 0 -${tall ? 118 : 74}Q${rw / 2} -46 ${rw / 2} 20V${rh}z`, fill: C[s] }), S('rect', { x: -rw / 2 + 12, y: 6, width: rw - 24, height: p * 3 + 12, rx: 20, fill: '#fff', opacity: .92 }), S('path', { d: `M${-rw / 2} ${rh - 60}l-34 74h34zM${rw / 2} ${rh - 60}l34 74h-34z`, fill: C[s] }), S('path', { class: 'fire', d: `M-34 ${rh}Q0 ${rh + 110} 34 ${rh}z`, fill: '#FFC21A' }), sg));
          g.classList.add('mv', 'slow'); put(g, x, top); rk.push(g); c.svg.append(g); g.toggleAttribute('data-next', true);
          tap(g, () => {
            if (!left) return; const o = ppl[n - left], i = cnt[s]++; left--;
            put(o, (i % 3 - 1) * p, 12 + p * (Math.floor(i / 3) + .5)); g.append(o); sg.textContent = fmt(cnt[s] * u); poke(g, 'hopp'); c.num(cnt[s] * u, cnt[s]); c.eq(`${fmt(cnt[0] * u)} + ${fmt(cnt[1] * u)} = ${fmt((cnt[0] + cnt[1]) * u)}`);
            if (!left) { rk.forEach(x => x.removeAttribute('data-next')); c.svg.append(go); }
          });
        });
        for (let i = 0; i < n; i++) { const o = guest(AM, r, u); o.classList.add('mv'); const per = tall ? 5 : 9; put(o, W / 2 + (i % per - (Math.min(per, n - Math.floor(i / per) * per) - 1) / 2) * p, H - (tall ? 130 : 46) + Math.floor(i / per) * p); ppl.push(o); c.svg.append(o); }
        const go = G(G(S('rect', { x: -110, y: -44, width: 220, height: 88, rx: 30, fill: '#FFE84D' }), Tx(0, 0, '발사!', 44))); put(go, W / 2, H - 60); go.toggleAttribute('data-next', true);
        tap(go, () => {
          if (go.dataset.off) return; go.dataset.off = 1; go.remove(); const [a, b] = cnt;
          rk.forEach((g, i) => { g.classList.add('lit'); c.after(300 + i * 120, () => put(g, X[i], -H * 1.2)); });
          c.done(`${fmt(n * u)}${bat(n * u) ? '은' : '는'} ${fmt(a * u)}하고 ${fmt(b * u)}`, [{ en: `${a * u} plus ${b * u} equals ${n * u}! Blast off!`, ko: `${a * u} 더하기 ${b * u}는 ${n * u}! 발사!` }], 1900);
        });
        c.say(`${n}명을 로켓 두 대에 마음대로 나눠 태워요!`);
      }
    },

    slide: {
      name: '사다리와 미끄럼틀', bg: '#C4EBFF', levels: [['10칸', [10, 1]], ['20칸', [20, 1]], ['30칸', [30, 1]], ['10씩', [20, 10]], ['100씩', [10, 100]]],
      start(c, [N, u]) {
        const { W, H } = c, tall = H > W, cols = tall ? 5 : 10, rows = N / cols, dock = tall ? 170 : 128;
        const s = Math.min((W - 24) / cols, (H - dock - 10) / rows, tall ? 118 : 150), ox = (W - s * cols) / 2, oy = 6 + (H - dock - s * rows) / 2;
        const at = (n) => [ox + s * ((n - 1) % cols + .5), oy + s * (rows - 1 - Math.floor((n - 1) / cols) + .5)];
        const up = N === 30 ? (tall ? { 2: 12, 14: 24 } : { 3: 13, 15: 25 }) : N === 20 ? (tall ? { 2: 12, 8: 18 } : { 4: 14, 8: 18 }) : {}, dn = N === 30 ? (tall ? { 20: 10, 28: 18 } : { 18: 8, 29: 19 }) : N === 20 ? (tall ? { 15: 5 } : { 16: 6 }) : {};
        const foot = (n) => { const [x, y] = at(n); return N > 10 ? [x + s * .2, y + s * .17] : [x, y]; };
        const cells = [null]; let pos = 1, left = 0, busy = false;
        const PAL = ['#fff', '#FFF6CF', '#E3F6FF', '#FFE6EF', '#EFE8FF'];
        for (let n = 1; n <= N; n++) {
          const g = G(G(S('rect', { x: -s / 2 + 3, y: -s / 2 + 3, width: s - 6, height: s - 6, rx: s * .2, fill: n === N ? '#FFE84D' : PAL[n % 5], class: 'cell' }), Tx(N > 10 ? -s * .15 : 0, N > 10 ? -s * .19 : 0, fmt(n * u), s * (n * u >= 1000 ? .33 : n * u >= 100 ? (N > 10 ? .37 : .47) : N > 10 ? .49 : .6))));
          put(g, ...at(n)); c.svg.append(g); cells.push(g);
          tap(g, () => {
            if (busy) return;
            if (!left) { poke(dice, 'hopp'); return; }
            if (n !== pos + 1) { poke(g, 'shake'); c.oops(); return; }
            pos = n; left--; put(me, ...foot(n)); c.num(n * u, n); c.eq(`${fmt((n - 1) * u)} + ${fmt(u)} = ${fmt(n * u)}`); dn2.textContent = left || '?';
            if (n === N) { cells.forEach(x => x && x.removeAttribute('data-next')); return c.done(`${fmt(N * u)}까지 도착했어요`, [{ en: `${N * u}! You made it!`, ko: `${N * u} 도착!` }]); }
            const j = !left && (up[n] || dn[n]);
            if (j) { busy = true; mark(); c.after(650, () => { speak([up[n] ? '사다리 타고 위로!' : '미끄럼틀 슝!']); pos = j; put(me, ...foot(j)); c.after(800, () => { busy = false; speak([j * u]); mark(); }); }); }
            mark();
          });
        }
        const link = (o, f) => Object.entries(o).forEach(([a, b]) => f(foot(+a), foot(b)));
        link(up, ([x, y], [X, Y]) => { const L = Math.hypot(X - x, Y - y), nx = -(Y - y) / L * s * .13, ny = (X - x) / L * s * .13, k = Math.round(L / (s * .27)); let d = `M${x + nx} ${y + ny}L${X + nx} ${Y + ny}M${x - nx} ${y - ny}L${X - nx} ${Y - ny}`; for (let i = 1; i < k; i++) { const t = i / k, px = x + (X - x) * t, py = y + (Y - y) * t; d += `M${px + nx} ${py + ny}L${px - nx} ${py - ny}`; } c.svg.append(S('path', { d, class: 'deco', stroke: '#B8651B', 'stroke-width': s * .065 })); });
        link(dn, ([x, y], [X, Y]) => { const m = (y + Y) / 2, d = `M${x} ${y}C${x + s * .22} ${m} ${X - s * .3} ${m} ${X} ${Y}`; c.svg.append(S('path', { d, class: 'deco', stroke: '#2A8CFF', 'stroke-width': s * .26 }), S('path', { d, class: 'deco', stroke: '#9AD0FF', 'stroke-width': s * .12 })); });
        const me = guest(OR, s * .24); me.classList.add('mv'); me.style.pointerEvents = 'none'; put(me, ...foot(1)); c.svg.append(me);
        const dn2 = Tx(0, 0, '?', 76), dice = G(G(S('rect', { x: -52, y: -52, width: 104, height: 104, rx: 26, fill: '#fff', stroke: OR, 'stroke-width': 8 }), dn2)); put(dice, W / 2, H - 62); c.svg.append(dice);
        const mark = () => { cells.forEach((x, i) => x && x.toggleAttribute('data-next', !busy && left > 0 && i === pos + 1)); dice.toggleAttribute('data-next', !busy && !left); };
        tap(dice, () => { if (left || busy || pos === N) return; left = Math.min(rnd(1, 3), N - pos); dn2.textContent = left; poke(dice, 'hopp'); speak([{ en: `${left} ${left > 1 ? 'steps' : 'step'}!`, ko: `${left}칸 가요!` }]); mark(); });
        mark(); c.say('주사위를 누르고, 나온 수만큼 한 칸씩 눌러요!');
      }
    },

    dots: {
      name: '점 잇기', bg: '#FFD0E0', levels: STEPS,
      start(c, step) {
        const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, r = i % 2 ? 25 : 50; return [50 + Math.cos(a) * r, 53 + Math.sin(a) * r]; });
        const ART = [['별', star, '#FFC21A', 54], ['집', [[50, 5], [92, 42], [92, 95], [62, 95], [62, 68], [38, 68], [38, 95], [8, 95], [8, 42]], OR, 46], ['로켓', [[50, 2], [70, 26], [70, 58], [92, 90], [62, 80], [50, 99], [38, 80], [8, 90], [30, 58], [30, 26]], '#2A8CFF', 42],
          ['물고기', [[4, 50], [28, 22], [58, 20], [76, 39], [97, 18], [97, 82], [76, 61], [58, 80], [28, 78]], TE, 48, 34], ['하트', [[50, 28], [68, 8], [92, 16], [95, 44], [76, 70], [50, 95], [24, 70], [5, 44], [8, 16], [32, 8]], '#FF5D8F', 46], ['왕관', [[8, 90], [5, 25], [28, 52], [50, 8], [72, 52], [95, 25], [92, 90]], AM, 70],
          ['나무', [[50, 2], [90, 70], [63, 70], [63, 96], [37, 96], [37, 70], [10, 70]], GR, 50], ['보석', [[25, 10], [50, 10], [75, 10], [97, 38], [73, 66], [50, 95], [27, 66], [3, 38]], VI, 40], ['돛단배', [[4, 62], [42, 62], [42, 5], [88, 48], [62, 62], [96, 62], [78, 94], [22, 94]], '#2A8CFF', 77],
          ['숫자 1', [[28, 24], [48, 4], [70, 4], [70, 40], [70, 74], [92, 74], [92, 96], [14, 96], [14, 74], [42, 74], [42, 38]], OR, 30, 57], ['숫자 7', [[10, 8], [50, 8], [90, 8], [90, 30], [71, 62], [52, 95], [26, 95], [43, 62], [60, 30], [10, 30]], TE, 19]];
        const k = TT.fresh('dots', () => rnd(0, ART.length - 1), String), base = c.random && [1, 10, 100].includes(step) ? step * rnd(0, 9) : 0;
        const [name, raw, col, fy, fx = 50] = ART[k], { W, H } = c, sz = Math.min(W - 130, H - 112), ox = (W - sz) / 2, oy = (H - sz) / 2, P = raw.map(([x, y]) => [ox + x * sz / 100, oy + y * sz / 100]);
        const shape = S('polygon', { points: P.map(p => p.join()).join(' '), fill: col, class: 'reveal' }), line = S('polyline', { points: P[0].join(), class: 'inkline' });
        const face = G(...[-1, 1].flatMap(d => [S('circle', { cx: d * 26, cy: 0, r: 17, fill: '#fff' }), S('circle', { cx: d * 26 + 3, cy: 0, r: 8, fill: INK })]), S('path', { d: 'M-20 26Q0 48 20 26', fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' })); face.setAttribute('class', 'reveal');
        face.setAttribute('transform', `translate(${ox + fx * sz / 100},${oy + fy * sz / 100})`);
        c.svg.append(shape, line, face); let i = 0; const ds = [];
        const mark = () => ds.forEach((g, j) => g.toggleAttribute('data-next', j === i + 1));
        P.forEach((p, j) => {
          const v = base + (j + 1) * step, g = G(G(S('circle', { r: 48, fill: 'transparent' }), S('circle', { r: 42, class: 'dot' }), Tx(0, 0, fmt(v), v >= 1000 ? 30 : v >= 100 ? 40 : 52)));
          put(g, ...p); ds.push(g); c.svg.append(g);
          tap(g, () => {
            if (j <= i) return; if (j !== i + 1) { poke(g, 'shake'); return c.oops(); }
            i = j; g.classList.add('full'); line.setAttribute('points', P.slice(0, j + 1).map(q => q.join()).join(' ')); c.num(v, j + 1); mark(); c.eq(base ? fmt(v) : `${fmt(step)} × ${j + 1} = ${fmt(v)}`);
            if (i === P.length - 1) { line.setAttribute('points', [...P, P[0]].map(q => q.join()).join(' ')); c.svg.classList.add('shown'); c.done(`${name}${/[1가-힣]$/.test(name) && (name.endsWith('1') || (name.charCodeAt(name.length - 1) - 44032) % 28) && !name.endsWith('7') ? '이' : '가'} 나타났어요!`, [v, name + '!'], 1900); }
          });
        });
        ds[0].classList.add('full'); mark(); c.say(`${base + step}부터 ${step}씩, 점을 이어요!`);
      }
    },

    bridge: {
      name: '열 칸 다리', bg: '#D3F1FF', levels: [['10', 1], ['100', 10], ['1,000', 100]],
      start(c, u) {
        const { W, H } = c, tall = H > W, p = tall ? 86 : 128, bw = p * 5, x0 = (W - bw) / 2, y0 = H / 2 - p + 20, have = TT.fresh('bridge' + u, () => rnd(5, 9), String);
        c.svg.append(S('rect', { x: 0, y: y0 + p * .5, width: W, height: H, fill: '#5BB8F0' }), S('path', { d: `M0 ${y0 + p * 2.5}q30 -22 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0`, fill: 'none', stroke: '#fff', 'stroke-width': 7, opacity: .6 }),
          S('path', { d: `M0 ${y0 - 14}H${x0}V${H}H0zM${W} ${y0 - 14}H${x0 + bw}V${H}H${W}z`, fill: '#3CC777' }));
        const xy = (i) => [x0 + p * (i % 5 + .5), y0 + p * (Math.floor(i / 5) + .5)], slots = []; let n = have;
        const cnt = Tx(W / 2, y0 - (tall ? 150 : 66), fmt(have * u), 116); c.svg.append(cnt);
        const mark = () => { const f = slots.findIndex(s => !s.full); slots.forEach((s, i) => s.g.toggleAttribute('data-next', i === f)); };
        for (let i = 0; i < 10; i++) {
          const s = { full: i < have }, g = s.g = G(G(S('rect', { x: -p / 2 + 4, y: -p / 2 + 4, width: p - 8, height: p - 8, rx: 16, class: 'plank' }), Tx(0, 0, u > 1 ? u : '', p * (u >= 100 ? .46 : .58), '#fff')));
          if (s.full) g.classList.add('full'); put(g, ...xy(i)); slots.push(s); c.svg.append(g);
          tap(g, () => {
            if (s.full) return; s.full = true; n++; g.classList.add('full', 'new'); poke(g, 'hopp'); cnt.textContent = fmt(n * u); c.num(n * u, n); mark(); c.eq(`${fmt((n - 1) * u)} + ${fmt(u)} = ${fmt(n * u)}`);
            if (n === 10) { c.after(1100, () => put(car, W + 160, y0 + p)); c.done(`${fmt(have * u)}하고 ${fmt((10 - have) * u)}, 그러면 ${fmt(10 * u)}!`, [{ en: `${have * u} plus ${(10 - have) * u} equals ${10 * u}!`, ko: `${have * u} 더하기 ${(10 - have) * u}은 ${10 * u}!` }], 2500); }
          });
        }
        const cs = tall ? .62 : 1, car = G(G(S('path', { d: 'M-66 18V-8q0 -12 14 -12h18l16 -26h36l18 26h14q16 0 16 14v24z', fill: OR }), S('path', { d: 'M-22 -20l10 -17h24l12 17z', fill: '#DDF3FF' }), S('circle', { cx: -34, cy: 20, r: 16, fill: INK }), S('circle', { cx: 36, cy: 20, r: 16, fill: INK }), S('circle', { cx: 50, cy: -8, r: 5, fill: '#FFE84D' })));
        car.style.pointerEvents = 'none'; car.classList.add('mv', 'slow'); car.firstChild.setAttribute('transform', `scale(${cs})`); put(car, x0 / 2, y0 - 14 - 34 * cs); c.svg.append(car);
        mark(); c.say('다리에 구멍이 났어요! 빈칸을 눌러서 채워 줘요!');
      }
    },

    lift: {
      name: '높이높이 엘리베이터', bg: '#D6EAFF', levels: [['10층', [1, 10, 1]], ['100층', [96, 104, 1]], ['400층', [396, 404, 1]], ['1,000층', [996, 1003, 1]], ['10층씩', [250, 340, 10]], ['100층씩', [300, 1000, 100]]],
      start(c, [lo, hi, st]) {
        const { W, H } = c, tall = H > W, k = Math.round((hi - lo) / st); let cur = lo + st * rnd(0, Math.floor(k * .3)), goal = lo + st * rnd(Math.ceil(k * .7), k), over = false;
        const fh = H / 5, bw = tall ? 350 : 460, bx = tall ? 20 : W * .12; let base = cur;
        const tower = G(); tower.classList.add('mv'); tower.style.pointerEvents = 'none'; c.svg.style.overflow = 'hidden';
        for (let i = -3; i <= k + 4; i++) { const f = lo + i * st; if (f < 1) continue; const y = H / 2 - ((f - base) / st) * fh, isG = f === goal;
          tower.append(S('rect', { x: bx, y: y - fh / 2 + 3, width: bw, height: fh - 6, rx: 12, fill: isG ? '#FFE84D' : '#fff' }), Tx(bx + bw * .24, y, fmt(f), tall ? 60 : f >= 1000 ? 74 : 84)); if (isG) { const g = guest(VI, Math.min(fh * .27, bw * .1)); g.setAttribute('transform', `translate(${bx + bw * .54},${y})`); tower.append(g); } }
        c.svg.append(tower);
        const cab = G(S('rect', { x: bx + bw * .66, y: H / 2 - fh / 2 + 6, width: bw * .3, height: fh - 12, rx: 14, fill: OR }), S('path', { d: `M${bx + bw * .81} ${H / 2 - fh / 2 + 6}V${H / 2 + fh / 2 - 6}`, stroke: '#fff', 'stroke-width': 5 })); c.svg.append(cab);
        const px = tall ? W - 112 : W * .74, bigSize = () => tall ? (cur >= 1000 ? 68 : 92) : cur >= 1000 ? 112 : 146, big = Tx(px, H / 2, fmt(cur), bigSize()); c.svg.append(big);
        const btn = (d) => { const g = G(G(S('circle', { r: 72, fill: '#fff' }), S('path', { d: d > 0 ? 'M0 -34L36 22H-36z' : 'M0 34L36 -22H-36z', fill: d > 0 ? GR : TE, 'stroke-linejoin': 'round', stroke: d > 0 ? GR : TE, 'stroke-width': 10 }))); put(g, px, H / 2 - d * (tall ? 170 : 172)); c.svg.append(g);
          tap(g, () => { const t = cur + d * st; if (over || t < 1 || t > hi + 3 * st) return; c.eq(`${fmt(cur)} ${d > 0 ? '+' : '−'} ${fmt(st)} = ${fmt(t)}`); cur = t; big.textContent = fmt(cur); big.setAttribute('font-size', bigSize()); big.setAttribute('y', H / 2 + bigSize() * .35); put(tower, 0, ((cur - base) / st) * fh); c.num(cur, Math.abs(cur - lo) / st % 10 + 1); poke(g, 'hopp'); mark();
            if (cur === goal) { over = true; mark(); c.done(`${fmt(goal)}층에 도착했어요`, [{ en: `Floor ${goal}! We are here!`, ko: `${goal}층 도착!` }]); } }); return g; };
        const U = btn(1), D = btn(-1), mark = () => { U.toggleAttribute('data-next', !over && cur < goal); D.toggleAttribute('data-next', !over && cur > goal); };
        mark(); c.say(`친구가 ${goal}층에서 기다려요. 데리러 가요!`);
      }
    },

    blocks: {
      name: '블록 놀이터', bg: '#FFD9C2', levels: [['처음부터', 0]],
      start(c) {
        const { W, H } = c, tall = H > W, U = [10000, 1000, 100, 10, 1], C = [GR, VI, OR, AM, TE], v = [0, 0, 0, 0, 0], cw = Math.min(W / 5, 196), x0 = (W - cw * 5) / 2, by = H - 128, top = tall ? 160 : 118, bh = Math.min(62, (by - top) / 10), stacks = []; let lock = false;
        const total = Tx(W / 2, tall ? 74 : 54, '0', tall ? 138 : 112); tap(total, () => speak([sum()])); c.svg.append(total);
        const sum = () => v.reduce((s, n, i) => s + n * U[i], 0);
        const draw = (i, pop) => { const g = stacks[i]; g.replaceChildren(S('rect', { x: -cw / 2 + 6, y: -bh * 10, width: cw - 12, height: bh * 10, fill: '#fff', opacity: .55, rx: 18 })); for (let n = 0; n < v[i]; n++) { const b = G(S('rect', { x: -cw / 2 + 14, y: -bh * (n + 1) + 2, width: cw - 28, height: bh - 4, rx: 10, fill: C[i] }), Tx(0, -bh * (n + .5), fmt(U[i]), Math.min(42, bh * .86, cw / (fmt(U[i]).length * .8)), C[i] === AM ? INK : '#fff')); if (pop && n === v[i] - 1) b.setAttribute('class', 'hopp'); g.append(b); } };
        const add = (i) => { if (lock || (i === 0 && v[0] === 10)) return; v[i]++; draw(i, true); total.textContent = fmt(sum()); c.num(sum(), v[i]); c.eq(`${fmt(sum() - U[i])} + ${fmt(U[i])} = ${fmt(sum())}`); settle(i); };
        const settle = (i) => { if (v[i] < 10) return; lock = true;
          if (i === 0) return c.done('와! 100,000을 만들었어요', [100000]); stacks[i].classList.add('merge'); c.after(900, () => { stacks[i].classList.remove('merge'); v[i] = 0; v[i - 1]++; draw(i); draw(i - 1, true); lock = false; TT.playOk(); speak([{ en: `Ten ${U[i] === 1 ? 'ones' : U[i] + 's'} make ${U[i - 1]}!`, ko: `찰칵! ${U[i]} 열 개가 ${U[i - 1]}!` }]); if (v[i - 1] === 10) settle(i - 1); else c.sticker(); }); };
        U.forEach((u, i) => {
          const x = x0 + cw * (i + .5), g = G(); put(g, x, by); stacks.push(g); c.svg.append(g); draw(i);
          tap(g, () => { if (lock || !v[i]) return; v[i]--; draw(i); total.textContent = fmt(sum()); c.num(sum(), v[i] + 1); c.eq(`${fmt(sum() + U[i])} − ${fmt(U[i])} = ${fmt(sum())}`); });
          const b = G(G(S('rect', { x: -cw / 2 + 8, y: -46, width: cw - 16, height: 92, rx: 28, fill: C[i] }), Tx(0, 0, fmt(u), Math.min(64, cw / (fmt(u).length * .66)), C[i] === AM ? INK : '#fff'))); put(b, x, H - 60); c.svg.append(b); tap(b, () => { add(i); poke(b, 'hopp'); }); b.dataset.add = u;
        });
        c.say('블록을 마음대로 쌓아요. 열 개가 모이면 변신해요!');
      }
    }
  };
  const CARD = { garden: '#D9F2B4', train: '#BFE6FF', hive: '#FFE58A', slide: '#C4EFCB', dots: '#FFD0E0', bridge: '#B9E9E3', rocket: '#CFC4FF', lift: '#DCE6F2', blocks: '#FFD9C2' };
  const ORDER = ['garden', 'blocks', 'hive', 'dots', 'train', 'slide', 'bridge', 'rocket', 'lift'];
  // 순서는 매번 무작위. 최근에 한 놀이는 피하고, 작은 수가 조금 더 자주 나온다
  const EASY = { garden: [0, 1, 2, 4, 9], blocks: [0], hive: [0, 1, 2, 4, 9], dots: [0, 1, 2, 4, 9], train: [0, 0, 1], slide: [0, 1], bridge: [0], rocket: [0, 0, 1], lift: [0, 1] };
  const anyLevel = (k) => TT.fresh('lv-' + k, () => Math.random() < .6 ? pick(EASY[k]) : rnd(0, GAMES[k].levels.length - 1), String);
  let recent = []; try { recent = JSON.parse(store.get('tk_recent') || '[]'); } catch {} if (!Array.isArray(recent)) recent = [];
  const newToday = () => { const k = pick(ORDER.filter(x => !recent.slice(-5).includes(x))); recent = [...recent, k].slice(-5); store.set('tk_recent', JSON.stringify(recent)); return k; };
  let today = newToday();
  let stickers = parseInt(store.get('tk_town') || '0', 10) || 0;

  // ---- 놀이마다 다른 풍경 (1200x800, 아래쪽 기준으로 채움) ----
  const cloud = (x, y, s = 1, o = .9) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#fff" d="M-70 24a26 26 0 018-51 40 40 0 0174-13 30 30 0 0142 28 19 19 0 01-6 36z"/>`;
  const hill = (y, a, f) => `<path fill="${f}" d="M-20 820V${y}Q180 ${y - a} 420 ${y - a * .3}T860 ${y - a * .5}T1220 ${y - a * .2}V820z"/>`;
  const flower = (x, y, f, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v34" stroke="#2F9E5B" stroke-width="6" stroke-linecap="round"/><g fill="${f}"><circle cx="-10" r="9"/><circle cx="10" r="9"/><circle cy="-10" r="9"/><circle cy="10" r="9"/></g><circle r="7" fill="#FFE84D"/></g>`;
  const tree = (x, y, s = 1, f = '#3DB56C') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-10" width="18" height="60" rx="6" fill="#A9682F"/><circle cy="-50" r="52" fill="${f}"/><circle cx="-14" cy="-52" r="5" fill="#14171F"/><circle cx="14" cy="-52" r="5" fill="#14171F"/><path d="M-10 -36q10 10 20 0" stroke="#14171F" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="74" fill="#FFF3B0"/><circle cx="${x}" cy="${y}" r="52" fill="#FFD84A"/><g fill="#14171F"><circle cx="${x - 15}" cy="${y - 5}" r="5"/><circle cx="${x + 15}" cy="${y - 5}" r="5"/></g><path d="M${x - 14} ${y + 10}q14 14 28 0" stroke="#14171F" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const spark = (x, y, r, f = '#fff') => `<path fill="${f}" d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}z"/>`;
  const SCENE = {
    garden: () => sun(690, 92) + cloud(170, 130, .8) + cloud(1020, 130, .8) + hill(600, 90, '#C9EBC0') + hill(700, 60, '#A9DF9F') + tree(40, 640, 1) + tree(1160, 640, 1),
    hive: () => sun(690, 92) + cloud(170, 110) + cloud(1020, 130, .8, .7) + hill(610, 90, '#D9EE9A') + hill(700, 70, '#B5DF7C') + tree(70, 650, 1.1) + tree(1140, 670, .9) + [[180, 730, '#FF7FAE'], [300, 760, '#fff'], [880, 750, '#FF7FAE'], [1010, 730, '#fff'], [1080, 765, '#C8B6FF'], [60, 765, '#C8B6FF']].map(f => flower(...f)).join(''),
    train: () => sun(690, 92) + cloud(150, 120) + cloud(1010, 130, .8, .8) + hill(480, 120, '#C9EBC0') + hill(590, 80, '#A9DF9F') + tree(60, 540, .9) + tree(1150, 560, 1) + '<path d="M-20 660H1220V820H-20z" fill="#F4DDB5"/><path d="M-20 660H1220v14H-20z" fill="#E0BE86"/>',
    slide: () => sun(690, 92) + cloud(170, 130, .8) + cloud(1040, 120) + hill(560, 80, '#A9E2A6') + hill(690, 60, '#8AD48F') + tree(50, 620, 1) + tree(1150, 610, 1.1, '#54BF7B') + flower(150, 750, '#FF7FAE') + flower(1050, 755, '#fff') + flower(240, 770, '#FFB347'),
    dots: () => '<g fill="none" stroke-width="34" opacity=".55"><path d="M60 820a540 540 0 011080 0" stroke="#FF8FB4"/><path d="M94 820a506 506 0 011012 0" stroke="#FFD27A"/><path d="M128 820a472 472 0 01944 0" stroke="#FFF1A3"/><path d="M162 820a438 438 0 01876 0" stroke="#A8E6C1"/><path d="M196 820a404 404 0 01808 0" stroke="#A9D8FF"/></g>' + cloud(130, 720, 1.9, 1) + cloud(1060, 730, 2, 1) + cloud(160, 120, .8) + cloud(1040, 140, .9) + spark(330, 90, 22, '#FFE84D') + spark(860, 70, 18) + spark(70, 330, 18) + spark(1140, 370, 22, '#FFE84D'),
    bridge: () => sun(690, 92) + cloud(180, 110) + cloud(1000, 120, .8, .8) + '<path d="M-20 520L190 250l170 200 130-130 240 200 190-230 320 300v260H-20z" fill="#A5DCD0"/><path d="M190 250l50 60-50 24-46-26zM920 290l46 52-46 22-42-24z" fill="#fff"/>',
    rocket: () => '<g fill="#fff">' + [[90, 80], [240, 190], [420, 60], [610, 130], [790, 50], [960, 170], [1120, 330], [60, 380], [330, 330], [1010, 480], [560, 300], [150, 560]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + i % 3 * 2}"/>`).join('') + '</g>' + spark(330, 110, 24, '#FFE84D') + spark(880, 270, 22, '#FFE84D') + spark(80, 250, 18) + '<circle cx="1090" cy="120" r="62" fill="#FFB88A"/><ellipse cx="1090" cy="122" rx="104" ry="20" fill="none" stroke="#FFE3B8" stroke-width="13"/><circle cx="1072" cy="108" r="5"/><circle cx="1104" cy="108" r="5"/><path d="M1078 128q10 10 20 0" stroke="#14171F" stroke-width="4" fill="none"/>' + hill(720, 60, '#E9E2FF') + '<g fill="#CFC3F5"><ellipse cx="170" cy="750" rx="52" ry="14"/><ellipse cx="1000" cy="756" rx="64" ry="16"/><ellipse cx="620" cy="778" rx="40" ry="10"/></g>',
    lift: () => cloud(190, 120) + cloud(980, 90, 1.1) + sun(690, 92) + [[0, 430, 120, '#B7CBE6'], [130, 330, 110, '#C9D8EE'], [250, 480, 130, '#B7CBE6'], [820, 400, 120, '#C9D8EE'], [950, 300, 120, '#B7CBE6'], [1080, 450, 140, '#C9D8EE']].map(([x, y, w, f]) => `<rect x="${x}" y="${y}" width="${w}" height="500" rx="12" fill="${f}"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${x + 20 + i % 2 * (w - 64)}" y="${y + 26 + Math.floor(i / 2) * 62}" width="24" height="32" rx="5" fill="#FFF6C9"/>`).join('')).join('') + hill(740, 40, '#A9DF9F'),
    blocks: () => '<g fill="#FFE9DC">' + Array.from({ length: 28 }, (_, i) => `<circle cx="${60 + i % 7 * 180}" cy="${70 + Math.floor(i / 7) * 150 + i % 2 * 60}" r="14"/>`).join('') + '</g><path d="M-20 660H1220V820H-20z" fill="#F0B98F"/><path d="M-20 660H1220v12H-20z" fill="#fff"/><g transform="translate(90 600)"><circle cx="-34" cy="-86" r="20" fill="#B8794A"/><circle cx="34" cy="-86" r="20" fill="#B8794A"/><circle cy="-50" r="52" fill="#C98A58"/><ellipse cy="34" rx="56" ry="50" fill="#C98A58"/><ellipse cy="-36" rx="22" ry="16" fill="#F6DDC4"/><circle cx="-18" cy="-60" r="6"/><circle cx="18" cy="-60" r="6"/><circle cy="-42" r="6"/></g><g transform="translate(1110 640)"><circle r="54" fill="#5BB8F0"/><path d="M-54 0a54 54 0 01108 0q-54 30-108 0z" fill="#FFE84D"/></g>'
  };

  // ---- 화면 ----
  const view = (id, html) => { const s = document.createElement('section'); s.className = 'view'; s.id = 'view-' + id; s.innerHTML = html; $('view-map').before(s); };
  view('park', '<div class="town" id="town"></div><div class="park-grid" id="parkGrid"></div>');
  view('toy', '<div class="toy-bar"><button type="button" class="toy-say" id="toySay" aria-label="다시 듣기"><span class="mascot-avatar" id="toyFace"></span><span class="bubble" id="toyText" aria-live="polite"></span></button><div class="toy-levels" id="toyLevels"></div></div><div class="toy-stage" id="toyStage"></div>');

  const sky = S('svg', { class: 'bg-layer sc-toy', viewBox: '0 0 1200 800', preserveAspectRatio: 'xMidYMax slice' }); document.querySelector('.bg-scene').append(sky);

  let on = null, lvl = 0, random = true, timers = [], run = 0, guided = false, sayParts = [], misses = 0;
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; run++; if (speech) speech.cancel(); };
  const leave = () => { clearAll(); on = null; document.body.style.removeProperty('--bg'); $('toyStage').innerHTML = ''; };

  function town() {
    const items = Array.from({ length: Math.min(stickers, 36) }, (_, i) => { const x = 40 + (i * 137) % 920, y = 118 + (i * 53) % 46, s = .75 + (y - 118) / 90, k = i % 5, col = COL[i % 5];
      const art = k === 0 ? `<path d="M-20 0v-28l20-18 20 18V0z" fill="${col}"/><path d="M-6 0v-15H6V0z" fill="#fff"/>` : k === 2 ? `<path d="M-4 0v-18h8V0z" fill="#9A5B24"/><circle cy="-32" r="20" fill="#1E9E57"/>` : k === 4 ? `<path d="M-15 0v-20a15 15 0 0130 0V0z" fill="${col}"/><circle cx="-5" cy="-20" r="4.500" fill="#fff"/><circle cx="6" cy="-20" r="4.500" fill="#fff"/><circle cx="-4" cy="-20" r="2" fill="#14171F"/><circle cx="7" cy="-20" r="2" fill="#14171F"/>` : `<path d="M0 0v-18" stroke="#1E9E57" stroke-width="4"/><circle cy="-24" r="10" fill="${col}"/><circle cy="-24" r="4" fill="#FFE84D"/>`;
      return [y, `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
    $('town').innerHTML = `<svg viewBox="0 0 1000 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 180V92Q240 40 520 84T1000 70V180z" fill="#8ADFA6"/><path d="M0 180v-60Q300 84 600 116T1000 104v76z" fill="#5FD08A"/>${items}</svg><b>내 마을</b>`;
  }
  // 놀이 고르기 그림
  const pic = {
    garden: '<g fill="#FF511C"><circle cx="20" cy="22" r="9"/><circle cx="20" cy="46" r="9"/><circle cx="20" cy="70" r="9"/></g><g fill="#3D9E99"><circle cx="44" cy="22" r="9"/><circle cx="44" cy="46" r="9"/><circle cx="44" cy="70" r="9"/></g><g fill="#F59E0B"><circle cx="68" cy="22" r="9"/><circle cx="68" cy="46" r="9"/><circle cx="68" cy="70" r="9"/></g><path d="M84 46h14M91 39v14" stroke="#14171F" stroke-width="5" stroke-linecap="round"/>',
    train: '<path d="M8 62V34h28v28zM40 62V24h52v38z" fill="#FF511C"/><path d="M46 30h40v20H46z" fill="#fff"/><circle cx="56" cy="40" r="7" fill="#F59E0B"/><circle cx="75" cy="40" r="7" fill="#3D9E99"/><circle cx="22" cy="66" r="8"/><circle cx="54" cy="66" r="8"/><circle cx="80" cy="66" r="8"/>',
    hive: '<g stroke="#fff" stroke-width="3"><path d="M30 12l17 10v19L30 51 13 41V22z" fill="#F59E0B"/><path d="M66 12l17 10v19L66 51 49 41V22z" fill="#FFC21A"/><path d="M48 43l17 10v19L48 82 31 72V53z" fill="#F59E0B"/></g><text x="30" y="39" class="t">2</text><text x="66" y="39" class="t">4</text><text x="48" y="70" class="t">6</text>',
    slide: '<path d="M20 80V16M38 80V16M20 30h18M20 46h18M20 62h18" stroke="#B8651B" stroke-width="6" fill="none"/><path d="M38 18C62 20 58 76 92 76" stroke="#2A8CFF" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="62" cy="38" r="11" fill="#FF511C"/>',
    dots: '<path d="M50 10l12 27 28 3-21 20 6 28-25-15-25 15 6-28L10 40l28-3z" fill="#fff" stroke="#14171F" stroke-width="4" stroke-dasharray="7 6"/><g fill="#FF5D8F"><circle cx="50" cy="10" r="8"/><circle cx="90" cy="40" r="8"/><circle cx="75" cy="88" r="8"/><circle cx="25" cy="88" r="8"/><circle cx="10" cy="40" r="8"/></g>',
    bridge: '<path d="M0 50h18v40H0zM82 50h18v40H82z" fill="#3CC777"/><path d="M20 50h18v12H20zM41 50h18v12H41z" fill="#B8651B"/><path d="M62 50h18v12H62z" fill="none" stroke="#B8651B" stroke-width="3" stroke-dasharray="4 4"/><path d="M4 44V32h10l6-10h14l7 10h8v12z" fill="#FF511C"/><circle cx="16" cy="45" r="6"/><circle cx="38" cy="45" r="6"/>',
    rocket: '<path d="M14 70V34q0-18 14-28 14 10 14 28v36z" fill="#FF511C"/><path d="M58 70V34q0-18 14-28 14 10 14 28v36z" fill="#3D9E99"/><circle cx="28" cy="40" r="9" fill="#fff"/><circle cx="72" cy="40" r="9" fill="#fff"/><path d="M20 72q8 24 16 0zM64 72q8 24 16 0z" fill="#FFC21A"/>',
    lift: '<path d="M14 6h50v84H14z" fill="#fff"/><path d="M39 36h20v24H39z" fill="#FF511C"/><path d="M14 34h50M14 62h50" stroke="#C3CEDA" stroke-width="3"/><path d="M82 18l12 18H70zM82 78L70 60h24z" fill="#00A859"/>',
    blocks: '<g stroke="#fff" stroke-width="3"><path d="M8 50h28v36H8z" fill="#FF511C"/><path d="M38 28h24v58H38z" fill="#F59E0B"/><path d="M64 66h24v20H64z" fill="#3D9E99"/><path d="M64 44h24v20H64z" fill="#3D9E99"/></g>'
  };
  function openPark() {
    leave(); $('topTitle').textContent = '놀이터'; TT.refreshPills(); town();
    $('parkGrid').innerHTML = ORDER.map(k => `<button type="button" class="park-card" data-toy="${k}" style="background:${CARD[k]}"><svg viewBox="0 0 100 96" aria-hidden="true">${pic[k]}</svg><span>${GAMES[k].name}</span></button>`).join('') + '<button type="button" class="park-card any" data-any="1"><svg viewBox="0 0 100 96" aria-hidden="true"><rect x="18" y="14" width="64" height="64" rx="18" fill="#fff"/><g fill="#FF511C"><circle cx="35" cy="31" r="7"/><circle cx="65" cy="31" r="7"/><circle cx="50" cy="46" r="7"/><circle cx="35" cy="61" r="7"/><circle cx="65" cy="61" r="7"/></g></svg><span>아무거나!</span></button>';
    $('parkGrid').querySelectorAll('button').forEach(b => { b.onclick = () => { guided = !!b.dataset.any; if (guided) today = newToday(); openToy(guided ? today : b.dataset.toy); }; });
    TT.openView('park');
  }
  function openToy(k) {
    TT.clearCur(); on = k; random = true;
    $('topTitle').textContent = GAMES[k].name; document.body.style.setProperty('--bg', GAMES[k].bg);
    sky.innerHTML = SCENE[k]();
    $('toyFace').innerHTML = TT.MASCOT_SVGS[{ garden: 'geo', train: 'num', hive: 'life', slide: 'geo', dots: 'stats', bridge: 'geo', rocket: 'stats', lift: 'num', blocks: 'life' }[k]];
    TT.openView('toy', 'toy'); begin();
  }
  function begin() {
    clearAll(); const my = run, g = GAMES[on], box = $('toyStage'); $('result').hidden = true; misses = 0; let ended = false;
    if (random) lvl = anyLevel(on);
    const solo = g.levels.length < 2;
    $('toyLevels').innerHTML = (solo ? '' : `<button type="button" class="${random ? 'on' : ''}" aria-pressed="${random}">랜덤</button>`) + g.levels.map((x, i) => `<button type="button" class="${!random && i === lvl ? 'on' : random && i === lvl && !solo ? 'now' : ''}" aria-pressed="${!random && i === lvl}">${x[0]}</button>`).join('');
    [...$('toyLevels').children].forEach((b, n) => { const i = solo ? n : n - 1; b.onclick = () => { random = i < 0 || solo; if (!random) lvl = i; begin(); }; });
    const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh) return;
    const tall = bh > bw, W = tall ? 600 : Math.max(960, Math.min(1360, 560 * bw / bh)), H = tall ? Math.max(760, Math.min(1060, 600 * bh / bw)) : 560;
    const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, class: 'toy' }); box.replaceChildren(svg);
    const after = (ms, fn) => timers.push(setTimeout(() => { if (my === run) fn(); }, ms));
    let idle, first = true; const wait = () => { clearTimeout(idle); svg.classList.remove('help'); idle = setTimeout(() => my === run && !ended && svg.classList.add('help'), misses > 1 ? 100 : first ? 900 : 3000); first = false; timers.push(idle); };
    const c = { W, H, svg, after, random,
      say: (t) => { $('toyText').textContent = t; $('toyText').classList.remove('eq'); sayParts = [t]; speak(sayParts, false); },
      num: (n, i, say) => { misses = 0; wait(); TT.tone([330, 370, 392, 440, 494, 523, 587, 659, 740, 784][Math.max(0, Math.round(i) - 1) % 10], .1, 'triangle', 0, .08); speak([say || n]); },
      eq: (t) => { $('toyText').textContent = t; $('toyText').classList.add('eq'); }, oops: () => { misses++; wait(); TT.tone(300, .08, 'sine', 0, .05); },
      sticker: () => { stickers++; store.set('tk_town', stickers); TT.touchDay(); },
      done: (text, parts, ms = 1300, again = '') => { ended = true; clearTimeout(idle); svg.classList.remove('help'); c.sticker(); after(700, () => speak(parts)); after(ms, () => finish(text, again)); }
    };
    if (guided && on === 'blocks') { const b = document.createElement('button'); b.type = 'button'; b.className = 'on'; b.textContent = '다음 놀이'; b.onclick = () => { today = newToday(); openToy(today); }; $('toyLevels').append(b); }
    wait(); g.start(c, g.levels[lvl][1]);
  }
  function finish(text, again) {
    if (guided) today = newToday();
    const nx = guided ? today : null, el = $('result');
    el.innerHTML = `<div class="res-card toy-res" role="dialog" aria-modal="true" aria-label="놀이 끝"><div class="res-face">${$('toyFace').innerHTML}</div><h2>해냈다!</h2><p>${text}</p><small>내 마을에 새 친구가 생겼어요</small><div class="res-btns"><button type="button" class="sub-btn" data-a="park">놀이터로</button>${nx ? `<button type="button" class="sub-btn" data-a="again">${again || '또 할래'}</button><button type="button" class="play-btn" data-a="next">${GAMES[nx].name}</button>` : `<button type="button" class="play-btn" data-a="again">${again || '또 할래!'}</button>`}</div></div>`;
    el.hidden = false; TT.burstConfetti(36); TT.playOk();
    el.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; el.hidden = true; if (b.dataset.a === 'park') openPark(); else if (b.dataset.a === 'next') openToy(nx); else begin(); };
  }
  $('toySay').onclick = () => speak(sayParts);

  const lb = document.createElement('button'); lb.type = 'button'; lb.className = 'tool-btn'; lb.id = 'numLang';
  const lt = () => { lb.textContent = '숫자 소리: ' + (numLang === 'en' ? '영어' : '한국어'); }; lt();
  lb.onclick = () => { numLang = numLang === 'en' ? 'ko' : 'en'; store.set('tk_num_lang', numLang); lt(); speak([1, 2, 3]); };
  $('rotateBtn').before(lb);

  TT.play = {
    openPark, today: () => GAMES[today].name, startToday: () => { guided = true; openToy(today); },
    back: () => { const v = document.body.dataset.view; if (v === 'toy') { openPark(); return true; } if (v === 'park') leave(); return false; },
    resize: () => { if (on && $('result').hidden) begin(); },
    reset: () => { stickers = 0; store.del('tk_town'); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && speech) speech.cancel(); });
  $('soundBtn').addEventListener('click', () => { if (speech && store.get('hm_sound') === '0') speech.cancel(); });
  TT.goHome();
})();
