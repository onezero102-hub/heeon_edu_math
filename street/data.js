/* 저장, 묶음(커리큘럼) 데이터, 문제 만들기. 화면은 모른다. */
(() => {
  'use strict';
  const NS = window.NS = {}, P = 'nfs_';
  const store = { get(k) { try { return localStorage.getItem(P + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(P + k, String(v)); } catch {} }, json(k) { try { return JSON.parse(store.get(k)); } catch { return null; } } };
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[R(0, a.length - 1)], range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const add = (a, b) => ({ a, op: '+', b, v: a + b }), sub = (a, b) => ({ a, op: '−', b, v: a - b });

  // ---- 판의 표 ----
  // 숫자 N 하나에 일곱 판. 한 판은 모두 그 N 으로만, 답을 열 번 낸다
  // hop 수 길 · join 떼어 채우기 · lines 선 잇기 · take 떼어 내기 · cross 가로세로 셈(끝 두 문제는 숫자판) · pairs 답이 같은 식
  const OFF = { 2: 1, 3: 2, 4: 3, 5: 3, 6: 5, 7: 4, 8: 5, 9: 4, 10: 3 }; // 구구단에서 밀린 길의 첫 수
  const family = (n) => ({ id: 'n' + n, title: '숫자 ' + n, name: String(n), n, rounds: [
    ...(n > 3 ? [{ play: 'split', sign: String(n), label: n + ' 가르기', of: () => { const out = []; while (out.length < 10) { const m = mix(range(1, n - 1)); if (out.length && m[0] === out[out.length - 1][1]) m.push(m.shift()); out.push(...m.map(a => [n, a])); } return out.slice(0, 10); } }] : []),
    { play: 'hop', sign: '+' + n, label: n + '씩 뛰기', starts: [n, OFF[n]], step: n },
    { play: 'stair', sign: '+' + n, label: '+' + n + ' 계단', eqs: () => range(1, 10).map(a => add(a, n)) },
    { play: 'join', sign: '+' + n, label: '+' + n + ' 채우기', eqs: () => range(1, 10).map(a => add(a, n)) },
    { play: 'comb', sign: '+' + n, label: '+' + n + ' 벌집', eqs: () => range(1, 10).map(a => add(a, n)) },
    { play: 'hop', sign: '−' + n, label: '거꾸로 ' + n + '씩', starts: [n * 7, OFF[n] + n * 6], step: -n },
    { play: 'take', sign: '−' + n, label: '−' + n + ' 떼기', eqs: () => range(n + 1, n + 10).map(a => sub(a, n)) },
    { play: 'cross', sign: '±' + n, label: '+' + n + ' −' + n + ' 섞기', b: n },
    { play: 'pairs', sign: '=', label: '답이 같은 식', eqs: () => range(1, 10).map(a => add(a, n)) } ] });
  // 십몇: 10 은 그대로 두고 낱개만
  const two = (f, a, b) => [f(a, b), f(a + 10, b)], ones = (op, k) => { const out = []; for (const b of mix(range(2, 7))) for (const a of mix(range(1, 9))) { const q = op === '+' ? add(10 + a, b) : sub(10 + a, b); if ((op === '+' ? a + b <= 9 : a > b) && !out.some(x => x.v === q.v && out.filter(y => y.v === q.v).length > 1) && !out.some(x => x.a === q.a && x.b === q.b)) out.push(q); } return mix(out).slice(0, k); };
  const TEEN = { id: 'teen', title: '십몇', name: '십몇', rounds: [
    { play: 'join', sign: '13+3', label: '3+3, 13+3', eqs: () => range(2, 6).flatMap(a => two(add, a, 3)) },
    { play: 'take', sign: '19−3', label: '9−3, 19−3', eqs: () => [5, 6, 7, 8, 9].flatMap(a => two(sub, a, 3)) },
    { play: 'lines', sign: '13+4', label: '십몇 더하기', free: '+' },
    { play: 'take', sign: '19−6', label: '십몇 빼기', eqs: () => [sub(19, 6)].concat(ones('−', 12).filter(q => !(q.a === 19 && q.b === 6)).slice(0, 9)) },
    { play: 'pairs', sign: '=', label: '답이 같은 식', free: '±' } ] };
  // 가르기·모으기. [전체, 한쪽] 의 목록. 앞 다섯은 구슬을 직접 나누고 뒤 다섯은 숫자만 본다
  const parts = (...ns) => ns.flatMap(n => range(1, n - 1).map(a => [n, a])), some = (a, k) => mix(a).slice(0, k);
  const SPLIT = { id: 'split', title: '가르기·모으기', name: '가르기', rounds: [
    { play: 'split', sign: '5', label: '5까지 가르기', of: () => [...parts(3, 4), ...some(parts(5), 4), [5, pick([2, 3])]] },
    { play: 'split', sign: '7', label: '6, 7 가르기', of: () => [...some(parts(6), 5), ...some(parts(7), 5)] },
    { play: 'split', sign: '9', label: '8, 9 가르기', of: () => [...some(parts(8), 5), ...some(parts(9), 5)] },
    { play: 'split', sign: '10', label: '10 가르기', of: () => [...mix(parts(10)), [10, pick([3, 4, 6, 7])]] },
    { play: 'gather', sign: '+', label: '모으기' } ] };
  // 10 짝꿍: 셋 가운데 더해서 10 이 되는 둘을 먼저. 붙은 짝 → 떨어진 짝 → 섞기, 그다음 같은 방법으로 8+5
  const BUD = { id: 'bud', title: '10 짝꿍', name: '10 짝꿍', rounds: [
    { play: 'bud', sign: '8+2+3', label: '붙은 짝꿍', kinds: [0, 1] },
    { play: 'bud', sign: '8+3+2', label: '떨어진 짝꿍', kinds: [2] },
    { play: 'bud', sign: '?+?+?', label: '짝꿍 섞기', kinds: [0, 1, 2] },
    { play: 'join', sign: '8+5', label: '10 만들어 더하기', eqs: () => mix([6, 7, 8, 9].flatMap(a => range(11 - a, 6).filter(b => b > 1).map(b => add(a, b)))).slice(0, 10) } ] };
  const TEN = { id: 'n10', title: '숫자 10', name: '10', n: 10, rounds: family(10).rounds.filter(r => ['hop', 'join', 'comb', 'take'].includes(r.play)) };
  const DBL = { id: 'dbl', title: '두 배', name: '두 배', rounds: [
    { play: 'comb', sign: '6+6', label: '두 배 벌집', eqs: () => range(1, 10).map(a => add(a, a)) },
    { play: 'fork', sign: '6+7', label: '두 배에서 하나 더', eqs: () => [3, 4, 5, 6, 7].flatMap(a => [add(a, a), add(a, a + 1)]) } ] };
  // 세 수. ops 는 두 기호
  const tri = (x, o1, y, o2, z) => { const m = o1 === '+' ? x + y : x - y; return { a: m, op: o2, b: z, v: o2 === '+' ? m + z : m - z, xs: [x, y, z], ops: [o1, o2] }; };
  const ten3 = (f, easy) => { const out = [], seen = []; for (let k = 0; out.length < 10 && k < 900; k++) { const q = f(out.length), id = q && q.xs.join(); if (!q || seen.includes(id) || (out.length < 3 && !easy(q))) continue; seen.push(id); out.push(q); } return out; };
  const SUM = { id: 'sum', title: '모으기', name: '모으기', rounds: [
    { play: 'gather', sign: '7', label: '7까지 모으기', vs: [4, 5, 5, 6, 6, 7, 7, 6, 7, 5] },
    { play: 'gather', sign: '10', label: '10까지 모으기', vs: [8, 9, 10, 9, 10, 8, 10, 9, 8, 10] },
    { play: 'split', sign: '10', label: '10 가르기', of: () => [...mix(parts(10)), [10, pick([3, 4, 6, 7])]] } ] };
  // 세 수 수프: 냄비에 넣고 덜어 낸다. 앞 여섯은 속이 보이고 뒤 넷은 뚜껑이 닫혀 있다. 누구부터 눌러도 0~10 을 벗어나지 않는다
  const TRI = { id: 'tri', title: '세 수', name: '세 수', rounds: [
    { play: 'soup', sign: '2+3+4', label: '세 수 더하기', eqs: () => ten3(() => { const x = R(1, 6), y = R(1, 5), z = R(1, 5); return x + y + z <= 10 && x + y + z > 4 ? tri(x, '+', y, '+', z) : null; }, q => q.v < 8) },
    { play: 'soup', sign: '9−2−3', label: '세 수 빼기', eqs: () => ten3(() => { const x = R(5, 10), y = R(1, 5), z = R(1, 5); return x - y - z > 0 ? tri(x, '−', y, '−', z) : null; }, q => q.xs[1] + q.xs[2] < 5) },
    { play: 'soup', sign: '5+3−2', label: '넣고 덜기', eqs: () => ten3((i) => { const x = R(2, 8), y = R(1, 5), z = R(1, 5); if (y === z) return null; return i % 2 ? (x > y && x - y + z <= 10 && x + z <= 10 ? tri(x, '−', y, '+', z) : null) : (x + y <= 10 && x > z ? tri(x, '+', y, '−', z) : null); }, q => q.xs[1] < 4 && q.xs[2] < 4) } ] };
  // 10까지 내려가기: 낱개를 다 내리면 10, 거기서 더 내린다. 13−3−2 와 13−5 가 같다는 것까지
  const DOWN = { id: 'down', title: '10까지 내려가기', name: '내려가기', rounds: [
    { play: 'train', sign: '13−3', label: '10만 남기기', eqs: () => { const m = mix(range(1, 9)); return [...m.sort((a, b) => (a > 5) - (b > 5)), pick([2, 3, 4])].map(k => sub(10 + k, k)); } },
    { play: 'train', sign: '13−3−2', label: '10 지나 더 빼기', eqs: () => ten3(() => { const k = R(1, 6), z = R(1, 5); return tri(10 + k, '−', k, '−', z); }, q => q.xs[1] < 4 && q.xs[2] < 4) },
    { play: 'train', sign: '13−5', label: '나눠서 빼기', eqs: () => mix([[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 2], [1, 4], [4, 3], [5, 2]]).slice(0, 5).flatMap(([k, z]) => [tri(10 + k, '−', k, '−', z), sub(10 + k, k + z)]) } ] };
  // 2~4 단계: 끝자리가 같은 식을 이어서(8+3, 18+3, 28+3). 쉬운 묶음이 먼저, 받아올림 묶음이 그다음
  const PLACE = { 2: ['train', '기차', 30, () => [0, 10, 20]], 3: ['bake', '빵집', 50, () => [20, 30, 40]], 4: ['tower', '우주 탑', 100, () => mix([50, 60, 70, 80, 90]).slice(0, 3).sort((a, b) => a - b)] };
  const runs = (n, op, lv) => { const [, , hi, off] = PLACE[lv], row = (d) => off().map(o => d + o).filter(a => op === '+' ? a + n <= hi : a > n && a <= hi).map(a => op === '+' ? add(a, n) : sub(a, n)), all = mix(op === '+' ? range(1, 9) : range(lv > 2 ? 1 : n + 1, lv > 2 ? 9 : n + 9)), hard = (d) => op === '+' ? d + n > 9 : d % 10 < n, c = all.filter(hard).flatMap(row), e = all.filter(d => !hard(d)).flatMap(row), top = Math.min(e.length, 3), c1 = c.slice(0, 10 - top), out = [...e.slice(0, 10 - c1.length), ...c1]; if (op === '+' && lv === 4) out[9] = add(100 - n, n); return out; };
  const stage = (n, lv) => { const [play, name, hi] = PLACE[lv], fork = { play: 'fork', sign: String(hi), label: hi + '까지 갈림길', b: n, lo: hi === 100 ? 50 : hi - 20, hi, ways: lv > 2 ? 3 : 2 };
    // +10 은 낱개로 나르지 않고 10 덩어리째
    const two = n === 10 ? [{ play: 'join', sign: '+10', label: hi + '까지 +10', eqs: () => mix(range(fork.lo + 1, hi - 10)).slice(0, 10).map(a => add(a, 10)) }, { play: 'take', sign: '−10', label: hi + '까지 −10', eqs: () => mix(range(fork.lo + 1, hi)).slice(0, 10).map(a => sub(a, 10)) }]
      : [{ play, sign: '+' + n, label: `+${n} ${name}`, eqs: () => runs(n, '+', lv) }, { play, sign: '−' + n, label: `−${n} ${name}`, eqs: () => runs(n, '−', lv) }];
    return { id: `l${lv}n${n}`, lv, n, title: `${name} ${n}`, name: String(n), rounds: [...two, fork] }; };
  // 소마셈 K·P 의 차례를 따른다: 5 → 6 → 10 → 9
  const BUNDLES = [SUM, TRI, TEEN, BUD, DOWN, family(3), family(2), family(4), family(5), family(6), DBL, TEN, family(9), family(8), family(7), ...[2, 3, 4].flatMap(lv => [3, 2, 4, 5, 6, 10, 9, 8, 7].map(n => stage(n, lv)))];
  BUNDLES.forEach((b, i) => { b.lv = b.lv ? b.lv + 1 : i < 5 ? 1 : 2; });
  // 구구단 뛰기는 지도 밖의 판. id 는 t1~t12
  const bundleOf = (id) => BUNDLES.find(b => b.id === id) || (id === 'split' ? SPLIT : null) || (/^t\d+$/.test(id) ? { id, name: id.slice(1) + '단', rounds: [{ play: 'hop', sign: '×' + id.slice(1), label: id.slice(1) + '단', starts: [+id.slice(1)], step: +id.slice(1), len: 11 }] } : BUNDLES[0]);
  const crosses = (q) => q.op === '+' ? q.a % 10 + q.b % 10 > 9 : q.a % 10 < q.b % 10;

  // 정답과 가까운 수. avoid 에 든 수는 쓰지 않는다
  const near = (v, n, avoid = [v], lo = 1) => { const out = []; for (const d of mix([1, -1, 2, -2]).concat([3, -3, 4, 5, 6])) { const x = v + d; if (x >= lo && !avoid.includes(x) && !out.includes(x)) out.push(x); if (out.length === n) break; } return out; };
  // 다섯 줄 한 쪽. 오른쪽에는 짝 없는 카드가 하나 더 있다
  const linePage = (qs, right, lone) => { const used = qs.map(q => q.v), extra = lone(used); let L = mix(qs), Q; do { Q = mix(used.concat(extra)); } while (L.some((q, i) => q.v === Q[i])); return { L, R: Q.map(v => right(v)) }; };
  // 답이 v 인 다른 식: 10 을 열지 않는 빼기, 안 되면 앞뒤를 바꾼 더하기, 그것도 같은 식이면 10+낱개
  const twin = (v, n) => { if (v <= 10 || v % 10 + n <= 9) return sub(v + n, n); const a = v - n; return a === n ? add(10, v - 10) : add(n, a); };
  // 벌집 칸(가로 5, 세로 3)의 이웃
  const beside = (i) => { const c = i % 5, y = i / 5 | 0, o = y % 2; return [[c - 1, y], [c + 1, y], [c - 1 + o, y - 1], [c + o, y - 1], [c - 1 + o, y + 1], [c + o, y + 1]].filter(([a, b]) => a >= 0 && a < 5 && b >= 0 && b < 3).map(([a, b]) => b * 5 + a); };
  function build(r) {
    // 수 길: 첫 걸음은 몬스터가 보여 주고 다음부터 아이가 짚는다
    if (r.play === 'hop') return r.starts.flatMap(s => { const list = range(0, (r.len || 6)).map(i => s + i * r.step); return range(2, list.length - 1).map(i => ({ t: 'hop', list, i, step: r.step })); });
    if (r.play === 'bud') return range(0, 9).map(i => { const x = R(1, 9), c = pick(range(1, 9).filter(c => c !== x && c !== 10 - x)), k = r.kinds[i % r.kinds.length], xs = [[x, 10 - x, c], [c, x, 10 - x], [x, c, 10 - x]][k], v = 10 + c; return { t: 'bud', xs, q: { a: 10, op: '+', b: c, v }, opts: mix([v, ...near(v, 2)]) }; });
    // 갈림길: 답 둘 가운데 하나. 같은 셈을 십몇과 이십몇에서 잇달아 보여 준다(13+6, 23+6)
    if (r.play === 'fork') { let qs; const { lo = 0, hi = 30 } = r; if (r.eqs) qs = r.eqs(); else { const N = r.b, plus = [], minus = mix(range(N + lo + 1, hi)).slice(0, 4).map(a => sub(a, N)), push = (a) => { if (a + N <= hi && !plus.some(q => q.a === a)) plus.push(add(a, N)); }; mix(range(1, 10 - N)).slice(0, 2).forEach(d => { push(d + lo); push(d + hi - 10); }); mix(range(lo + 1, hi - N)).forEach(a => { if (plus.length < 6) push(a); }); qs = []; while (plus.length || minus.length) { qs.push(...plus.splice(0, 2)); if (minus.length) qs.push(minus.shift()); } }
      return qs.slice(0, 10).map(q => { const c = mix([q.v + 1, q.v - 1, q.v + 10, q.v - 10, q.v + 2].filter(x => x > 1 && x !== q.a && x <= hi + 10)); return { t: 'fork', q, opts: mix([q.v, ...c.slice(0, (r.ways || 2) - 1)]) }; }); }
    if (r.play === 'soup') return r.eqs().map((q, i) => ({ t: 'soup', q, open: i < 6, opts: mix([q.v, ...near(q.v, 2)]) }));
    if (r.play === 'split') return r.of().map(([n, a], i) => ({ t: 'split', n, a, v: n - a, beads: i < 5, opts: mix([n - a, ...mix(range(1, Math.max(n, 4)).filter(x => x !== n - a && (x !== a || n < 4))).sort((x, y) => Math.abs(x - n + a) - Math.abs(y - n + a)).slice(0, 2)]) }));
    if (r.play === 'stair') return r.eqs().map(q => ({ t: 'stair', q, opts: mix([q.v, ...near(q.v, 2)]) }));
    // 벌집 하나를 열 문제가 함께 쓴다. 다음 답은 늘 옆 칸에 있어 꿀길이 이어진다. 갈 수 있는 옆 칸은 되도록 둘 이상
    if (r.play === 'comb') { let path; for (let tries = 0; ; tries++) { path = [5 * R(0, 2)]; let ok = true; while (path.length < 10) { const c = beside(path[path.length - 1]).filter(x => !path.includes(x)); if (!c.length || (path.length < 8 && c.length < 2 && tries < 3000)) { ok = false; break; } path.push(pick(c)); } if (ok) break; }
      const qs = mix(r.eqs()), vs = qs.map(q => q.v), lo = Math.min(...vs), hi = Math.max(...vs), more = mix(range(1, hi + 6).filter(x => !vs.includes(x))).sort((a, b) => Math.min(Math.abs(a - lo), Math.abs(a - hi)) - Math.min(Math.abs(b - lo), Math.abs(b - hi))).slice(0, 5), board = []; path.forEach((c, i) => { board[c] = vs[i]; }); const rest = mix(more); for (let i = 0; i < 15; i++) if (board[i] === undefined) board[i] = rest.pop(); return qs.map(q => ({ t: 'comb', q, board })); }
    if (r.play === 'join' || r.play === 'take' || ['train', 'bake', 'tower'].includes(r.play)) return r.eqs().map(q => ({ q, opts: mix([q.v, ...near(q.v, 2)]) }));
    const lone = (used) => pick(near(pick(used), 9, used, 4).filter(x => x <= Math.max(...used) + 2).slice(0, 3));
    // 모으기: 4 부터 10 까지. 앞 여섯은 구슬을 붓고 뒤 넷은 숫자만
    if (r.play === 'gather') { const vs = r.vs || [4, 5, 6, 7, 8, 9, 10, 10, 8, 9], seen = []; return vs.map((v, i) => { let a, k = 0; do { a = R(1, v - 1); } while (seen.includes(a + '+' + v) && ++k < 60); seen.push(a + '+' + v); return { t: 'gather', a, b: v - a, v, beads: i < 6, opts: mix([v, ...near(v, 2, [v], Math.max(a, v - a) + 1)]) }; }); }
    if (r.free === '+') return [4, 3, 3].map(k => linePage(mix(range(13, 19)).slice(0, k).map(v => { const b = R(2, Math.min(6, v - 11)); return add(v - b, b); }), v => ({ v }), lone));
    // 답이 같은 식: 더하기는 답에 미리 이어져 있고 아이는 다른 식 다섯만 잇는다. 쉬운 답 셋, 그다음 둘
    if (r.play === 'pairs') { const qs = r.free ? mix(range(12, 17)).slice(0, 5).map(v => { const b = R(1, Math.min(5, v - 11)); return add(v - b, b); }) : (() => { const all = mix(r.eqs()), hi = all.filter(crosses), lo = all.filter(q => !crosses(q)), h = Math.max(2, 5 - lo.length); return lo.slice(0, 5 - h).concat(hi.slice(0, h)); })(); qs.sort((x, y) => x.v - y.v); const mate = (v) => { if (!r.free) return twin(v, r.eqs()[0].b); const b = R(1, 19 - v); return sub(v + b, b); };
      return [qs.slice(0, 3), qs.slice(3)].map(p => { const L = mix(p); let Q; do { Q = mix(L); } while (Q.every((q, i) => q === L[i])); return { M: true, L, R: Q.map(q => mate(q.v)) }; }); }
    // 가로세로 셈. same: 두 식의 답이 한 칸, open: 두 식의 앞 수가 한 칸, chain: 한 식의 답이 다음 식의 앞 수. 빈칸 여덟에 숫자판 둘
    const N = r.b, pool = range(N + 1, Math.max(N + 2, Math.min(N + 6, 20 - N))), x = []; while (x.length < 4) x.push(...mix(pool)); const out = [], put = (t, h, v, ans) => out.push({ t, h, v, tiles: mix(ans.concat(near(ans[ans.length - 1], 4 - ans.length, ans))), fill: {} });
    const same = (v) => put('same', add(v - N, N), sub(v + N, N), [v]), open = (v) => put('open', add(v, N), sub(v, N), [v]), chain = (f, a) => { const v = f(a, N), h = f(v.v, N); put('chain', h, v, [v.v, h.v]); }, hi = Math.max(1, 20 - 2 * N);
    same(x[0]); open(x[1]); chain(add, pick(range(Math.max(1, hi - 2 > 6 ? 5 : hi - 2), Math.min(hi, 7)))); same(x[2]); open(x[3]); chain(sub, pick(range(2 * N + 1, Math.min(19, 2 * N + 6))));
    return out.concat(mix([add(R(11 - N, 9), N), sub(R(11, 9 + N), N)]).map(q => ({ t: 'pad', q })));
  }
  // 답을 한 번 내면 한 칸
  const weigh = (p) => p.M ? p.R.length * 2 : p.L ? p.L.length : p.t === 'chain' ? 2 : 1, filled = (p) => p.M ? p.R.filter(q => q.done).length * 2 : p.L ? p.L.filter(q => q.done).length : p.fill ? Object.keys(p.fill).length : 0, count = (items) => items.reduce((s, p) => s + weigh(p), 0);

  // ---- 진도 ----
  // go: b·r 오늘 차례, again 한 번 더 한 횟수, day 마지막으로 오늘 판을 끝낸 날, got 받은 숫자, done 끝낸 판, seen 와 본 판, curs 하던 판들, x 곁들임 차례, ck 시계 단계
  const old = store.json('go'), go = Object.assign({ v: 4, b: 'sum', r: 0, again: 0, day: '', got: 0, done: {}, been: {}, curs: {}, x: 0, ck: 0, cw: 0 }, old && old.v >= 3 ? old : {}), log = store.json('log') || [], recent = store.json('recent') || {};
  const nextOf = (b, r) => { const B = bundleOf(b); if (r + 1 < B.rounds.length) return [b, r + 1]; const same = BUNDLES.filter(x => x.lv === B.lv), k = same.indexOf(B), order = [...same.slice(k + 1), ...same.slice(0, k + 1), ...BUNDLES.filter(x => x.lv > B.lv), ...BUNDLES.filter(x => x.lv < B.lv)]; for (const x of order) { const j = x.rounds.findIndex((_, n) => !go.done[x.id + '.' + n] && !(x === B && n === r)); if (j >= 0) return [x.id, j]; } return ['', 0]; };
  // 예전 다섯 판짜리 기록을 옮긴다. 끝낸 판마다 10
  if (old && !(old.v >= 3)) { const to = [0, 3, 5, 6, 7, 8], n = to[Math.max(0, Math.min(5, old.r | 0))]; [2, 3, 5, 6, 7].slice(0, Math.min(5, old.r | 0)).forEach(i => { go.done['n3.' + i] = 1; go.got += 10; }); if (n > 7) { go.b = 'teen'; go.r = 0; } else go.r = n; go.day = old.day || ''; log.forEach(l => { l.no = [2, 3, 5, 6, 7][l.no]; }); store.set('log', JSON.stringify(log)); }
  // 4~9 묶음 맨 앞에 가르기가 생겨 판 번호가 하나씩 밀렸다
  if (old && old.v === 3) { const to = [0, 2, 3, 4, 5, 6, 7], up = (k) => { const [b, n] = k.split('.'), m = b.match(/^n(\d)$/); return m ? b + '.' + (to[+n] + (+m[1] > 3 ? 1 : 0)) : k; }, map = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => k.slice(0, 5) !== 'split').map(([k, v]) => [up(k), v])); go.done = map(go.done); go.been = map(go.been); go.curs = {}; if (go.b === 'split') { go.b = 'n2'; go.r = 0; } else go.r = +up(go.b + '.' + go.r).split('.')[1]; const keep = log.filter(l => l.b !== 'split'); keep.forEach(l => { l.no = +up(l.b + '.' + l.no).split('.')[1]; }); log.splice(0, log.length, ...keep); store.set('log', JSON.stringify(log)); go.v = 4; }
  if (!go.g5) { Object.keys(go.curs).filter(k => k.slice(0, 5) === 'split').forEach(k => delete go.curs[k]); go.g5 = 1; }
  if (!go.g6) { go.curs = {}; go.g6 = 1; if (!go.b) { const left = BUNDLES.flatMap(b => b.rounds.map((_, i) => [b.id, i])).find(([b, i]) => !go.done[b + '.' + i]); if (left) [go.b, go.r] = left; } }
  // 갈림길과 기차가 2단계로 옮겨 갔다
  if (!go.g8) { const up = (k) => { const [b, n] = k.split('.'), m = b.match(/^n(\d+)$/); if (b === 'train') return ['l2n3.0', 'l2n5.1'][+n] || k; return m && +n >= bundleOf(b).rounds.length ? `l2n${m[1]}.2` : k; }, map = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [up(k), v])); go.done = map(go.done); go.been = map(go.been); go.curs = {}; log.forEach(l => { const [b, n] = up(l.b + '.' + l.no).split('.'); l.b = b; l.no = +n; }); store.set('log', JSON.stringify(log)); if (go.b && up(go.b + '.' + go.r) !== go.b + '.' + go.r) [go.b, go.r] = go.b === 'train' ? nextOf('n7', 8) : nextOf(go.b, 99); if (!go.b) [go.b, go.r] = nextOf('n7', 8); go.g8 = 1; }
  // 10 놀이가 맨 앞으로 왔다. 1, 2단계를 하던 중이면 10 놀이에서 안 한 판부터
  if (!go.g9) { if (bundleOf(go.b).lv < 3) { const x = BUNDLES.filter(b => b.lv === 1).flatMap(b => b.rounds.map((_, i) => [b.id, i])).find(([b, i]) => !go.done[b + '.' + i]); if (x) { [go.b, go.r] = x; go.again = 0; } } go.g9 = 1; }
  const save = () => store.set('go', JSON.stringify(go)); save();
  // 하루를 시작할 때의 모습을 적어 두고, 오늘만 지울 때 그리로 돌아간다. 암호와 설정은 어느 쪽도 건드리지 않는다
  const snap = () => { const d = today(), s = store.json('snap'); if (!s || s.d !== d) store.set('snap', JSON.stringify({ d, go, log })); };
  const wipe = (onlyToday) => { const s = store.json('snap'), put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch {} }, cut = (...k) => k.forEach(x => { try { localStorage.removeItem(P + x); } catch {} }); store.set = () => {}; cut('day'); if (onlyToday && s) { put('go', s.go); put('log', s.log); put('data', data.filter(e => e.d !== today())); put('quiz', (store.json('quiz') || []).filter(e => e.d !== today())); } else cut('go', 'log', 'data', 'quiz', 'recent', 'homes', 'seen', 'snap'); location.reload(); };
  // d 날짜, r 판, q 식, ok 첫 답이 맞음, w 틀린 답들, p 놀이 중 막힌 횟수, ms 첫 답까지, hid 그림을 가림, aid 도움 그림, idle 헛누름, rush 장난 의심
  const data = store.json('data') || [], addData = (e) => { data.push(e); data.splice(0, data.length - 4000); store.set('data', JSON.stringify(data)); };
  const addLog = (e) => { log.push(e); log.splice(0, log.length - 200); store.set('log', JSON.stringify(log)); };
  // 날짜. 가장 늦게 본 날짜보다 앞으로는 돌아가지 않는다
  const iso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const today = () => { const n = iso(), s = store.get('seen') || ''; if (n > s) { store.set('seen', n); return n; } return s; };

  // ---- 놀이터: 규칙과 줄 ----
  const RULES = () => ['odd', 'even', ...range(1, 12).map(n => 't' + n)], stepOf = (r) => r === 'odd' || r === 'even' ? 2 : +r.slice(1);
  // 외운 첫머리를 피해 가운데 수에서 출발한다(7단이면 35부터). 간격은 끝까지 같다
  const series = (r, len, top = 240) => { const s = stepOf(r), room = Math.floor(top / s) - len, m = R(3, Math.max(4, Math.min(s === 1 ? 40 : s === 2 ? 20 : 7, room))), a = r === 'odd' ? 2 * m + 1 : r[0] === 'p' ? pick(range(1, 2 * s).filter(q => q % s)) : s * m; return { step: s, list: range(0, len - 1).map(i => a + i * s) }; };
  // 벌집: 수 순서대로, 아니면 구구단을 처음부터
  const EASY = ['s1', 's1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12'], climb = (r, len) => { const s = +r.slice(1), a = r[0] === 's' ? pick([1, 1, 11, 21, 31, 45, 58, 67, 88, 95]) : s; return { step: s, list: range(0, len - 1).map(i => a + i * s) }; };
  const fresh = (key, all, keep) => { const old = recent[key] || []; let c = all.filter(x => !old.includes(x)); if (!c.length) c = all; const x = pick(c); recent[key] = [x, ...old].slice(0, keep); store.set('recent', JSON.stringify(recent)); return x; };
  // 틀린 후보: 정답 가까이, 그러나 줄에 있는 수와는 겹치지 않는다
  const decoy = (v, s) => { const c = [v - 1, v + 1, v + 2, v - 2, v + s.step - 1, v + s.step + 1, v + 3, v - 3].filter(x => x > 0 && !s.list.includes(x)); return pick(c.slice(0, 4).length ? c.slice(0, 4) : [s.list[s.list.length - 1] + R(1, 9)]); };

  snap();
  Object.assign(NS, { store, R, pick, range, mix, add, sub, near, BUNDLES, bundleOf, nextOf, build, count, weigh, filled, crosses, prog: go, log, addLog, data, addData, save, wipe, snap, today, RULES, beside, EASY, climb, stepOf, series, fresh, decoy });
})();
