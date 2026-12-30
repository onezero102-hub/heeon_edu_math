/* 학습 규칙: 저장, 시간, 복습 날짜, 통과 판정, 오늘의 미션 만들기. 화면은 여기서 만지지 않는다. */
const clock = { now: () => Date.now() };
const pad = (n) => String(n).padStart(2, '0');
const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
// 기기 날짜를 되돌리면 마지막으로 본 날로 친다. frozen: 자정을 넘긴 미션을 시작한 날로 적을 때
let topDay = '', frozen = null; const liveDay = () => { const f = frozen; frozen = null; const d = today(); frozen = f; return d; };
const today = () => { if (frozen) return frozen; const d = dayOf(clock.now()); return topDay && d < topDay ? topDay : d; };
const plus = (day, n) => { const [y, m, d] = day.split('-').map(Number); return dayOf(new Date(y, m - 1, d + n, 12).getTime()); };
const gapDays = (a, b) => { const f = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; return Math.round(f(b) - f(a)); };

/* ---- 저장 ---- 새 접두사 sfp_. 예전 gf_ 는 건드리지 않는다. 저장이 막힌 기기에서도 켜져 있는 동안은 돌아간다 */
const memory = {};
const store = {
  raw(k) { try { const v = localStorage.getItem('sfp_' + k); return v === null ? memory[k] : v; } catch { return memory[k]; } },
  get(k) { try { const v = this.raw(k); return v === undefined || v === null ? null : JSON.parse(v); } catch { return null; } },
  set(k, v) { const s = JSON.stringify(v); memory[k] = s; try { localStorage.setItem('sfp_' + k, s); } catch {} },
  del(k) { delete memory[k]; try { localStorage.removeItem('sfp_' + k); } catch {} }
};
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), num = (x, d, a = -1e15, b = 1e15) => typeof x === 'number' && isFinite(x) ? Math.min(b, Math.max(a, x)) : d;
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s), arr = (x) => Array.isArray(x) ? x : [], objs = (x) => arr(x).filter(isObj);
const START = '2-1', FORM = 2; // FORM: 진행 중 미션의 모양. 다르면 새로 시작한다
// 어떤 값이 들어와도 쓸 수 있는 상태로 고친다
function clean(s) {
  s = isObj(s) ? s : {}; const o = { v: 1 };
  o.pin = /^\d{4}$/.test(s.pin) ? s.pin : null; o.intro = s.intro === true || !!o.pin; o.sound = s.sound !== false; o.limit = Math.round(num(s.limit, RULE.limit, 5, 120));
  o.first = isDay(s.first) ? s.first : null; o.checked = isDay(s.checked) ? s.checked : null; o.pos = s.pos === null && o.checked ? null : lesson[s.pos] ? s.pos : START;
  o.L = {}; if (isObj(s.L)) for (const id in s.L) { const r = s.L[id]; if (lesson[id] && isObj(r)) o.L[id] = { st: ['pass', 'soft', 'skip'].includes(r.st) ? r.st : '', n: objs(r.n).map(x => ({ r: num(x.r, 0), t: num(x.t, 0), s: num(x.s, 0), full: x.full === true })), mode: r.mode === 'easy' ? 'easy' : 'normal', det: num(r.det, 0, 0, 9), tries: num(r.tries, 0, 0, 999) }; }
  if (!o.checked && !Object.keys(o.L).length || !isObj(s.L)) LESSONS.forEach(l => { if (l.i < lesson[o.pos || START].i && !o.L[l.id]) o.L[l.id] = rec0('skip'); });
  o.side = objs(s.side).filter(x => lesson[x.id] || x.id === 'bridge').map(x => ({ id: x.id, why: ['fill', 'detour', 'rev', 'stuck', 'rest'].includes(x.why) ? x.why : 'detour' }));
  o.rev = {}; if (isObj(s.rev)) for (const u in s.rev) { const r = s.rev[u]; if (byId[u] && isObj(r)) { const k = r.k === 'soft' ? 'soft' : 'pass'; o.rev[u] = { k, i: Math.round(num(r.i, 0, 0, RULE[k].length - 1)), due: isDay(r.due) ? r.due : today(), f: num(r.f, 0, 0, 9) }; } }
  o.ask = arr(s.ask).filter(k => byId['1:' + k]); o.fast = arr(s.fast).filter(v => ['a', 'e', 'i', 'o', 'u'].includes(v)); o.sig = s.sig === true; o.vt = s.vt === true; o.vow = {}; if (isObj(s.vow)) for (const k in s.vow) if (/^[aeiou]-[aeiou]$/.test(k) && vowList(k).length && isObj(s.vow[k])) o.vow[k] = { i: Math.round(num(s.vow[k].i, 0, 0, 3)), due: isDay(s.vow[k].due) ? s.vow[k].due : today() };
  o.log = objs(s.log).filter(x => isDay(x.d)).slice(-400); const z = s.ses; o.ses = isObj(z) && isDay(z.d) ? { d: z.d, sec: num(z.sec, 0, 0, 86400), news: num(z.news, 0, 0, 99), rounds: num(z.rounds, 0, 0, 999), units: arr(z.units).filter(u => byId[u]), extra: arr(z.extra).filter(u => byId[u]), review: z.review === true, magic: z.magic === true, first: lesson[z.first] ? z.first : null, hold: z.hold === true } : null; const vd = s.vid; o.vid = { d: isObj(vd) && isDay(vd.d) ? vd.d : '', run: isObj(vd) ? num(vd.run, 0, 0, 99) : 0 }; o.vfree = s.vfree === true; o.askDay = isDay(s.askDay) ? s.askDay : null; o.guard = isObj(s.guard) ? { n: num(s.guard.n, 0, 0, 99), until: num(s.guard.until, 0, 0, 1e15), more: s.guard.more === true } : { n: 0, until: 0, more: false }; o.checks = objs(s.checks).filter(x => isDay(x.d) && Array.isArray(x.w)).slice(-20); o.used = isObj(s.used) ? s.used : {}; o.last = lesson[s.last] ? s.last : null; o.lastDay = isDay(s.lastDay) ? s.lastDay : null; o.lastKind = typeof s.lastKind === 'string' ? s.lastKind : ''; o.alert = isObj(s.alert) && lesson[s.alert.id] && isDay(s.alert.d) ? s.alert : null; o.doneId = typeof s.doneId === 'string' ? s.doneId : '';
  const d = s.day; o.day = isObj(d) && isDay(d.d) && arr(d.units).some(u => byId[u]) ? { d: d.d, units: arr(d.units).filter(u => byId[u]), review: d.review === true, games: arr(d.games).filter(g => ['merge', 'feed', 'draw', 'magic', 'choir'].includes(g)).slice(0, 3), magic: d.magic === true, first: lesson[d.first] ? d.first : null } : null; o.lastGames = arr(s.lastGames).filter(g => typeof g === 'string');
  return o;
}
const rec0 = (st = '') => ({ st, n: [], mode: 'normal', det: 0, tries: 0 });
const load = () => { const a = store.get('state'); return clean(isObj(a) ? a : store.get('backup')); };
const doneLesson = (st, id) => !!(st.L[id] && st.L[id].st);
const rec = (st, id) => st.L[id] = st.L[id] || rec0();

/* ---- 하루 시간 ---- 날마다 따로 적어 두므로 새로 고침이나 날짜 바꿈에 섞이지 않는다 */
const Time = {
  days: {}, load() { const t = store.get('time'); this.days = {}; if (isObj(t)) Object.keys(t).filter(isDay).sort().slice(-60).forEach(d => { if (isObj(t[d])) this.days[d] = { sec: num(t[d].sec, 0, 0, 86400), add: num(t[d].add, 0, -86400, 86400), warned: num(t[d].warned, 0) }; }); },
  now() { const d = today(); return this.days[d] = this.days[d] || { sec: 0, add: 0, warned: 0 }; },
  allowed(st) { return Math.max(0, st.limit * 60 + this.now().add); }, left(st) { return this.allowed(st) - this.now().sec; }, over(st) { return this.left(st) <= 0; },
  tick(sec) { this.now().sec += sec; this.save(); }, save() { store.set('time', this.days); },
  more(st, min) { const t = this.now(); t.add += Math.max(0, t.sec - this.allowed(st)) + min * 60; this.save(); },
  stop(st) { const t = this.now(); t.add = Math.floor(t.sec) - st.limit * 60; this.save(); }
};

/* ---- 문항 만들기 ---- 모두 저장할 수 있는 평범한 값이다 */
const confused = (a, b) => CONFUSE.some(g => g.includes(a) && g.includes(b)), sameSnd = (a, b) => (SAME[a] || a) === (SAME[b] || b);
// 단어의 긴 모음 소리: 글자가 달라도 소리가 같으면 (beach 와 ee) 함께 묻지 않는다
const vowelOf = (w) => { const m = w.match(/ai|ay|ee|ea|oa|ow|ue|ui/); if (m) return SAME[m[0]]; const e2 = w.match(/([aou])[^aeiou]es?$/); return e2 ? e2[1].toUpperCase() : null; };
const contains = (w, u) => u.b === 5 && 'AEOU'.includes(u.snd) ? w.includes(u.pat) || vowelOf(w) === u.snd : u.b === 1 ? (u.key === 'x' ? w.includes('x') : w[0] === u.key && !/^(ch|sh)/.test(w)) : u.key[0] === '-' ? w.endsWith(u.pat) : u.b === 4 || u.key === 'ch' || u.key === 'sh' ? w.startsWith(u.pat) : w.includes(u.pat);
const learned = (st) => UNITS.filter(u => u.b > 1 && doneLesson(st, UNIT_OF[u.id])).map(u => u.id);
const letters = (st) => TEAM1.join('').split('').filter(k => k !== 'x' && !(st.ask || []).includes(k) && !(st.side || []).some(s => s.id === '1-' + k)).map(k => '1:' + k);
// 함께 보기로 낼 다른 소리. 배운 소리를 먼저 쓰고, 소리가 같은 짝은 빼며, 1권의 헷갈리는 짝은 복습 차시에서만
function rivals(st, id, n, o = {}) {
  const u = byId[id], know = (x) => doneLesson(st, UNIT_OF[x.id]) ? 1 : 0, out = (o.with || []).filter(x => x !== id && byId[x].snd !== u.snd).slice(0, n);
  const all = mix(book(u.b)).sort((a, b) => know(b) - know(a));
  for (const x of all) { if (out.length >= n) break; if (x.id === id || x.key === 'x' || out.includes(x.id) || [u, ...out.map(y => byId[y])].some(y => y.snd === x.snd || !o.review && u.b === 1 && confused(y.key, x.key)) || o.ok && !o.ok(x)) continue; out.push(x.id); }
  return out;
}
const fewer = (ans, opts, n) => n ? mix([ans, ...opts.filter(x => x !== ans).slice(0, n - 1)]) : mix([...new Set([ans, ...opts])]);
const hearQ = (st, u, o = {}) => ({ k: 'hear', u, a: u, o: fewer(u, rivals(st, u, 2, o), o.n) });
const wordsOf = (u) => byId[u].words;
// 단어를 뜻이 있는 덩어리로: ham → h am, clap → cl ap, rain → r ai n
function chunks(w, u) { const x = byId[u]; if (!x || x.b === 1) return [w]; const i = x.key[0] === '-' ? w.lastIndexOf(x.pat) : w.indexOf(x.pat); return i < 0 ? [w] : [w.slice(0, i), x.pat, w.slice(i + x.pat.length)].filter(Boolean); }
const isLong = (w) => /[aiou][^aeiou]es?$/.test(w);
// 두 번째 판부터는 다른 보기로
const LOOK = ['cup mug sip drink glass tap', 'dog pup pet cub', 'egg crack', 'bug insect', 'nose smell', 'smile glad eat yellow red', 'pan pot', 'cut use', 'kid man dad mom cute chin mute', 'water wet', 'lake sea swim beach', 'pine tree', 'rug quilt map', 'box block gift', 'peach apple fruit plum tomato', 'boat ship', 'trip bag suit', 'van bus truck train', 'ten six nine five', 'snail stone', 'blue black gray red yellow', 'hot sun', 'hop hope', 'rub tub', 'hit hug', 'jam jelly', 'can milk', 'ape gorilla kangaroo', 'jet plane', 'dig stick', 'ram lamb goat'].map(s => s.split(' '));
const lookAlike = (a, b) => LOOK.some(g => g.includes(a) && g.includes(b)), sameWordSound = (a, b) => !!vowelOf(a) && vowelOf(a) === vowelOf(b);
function readQ(st, w, u, o = {}) {
  let op = (READ[w] || []).slice();
  if (o.other && op.length === 2) { const lim = lesson[UNIT_OF[u]].b, tail = wordsOf(u).filter(x => x !== w && !op.includes(x) && ART[x]), head = Object.keys(READ).filter(x => x !== w && !op.includes(x) && x[0] === w[0] && ART[x] && !lookAlike(x, w) && lesson[UNIT_OF[unitOfWord(x)]].b <= lim && !(lim === 5 && sameWordSound(x, w)));
    if (tail.length) op[0] = pick(tail); const h = head.filter(x => x !== op[0] && !lookAlike(x, op[0])); if (h.length && lim !== 3) op[1] = pick(h); }
  if (new Set([w, ...op]).size < 3) op = READ[w].slice(); // 보기는 늘 셋
  return { k: 'read', u, w, a: w, o: fewer(w, op, o.n) };
}
const unitOfWord = (w) => (UNITS.find(x => x.b > 1 && x.words.includes(w)) || {}).id;
const newQ = (st, w, u, o = {}) => ({ k: 'new', u, w, a: w, o: fewer(w, NEU[w], o.n), neu: 1 });
// 모음만 다른 짝: cat 과 cut
const vowelPair = (a, b) => { if (!a || !b || a.length !== b.length || a.length > 4) return null; const d = [...a].map((k, i) => k === b[i] ? -1 : i).filter(i => i >= 0); return d.length === 1 && /[aeiou]/.test(a[d[0]]) && /[aeiou]/.test(b[d[0]]) ? { at: d[0], key: [a[d[0]], b[d[0]]].sort().join('-') } : null; };
const vowelQ = (st, list) => { const u = (st.used.vow = arr(st.used.vow)), f = list.filter(x => !u.includes(x[0])), [w, m, same] = pick(f.length ? f : list); u.push(w); st.used.vow = u.slice(-4); return { k: 'new', u: unitOfWord(w) || (UNITS.find(x => x.b === 2 && x.pat === w.slice(1)) || byId['1:' + w[0]]).id, w, a: w, o: mix([w, m, same]), vow: 1 }; };
const vowDue = (st) => Object.keys(st.vow).filter(k => st.vow[k].due <= today()).sort((a, b) => st.vow[a].due < st.vow[b].due ? -1 : 1);
const vowList = (k) => [...Object.values(VOWELS).flat(), ...Object.keys(NEU).map(w => [w, NEU[w][1], NEU[w][0]])].filter(([a, b]) => (vowelPair(a, b) || {}).key === k);
const firstQ = (st, u, o = {}) => { const w = o.w || pick(wordsOf(u)); return { k: 'first', u, w, a: u, o: fewer(u, rivals(st, u, 2, { ...o, ok: y => y.key !== w[0] }), o.n) }; };
// 냠냠에서 견줄 친구: 배운 소리를 먼저, 그 책에서 배운 소리가 없으면 1권 첫소리로
const feedMate = (st, u, ok) => { const x = byId[u]; if (x.b === 1) return null; const know = mix(learned(st)).find(y => y !== u && byId[y].b === x.b && byId[y].snd !== x.snd && ok(byId[y])); return know || mix(letters(st)).find(y => !'aeiou'.includes(byId[y].key) && x.words.every(w => w[0] !== byId[y].key) && byId[y].words.filter(w => !contains(w, x)).length > 1 && ok(byId[y])) || null; };
function feedQ(st, u, o = {}) {
  const x = byId[u], ok = (y) => x.words.filter(w => !contains(w, y)).length >= Math.min(2, x.words.length) && y.words.some(w => !contains(w, x));
  const y0 = byId[o.rival], r = y0 && y0.b === x.b && y0.key !== 'x' && ok(y0) && y0.snd !== x.snd && (o.review || x.b > 1 || !confused(x.key, y0.key)) ? o.rival : feedMate(st, u, ok) || rivals(st, u, 1, { ...o, ok })[0];
  return { k: 'feed', u, w: pickWord(x.words.filter(w => !contains(w, byId[r])), o.seen), a: u, o: mix([u, r]) };
}
const pickWord = (ws, seen) => { const f = seen ? ws.filter(w => !seen.includes(w)) : ws, w = pick(f.length ? f : ws); if (seen) { if (!f.length) seen.length = 0; seen.push(w); } return w; };
const CONS = 'bcdfghjklmnprstvw'.split('');
const near3 = (ans, pool, review) => { const out = []; for (const k of mix(pool)) { if (out.length === 2) break; if (k !== ans && [ans, ...out].every(y => y !== k && !sameSnd(y, k) && (review || !confused(y, k)))) out.push(k); } return out; };
// 글자 기차. cars: 빈칸은 o(보기)가 있다
function trainQ(st, w, u, stage, o = {}) {
  const x = byId[u], c = chunks(w, u), cars = [], n = o.n, L = (a, pool) => fewer(a, near3(a, pool, o.review), n);
  if (x.b === 1) { const q = { t: x.key, o: fewer(x.key, rivals(st, u, 2, { ...o, ok: y => y.key !== w[0] }).map(y => byId[y].key), n) }; return { k: 'train', u, w, cars: x.key === 'x' ? [{ pic: 1 }, q] : [q, { pic: 1 }] }; }
  if (x.b === 4) { const other = rivals(st, u, 1, { ok: y => y.key[1] === x.key[1] && y.key[0] !== x.key[0] })[0] || rivals(st, u, 1)[0]; cars.push({ t: x.pat, o: fewer(x.pat, [x.pat[0], byId[other].pat], n), wide: 1 }, { t: w.slice(2) }); }
  else if (x.b === 5) c.forEach(t => cars.push(t === x.pat ? { t, o: fewer(t, rivals(st, u, 2, o).map(y => byId[y].pat), n) } : { t }));
  else if (stage === 'three' && c.length === 2 && c[1].length === 2) { const v = c[1][0]; cars.push({ t: c[0], o: L(c[0], CONS) }, { t: v, o: L(v, [...'aeiou']) }, { t: c[1][1], o: c[1][1] === 'x' ? fewer('x', near3('x', ['m', 't', 'p', 'g', 'd']), n) : L(c[1][1], ['b', 'd', 'g', 'm', 'n', 'p', 't']) }); }
  else { cars.push({ t: c[0], o: L(c[0], CONS) }); const pair = x.b === 3 ? { ame: 'am', ape: 'ap', ope: 'op' }[x.key] : null, rs = [...(pair ? [pair] : []), ...rivals(st, u, 2).map(y => byId[y].pat)].slice(0, 2); cars.push(stage === 'one' ? { t: c[1] } : { t: c[1], o: fewer(c[1], rs, n) }); }
  return { k: 'train', u, w, cars };
}
// 단어를 글자 타일로. 두 글자가 한 소리면 한 타일, 소리가 같은 타일이 둘이면 덩어리로 묶는다
function tilesOf(w) {
  const out = []; for (let i = 0; i < w.length;) { const two = w.slice(i, i + 2), dig = ['ck', 'ss', 'll', 'ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'ue', 'ui', 'ch', 'sh'].includes(two) && !(two === 'ue' && i === 0); out.push(dig ? two : w[i]); i += dig ? 2 : 1; }
  const same = out.some((a, i) => out.some((b, j) => i < j && a !== b && tileSnd(a) === tileSnd(b))); if (same || out.length > 5) { const m = w.match(/^([^aeiou]+)(.+)$/); if (m && same) return [m[1], m[2]]; if (m && m[1].length > 1) return [m[1], ...tilesOf(m[2])]; }
  return out;
}
const tileSnd = (t) => ({ ck: 'K', ss: 's', ll: 'l' })[t] || SAME[t] || t;
const BLENDS = 'bl cl gl pl cr dr gr tr sm st sw sn'.split(' '), DIGV = ['ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'ue', 'ui'];
const isSilent = (tiles, i) => tiles[i] === 'e' && i > 1 && i >= tiles.length - 2 && tiles.slice(0, i).some(t => /^[aeiou]$/.test(t)); // 매직 e
// 이 자리에 견줄 타일: 같은 갈래, 소리가 다르고, 이상한 말이 되지 않는 것
function rivalTiles(st, w, tiles, at, n, not = []) {
  const a = tiles[at], isV = /^[aeiou]$/.test(a), blend = a.length > 1 && !/[aeiou]/.test(a) && !['ck', 'ss', 'll', 'ch', 'sh'].includes(a), silent = isSilent(tiles, at), know = learned(st);
  const pool = silent ? ['a', 'o', 'i'] : isV ? [...'aeiou'] : DIGV.includes(a) ? mix(DIGV).sort((x, y) => know.includes('5:' + y) - know.includes('5:' + x)) : blend ? mix(BLENDS).sort((x, y) => know.includes('4:' + y) - know.includes('4:' + x)) : a.length > 1 && /[aeiou]/.test(a) ? [...new Set([...know.map(u => byId[u].pat), 'am', 'ap', 'at', 'an'])].filter(t => /^[aeiou]/.test(t)) : ['ch', 'sh', 'ck'].includes(a) ? ['ch', 'sh', 't', 'p', 'm', 'n'] : at === tiles.length - 1 ? ['b', 'd', 'g', 'm', 'n', 'p', 't'] : CONS.filter(k => k !== 'w' || at === 0);
  const ok = (t) => !not.includes(t) && t !== a && tileSnd(t) !== tileSnd(a) && !not.some(x => tileSnd(x) === tileSnd(t)) && !confused(t, a) && !AVOID.includes([...tiles.slice(0, at), t, ...tiles.slice(at + 1)].join('')), order = silent || DIGV.includes(a) || blend ? pool : mix(pool), out = [];
  for (const t of order) { if (out.length === n) break; if (ok(t) && out.every(x => tileSnd(x) !== tileSnd(t) && !confused(x, t))) out.push(t); } return out;
}
function buildQ(st, w, u, o = {}) { // 타일을 차례로 놓아 단어 전체 만들기
  const x = byId[u], big = o.big || x.b === 3 && o.first, ch = chunks(w, u), tiles = big && ch.length === 2 ? ch : tilesOf(w), pool = tiles.slice(), extra = o.n ? 1 : tiles.length > 3 ? 1 : 2, vowelAt = tiles.findIndex(t => /^[aeiou]$/.test(t)), spots = [0, vowelAt >= 0 ? vowelAt : tiles.length - 1].slice(0, extra);
  spots.forEach(at => { const t = rivalTiles(st, w, tiles, at, 1, pool)[0]; if (t) pool.push(t); }); return { k: 'build', u, w, tiles, pool: mix(pool) };
}
function swapQ(st, [from, w], u, o = {}) { // 한 글자만 바꾸거나 끼워 다음 단어로
  const whole = (t) => { const b = tilesOf(t); return b; }; let a = whole(from), b = whole(w); const rime = from.length === w.length && /[aeiou][^aeiou]e$/.test(from) && /[aeiou][^aeiou]e$/.test(w) && from.slice(-3) === w.slice(-3); if (rime) { a = [from.slice(0, -3), from.slice(-3)]; b = [w.slice(0, -3), w.slice(-3)]; }
  if (a.length === b.length && a.filter((t, i) => t !== b[i]).length > 1 || Math.abs(a.length - b.length) > 1) { a = [...from]; b = [...w]; }
  let at = b.findIndex((t, i) => t !== a[i]); const old = a.length < b.length ? '' : a[at], opts = rivalTiles(st, w, b, at, o.n ? 1 : 2, old ? [old] : []); return { k: 'swap', u, from, w, tiles: b, at, old, a: b[at], o: mix([b[at], ...opts]) };
}
const trainWords = (l, u, neu) => { const ws = (byId[u].b === 4 || byId[u].b === 5 ? wordsOf(u).filter(w => READ[w] && !(byId[u].b === 4 && LISTEN.includes(w))) : wordsOf(u).filter(w => w !== byId[u].pat)); return ws.length < 2 && neu ? [...ws, ...neu.slice(0, 1)] : ws; };
const readWords = (u) => byId[u].b === 1 ? wordsOf(u) : (lesson[UNIT_OF[u]].read || []);
// 첫 두 주에는 헷갈리는 소문자가 든 단어를 먼저
const tricky = (st, ws) => st.first && gapDays(st.first, today()) < 14 ? mix(ws).sort((a, b) => trick(b) - trick(a)) : mix(ws), trick = (w) => [...new Set(w)].reduce((n, k) => n + ('bdpgq'.includes(k) ? 2 : 'aenhr'.includes(k) ? 1 : 0), 0);
const anyRead = (st, u, o = {}) => byId[u].b === 1 ? firstQ(st, u, o) : readQ(st, tricky(st, readWords(u))[0], u, o);

/* ---- 오늘 할 것 고르기 ---- */
const dueList = (st, day = today()) => Object.keys(st.rev).filter(u => st.rev[u].due <= day).sort((a, b) => (st.rev[b].k === 'soft') - (st.rev[a].k === 'soft') || (st.rev[a].due < st.rev[b].due ? -1 : st.rev[a].due > st.rev[b].due ? 1 : 0));
function nextMission(st, day = today()) {
  if (!st.checked) return { type: 'check' };
  if (st.ses && st.ses.d === day && st.ses.hold) return { type: 'more' }; // 오늘 남은 시간은 아는 소리로
  if (st.last && st.lastDay && gapDays(st.lastDay, day) >= RULE.away) return { type: 'again', id: st.last };
  // 다시 다지는 날(rev, catch)은 이어서 두 번 하지 않는다. 새 소리가 끝없이 밀리지 않게
  const must = st.side.find(x => x.why !== 'rev'), busy = ['rev', 'catch'].includes(st.lastKind); if (must) return { type: 'side', ...must }; if (st.side.length && !busy) return { type: 'side', ...st.side[0] };
  if (dueList(st, day).length >= RULE.backlog && !busy) return { type: 'catch' };
  if (!st.pos) return { type: 'rest', id: pick(LESSONS.filter(l => l.type === 'review' && l.b > 1)).id };
  const l = lesson[st.pos];
  if (l.b === 2 && l.type === 'new') { const t = team(l), R = t[t.length - 1]; if (st.fast.includes(R.v) && t.slice(0, -1).every(x => !doneLesson(st, x.id))) return { type: 'fast', id: R.id }; }
  return { type: 'main', id: l.id };
}
function warmup(st, skip = [], n = 4) { // 소리 둘: 밀린 복습 → 아직 안 물어본 1권 소리 → 차시표의 소리 → 아는 소리
  const vow = vowDue(st)[0], due = dueList(st).filter(u => !skip.includes(u)), out = due.slice(0, vow || n === 3 ? 1 : 2).map(u => ({ u, due: 1 })), add = (u, x = {}) => { if (u && out.length < 2 && !skip.includes(u) && !out.some(q => q.u === u)) out.push({ u, ...x }); };
  if (n === 3 && st.ask.length && st.askDay !== today()) out.unshift({ u: '1:' + st.ask[0], ask: 1 }); else if (n !== 3 && st.ask.length && !vow) add('1:' + st.ask[0], { ask: 1 });
  const know = learned(st), l = lesson[st.pos]; (l && l.warm || []).filter(u => know.includes(u)).forEach(u => add(u)); know.slice().reverse().slice(0, 4).forEach(u => add(u)); mix(letters(st)).forEach(u => add(u));
  // 약한 모음이 있으면 마지막 한 문항을 모음 짝으로 바꾼다. 문항 수는 그대로
  if (n === 3) { const [a, b0] = out, b = b0 || { u: pick(letters(st).filter(x => x !== a.u)) }; return [{ ...hearQ(st, a.u), due: a.due, ask: a.ask }, { ...anyRead(st, a.u), due: a.due, ask: a.ask }, vow ? vowelQ(st, vowList(vow)) : byId[b.u].b > 1 ? { ...anyRead(st, b.u) } : hearQ(st, b.u)]; }
  return out.flatMap(({ u, ...f }, i) => vow && i ? [hearQ(st, u), vowelQ(st, vowList(vow))] : [{ ...hearQ(st, u), ...f }, { ...anyRead(st, u), ...f }]);
}
function easyExtra(st, units, turn = 0) { const know = learned(st).filter(u => !units.includes(u)), u = know.length ? pick(know.slice(-12)) : pick(mix(letters(st)).filter(x => !units.includes(x))), q = turn % 3 === 1 ? anyRead(st, u) : turn % 3 === 2 && byId[u].b === 1 ? feedQ(st, u) : hearQ(st, u, { n: 2 }); return { ...q, free: 1 }; }
const Q = (p, q, f = {}) => ({ a: 'q', p, q: { ...q, ...f } });
const knownUnit = (st, u) => { const k = learned(st).filter(x => x !== u && byId[x].snd !== byId[u].snd); return k.length ? pick(k.slice(-8)) : pick(letters(st).filter(x => x !== u && !confused(byId[x].key, byId[u].key) && !sameSnd(byId[x].key, byId[u].key))); };
function knownTrain(st, u) { const k = learned(st).filter(x => x !== u && trainWords(null, x).length); const v = k.length ? pick(k.slice(-8)) : knownUnit(st, u); return trainQ(st, pick(byId[v].b === 1 ? wordsOf(v) : trainWords(null, v)), v, byId[v].b === 1 ? 'first' : lesson[UNIT_OF[v]].train); }

function buildLetter(st, l, turn) { // 1권: 낱글자
  const easy = false;
  const u = l.u, x = byId[u], b1 = l.b === 1, core = { core: 1 }, know = () => knownUnit(st, u), steps = warmup(st, [u]).map(q => Q(0, q));
  const other = turn % 2 === 1, n = easy ? 2 : 0;
  // 만나기와 합체
  steps.push({ a: 'meet', p: 1, u, short: turn > 0, big: l.b === 2 && l.team === 0 ? 1 : 0 });
  const tw = trainWords(l, u), ws = mix(b1 ? wordsOf(u) : tw.length ? tw : wordsOf(u)); while (ws.length < 3) ws.push(ws[ws.length % Math.max(1, new Set(ws).size)]);
  if (l.b === 3) { const m = mix(MAGIC.filter(q => q[0][1] === x.pat[0])).slice(0, 2); m.forEach(q => steps.push({ a: 'magic', p: 1, m: q })); ws.slice(0, 3 - m.length).forEach(w => steps.push({ a: 'merge', p: 1, u, w })); }
  else ws.slice(0, 3).forEach(w => steps.push({ a: 'merge', p: 1, u, w }));
  // 소리 찾기: 핵심 3 + 이전 1. 두 번째 판은 놀이를 바꾼다
  const find = other ? (l.find === 'hide' ? 'feed' : 'hide') : l.find, seen = [], prevU = dueList(st).find(y => y !== u && byId[y].b === l.b && byId[y].snd !== x.snd) || know();
  const s = (id, f) => Q(2, find === 'feed' ? feedQ(st, id, { seen: id === u ? seen : null, rival: id === u ? (byId[prevU].b === l.b ? prevU : null) : u }) : hearQ(st, id, { n: f && easy ? 2 : 0 }), f || {});
  steps.push(...(easy ? [s(u, core), s(know()), s(prevU), s(know())] : [s(u, core), s(u, core), s(prevU), s(u, core)]));
  // 글자 기차
  const tn = b1 ? wordsOf(u) : trainWords(l, u, l.neu.length ? l.neu : lastNeu(l)), tws = mix(tn), T3 = (i) => Q(3, trainQ(st, tws[i % tws.length], u, b1 ? 'first' : l.train === 'three' && i ? 'two' : l.train, { n }), core);
  steps.push(...(easy ? [T3(l.train === 'three' ? 1 : 0), Q(3, knownTrain(st, u)), Q(3, knownTrain(st, u))] : [T3(0), T3(1), T3(2)]));
  // 읽고 찾기와 새 단어
  const pu = Object.keys(st.rev).find(y => st.rev[y].k === 'soft' && y !== u && dueList(st).includes(y)) || (l.prev && doneLesson(st, UNIT_OF[l.prev]) ? l.prev : null) || know(), prev = Q(4, anyRead(st, pu));
  if (b1) { const rw = mix(wordsOf(u)); while (rw.length < 3) rw.push(rw[0]); const R = (i) => Q(4, firstQ(st, u, { w: rw[i], n }), core); steps.push(R(0), prev, R(1), R(2)); if (easy) steps.push(Q(4, anyRead(st, know()))); }
  else {
    const bw = mix(l.read), R = (w) => Q(4, readQ(st, w, u, { n, other }), core), want = bw.length < 3 ? 2 : 1, pool = [...rotate(l.neu, turn), ...lastNeu(l)], nw = pool.slice(0, want), N = (w) => Q(4, newQ(st, w, u, { n }), core);
    if (easy) steps.push(R(bw[0]), Q(4, anyRead(st, know())), R(bw[1] || bw[0]), prev, bw[2] ? R(bw[2]) : N(nw[0]));
    else { const vday = l.b === 2 && st.vt; steps.push(R(bw[0]), prev, ...bw.slice(1).map(R), ...nw.slice(vday ? 1 : 0).map(N)); if (vday) steps.push(Q(4, vowelQ(st, VOWELS[TABLE[2].teams[l.team].v]))); }
  }
  return [...steps, ...endSteps(u, u)];
}
// 문장 셋에 단어를 끼우고, 이어서 처음부터 끝까지 듣는다
const endSteps = (set, u) => [...(SENT[set].every(x => x.blank) ? SENT[set].map((x, i) => ({ a: 'q', p: 5, q: { k: 'sent', u, set, i, w: x.blank.toLowerCase(), a: x.blank.toLowerCase(), o: mix([x.blank.toLowerCase(), ...x.other]) } })) : []), { a: 'tell', p: 5, set }];
function buildLesson(st, l, easy, turn) { // 2~5권: 몸풀기 3 → 만나기와 합체 → 소리 찾기 2 → 단어 만들기 6 → 읽고 찾기 4 → 문장 만들기 3
  if (l.b === 1) return buildLetter(st, l, turn);
  const u = l.u, x = byId[u], core = { core: 1 }, other = turn % 2 === 1, n = easy ? 2 : 0, seen = [], steps = warmup(st, [u], 3).map(q => Q(0, q)), prevU = dueList(st).find(y => y !== u && byId[y].b === l.b && byId[y].snd !== x.snd) || knownUnit(st, u);
  steps.push({ a: 'meet', p: 1, u, short: turn > 0, big: l.b === 2 && l.team === 0 ? 1 : 0 }); const tw = trainWords(l, u), ws = mix(tw.length ? tw : wordsOf(u));
  if (!turn) { if (l.b === 3) steps.push({ a: 'magic', p: 1, m: pick(MAGIC.filter(q => q[0][1] === x.pat[0])) }, { a: 'merge', p: 1, u, w: ws[0] }); else steps.push({ a: 'merge', p: 1, u, w: ws[0] }, { a: 'merge', p: 1, u, w: ws[1] || ws[0] }); }
  const find = other ? (l.find === 'hide' ? 'feed' : 'hide') : l.find, s = () => Q(2, find === 'feed' ? feedQ(st, u, { seen, rival: byId[prevU].b === l.b ? prevU : null }) : hearQ(st, u, { n }), core);
  steps.push(s(), easy ? Q(2, hearQ(st, prevU)) : s());
  // 단어 만들기: 앞 셋은 단어 전체, 뒤 셋은 한 글자 바꾸기
  const bw = mix(trainWords(l, u, l.neu.length ? l.neu : lastNeu(l))), simple = l.b === 2 && l.team < 2, B = (i, f) => Q(3, buildQ(st, bw[i % bw.length], u, { n, big: simple && !i, first: !i }), f || {}), kb = () => { const k = learned(st).filter(y => y !== u && trainWords(null, y).length), v = k.length ? pick(k.slice(-8)) : u; return Q(3, buildQ(st, pick(trainWords(null, v)), v)); };
  steps.push(...(easy ? [B(0, core), kb(), kb()] : [B(0, core), B(1, core), B(2, core)])); const sw = swapsFor(l, turn); steps.push(...sw.slice(0, easy ? 1 : 3).map(p => Q(3, swapQ(st, p, u, { n }), { core: 1, g: 4 })));
  // 읽고 찾기: 책 단어 2, 이전 1, 새 단어나 모음 짝 1
  const pu = Object.keys(st.rev).find(y => st.rev[y].k === 'soft' && y !== u && dueList(st).includes(y)) || (l.prev && doneLesson(st, UNIT_OF[l.prev]) ? l.prev : null) || knownUnit(st, u), rw = mix(l.read), R = (w) => Q(4, readQ(st, w, u, { n, other }), core), nw = [...rotate(l.neu, turn), ...lastNeu(l)][0];
  steps.push(R(rw[0]), Q(4, anyRead(st, pu)), R(rw[1]), l.b === 2 && st.vt ? Q(4, vowelQ(st, VOWELS[TABLE[2].teams[l.team].v])) : Q(4, newQ(st, nw, u, { n })));
  return [...steps, ...endSteps(u, u)];
}
// 두 번째 판은 2권이면 거꾸로 (모두 한 글자씩 바뀌는 진짜 단어라 거꾸로도 된다)
const swapsFor = (l, turn) => { const c = SWAP[l.u || l.id]; return turn % 2 && l.b === 2 ? c.map(([a, b]) => [b, a]).reverse() : c; };
const rotate = (a, n) => a.length ? [...a.slice(n % a.length), ...a.slice(0, n % a.length)] : [];
const lastNeu = (l) => { const o = []; for (let i = l.i - 1; i >= 0 && o.length < 3; i--) if (LESSONS[i].neu && LESSONS[i].b > 1) o.push(...LESSONS[i].neu); return o; };
function buildMagic(st, turn) { // 3-0: 이미 읽는 짧은 단어에 e 붙이기
  const core = { core: 1 }, o4 = { tap: ['tape', 'cap'], tape: ['tap', 'cape'], cap: ['cape', 'tap'], cape: ['cap', 'tape'] }, ap = (w) => w.endsWith('e') ? '3:ape' : '2:ap', ws = mix(Object.keys(o4)), H = (w) => Q(2, { k: 'new', u: ap(w), w, a: w, o: mix([w, ...o4[w]]) }, core), RD = (w) => Q(4, { k: 'read', u: ap(w), w, a: w, o: mix([w, ...o4[w]]) }, core);
  return [...warmup(st, [], 3).map(q => Q(0, q)), { a: 'magic', p: 1, m: ['tap', 'tape'] }, { a: 'magic', p: 1, m: ['cap', 'cape'] }, H(ws[0]), H(ws[1]), ...mix(['tap', 'tape', 'cape']).map(w => Q(3, buildQ(st, w, ap(w)), core)), ...SWAP['3-0'].map(p => Q(3, swapQ(st, p, ap(p[1])), { core: 1, g: 4 })), RD(ws[2]), Q(4, anyRead(st, knownUnit(st, '2:ap'))), RD(ws[3]), Q(4, newQ(st, 'mop', '2:op')), ...endSteps('3-0', '3:ape')];
}
// 복습 차시: 냠냠 4 → 숨바꼭질 4 → 기차 3 → 읽기 8 → 이야기
function buildReview(st, units, o = {}) {
  units = units.slice(0, 8); const cyc = (i) => units[i % units.length], pairOf = (u) => { const p = (o.pairs || []).find(q => q.includes(u)); return p && p.find(y => y !== u); }, mates = (u) => [pairOf(u), ...mix(units.filter(y => byId[y].b === byId[u].b))].filter(Boolean).filter((y, i, a) => byId[y].b === byId[u].b && a.indexOf(y) === i);
  const uniq = (u) => { const got = []; mates(u).forEach(y => { if (byId[y].snd !== byId[u].snd && got.every(z => byId[z].snd !== byId[y].snd) && y !== '1:x') got.push(y); }); return got; };
  const order = mix(units), four = (k) => Array.from({ length: 4 }, (_, i) => order[(k + i) % order.length]), steps = [];
  four(0).forEach(u => steps.push(Q(2, feedQ(st, u, { rival: uniq(u)[0], review: 1 })))); four(4 % order.length === 0 ? 0 : 4).forEach(u => steps.push(Q(2, hearQ(st, u, { with: uniq(u), review: 1 }))));
  const nw = (u) => (lesson[UNIT_OF[u]].neu || []).filter(w => NEU[w]), tu = units.filter(u => byId[u].b === 1 || trainWords(null, u).length), tl = mix(tu);
  if (o.sig) mix(units.filter(u => nw(u).length)).slice(0, 2).forEach(u => steps.push({ a: 'merge', p: 1, u, w: pick(nw(u)) }));
  for (let i = 0; i < 3; i++) { const u = tl[i % tl.length], b1 = byId[u].b === 1, tr = b1 ? 'first' : lesson[UNIT_OF[u]].train; const rwd = o.sig && nw(u).length ? pick(nw(u)) : pick(b1 ? wordsOf(u) : trainWords(null, u)); steps.push(Q(3, b1 ? trainQ(st, rwd, u, tr, { review: 1 }) : buildQ(st, rwd, u))); }
  const per = {}, list = [], fill = units.length < 4 && o.more ? mix(o.more).slice(0, 4) : [], quota = fill.length ? units.length * 2 : 8;
  units.forEach(u => { const w = mix(readWords(u)); per[u] = byId[u].b === 1 ? w.map(x => firstQ(st, u, { w: x, review: 1 })) : nw(u).length ? [readQ(st, w[0], u), newQ(st, pick(nw(u)), u), ...w.slice(1).map(x => readQ(st, x, u))] : w.map(x => readQ(st, x, u)); });
  for (let r = 0; list.length < quota && r < 9; r++) units.forEach(u => { if (list.length < quota) list.push(per[u][r % per[u].length]); });
  fill.concat(fill).slice(0, 8 - list.length).forEach((u, i) => list.push(i < fill.length || !nw(u).length ? anyRead(st, u) : newQ(st, pick(nw(u)), u)));
  if (o.vowel) for (let i = 0; i < 2; i++) { const at = list.map(q => q.neu).lastIndexOf(1); const have = list.map(q => q.w), ok = VOWELS[o.vowel].filter(x => !have.includes(x[0])); list[at >= 0 ? at : list.length - 1 - i] = vowelQ(st, ok.length ? ok : VOWELS[o.vowel]); } // 새 단어 두 문항 대신 모음 짝
  mixRuns(list).forEach(q => steps.push(Q(4, q, { core: q.vow ? 0 : 1 })));
  const set = o.set || pick(units); return [...steps, ...endSteps(set, byId[set] ? set : units[0])];
}
const mixRuns = (l) => { let best = l; for (let t = 0; t < 30; t++) { best = mix(l); if (best.every((q, i) => !i || q.u !== best[i - 1].u && q.w !== best[i - 1].w)) break; } return best; };
function buildBridge(st) { const parts = (s) => s.split('-'), ws = mix(BRIDGE).slice(0, 6); return [...warmup(st).map(q => Q(0, q)), ...ws.map(s => { const w = s.replace(/-/g, ''); return Q(2, { k: 'blend', u: '1:' + w[0], w, parts: parts(s), a: w, o: mix([w, ...BRIDGE_PIC[w].split(' ')]) }); }), { a: 'tell', p: 5, set: 'R1-3' }]; }
function buildCheck(st) { const free = { ...st, L: {} }; return [...CHECK.letters.map(k => Q(0, hearQ(free, '1:' + k), { check: 1 })), ...CHECK.words.map(([v, w]) => Q(4, readQ(st, w, unitOfWord(w)), { check: 1, v }))]; }

function buildMission(st) {
  const m = nextMission(st), l = lesson[m.id], M = { v: FORM, id: today() + '#' + clock.now().toString(36) + rnd(100, 999), d: today(), type: m.type, lid: m.id || null, why: m.why || '', mode: 'normal', at: 0, sec: 0, base: st.ses && st.ses.d === today() ? st.ses.sec : 0, res: [], cur: null, streak: 0, end: '' };
  const units = l ? (l.units || [l.u]) : []; M.units = units; M.review = false;
  if (m.type === 'check') { M.steps = buildCheck(st); M.units = CHECK.letters.map(k => '1:' + k); }
  else if (m.type === 'catch') { M.units = dueList(st).slice(0, 8); M.steps = buildReview(st, M.units); M.review = true; }
  else if (m.type === 'more') { // 이어 하기 복습: 밀린 소리 → 오늘 안 만난 아는 소리
    const used = [...st.ses.units, ...st.ses.extra], all = [...new Set([...dueList(st), ...mix(learned(st)), ...mix(letters(st))])], big = all.filter(u => byId[u].b > 1), pool = big.length >= 4 ? big : all, fresh = pool.filter(u => !used.includes(u)); M.units = (fresh.length >= 4 ? fresh : [...fresh, ...pool.filter(u => !fresh.includes(u))]).slice(0, 4); M.steps = buildReview(st, M.units); M.review = true; }
  else if (m.id === 'bridge') { M.steps = buildBridge(st); M.units = ['2:am']; }
  else if (l.type === 'review') { const left = team(l).filter(x => x.u).map(x => x.u), before = LESSONS.filter(x => x.b === l.b && x.u && x.team < l.team && doneLesson(st, x.id)).map(x => x.u); M.steps = buildReview(st, left, { set: l.id, pairs: l.pairs, more: before, vowel: l.b === 2 ? l.v : null, sig: st.sig && m.type === 'main' }); M.sig = st.sig && m.type === 'main'; M.review = true; }
  else { const r = st.L[l.id] || rec0(), own = m.type === 'main' || m.why === 'fill'; M.mode = own && l.type !== 'letter' && r.mode === 'easy' ? 'easy' : 'normal'; const turn = own ? r.tries : (r.tries || 1); M.steps = l.type === 'magic' ? buildMagic(st, turn) : buildLesson(st, l, M.mode === 'easy', turn); }
  M.core = M.steps.filter(s => s.q && s.q.core).length; M.gaps = {}; return M;
}
// 예전 모양의 하던 미션: 새로 만들되 오늘 한 시간은 그대로 쳐 준다
function carryOld(st, M) { if (!isObj(M) || M.v === FORM || M.d !== today() || M.id === st.doneId || st.day && st.day.d === today()) return; const sec = num(M.sec, 0, 0, RULE.mission); if (!st.ses || st.ses.d !== today()) st.ses = { d: today(), sec: 0, news: 0, rounds: 0, units: [], extra: [], review: false, magic: false, first: null, hold: false }; st.ses.sec += sec; }
// 저장된 미션이 오늘 것이고 모양이 맞을 때만 이어 한다
function okMission(M, st) { return isObj(M) && M.v === FORM && M.d === today() && typeof M.id === 'string' && M.id !== st.doneId && Array.isArray(M.steps) && M.steps.length > 0 && Number.isInteger(M.at) && M.at >= 0 && M.at <= M.steps.length && Array.isArray(M.res) && M.res.every(isObj) && Array.isArray(M.units) && M.units.length && M.units.every(u => byId[u]) && typeof M.sec === 'number' && (M.lid === null || M.lid === 'bridge' || lesson[M.lid]) && M.steps.every(okStep) && (M.cur === null || isObj(M.cur)); }
const okOpt = (q, v) => ['hear', 'feed', 'first'].includes(q.k) ? !!byId[v] : typeof v === 'string';
const okStep = (s) => isObj(s) && (s.a === 'q' ? isObj(s.q) && !!byId[s.q.u] && (s.q.k === 'train' ? Array.isArray(s.q.cars) && s.q.cars.every(c0 => isObj(c0) && (!c0.o || c0.o.includes(c0.t))) : s.q.k === 'build' ? Array.isArray(s.q.tiles) && Array.isArray(s.q.pool) && s.q.tiles.join('') === s.q.w && s.q.tiles.every(t => s.q.pool.includes(t)) : s.q.k === 'swap' ? Array.isArray(s.q.tiles) && Array.isArray(s.q.o) && s.q.tiles[s.q.at] === s.q.a && s.q.o.includes(s.q.a) && typeof s.q.from === 'string' : s.q.k === 'sent' ? !!SENT[s.q.set] && !!SENT[s.q.set][s.q.i] && !!SENT[s.q.set][s.q.i].blank && Array.isArray(s.q.o) && s.q.o.includes(s.q.a) : ['hear', 'feed', 'first', 'read', 'new', 'blend'].includes(s.q.k) && Array.isArray(s.q.o) && s.q.o.includes(s.q.a) && s.q.o.every(v => okOpt(s.q, v)) && (!['read', 'blend'].includes(s.q.k) || s.q.o.every(v => ART[v])) && (s.q.k !== 'blend' || Array.isArray(s.q.parts))) : s.a === 'tell' ? !!SENT[s.set] : s.a === 'meet' ? !!byId[s.u] : s.a === 'merge' ? !!byId[s.u] && typeof s.w === 'string' : s.a === 'magic' && Array.isArray(s.m) && s.m.every(w => ART[w]));

/* ---- 한 문항이 끝났을 때 ---- */
function answered(st, M, r) { // r: {s 막힘, wrong:[고른 것], miss:[놓친 글자], ms, tap}
  const step = M.steps[M.at], q = step.q; M.res.push({ k: q.k, p: step.p, u: q.u, w: q.w, pair: q.vow ? vowelPair(q.w, q.o.find(x => vowelPair(q.w, x))).key : '', g: q.g || 0, core: q.core ? 1 : 0, neu: q.neu ? 1 : 0, due: q.due ? 1 : 0, ask: q.ask ? 1 : 0, vow: q.vow ? 1 : 0, free: q.free ? 1 : 0, v: q.v, ...r }); M.at++; M.cur = null;
  if (q.check) { if (M.at === CHECK.letters.length && !M.again) { const again = CHECK.letters.filter((k, i) => M.res[i].s), words = M.steps.slice(M.at).slice(0, CHECK.max - CHECK.letters.length - again.length); M.again = true; M.steps = [...M.steps.slice(0, M.at), ...words, ...again.map(k => Q(0, hearQ({ ...st, L: {} }, '1:' + k), { check: 1, again: 1 }))]; } return; }
  M.streak = r.s && !q.free ? M.streak + 1 : 0;
  if (M.ease) return;
  if (M.streak >= 2) { M.streak = 0; M.steps.splice(M.at, 0, { ...Q(step.p, easyExtra(st, M.units)) }); }
  // 막힘이 네 번이면 어려운 것은 그만. 5분이 지났으면 이야기로 마치고, 아니면 아는 소리의 쉬운 문항으로 5분까지 잇는다
  if (M.res.filter(x => x.core && x.s).length >= RULE.early) { M.ease = true; wrapUp(M); }
}
const total = (M) => (M.base || 0) + M.sec;
// 다음 걸음을 그리기 전에: 10분이면 바로 마치고, 쉬운 문항이 더 필요하면 하나 넣는다
function pace(st, M) { if (M.end || M.at >= M.steps.length) return; if (total(M) >= RULE.mission) { M.steps.length = M.at; M.end = 'time'; return; } const s = M.steps[M.at]; if (M.ease && s.a === 'tell') { if (total(M) >= RULE.floor) M.end = 'early'; else { M.extra = (M.extra || 0) + 1; M.steps.splice(M.at, 0, Q(4, easyExtra(st, M.units, M.extra))); } } }
function wrapUp(M) { const i = M.steps.findIndex((s, k) => k >= M.at && s.a === 'tell'); if (i > M.at) M.steps.splice(M.at, i - M.at); }

/* ---- 미션이 끝났을 때: 통과, 쉬운 판, 임시 통과, 복습 날짜 ---- */
function schedule(st, u, k, i = 0) { st.rev[u] = { k, i, due: plus(today(), RULE[k][i]), f: 0 }; }
function setPass(st, l, kind) { const r = rec(st, l.id); r.st = kind; r.mode = 'normal'; if (l.u) schedule(st, l.u, kind === 'soft' ? 'soft' : 'pass'); st.last = l.id; }
function advance(st) { if (!st.pos) return; const from = lesson[st.pos].i; const nx = LESSONS.find(l => l.i >= from && !doneLesson(st, l.id)); st.pos = nx ? nx.id : null; }
function detourFor(l, res) { // 막히면 갈 곳
  const bad = res.filter(r => r.core && r.s), miss = {}; bad.forEach(r => (r.miss || []).forEach(k => { if (byId['1:' + k]) miss[k] = (miss[k] || 0) + 1; })); const top = Object.keys(miss).sort((a, b) => miss[b] - miss[a])[0];
  if (l.b === 2 && top && miss[top] >= 2) return '1-' + top;
  if (l.b === 2 && bad.length >= 2 && bad.every(r => (r.g || r.p) === 4)) return 'bridge';
  const wrong = bad.flatMap(r => r.wrong || []);
  if (l.b === 3) return wrong.some(w => MAGIC.some(m => m[0] === w)) || !wrong.length ? l.back[0] : l.back[l.back.length - 1];
  if (l.b === 4 && l.back.length > 1) return bad.some(r => r.p === 4 && isLong(r.w || '')) ? l.back[1] : l.back[0];
  return l.back.find(id => lesson[id].u && wrong.some(w => w === lesson[id].u || contains(w, byId[lesson[id].u]))) || l.back[0];
}
function finish(st, M) { frozen = M.d; try { return finish1(st, M); } finally { frozen = null; } } // 자정을 넘겨도 시작한 날의 것
function finish1(st, M) {
  const res = M.res.filter(r => !r.free), core = res.filter(r => r.core), stuck = (p) => core.filter(r => (r.g || r.p) === p && r.s).length, day = today(), l = lesson[M.lid]; let out = M.type;
  if (st.doneId === M.id) return out;
  const revs = {}; res.forEach(r => { if (r.u && !r.vow) (revs[r.u] = revs[r.u] || []).push(r); });
  const before = JSON.parse(JSON.stringify(st.rev)); // 오늘 새로 잡은 날짜와 섞이지 않게
  const s = stuck(2), t = stuck(3), r = stuck(4), full = core.length >= M.core, total1 = s + t + r;
  const own = M.type === 'main' || M.type === 'fast' || M.why === 'fill';
  // 복습 결과로 다음 날짜
  if (M.type !== 'check') Object.keys(revs).forEach(u => { const q = revs[u], v = before[u], hear = q.some(x => [0, 2].includes(x.p) && x.k !== 'first' && x.k !== 'read'), read = q.some(x => x.k === 'read' || x.k === 'first' || x.k === 'new'); if (!v || v.due > day || !hear || !read) return; if (own && l && l.u === u) return;
    const R = st.rev[u]; if (!q.some(x => x.s)) { const d = RULE[R.k]; R.f = 0; if (R.i + 1 < d.length) { R.due = plus(day, d[R.i + 1] - d[R.i]); R.i++; } else delete st.rev[u]; }
    else { R.f++; R.due = plus(day, 2); if (R.f >= 2) { R.f = 0; R.k = 'soft'; R.i = 0; if (!st.side.some(z => z.id === UNIT_OF[u])) st.side.push({ id: UNIT_OF[u], why: 'rev' }); } } });
  const asked = res.filter(x => x.ask); if (asked.length) { st.askDay = day; const k = byId[asked[0].u].key; st.ask = st.ask.filter(x => x !== k); if (asked.length > 1 && asked.every(x => x.s)) addFill(st, [k]); }
  // 가운데 모음: 통과에는 쓰지 않고, 약한 모음으로만 적어 몸풀기에 다시 낸다
  res.filter(x => x.k === 'new').forEach(x => { const miss = (x.wrong || []).map(w => vowelPair(x.w, w)).find(Boolean); if (miss) st.vow[miss.key] = { i: 0, due: plus(day, 1) }; else if (x.vow && !x.s) { const p = x.pair, v = st.vow[p]; if (v && v.due <= day) { if (v.i + 1 < RULE.soft.length) { v.i++; v.due = plus(day, RULE.soft[v.i] - RULE.soft[v.i - 1]); } else delete st.vow[p]; } } });
  res.filter(x => x.k === 'build' || x.k === 'swap').forEach(x => (x.miss || []).forEach((m, i) => { const w = (x.wrong || []).filter(Boolean)[i]; if (/^[aeiou]$/.test(m) && /^[aeiou]$/.test(w || '') && m !== w) { const key = [m, w].sort().join('-'); if (vowList(key).length) st.vow[key] = { i: 0, due: plus(day, 1) }; } }));
  if (own && l && l.b === 2 && l.type === 'new' && M.mode === 'normal') st.vt = !st.vt;
  // 새로 읽는지, 외워서 맞히는지
  const nb = core.filter(x => x.k === 'read' && x.s).length, nn = res.filter(x => x.neu && x.s).length;

  if (M.type === 'check') { const seen = {}; M.res.forEach(x => { if (x.k === 'hear') { const k = byId[x.u].key; (seen[k] = seen[k] || []).push(x.s); } }); const weak = CHECK.letters.filter(k => seen[k] && seen[k].length > 1 && seen[k].every(Boolean));
    st.ask = [...CHECK.letters.filter(k => !seen[k]), ...CHECK.later]; addFill(st, weak); st.fast = ['a', 'e'].filter(v => { const all = CHECK.words.filter(w => w[0] === v).length, got = M.res.filter(x => x.v === v); return got.length === all && got.every(x => !x.s); }); st.checked = day; st.first = st.first || day; }
  else if (own && l && M.end === 'time' && M.base > 0 && !full && total1 < 3) out = 'cut'; // 이어서 하던 차시가 10분에 끊긴 것은 세지 않고 내일 처음부터
  else if (own && l) { const R = rec(st, l.id); R.tries++;
    if (l.type === 'review') { const ok = full && r <= 1, by = {}; core.forEach(x => { if (x.s) by[x.u] = (by[x.u] || 0) + 1; }); const mine = l.units, worst = Object.keys(by).filter(u => UNIT_OF[u]).sort((a, b) => mine.includes(b) - mine.includes(a) || by[b] - by[a])[0];
      if (M.type === 'fast') { st.fast = st.fast.filter(v => v !== l.v); mine.forEach(u => { if (ok || full && !by[u]) { rec(st, UNIT_OF[u]).st = 'skip'; schedule(st, u, 'pass', 1); } }); if (ok) setPass(st, l, 'pass'); out = ok ? 'pass' : 'again'; }
      else if (ok) { setPass(st, l, 'pass'); out = 'pass'; }
      else { R.n.push({ r, t, s, full }); if (R.n.length >= 2) { setPass(st, l, 'soft'); mine.filter(u => by[u]).forEach(u => schedule(st, u, 'soft')); out = 'soft'; } else { if (worst) st.side.unshift({ id: UNIT_OF[worst], why: 'stuck' }); out = 'again'; } }
      if (M.sig) st.sig = false; }
    else if (M.mode === 'easy') { if (total1 >= 2) { R.det++; out = 'detour'; if (R.det >= 2) { R.det = 0; R.mode = 'normal'; st.alert = { id: l.id, d: day }; const known = restId(st, l); st.side.unshift({ id: known, why: 'rest' }, { id: known, why: 'rest' }, { id: known, why: 'rest' }); } else { const to = detourFor(l, core); st.side.unshift({ id: to, why: 'detour' }); } } else { R.mode = 'normal'; out = 'normal'; } }
    else { R.n.push({ r, t, s, full }); const two = R.n.slice(-2), letter = l.type === 'letter';
      if (full && r === 0 && s <= 1 && t <= 1) out = 'pass'; else if (letter) out = R.n.length >= 2 ? 'soft' : 'again';
      else if (R.n.length >= 3) out = total1 < 3 && two.every(x => x.full) && two[0].r + two[1].r <= 1 && two[0].t + two[1].t <= 2 ? 'pass' : 'soft'; // 보통 판은 많아도 세 번
      else if (total1 >= 3) { R.mode = 'easy'; out = 'easy'; } else if (two.length === 2 && two.every(x => x.full) && two[0].r + two[1].r <= 1 && two[0].t + two[1].t <= 2) out = 'pass'; else out = 'again';
      if (out === 'pass' || out === 'soft') { setPass(st, l, out); if (M.why === 'fill') schedule(st, l.u, 'soft'); } } }
  if (M.type === 'side') { const i = st.side.findIndex(z => z.id === M.lid && z.why === M.why); if (M.why !== 'fill' || out === 'pass' || out === 'soft') { if (i >= 0) st.side.splice(i, 1); } if (M.why === 'rev' && l) schedule(st, l.u, 'soft'); }
  if (own && M.type !== 'side') advance(st);
  const reads = res.filter(x => x.k === 'read' && !x.s && x.ms > 0 && x.ms < 60000).map(x => x.ms), conf = []; res.filter(x => x.k !== 'sent').forEach(x => (x.wrong || []).forEach(w => { if (w && conf.length < 6) conf.push([['train', 'build', 'swap'].includes(x.k) && x.miss && x.miss[0] ? x.miss[0] : x.k === 'read' || x.k === 'new' || x.k === 'blend' ? x.w : byId[x.u].pat, byId[w] ? byId[w].pat : w]); }));
  st.log.push({ d: day, type: M.type, id: M.lid || '', mode: M.mode, out, end: M.end, sec: Math.round(M.sec), S: [res.filter(x => [0, 2].includes(x.p) && ['hear', 'feed', 'blend'].includes(x.k) && x.s).length, res.filter(x => ['hear', 'feed', 'blend'].includes(x.k)).length], T: [res.filter(x => ['train', 'build', 'swap'].includes(x.k) && x.s).length, res.filter(x => ['train', 'build', 'swap'].includes(x.k)).length], R: [res.filter(x => ['read', 'first', 'new'].includes(x.k) && x.s).length, res.filter(x => ['read', 'first', 'new'].includes(x.k)).length], nb, nn, nw: res.filter(x => x.neu).length, conf, tap: res.filter(x => x.tap).length, ms: reads.length ? Math.round(reads.reduce((a, b) => a + b, 0) / reads.length) : 0 });
  st.log = st.log.slice(-400); const five = st.log.filter(x => x.type === 'main' && x.mode === 'normal' && lesson[x.id] && lesson[x.id].type === 'new').slice(-5); if (M.type === 'main' && l.type === 'new' && five.length === 5 && five.reduce((n, x) => n + x.nn, 0) >= 3 && five.reduce((n, x) => n + x.nb, 0) <= 2) st.sig = true;
  st.lastDay = day; st.lastKind = M.why === 'rev' ? 'rev' : M.type; st.doneId = M.id;
  // 오늘의 묶음: 8분이 될 때까지 이어 하고, 넘긴 뒤 처음 끝나는 자리에서 하루 미션을 마친다
  const S = st.ses = st.ses && st.ses.d === day ? st.ses : { d: day, sec: 0, news: 0, rounds: 0, units: [], extra: [], review: false, magic: false, first: null, hold: false };
  S.sec += M.sec; S.rounds++; if (own && l) S.first = S.first || l.id; const learn = own || M.type === 'check'; S[learn ? 'units' : 'extra'] = [...new Set([...S[learn ? 'units' : 'extra'], ...M.units])]; if (own && l) { if (l.type !== 'review') S.news++; else S.review = true; if (l.b === 3) S.magic = true; }
  const good = out === 'pass' || M.type === 'check' || (M.type === 'again' || M.type === 'catch' || M.why === 'rev') && total1 < 3; if (!good || S.news >= RULE.news) S.hold = true;
  if (M.end || S.sec >= RULE.enough || day !== liveDay()) { const us = S.units.length ? S.units : S.extra, review = S.units.length ? S.review : true; st.day = { d: day, units: us, review, magic: S.magic, first: S.first, games: chooseGames(us, review, S.magic, st.lastGames) }; st.lastGames = st.day.games; st.ses = null; }
  return out;
}
const restId = (st, l) => { const k = LESSONS.filter(x => x.type === 'review' && x.i < l.i && x.b > 1 && doneLesson(st, x.id)); return (k.length ? k[k.length - 1] : lesson['R1-' + rnd(1, 4)]).id; };
function addFill(st, keys) { keys.forEach(k => { const id = '1-' + k; st.L[id] = rec0(); }); const ks = [...new Set([...st.side.filter(s => s.why === 'fill' && lesson[s.id].type === 'letter').map(s => byId[lesson[s.id].u].key), ...keys])].sort(), rest = st.side.filter(s => s.why !== 'fill'), list = []; TEAM1.forEach((t, i) => { const mine = ks.filter(k => t.includes(k)); if (mine.length) { st.L['R1-' + (i + 1)] = rec0(); list.push(...mine.map(k => ({ id: '1-' + k, why: 'fill' })), { id: 'R1-' + (i + 1), why: 'fill' }); } }); st.side = [...rest, ...list]; }
// 오늘의 게임 3개: 오늘 차시에서 쓸 수 있는 것만, 날마다 다른 차례와 조합
function chooseGames(units, review, magic, last) { // 어제와 같은 조합이면 차례라도 다르게
  const has = mix(['merge', 'feed', 'draw', ...(magic ? ['magic'] : [])]), g = review ? ['choir', ...has.slice(0, 2)] : has.slice(0, 3), all = g.flatMap(a => g.filter(b => b !== a).map(b => [a, b, g.find(c0 => c0 !== a && c0 !== b)])).filter(a => !last || a.join() !== last.join()); return pick(all); }
function moveTo(st, id) { // 부모가 옮긴다: 앞은 지나온 길, 여기부터 다시 차례로
  if (!lesson[id]) return; const at = lesson[id].i; LESSONS.forEach(l => { if (l.i < at) { if (!doneLesson(st, l.id)) st.L[l.id] = rec0('skip'); } else delete st.L[l.id]; }); st.pos = id; st.side = []; st.fast = []; st.alert = null; if (st.ses) st.ses.hold = false; st.checked = st.checked || today(); st.first = st.first || today(); st.lastDay = null;
  Object.keys(st.rev).forEach(u => { if (UNIT_OF[u] && lesson[UNIT_OF[u]].i >= at) delete st.rev[u]; });
}
