/* 커리큘럼 데이터. 차시 표, 문항 규칙, 쉬운 문항, 되돌아갈 곳, 활동 후보만 둔다. 화면과 저장은 모른다. */
(() => {
  'use strict';
  const NF = window.NF = window.NF || {};
  const u = (n) => n % 10, t = (n) => Math.floor(n / 10);
  const seq = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

  // ---- 문항 꼴. ans 가 빈칸에 들어갈 수 ----
  const add = (a, b) => ({ t: 'add', a, b, ans: a + b });
  const sub = (a, b) => ({ t: 'sub', a, b, ans: a - b });
  const part = (a, b) => ({ t: 'part', a, b, ans: a - b });            // a = b + □
  const upTo = (a, b) => ({ t: 'upto', a, b, ans: b - a });            // a + □ = b
  const downTo = (a, b) => ({ t: 'downto', a, b, ans: a - b });        // a − □ = b
  const add3 = (a, b, c) => ({ t: 'add3', a, b, c, ans: a + b + c });
  const sub3 = (a, b, c) => ({ t: 'sub3', a, b, c, ans: a - b - c });
  const next = (a) => ({ t: 'next', a, ans: a + 1 });
  const prev = (a) => ({ t: 'prev', a, ans: a - 1 });

  const SLOT = '□';
  // 숫자 뒤의 조사: 받침이 있으면 은/을, 없으면 는/를
  const has = (n) => [0, 1, 3, 6, 7, 8].includes(n % 10), eun = (n) => n + (has(n) ? '은' : '는'), eul = (n) => n + (has(n) ? '을' : '를');
  const tokens = (q) => ({
    add: () => [q.a, '+', q.b, '=', SLOT], sub: () => [q.a, '−', q.b, '=', SLOT], part: () => [q.a, '=', q.b, '+', SLOT],
    upto: () => [q.a, '+', SLOT, '=', q.b], downto: () => [q.a, '−', SLOT, '=', q.b],
    add3: () => [q.a, '+', q.b, '+', q.c, '=', SLOT], sub3: () => [q.a, '−', q.b, '−', q.c, '=', SLOT],
    next: () => [q.a, '→', SLOT], prev: () => [SLOT, '→', q.a]
  })[q.t]().map(String);
  // 말하기 [영어, 한국어]. full 이면 답까지 읽는다(맞힌 뒤에만 쓴다)
  const words = (q, full) => {
    const { a, b, c, ans: z } = q;
    return ({
      add: () => full ? [`${a} plus ${b} equals ${z}!`, `${a} 더하기 ${eun(b)} ${z}!`] : [`${a} plus ${b}?`, `${a} 더하기 ${eun(b)}?`],
      sub: () => full ? [`${a} minus ${b} equals ${z}!`, `${a} 빼기 ${eun(b)} ${z}!`] : [`${a} minus ${b}?`, `${a} 빼기 ${eun(b)}?`],
      part: () => full ? [`${a} is ${b} and ${z}!`, `${eun(a)} ${b}하고 ${z}!`] : [`${a} is ${b} and what?`, `${eun(a)} ${b}하고 몇?`],
      upto: () => full ? [`${a} plus ${z} equals ${b}!`, `${a} 더하기 ${eun(z)} ${b}!`] : [`${a} plus what makes ${b}?`, `${a}에 몇을 더하면 ${b}?`],
      downto: () => full ? [`${a} minus ${z} equals ${b}!`, `${a} 빼기 ${eun(z)} ${b}!`] : [`${a} minus what makes ${b}?`, `${a}에서 몇을 빼면 ${b}?`],
      add3: () => full ? [`${a} plus ${b} plus ${c} equals ${z}!`, `${a} 더하기 ${b} 더하기 ${eun(c)} ${z}!`] : [`${a} plus ${b} plus ${c}?`, `${a} 더하기 ${b} 더하기 ${eun(c)}?`],
      sub3: () => full ? [`${a} minus ${b} minus ${c} equals ${z}!`, `${a} 빼기 ${b} 빼기 ${eun(c)} ${z}!`] : [`${a} minus ${b} minus ${c}?`, `${a} 빼기 ${b} 빼기 ${eun(c)}?`],
      next: () => full ? [`${z}!`, `${z}!`] : [`What comes after ${a}?`, `${a} 다음 수는?`],
      prev: () => full ? [`${z}!`, `${z}!`] : [`What comes before ${a}?`, `${a} 앞의 수는?`]
    })[q.t]();
  };
  // 반복을 셀 때 쓰는 이름. a+b 와 b+a 는 같은 식
  const key = (q) => q.t === 'add' ? `${Math.min(q.a, q.b)}+${Math.max(q.a, q.b)}` : `${q.t}:${q.a},${q.b === undefined ? '' : q.b}${q.c === undefined ? '' : ',' + q.c}`;
  const sign = (q) => q.t.startsWith('sub') ? '-' : '+';

  // ---- 10 넘어가기 분석 ----
  const crosses = (q) => q.t === 'add3' || q.t === 'sub3' ? true : q.b >= 10 ? false : q.t === 'add' ? u(q.a) + q.b > 10 : q.t === 'sub' ? q.a > 10 && u(q.a) > 0 && u(q.a) < q.b : false;
  // 모델에서 먼저 놓는 수와 뒤에 오는 수 (4+9 는 9 를 먼저)
  const base = (q) => q.t === 'add' && q.a < 10 && q.b < 10 && q.a < q.b && crosses(q) ? [q.b, q.a] : [q.a, q.b];
  // 첫 걸음: 10(몇십)까지 가는 수와 그때 도착하는 수
  const firstStep = (q) => {
    if (q.t === 'add3') return { n: q.b, at: q.a + q.b, rest: q.c };
    if (q.t === 'sub3') return { n: q.b, at: q.a - q.b, rest: q.c };
    if (q.b >= 10 && u(q.b)) { const m = q.b - u(q.b); return { n: m, at: q.t === 'add' ? q.a + m : q.a - m, rest: u(q.b), tens: true }; }
    if (!crosses(q)) return null;
    const [x, y] = base(q), n = q.t === 'add' ? 10 - u(x) : u(x);
    return { n, at: q.t === 'add' ? x + n : x - n, rest: y - n };
  };

  // ---- 막혔을 때: 아는 작은 문제(sub)와 마지막 한 걸음(last). last 의 답은 언제나 원래 답 ----
  const help = (q) => {
    const { a, b, c } = q, ua = u(a), T = a - ua;
    const small = () => b <= 1 || (q.t === 'sub' && a === b) ? { sub: null, last: q } : q.t === 'add' ? { sub: add(a, b - 1), last: add(a + b - 1, 1) } : { sub: sub(a, b - 1), last: sub(a - b + 1, 1) };
    switch (q.t) {
      case 'part': return b === 10 && a > 10 ? { sub: q.ans > 1 ? add(10, q.ans - 1) : null, last: q } : { sub: sub(a, b), last: q };
      case 'upto': return { sub: sub(b, a), last: q };
      case 'downto': return { sub: null, last: q };
      case 'add3': return { sub: add(a, b), last: add(a + b, c) };
      case 'sub3': return { sub: sub(a, b), last: sub(a - b, c) };
      case 'next': return { sub: next(ua), last: q };
      case 'prev': return { sub: prev(ua), last: q };
      case 'add': {
        if (b >= 100) return { sub: add(a / 100, b / 100), last: q };
        const f = firstStep(q);
        if (f && f.tens) return { sub: add(a, f.n), last: add(f.at, f.rest) };
        if (f) { const [x] = base(q); return { sub: upTo(x, f.at), last: add(f.at, f.rest) }; }
        if (b >= 10) return ua === 0 ? (b === 10 ? { sub: null, last: q } : { sub: add(a, 10), last: add(a + 10, b - 10) }) : { sub: add(T, b), last: add(T + b, ua) };
        if (a < 10 || ua === 0) return small();
        return { sub: add(ua, b), last: add(T, ua + b) };
      }
      case 'sub': {
        if (b >= 100) return { sub: sub(a / 100, b / 100), last: q };
        const f = firstStep(q);
        if (f && f.tens) return { sub: sub(a, f.n), last: sub(f.at, f.rest) };
        if (f) return { sub: downTo(a, f.at), last: sub(f.at, f.rest) };
        if (b >= 10) return ua === 0 ? (b === 10 ? { sub: null, last: q } : { sub: sub(a, 10), last: sub(a - 10, b - 10) }) : { sub: sub(T, b), last: add(T - b, ua) };
        if (a <= 10) return small();
        if (ua === 0) return { sub: sub(10, b), last: add(a - 10, 10 - b) };
        return { sub: sub(ua, b), last: add(T, ua - b) };
      }
    }
  };

  // ---- 차시 표 ----
  const L = {}, order = [];
  const def = (id, o) => { const z = +id[0]; L[id] = { id, zone: z, mix: false, models: [], ...o }; order.push(id); };
  const uniq = (qs) => { const s = new Set(); return qs.filter(q => { const k = JSON.stringify(q); return !s.has(k) && s.add(k); }); };
  const grid = (as, bs, make, ok) => as.flatMap(a => bs.filter(b => ok(a, b)).map(b => make(a, b)));

  def('0-1', { tag: '+1 ~ +5', name: '+1~+5', op: '+', ns: seq(1, 5), core: () => grid(seq(1, 9), seq(1, 5), add, (a, b) => a + b <= 10), easy: () => grid(seq(1, 4), seq(1, 2), add, (a, b) => a + b <= 5), models: ['frame'], fb: null });
  def('0-2', { tag: '−1 ~ −5', name: '−1~−5', op: '-', ns: seq(1, 5), core: () => grid(seq(2, 10), seq(1, 5), sub, (a, b) => b < a), easy: () => grid(seq(2, 5), seq(1, 2), sub, (a, b) => b < a), models: ['frame'], fb: null });
  def('0-3', { tag: '□ + □ = 10', name: '10의 짝', core: () => seq(1, 9).map(a => upTo(a, 10)), easy: () => [9, 8, 5].map(a => upTo(a, 10)), models: ['frame'], fb: null });

  def('1-1', { tag: '10 + □', name: '십몇 = 10과 몇', core: () => seq(11, 19).map(a => part(a, 10)), easy: () => seq(1, 9).map(x => add(10, x)), twin: (q) => add(10, q.ans), models: ['frame'], fb: '0-3' });
  def('1-2', { tag: '17 − 7', name: '10만 남기기, 낱개만 남기기', core: () => seq(11, 19).flatMap(a => [sub(a, u(a)), sub(a, 10)]), easy: () => seq(1, 9).flatMap(x => [sub(x, x), add(10, x)]), twin: (q) => add(10, u(q.a)), models: ['frame'], fb: '1-1' });

  // 구역 2: 10은 그대로. 쉬운 짝은 10을 뗀 식
  const z2 = (id, op, bs) => { const core = () => grid(op === '+' ? seq(11, 18) : seq(12, 19), bs, op === '+' ? add : sub, (a, b) => op === '+' ? u(a) + b <= 9 : u(a) > b), twin = (q) => (op === '+' ? add : sub)(q.a - 10, q.b), s = op === '+' ? '+' : '−';
    def(id, { tag: bs.map(b => s + b).join(' '), name: bs.map(b => s + b).join('·'), op, ns: bs, core, twin, easy: () => uniq(core().map(twin)), models: ['frame'], fb: op === '+' ? '1-1' : '1-2' }); };
  z2('2-1', '+', [1, 2]); z2('2-2', '-', [1, 2]); z2('2-3', '+', [3]); z2('2-4', '-', [3]); z2('2-5', '+', [4]); z2('2-6', '-', [4]); z2('2-7', '+', [5]); z2('2-8', '-', [5]); z2('2-9', '+', [6, 7, 8]); z2('2-10', '-', [6, 7, 8]);
  const mixOf = (id, from, o = {}) => def(id, { mix: true, tag: '섞기', name: '섞기', from, core: () => from.flatMap(f => L[f].core().map(q => ({ ...q, src: f }))), easy: () => [], twin: (q) => L[q.src].twin(q), ...o });
  mixOf('2-11', seq(3, 10).map(i => '2-' + i), { tag: '+ −' });

  const z3 = (id, op) => { const core = () => grid(op === '+' ? seq(21, 98) : seq(22, 99), seq(1, 8), op === '+' ? add : sub, (a, b) => op === '+' ? u(a) >= 1 && u(a) + b <= 9 : u(a) > b), twin = (q) => (op === '+' ? add : sub)(10 + u(q.a), q.b);
    def(id, { tag: op === '+' ? '23 + 4' : '28 − 5', name: op === '+' ? '몇십몇 + 몇' : '몇십몇 − 몇', op, ns: seq(1, 8), evenN: true, core, twin, easy: () => uniq(core().map(twin)), models: ['stairs'], fb: op === '+' ? '2-9' : '2-10' }); };
  z3('3-1', '+'); z3('3-2', '-'); mixOf('3-3', ['3-1', '3-2'], { tag: '+ −' });

  def('4-1', { tag: '5 = 2 + □', name: '수 쪼개기', core: () => seq(3, 9).flatMap(n => seq(1, n - 1).map(p => part(n, p))), easy: () => seq(1, 9).map(p => part(10, p)), models: ['train'], fb: '0-3' });
  def('4-2', { tag: '8 + 2 + 3', name: '10에서 쉬고 더 가기', core: () => seq(5, 9).flatMap(a => seq(1, a - 1).map(r => add3(a, 10 - a, r))), easy: () => seq(1, 9).map(r => add(10, r)), models: ['frame'], fb: '4-1' });

  // 구역 5: 10 넘는 다리
  const z5 = (id, N) => def(id, { tag: '+' + N, name: '+' + N, op: '+', ns: [N], N, core: () => seq(2, 9).filter(a => a + N >= 11).map(a => add(a, N)),
    easy: () => [...new Set([...seq(1, 18).filter(a => u(a) + N <= 9), 10 - N, ...seq(1, 9).map(x => x * 10)])].filter(a => a > 0).map(a => add(a, N)), models: ['frame', 'train'], ask: true, fb: ['4-1', '4-2'], ...(N === 3 ? { demo: () => [add(9, 2)] } : {}) });
  [[1, 3], [2, 4], [3, 5], [4, 9], [5, 8], [6, 7], [7, 6]].forEach(([i, N]) => z5('5-' + i, N));
  mixOf('5-8', seq(1, 7).map(i => '5-' + i), { tag: '8 + 5', ask: true });

  // 구역 6: 10으로 내려오기
  def('6-1', { tag: '13 − 3 − 2', name: '10에서 쉬고 더 빼기', core: () => seq(11, 18).flatMap(a => seq(1, 9 - u(a)).map(r => sub3(a, u(a), r))), easy: () => seq(1, 9).map(r => sub(10, r)), models: ['stairs'], ask: true, fb: '1-2' });
  const z6 = (id, N) => def(id, { tag: '−' + N, name: '−' + N, op: '-', ns: [N], N, core: () => seq(11, 18).filter(a => a - N <= 9).map(a => sub(a, N)),
    easy: () => [...new Set([...seq(1, 10).filter(a => a > N), ...seq(11, 99).filter(a => u(a) >= N)])].map(a => sub(a, N)), models: ['stairs', 'frame'], ask: true, fb: ['6-1', '4-1'], ...(N === 3 ? { demo: () => [sub(11, 2)] } : {}) });
  seq(3, 9).forEach(N => z6('6-' + (N - 1), N));
  mixOf('6-9', [...seq(1, 7).map(i => '5-' + i), ...seq(2, 8).map(i => '6-' + i)], { tag: '+ −', half: true, ask: true });

  // 구역 7: 몇십 넘는 다리
  def('7-1', { tag: '37 + 3', name: '몇십 딱 채우기', op: '+', ns: seq(1, 9), core: () => seq(11, 89).filter(a => u(a)).map(a => add(a, 10 - u(a))), easy: () => seq(1, 9).map(a => add(a, 10 - a)), twin: (q) => add(u(q.a), q.b), models: ['stairs'], fb: '0-3' });
  const sameN = (op) => (N) => op === '+' ? { 3: '5-1', 4: '5-2', 5: '5-3', 9: '5-4', 8: '5-5', 7: '5-6', 6: '5-7' }[N] : '6-' + (N - 1);
  const z7 = (id, op, cycle) => { const s = op === '+' ? '+' : '−', twin = op === '+' ? (q) => add(u(q.a), q.b) : (q) => sub(10 + u(q.a), q.b), one = (N) => (op === '+' ? seq(11, 89).filter(a => u(a) + N >= 11) : seq(21, 99).filter(a => u(a) && u(a) < N)).map(a => (op === '+' ? add : sub)(a, N));
    def(id, { tag: s + cycle[0], tagN: (N) => s + N, name: cycle.map(N => s + N).join('·'), op, ns: cycle, cycle, core: (N) => N ? one(N) : cycle.flatMap(one), twin, easy: (N) => uniq((N ? one(N) : cycle.flatMap(one)).map(twin)), models: ['stairs'], ask: true, fb: sameN(op) }); };
  z7('7-2', '+', [3, 4, 5]); z7('7-3', '+', [9, 8, 7, 6]);
  def('7-4', { tag: '40 − 3', name: '몇십에서 빼기', op: '-', ns: seq(1, 9), core: () => seq(2, 9).flatMap(x => seq(1, 9).map(b => sub(x * 10, b))), easy: () => seq(1, 9).map(b => sub(10, b)), twin: (q) => sub(10, q.b), models: ['stairs'], fb: '0-3' });
  z7('7-5', '-', [3, 4, 5]); z7('7-6', '-', [6, 7, 8, 9]);
  mixOf('7-7', ['7-2', '7-3', '7-5', '7-6'], { tag: '+ −', half: true, ask: true });

  // 구역 8: 두 자리 산꼭대기
  const tens = seq(1, 9).map(x => x * 10), two = (lo, hi) => seq(lo, hi).filter(a => u(a));
  const z81 = (id, op) => { const f = op === '+' ? add : sub, core = () => grid(two(op === '+' ? 11 : 21, op === '+' ? 89 : 99), tens, f, (a, b) => op === '+' ? a + b <= 99 : t(a) > t(b)), twin = (q) => f(q.a - u(q.a), q.b); def(id, { tag: op === '+' ? '34 + 20' : '54 − 20', name: (op === '+' ? '+' : '−') + ' 몇십', op, ns: tens, core, twin, easy: () => uniq(core().map(twin)), models: ['stairs'], fb: '3-3' }); };
  const z83 = (id, op, over, name, fb) => { const f = op === '+' ? add : sub, ok = (a, b) => op === '+' ? (over ? u(a) + u(b) >= 11 && t(a) + t(b) <= 8 : u(a) <= 8 && u(b) <= 8 && u(a) + u(b) <= 9 && t(a) + t(b) <= 9) : t(a) > t(b) && (over ? u(a) < u(b) : u(a) > u(b));
    const twin = (q) => f(q.a, q.b - u(q.b)); let all; const core = (_, first) => { all = all || grid(two(11, 99), two(11, 99), f, ok); return first ? all.filter(q => t(q.b) === 1) : all; };
    def(id, { tag: op === '+' ? (over ? '27 + 15' : '23 + 14') : (over ? '42 − 17' : '38 − 15'), name, op, over, firstTen: true, core, twin, easy: (_, first) => uniq(core(_, first).map(twin)), models: ['stairs'], ask: true, fb }); };
  z81('8-1', '+'); z81('8-2', '-');
  z83('8-3', '+', false, '두 자리 + 두 자리, 안 넘음', '8-1'); z83('8-4', '-', false, '두 자리 − 두 자리, 안 넘음', '8-2'); z83('8-5', '+', true, '받아올림', '7-3'); z83('8-6', '-', true, '받아내림', '7-6');
  mixOf('8-7', ['8-3', '8-4', '8-5', '8-6'], { tag: '+ −', overHalf: true, ask: true });

  const ZONES = ['준비 마을', '십몇 마을', '10은 그대로', '큰 수도 그대로', '10 앞 연습장', '10 넘는 다리', '10으로 내려오기', '몇십 넘는 다리', '두 자리 산꼭대기'];
  const MODEL = { frame: [0, 1, 2, 4, 5, 6, 7], train: [0, 1, 2, 3, 4, 5, 6, 7, 8], stairs: [2, 3, 4, 5, 6, 7, 8] }, FORM = { hive: [0, 1, 2, 3, 4, 5, 6, 7, 8], twin: [1, 2, 3, 7, 8] };
  const inZone = (tb, z) => Object.keys(tb).filter(k => tb[k].includes(z));

  // ---- 몸풀기, 큰 수, 첫날 ----
  const warm = [...grid(seq(1, 9), seq(1, 9), add, (a, b) => a + b <= 10), ...grid(seq(2, 10), seq(1, 9), sub, (a, b) => b < a)];
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const big = (passed) => {
    const unit = (lo, hi) => { let n; do n = R(lo, hi); while (u(n) < 1 || u(n) > 8); return n; };
    if (!passed(3)) return Math.random() < .5 ? add(100, R(1, 9)) : Math.random() < .5 ? next(unit(101, 998)) : prev(unit(101, 998));
    if (passed(7) && Math.random() < .5) { const x = R(1, 8), y = R(1, 9 - x); return Math.random() < .5 ? add(x * 100, y * 100) : sub((x + y) * 100, y * 100); }
    for (;;) { const a = Math.random() < .4 ? R(21, 98) : R(101, 998), b = R(1, 8); if (u(a) + b <= 9 && u(a) && Math.random() < .5) return add(a, b); if (u(a) > b) return sub(a, b); }
  };
  const FIRST = [add(6, 3), add(10, 6), part(15, 10), add(13, 4), sub(18, 5), add(42, 5), sub(67, 4), add(9, 4), add(7, 5), sub(14, 6)], EXTRA = sub(5, 2), LAST = next(387);
  // r[i] 는 'now' | 'count' | 'stuck' (i 는 문제 번호 1~10), x 는 5−2
  const place = (r, x) => {
    const no = (i) => r[i] !== 'now';
    if (r[1] === 'stuck' && x === 'stuck') return '0-1';
    if (no(2) || no(3)) return '1-1';
    if (no(4)) return '2-1'; if (no(5)) return '2-2';
    if (no(6)) return '3-1'; if (no(7)) return '3-2';
    if (no(8) || no(9)) return '4-1';
    return no(10) ? '5-8' : '7-1';
  };

  // ---- 고르기 보기 ----
  const mixup = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const options = (ans, n = 4) => {
    const near = mixup([ans - 1, ans + 1]), far = mixup([ans - 10, ans + 10]).filter(v => v >= 0), set = new Set([ans]);
    [near[0], far[0], ...mixup([near[1], far[1]]), ...mixup([ans - 2, ans + 2]), ans + 3, ans + 4, ans + 5, ans + 6].forEach(v => { if (v !== undefined && v >= 0 && set.size < n) set.add(v); });
    return mixup([...set]);
  };
  // 첫 걸음 보기. kind: 'n'(몇 개) 'pair'(두 칸) 'floor'(도착 층) 'value'(십 먼저 뛴 값). 정답이 'no' 면 안 넘어요
  const firstOptions = (q, kind) => {
    const f = firstStep(q);
    if (kind === 'value') return { ans: f.at, opts: options(f.at) };
    const b = q.c ? q.b + q.c : base(q)[1], down = q.t.startsWith('sub');
    if (kind === 'floor') { const x = base(q)[0], ten = down ? x - (u(x) || 10) : x - u(x) + 10, set = [ten, ...mixup([ten - 1, ten + 1, ten + 2, ...(f ? [q.ans] : [])]).filter((v, i, a) => v >= 0 && v !== ten && a.indexOf(v) === i && (f || v !== q.ans)).slice(0, 2)]; return { ans: f ? f.at : 'no', opts: [...mixup(f || ten !== q.ans ? set : [ten - 1, ten + 1, ten + 2].filter(v => v !== x)).slice(0, 3), 'no'] }; }
    const pool = kind === 'pair' ? seq(1, b - 1).concat(b) : seq(1, Math.max(4, Math.min(9, b))), good = f ? f.n : R(1, Math.max(1, b - 1)), rest = pool.filter(v => v !== good).sort((x, y) => Math.abs(x - good) - Math.abs(y - good) || Math.random() - .5).slice(0, 2);
    return { ans: f ? f.n : 'no', opts: [...mixup([good, ...rest]), 'no'], total: b };
  };

  NF.C = { L, order, ZONES, MODEL, FORM, inZone, warm, big, FIRST, EXTRA, LAST, place, tokens, words, key, sign, eun, eul, crosses, base, firstStep, help, options, firstOptions, SLOT, u, t, seq, mixup, R, add, sub, uniq, next, prev };
})();
