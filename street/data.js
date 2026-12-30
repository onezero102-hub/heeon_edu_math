/* 저장, 묶음(커리큘럼) 데이터, 문제 만들기. 화면은 모른다. */
(() => {
  'use strict';
  const NS = window.NS = {}, P = 'nfs_';
  const store = { get(k) { try { return localStorage.getItem(P + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(P + k, String(v)); } catch {} }, json(k) { try { return JSON.parse(store.get(k)); } catch { return null; } } };
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[R(0, a.length - 1)], range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const add = (a, b) => ({ a, op: '+', b, v: a + b }), sub = (a, b) => ({ a, op: '−', b, v: a - b });

  // ---- 판의 표 ----
  // eqs: 식을 만드는 규칙의 목록. a 와 b 가운데 하나는 여러 수, 하나는 붙박이. pair 는 작은 식 다음에 10 을 붙인 식
  // play: join 떼어 채우기 · take 떼어 내기 · lines 선 잇기 · pairs 같은 답 잇기 · cross 가로세로 셈(+pads 숫자판)
  const seq = (op, a, b) => ({ op, a, b }), pair = (op, a, b) => ({ op, a, b, pair: true });
  const BUNDLES = [
    { id: 'n3', name: '3', rounds: [
      { play: 'join', sign: '+3', name: '+3 차례로 (딱 맞게 떼기)', eqs: [seq('+', range(1, 9), 3)] },
      { play: 'lines', sign: '+3', name: '+3 섞어서 (선 잇기)', eqs: [seq('+', range(1, 9), 3)] },
      { play: 'take', sign: '−3', name: '−3 차례로 (떼어 내기)', eqs: [seq('−', range(4, 12), 3)] },
      { play: 'cross', sign: '±3', name: '+3 과 −3 섞기 (가로세로 셈)', b: 3, same: range(4, 9), chain: [[5, 6], [10, 11, 12]], pads: [seq('+', [7, 8, 9], 3), seq('−', [10, 11, 12], 3)] },
      { play: 'pairs', sign: '=', name: '답이 같은 식 (선 잇기)', eqs: [seq('+', range(1, 9), 3)], b2: 3 } ] },
    // 아직 만들지 않은 묶음. 화면이 이 꼴도 받는지 확인하는 데만 쓰고 아이와 어른 화면에는 나오지 않는다
    { id: 'trial', name: '확인용', trial: true, rounds: [
      { play: 'join', sign: '9+', name: '9+□', eqs: [seq('+', 9, [2, 5, 9])] },
      { play: 'join', sign: '+15', name: '두 자리', eqs: [pair('+', [3], 3), seq('+', [27, 38], 15)] },
      { play: 'take', sign: '−6', name: '19−6', eqs: [seq('−', [19], 6), pair('−', [9], 3), seq('−', [13], 5), seq('−', [42], 15)] },
      { play: 'lines', sign: '+15', name: '두 자리 잇기', eqs: [seq('+', [7, 17, 27, 37, 47, 57, 67, 77], 15)] },
      { play: 'cross', sign: '±15', name: '두 자리 셈', b: 15, same: range(20, 40), chain: [[27], [57]], pads: [seq('+', [27], 15), seq('−', [42], 15)] },
      { play: 'pairs', sign: '=', name: '두 자리 짝', eqs: [seq('+', [7, 17, 27, 37, 47, 57, 67, 68], 15)], b2: 15 } ] }
  ];
  const mk = (op, a, b) => op === '+' ? add(a, b) : sub(a, b), many = (x) => Array.isArray(x) ? x : [x];
  const expand = (eqs) => eqs.flatMap(r => many(r.a).flatMap(a => many(r.b).flatMap(b => r.pair ? [mk(r.op, a, b), mk(r.op, a + 10, b)] : [mk(r.op, a, b)])));
  const crosses = (q) => q.op === '+' ? q.a % 10 + q.b % 10 > 9 : q.a % 10 < q.b % 10;

  // 정답과 가까운 수. avoid 에 든 수는 쓰지 않는다
  const near = (v, n, avoid = [v], lo = 1) => { const out = []; for (const d of mix([1, -1, 2, -2]).concat([3, -3, 4, 5, 6])) { const x = v + d; if (x >= lo && !avoid.includes(x) && !out.includes(x)) out.push(x); if (out.length === n) break; } return out; };
  const linePage = (qs, right) => { const used = qs.map(q => q.v), extra = pick(near(pick(used), 9, used, 4).filter(x => x <= Math.max(...used) + 2).slice(0, 3)); let L = mix(qs), Q; do { Q = mix(used.concat(extra)); } while (L.some((q, i) => q.v === Q[i])); return { L, R: Q.map(v => right(v)) }; };
  // 네 문제씩 두 쪽. 10 을 넘는 식이 양쪽에 고루 들어간다. 모자라면 다시 섞어 쓴다
  const pages = (qs) => { const hi = mix(qs.filter(crosses)), lo = mix(qs.filter(q => !crosses(q))), out = [[], []]; hi.concat(lo).slice(0, 8).forEach((q, i) => out[i % 2].push(q)); return out; };
  function build(r) {
    if (r.play === 'join' || r.play === 'take') return expand(r.eqs).map(q => ({ q, opts: mix([q.v, ...near(q.v, 2)]) }));
    if (r.play === 'lines') { const all = expand(r.eqs), hi = mix(all.filter(crosses)), lo = mix(all.filter(q => !crosses(q))), a = hi.slice(0, 1).concat(lo.slice(0, 3)), b = hi.slice(1).concat(lo.slice(3)); while (a.length < 4) a.push(b.pop()); return [a, b.slice(0, 4)].map(p => linePage(p.map(q => ({ ...q })), v => ({ v }))); }
    if (r.play === 'pairs') return pages(expand(r.eqs)).map(p => linePage(p.map(q => ({ ...q })), v => ({ v, q: sub(v + r.b2, r.b2) })));
    // 가로세로 셈. same: 두 식의 답이 한 칸, open: 두 식의 앞 수가 한 칸, chain: 한 식의 답이 다음 식의 앞 수
    const N = r.b, x = mix(r.same), out = [], put = (t, h, v, ans) => out.push({ t, h, v, tiles: mix(ans.concat(near(ans[ans.length - 1], 4 - ans.length, ans))), fill: {} });
    const same = (v) => put('same', add(v - N, N), sub(v + N, N), [v]), open = (v) => put('open', add(v, N), sub(v, N), [v]), chain = (f, a) => { const v = f(a, N), h = f(v.v, N); put('chain', h, v, [v.v, h.v]); };
    same(x[0]); open(x[1]); chain(add, pick(r.chain[0])); same(x[2]); open(x[3]); chain(sub, pick(r.chain[1]));
    return out.concat(mix(r.pads.map(p => pick(expand([p])))).map(q => ({ t: 'pad', q })));
  }
  const count = (items) => items.reduce((s, p) => s + (p.L ? p.L.length : 1), 0);

  // 진도(go)와 답의 집(homes)은 따로 저장한다
  // go: b 묶음, r 판(다 끝나면 판의 수), again 한 번 더 한 판, cur 하던 판. homes[13] = ['10+3', ...]
  const go = Object.assign({ b: 'n3', r: 0, top: 0, again: false, day: '', cur: null }, store.json('go')), homes = store.json('homes') || {}, log = store.json('log') || [], recent = store.json('recent') || {};
  const bundle = () => BUNDLES.find(b => b.id === go.b) || BUNDLES[0], save = () => store.set('go', JSON.stringify(go));
  const fact = (q) => { const k = q.a + q.op + q.b, l = homes[q.v] = homes[q.v] || []; if (!l.includes(k)) l.push(k); homes.last = [q.v, ...(homes.last || []).filter(x => x !== q.v)].slice(0, 3); store.set('homes', JSON.stringify(homes)); };
  const addLog = (e) => { log.push(e); log.splice(0, log.length - 60); store.set('log', JSON.stringify(log)); };
  // 날짜. 가장 늦게 본 날짜보다 앞으로는 돌아가지 않는다
  const iso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const today = () => { const n = iso(), s = store.get('seen') || ''; if (n > s) { store.set('seen', n); return n; } return s; };

  // ---- 놀이터: 규칙과 줄 ----
  const RULES = () => ['odd', 'even', ...range(1, 12).map(n => 't' + n), ...(go.top >= 2 ? ['p3'] : [])], stepOf = (r) => r === 'odd' || r === 'even' ? 2 : +r.slice(1);
  // 외운 첫머리를 피해 가운데 수에서 출발한다(7단이면 35부터). 간격은 끝까지 같다
  const series = (r, len, top = 240) => { const s = stepOf(r), room = Math.floor(top / s) - len, m = R(3, Math.max(4, Math.min(s === 1 ? 40 : s === 2 ? 20 : 7, room))), a = r === 'odd' ? 2 * m + 1 : r[0] === 'p' ? pick([1, 2, 4, 5]) : s * m; return { step: s, list: range(0, len - 1).map(i => a + i * s) }; };
  const fresh = (key, all, keep) => { const old = recent[key] || []; let c = all.filter(x => !old.includes(x)); if (!c.length) c = all; const x = pick(c); recent[key] = [x, ...old].slice(0, keep); store.set('recent', JSON.stringify(recent)); return x; };
  // 틀린 후보: 정답 가까이, 그러나 줄에 있는 수와는 겹치지 않는다
  const decoy = (v, s) => { const c = [v - 1, v + 1, v + 2, v - 2, v + s.step - 1, v + s.step + 1, v + 3, v - 3].filter(x => x > 0 && !s.list.includes(x)); return pick(c.slice(0, 4).length ? c.slice(0, 4) : [s.list[s.list.length - 1] + R(1, 9)]); };

  Object.assign(NS, { store, R, pick, range, mix, add, sub, near, BUNDLES, bundle, build, count, expand, crosses, prog: go, homes, log, addLog, save, fact, today, RULES, stepOf, series, fresh, decoy });
})();
