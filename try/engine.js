/* 차시 엔진: 저장, 배치, 미션 짜기, 판정, 복습. 화면은 모른다. */
(() => {
  'use strict';
  const NF = window.NF, C = NF.C, { L, order, R, mixup, key, sign, u, t } = C;
  const store = { get(k) { try { return localStorage.getItem('nftry_' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('nftry_' + k, String(v)); } catch {} }, json(k) { try { return JSON.parse(store.get(k)); } catch { return null; } } };

  // ---- 날짜(기기 날짜) ----
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const num = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }, days = (a, b) => num(b) - num(a);
  const plus = (s, n) => new Date((num(s) + n) * 864e5).toISOString().slice(0, 10);

  const fresh = () => ({ v: 1, first: { i: 0, res: [] }, placed: null, cur: null, mode: 'normal', detour: null, L: {}, rev: {}, hist: {}, seq: 1, acts: {}, hive: 0, demo: 0, lastEq: [], warm: [], t0: [], fast: 0, skip: null, lastPass: null, mission: null, lastDay: null, doneDay: null, steps: {}, log: [], notes: [], fingers: {}, rtN: {} });
  let st = store.json('course') || fresh(); if (st.v !== 1) st = fresh();
  const save = () => store.set('course', JSON.stringify(st));
  const les = (id) => st.L[id] = st.L[id] || { runs: [], backs: 0, done: null, day: null, n: 0 };

  // ---- 위치 ----
  const at = (id) => order.indexOf(id);
  const isDone = (id) => !!(st.L[id] && st.L[id].done) || (st.cur && L[id].zone > 0 && at(id) < at(st.cur) && !(st.skip || []).includes(id));
  const passedZone = (z) => !!st.cur && order.filter(i => L[i].zone === z).every(isDone);
  const median = (a) => { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const T0 = () => st.t0.length < 10 ? 3 : Math.max(2, Math.min(5, median(st.t0)));
  const limit = (id) => { const z = L[id].zone; return T0() + (z <= 3 ? 2 : z <= 6 ? (L[id].mix ? 3 : 4) : z === 7 ? 5 : 8); };
  // 막힘 / 느림 / 바로 / ok(20초 넘거나 잴 수 없었음: 정답으로만)
  const grade = (stuck, rt, lim) => stuck ? 'stuck' : rt === null || rt > 20 ? 'ok' : rt <= lim ? 'now' : 'slow';

  // ---- 첫날 ----
  const firstPlace = () => { const r = {}, f = st.first; let x = null; f.res.forEach(o => { if (o.no === 'x') x = o.g; else if (o.no) r[o.no] = o.finger && o.g === 'now' ? 'count' : o.g; }); return C.place(r, x); };
  const firstNext = () => { // 다음에 낼 문제
    const f = st.first, done = (no) => f.res.some(o => o.no === no), stuck = f.res.filter(o => o.no >= 2 && o.g === 'stuck').length;
    if (!done(1)) return { no: 1, q: C.FIRST[0] };
    if (f.res.find(o => o.no === 1).g === 'stuck' && !done('x')) return { no: 'x', q: C.EXTRA };
    if (stuck < 2) for (let i = 2; i <= 10; i++) if (!done(i)) return { no: i, q: C.FIRST[i - 1] };
    return done(0) ? null : { no: 0, q: C.LAST };
  };
  const firstAnswer = (no, right, rt) => { if (st.first.res.some(o => o.no === no)) return; st.first.res.push({ no, g: !right ? 'stuck' : rt !== null && rt <= 5 ? 'now' : 'count', rt, finger: false }); if (!firstNext()) { st.placed = { day: today(), id: firstPlace() }; go(st.placed.id); } save(); };
  const go = (id) => { st.cur = id; st.mode = 'normal'; st.detour = null; st.skip = null; st.fast = 0; st.mission = null; };

  // ---- 미션 짜기 ----
  const seen = (id, q) => ((st.hist[id] || {})[key(q)]) || [0, 0];
  // 규칙을 어긴 만큼 벌점. 앞 번호 규칙일수록 크다(1번 규칙은 후보 자체로 지킨다)
  const cost = (q, items, cx) => {
    let s = 0; const k = key(q), n = items.length, same = items.filter(i => i.role !== 'demo' && key(i.q) === k);
    if (same.some(i => i.part === cx.part) || same.length > 1) s += 1e6;
    if (cx.id) s += same.length * 6000; // 한 미션 안에서는 아직 안 나온 핵심 먼저
    if (items.slice(Math.max(0, n - 3)).some(i => key(i.q) === k)) s += 1e5;
    const p = items[n - 1]; if (p && (p.q.ans === q.ans || p.q.a === q.a)) s += 1e4;
    if (cx.min !== undefined) s += Math.min(9, seen(cx.id, q)[0] - cx.min) * 300;
    if (cx.first && st.lastEq[0] === k) s += 60;
    if (cx.demo && cx.demo.includes(k)) s += 30;
    if (cx.recent && cx.recent.has(k)) s += 5;
    return s;
  };
  const pickBest = (pool, items, cx) => {
    if (pool.length > 260) { const p = pool; pool = Array.from({ length: 260 }, () => p[R(0, p.length - 1)]); }
    if (cx.id) cx.min = Math.min(...pool.map(q => seen(cx.id, q)[0]));
    let best = null, bs = 1e12; for (const q of mixup(pool)) { const s = cost(q, items, cx) + (cx.id ? seen(cx.id, q)[1] / (st.seq + 1) : 0) + (cx.rank ? cx.rank(q) : 0); if (s < bs) { bs = s; best = q; } } return [best, bs >= 5 ? Math.floor(bs / 5) * 5 : 0];
  };
  // 벌집 뛰어 세기 길: 매 걸음이 이 차시의 핵심 또는 쉬운 문항
  const chains = (core, easy, len) => {
    const by = new Map(); [...core.map(q => ({ q, r: 'core' })), ...easy.map(q => ({ q, r: 'easy' }))].forEach(e => { if (e.q.t !== 'add' && e.q.t !== 'sub') return; const k = `${e.q.t}${e.q.a},${e.q.b}`; if (!by.has(k)) by.set(k, e); });
    const out = []; for (const e of by.values()) { const N = e.q.b; if (N === 0 || e.q.a % N === 0) continue; const c = [e]; let x = e; while (c.length < len && (x = by.get(`${x.q.t}${x.q.ans},${N}`))) c.push(x); if (c.length === len) out.push(c); } return out;
  };
  const chosen = (names) => names.slice().sort((a, b) => (st.acts[a] || 0) - (st.acts[b] || 0) || Math.random() - .5)[0];
  const RANK = (q) => { const g = q.t.startsWith('sub') ? u(q.a) : 10 - u(q.a); return (g + (q.c || q.b)) * 300; }; // 쉬운 판: 10에 가까운 a, 작은 b 먼저

  function plan() { // 오늘 할 차시
    const gap = st.lastDay && days(st.lastDay, today()) >= 7 && st.lastPass && L[st.lastPass];
    if (gap && st.lastPass !== st.cur) return { id: st.lastPass, N: null, mode: 'normal', kind: 'gap' };
    if (st.detour) return { id: st.detour.id, N: st.detour.N || null, mode: 'normal', kind: 'detour' };
    return { id: st.cur, N: null, mode: st.mode, kind: 'main' };
  }
  function build(force) {
    const p = force || plan(), l = L[p.id], o = les(p.id), light = p.mode === 'light';
    const N = l.cycle ? (l.cycle.includes(p.N) ? p.N : l.cycle[o.n % l.cycle.length]) : null, firstTen = l.firstTen && o.n < 2;
    let core = l.core(N, firstTen); const easy = l.easy(N, firstTen), k = core.length, src = (q) => q.src || p.id;
    const strip = (q) => { const { src: _, ...r } = q; return r; };
    const zone = l.zone, forms = C.inZone(C.FORM, zone), models = C.inZone(C.MODEL, zone);
    let a1, a2; if (l.mix) a1 = chosen([...models, ...forms]); else { const last = Math.max(0, ...models.map(m => st.acts[m] || 0)), m2 = models.length > 1 ? models.filter(m => !(st.acts[m] && st.acts[m] === last)) : models; a1 = chosen(m2.length ? m2 : models); a2 = chosen(forms); }
    const recent = new Set(st.warm.filter(w => days(w[0], today()) < 3).map(w => w[1]));
    const due = Object.entries(st.rev).filter(([id, r]) => r.due <= today() && id !== p.id).sort((x, y) => x[1].due < y[1].due ? -1 : 1)[0];
    let hiveSkip = !l.mix && a2 === 'hive' && st.hive % 2 === 0;
    let best = null, bestS = 1e15;
    for (let tr = 0; tr < 50 && bestS > 0; tr++) {
      const items = []; let s = 0; const demoKeys = [];
      const put = (part, act, role, pool, cx = {}) => { const [q, c] = pickBest(pool, items, { part, ...cx }); if (role !== 'demo') s += c; items.push({ part, act, role, q: strip(q), src: src(q) }); return q; };
      // 1 몸풀기
      put('warm', 'eq', 'warm', C.warm, { recent });
      if (due) for (let i = 0; i < 2; i++) { const d = L[due[0]], c = d.core(); put('warm', 'eq', 'rev', c, { id: due[0], recent }); items[items.length - 1].src = due[0]; }
      else for (let i = 0; i < 2; i++) put('warm', 'eq', 'warm', C.warm, { recent });
      const big = () => Array.from({ length: 12 }, () => C.big(passedZone)); put('warm', 'eq', 'big', big(), { recent });
      // 2 보기
      if (!l.mix) { const m = l.models[st.demo % l.models.length], nd = zone === 0 && light ? 4 : 2; for (let i = 0; i < nd; i++) { const pool = l.demo ? (i ? easy : l.demo()) : core.filter(q => !demoKeys.includes(key(q))); const q = put('demo', m, 'demo', pool.length ? pool : core); demoKeys.push(key(q)); items[items.length - 1].child = i % 2 === 1; } }
      const demo = k >= 5 && !l.mix ? demoKeys : null, id = p.id;
      if (l.mix) {
        // 섞기: 활동 3 + 식 7, 모두 핵심. 같은 부호가 3번 이어지지 않게
        let sg; const pm = core.some(q => sign(q) === '-') && core.some(q => sign(q) === '+');
        if (pm) do { sg = mixup([...'+++++-----']); } while (sg.some((c, i) => i > 1 && c === sg[i - 1] && c === sg[i - 2]));
        const over = l.overHalf ? mixup([1, 1, 1, 1, 1, 1, 0, 0, 0, 0]) : null;
        for (let i = 0; i < 10; i++) put(i < 3 ? 'act1' : 'eq', i < 3 ? a1 : 'eq', 'core', core.filter(q => (!pm || sign(q) === sg[i]) && (!over || !!L[q.src].over === !!over[i])), { id, first: i === 3 });
      } else {
        const actCore = light ? Math.min(2, k) : Math.min(4, k), c1 = Math.ceil(actCore / 2), c2 = actCore - c1, eqCore = light ? Math.min(2, k) : Math.min(3, k), rank = light ? RANK : null;
        const roles = (c, n) => mixup([...Array(c).fill('core'), ...Array(n - c).fill('easy')]);
        roles(c1, 3).forEach(r => put('act1', a1, r, r === 'core' ? core : easy, r === 'core' ? { id, rank } : {}));
        let rest = roles(c2, 3);
        if (hiveSkip) {
          let bc = null, bcs = 1e12; for (const len of [3, 2]) { if (bc) break; for (const c of mixup(chains(core, easy, len)).slice(0, 80)) { const n = c.filter(e => e.r === 'core').length; if (n > c2 || c2 - n > 3 - len) continue; const tmp = items.slice(); let v = 0; c.forEach((e, i) => { const cc = cost(e.q, tmp, { part: 'act2', id: e.r === 'core' ? id : null }); v += i && cc < 1e5 ? 0 : cc; if (e.r === 'core' && items.some(x => x.role === 'core' && key(x.q) === key(e.q))) v += 9000; tmp.push({ part: 'act2', role: e.r, q: e.q }); }); v += c.filter(e => e.r === 'core').reduce((x, e) => x + seen(id, e.q)[0] * 300 + (rank ? rank(e.q) / 100 : 0), 0) + Math.random(); if (v < bcs) { bcs = v; bc = c; } } }
          if (bcs >= 9000) bc = null; // 같은 핵심이 되풀이되면 식 길로
          if (bc) { bc.forEach((e, i) => items.push({ part: 'act2', act: 'hive', role: e.r, q: strip(e.q), src: id, chain: true, start: !i })); if (bcs >= 1e4) s += Math.floor(bcs / 1e4) * 1e4; const got = bc.filter(e => e.r === 'core').length; rest = 3 - bc.length ? [got < c2 ? 'core' : 'easy'] : []; }
        }
        rest.forEach(r => put('act2', a2, r, r === 'core' ? core : easy, r === 'core' ? { id, rank } : {}));
        ['easy', ...roles(eqCore, 3)].forEach((r, i) => put('eq', 'eq', r, r === 'core' ? core : easy, r === 'core' ? { id, rank, demo } : { first: i === 0 }));
      }
      put('end', 'eq', 'big', big(), { recent });
      const eqk = items.filter(i => i.part === 'eq').map(i => key(i.q)); if (eqk.join() === st.lastEq.join()) s += 60;
      if (s < bestS) { bestS = s; best = items; }
      if (tr > 12 && bestS < 1e4) break;
    }
    best.forEach(i => { i.s = {}; });
    const kinds = {}; if (a2 === 'hive' || a1 === 'hive') kinds.hive = 1;
    st.mission = { day: today(), id: p.id, N, mode: p.mode, kind: p.kind, acts: l.mix ? [a1] : [a1, a2], items: best, i: 0, used: 0, seed: R(1, 1e6), early: null, streak: 0, wrong: { one: 0, ten: 0 }, score: bestS };
    save(); return st.mission;
  }
  const mission = () => st.mission && st.mission.day === today() ? st.mission : null;
  const doneToday = () => st.doneDay === today();

  // 문항이 끝날 때. 저장이 먼저라 앱이 꺼져도 두 번 세지 않는다
  function finishItem(rt) {
    const m = st.mission, it = m.items[m.i], s = it.s; if (!it || s.done) return false; s.done = true;
    if (it.role !== 'demo') {
      s.g = grade(!!s.stuck, it.act === 'eq' ? rt : null, it.role === 'warm' ? 99 : limit(it.src)); s.rt = rt;
      if (it.role === 'core' || it.role === 'rev') { const h = st.hist[it.src] = st.hist[it.src] || {}, n = (h[key(it.q)] || [0])[0] + 1; h[key(it.q)] = [n, st.seq]; if (L[m.id].mix && it.role === 'core') { const x = st.hist[m.id] = st.hist[m.id] || {}; x[key(it.q)] = [((x[key(it.q)] || [0])[0]) + 1, st.seq]; } }
      st.seq++;
      if (it.role === 'warm' && !s.stuck && rt !== null && rt <= 20) { st.t0.push(rt); if (st.t0.length > 10) st.t0.shift(); }
      if (it.role === 'core' && it.act === 'eq' && s.g !== 'stuck' && s.g !== 'ok' && it.q.t === 'add') { const a = st.rtN[it.q.b] = st.rtN[it.q.b] || []; if (it.q.b < 10) { a.push(+rt.toFixed(1)); if (a.length > 12) a.shift(); } else delete st.rtN[it.q.b]; }
      if (it.part === 'warm' || it.part === 'end') st.warm.push([today(), key(it.q)]);
      m.streak = s.stuck && ['act1', 'act2', 'eq'].includes(it.part) ? m.streak + 1 : 0;
    }
    m.i++;
    const coreStuck = m.items.filter(i => i.role === 'core' && i.s.stuck).length;
    if (!m.early && coreStuck >= 4) cut('stuck');
    else if (m.streak >= 2) { m.streak = 0; giveEasy(); }
    save(); return true;
  }
  const cut = (why) => { const m = st.mission; if (m.items[m.i] && m.items[m.i].part !== 'end') { m.early = why; m.items = [...m.items.slice(0, m.i), ...m.items.slice(m.i).filter(i => i.part === 'end')]; save(); } };
  // 두 문항 연속으로 막히면 다음은 쉬운 문항
  function giveEasy() {
    const m = st.mission, nx = m.items[m.i]; if (!nx || !['act1', 'act2', 'eq'].includes(nx.part) || nx.role === 'easy') return;
    const j = m.items.findIndex((i, n) => n > m.i && i.part === nx.part && i.role === 'easy');
    if (j > 0) { const [e] = m.items.splice(j, 1); m.items.splice(m.i, 0, e); }
    else { const l = L[nx.src], pool = l.easy(m.N && l.cycle ? m.N : nx.q.b), [q] = pickBest(pool, m.items.slice(0, m.i), { part: nx.part }); m.items.splice(m.i, 0, { part: nx.part, act: nx.act, role: 'easy', q, src: nx.src, s: {}, extra: true }); }
    if (nx.part === 'act2') m.items.forEach(i => { if (i.part === 'act2' && !i.s.done) i.chain = false; });
  }
  const timeUp = () => { const m = mission(); if (m && !m.early && m.used >= 600) cut('time'); };

  // ---- 판정 ----
  const review = (id, kind) => { if (L[id].zone === 0 || L[id].mix) return; const iv = kind === 'temp' ? [1, 3, 7, 14] : [3, 14]; st.rev[id] = { day: today(), iv, i: 0, due: plus(today(), iv[0]), bad: 0 }; };
  const note = (text) => { st.notes.push([today(), text]); if (st.notes.length > 20) st.notes.shift(); };
  function pass(id, kind) {
    const o = les(id); o.done = kind; o.day = today(); st.lastPass = id; review(id, kind); st.mode = 'normal';
    if (L[id].mix && st.skip) { st.skip.forEach(i => { const x = les(i); if (!x.done) { x.done = kind; x.day = today(); review(i, kind); } }); st.skip = null; }
    const n = order[at(id) + 1]; if (n) { if (L[n].zone !== L[id].zone) st.fast = 0; st.cur = n; }
  }
  const back = (id, q) => { const f = L[id].fb; return Array.isArray(f) ? (q.firstStuck > q.coreStuck ? f[0] : f[1]) : typeof f === 'function' ? f(q.N) : f; };
  function judge() {
    const m = st.mission, l = L[m.id], o = les(m.id), it = m.items, core = it.filter(i => i.role === 'core' && i.s.done), eq = core.filter(i => i.part === 'eq'), eqPlan = l.mix ? 7 : m.mode === 'light' ? Math.min(2, l.core(m.N).length) : Math.min(3, l.core(m.N).length);
    const r = { day: m.day, mode: m.mode, N: m.N, coreN: core.length, coreStuck: core.filter(i => i.s.stuck).length, eqN: eq.length, eqStuck: eq.filter(i => i.s.stuck).length, eqSlow: eq.filter(i => i.s.g === 'slow').length, eqNow: eq.filter(i => i.s.g === 'now').length, firstStuck: it.filter(i => i.s.fstuck && i.role !== 'demo').length, full: eq.length >= eqPlan, early: m.early };
    const bySrc = {}; core.filter(i => i.s.stuck).forEach(i => { bySrc[i.src] = (bySrc[i.src] || 0) + 1; });
    let verdict = '';
    // 복습 결과
    const rv = it.filter(i => i.role === 'rev' && i.s.done);
    if (rv.length === 2) { const id = rv[0].src, v = st.rev[id]; if (v) {
      const slow = rv.filter(i => i.s.g === 'slow').length;
      if (!rv.some(i => i.s.stuck) && slow <= 1) { v.bad = 0; v.i++; if (v.i >= v.iv.length) delete st.rev[id]; else { v.due = plus(v.day, v.iv[v.i]); if (v.due <= today()) v.due = plus(today(), 1); } }
      else { v.due = plus(today(), 2); if (++v.bad >= 2) { v.bad = 0; v.day1 = true; } } } }
    o.n++; o.runs.push(r); if (o.runs.length > 12) o.runs.shift();
    if (m.kind === 'gap') verdict = '쉬었다 돌아온 날';
    else if (m.kind === 'detour') { if (st.detour && --st.detour.left <= 0) { st.detour = null; st.mode = 'normal'; } verdict = '돌아가서 다지기'; }
    else if (l.mix) {
      o.mixN = (o.mixN || 0) + 1;
      if (r.full && r.coreStuck <= 1 && r.eqSlow <= 2) { pass(m.id, 'pass'); verdict = '통과'; }
      else if (o.mixN >= 3) { pass(m.id, 'temp'); verdict = '임시 통과'; }
      else { const w = Object.keys(bySrc).sort((a, b) => bySrc[b] - bySrc[a] || at(a) - at(b))[0]; if (w) { const q = core.find(i => i.src === w && i.s.stuck).q; st.detour = { id: w, left: 1, N: q.b }; verdict = '막힌 차시로'; } else verdict = '섞기 한 번 더'; }
    } else if (l.zone === 0 && ((m.mode === 'normal' && (r.coreStuck >= 3 || m.early === 'stuck')) || (m.mode === 'light' && r.coreStuck >= 2))) { if (m.mode === 'light') note(`${l.name}에서 많이 막혀 보기를 늘려 되풀이합니다.`); st.mode = 'light'; verdict = '쉬운 판'; }
    else if (m.mode === 'normal' && (r.coreStuck >= 3 || m.early === 'stuck')) { st.mode = 'light'; verdict = '다음은 쉬운 판'; st.fast = 0; }
    else if (m.mode === 'light' && r.coreStuck >= 2) {
      o.backs++; st.mode = 'normal';
      if (o.backs >= 2) { o.backs = 0; const mx = order.slice(0, at(m.id)).reverse().find(i => L[i].mix && isDone(i)); st.detour = { id: mx || '1-2', left: 3 }; note(`${m.id} (${l.name})에서 두 번째로 되돌아갔습니다. 3번은 쉬어 갑니다.`); verdict = '쉬어 가기 3번'; }
      else { st.detour = { id: back(m.id, r), left: 1, N: m.N }; verdict = '되돌아가기'; }
    } else if (m.mode === 'light') { st.mode = 'normal'; verdict = '다시 보통 판'; }
    else {
      const k = l.core(m.N).length, runs = o.runs.filter(x => x.mode === 'normal'); o.normal = (o.normal || 0) + 1; const two = runs.slice(-2), sum = (f) => two.reduce((s, x) => s + x[f], 0);
      if (o.n === 1 && k >= 3 && !l.cycle && r.full && r.eqNow === r.eqN && r.coreStuck <= 1 && r.firstStuck <= 1) {
        st.fast++; pass(m.id, 'pass'); verdict = '첫날 통과';
        if ((l.zone === 2 || l.zone === 3) && st.fast >= 2 && !L[st.cur].mix && L[st.cur].zone === l.zone) { const mx = order.find(i => L[i].zone === l.zone && L[i].mix); st.skip = order.slice(at(st.cur), at(mx)); st.cur = mx; st.fast = 0; verdict = '첫날 통과, 섞기로'; }
      } else {
        st.fast = 0;
        if (two.length === 2 && two.every(x => x.full) && sum('eqStuck') <= 1 && sum('eqSlow') <= (k === 2 ? 1 : 2) && sum('firstStuck') <= 2) { pass(m.id, 'pass'); verdict = '통과'; }
        else if (o.normal >= 4) { pass(m.id, 'temp'); verdict = '임시 통과'; }
        else verdict = '같은 차시 한 번 더';
      }
    }
    if (!st.detour) { const d = Object.keys(st.rev).find(id => st.rev[id].day1); if (d) { delete st.rev[d].day1; st.detour = { id: d, left: 1 }; } }
    // 기록
    m.acts.forEach(a => { st.acts[a] = st.seq; }); st.seq++; if (m.acts.includes('hive')) st.hive++; st.demo++;
    st.lastEq = it.filter(i => i.part === 'eq').map(i => key(i.q)); st.warm = st.warm.filter(w => days(w[0], today()) < 4);
    st.steps[m.id] = (st.steps[m.id] || 0) + 1; st.lastDay = st.doneDay = today();
    st.log.push({ day: m.day, id: m.id, name: l.cycle ? l.tagN(m.N) : l.name, mode: m.mode, kind: m.kind, verdict, core: [r.coreN, r.coreStuck], slow: r.eqSlow, first: r.firstStuck, sec: Math.round(m.used), early: m.early, wrong: m.wrong, stuck: core.filter(i => i.s.stuck).map(i => C.tokens(i.q).join(' ')) }); if (st.log.length > 60) st.log.shift();
    st.today = { id: m.id, N: m.N }; st.mission = null; save(); return { verdict, ...r };
  }

  // ---- 오늘의 게임(02b 연결 표) ----
  const eligible = (id) => {
    const l = L[id], z = l.zone, plusN = l.op === '+' || (l.mix && l.core().some(q => sign(q) === '+')), arr = [];
    if (l.op || l.mix) arr.push('hive');
    if ([0, 1, 4, 5, 6, 7].includes(z)) arr.push('train');
    if ([0, 1, 4, 5, 6].includes(z)) arr.push('join');
    if ([1, 2, 3, 7, 8].includes(z)) arr.push('shop');
    if ((plusN && z !== 8) || id === '8-1' || z === 3 || z === 7) arr.push('dots');
    return arr;
  };
  function games() {
    const d = today(); if (st.g && st.g.day === d && st.g.id === (st.today || {}).id) return st.g.list;
    const id = (st.today || {}).id || st.cur, own = eligible(id), firstDay = st.placed && st.placed.day === d; let pool = own.slice(); if (!firstDay || own.length < 3) pool.push('bundle');
    const last = (st.g && st.g.list) || []; let list = null; for (let i = 0; i < 20; i++) { list = mixup(pool).slice(0, 3); if (list.slice().sort().join() !== last.slice().sort().join()) break; }
    st.g = { day: d, id, list }; save(); return list;
  }

  // ---- 부모 ----
  const setFinger = (i, v) => { const o = st.first.res[i]; if (!o) return; o.finger = v; if (!st.log.length) { st.placed.id = firstPlace(); go(st.placed.id); } save(); };
  const jump = (id) => { go(id); if (!st.placed) st.placed = { day: today(), id }; save(); };
  const signals = () => { const out = [], w = st.log.slice(-7).reduce((s, l) => [s[0] + l.wrong.one, s[1] + l.wrong.ten], [0, 0]), m = (N) => (st.rtN[N] || []).length > 2 ? median(st.rtN[N]) : null; if (w[0] >= 3) out.push('답이 1씩 어긋난 적이 여러 번입니다. 하나씩 세다가 생긴 실수일 수 있습니다.'); if (w[1] >= 3) out.push('답이 10씩 어긋난 적이 여러 번입니다. 십을 빠뜨렸을 수 있습니다.'); if (m(3) && m(7) && m(7) > m(3) * 1.5) out.push('+3보다 +7이 뚜렷이 느립니다. 하나씩 세는 중일 수 있습니다.'); return out; };

  NF.E = { get st() { return st; }, store, save, today, days, plus, T0, limit, grade, isDone, passedZone, firstNext, firstAnswer, firstPlace, build, mission, doneToday, finishItem, timeUp, cut, judge, games, eligible, chains, setFinger, jump, signals, plan, les };
})();
