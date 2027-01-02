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
const START = '2-1', FORM = 4; // FORM: 진행 중 미션의 모양. 다르면 새로 시작한다
// 어떤 값이 들어와도 쓸 수 있는 상태로 고친다
function clean(s) {
  s = isObj(s) ? s : {}; const o = { v: 1 };
  o.pin = /^\d{4}$/.test(s.pin) ? s.pin : null; o.intro = s.intro === true || !!o.pin; o.sound = s.sound !== false; o.limit = Math.round(num(s.limit, RULE.limit, 5, 120));
  o.first = isDay(s.first) ? s.first : null; o.checked = isDay(s.checked) ? s.checked : null; o.pos = s.pos === null && o.checked ? null : lesson[s.pos] ? s.pos : START;
  o.L = {}; if (isObj(s.L)) for (const id in s.L) { const r = s.L[id]; if (lesson[id] && isObj(r)) o.L[id] = { st: ['pass', 'soft', 'skip'].includes(r.st) ? r.st : '', n: objs(r.n).map(x => ({ r: num(x.r, 0), t: num(x.t, 0), s: num(x.s, 0), full: x.full === true })), mode: r.mode === 'easy' ? 'easy' : 'normal', det: num(r.det, 0, 0, 9), tries: num(r.tries, 0, 0, 999) }; }
  if (!o.checked && !Object.keys(o.L).length || !isObj(s.L)) LESSONS.forEach(l => { if (l.i < lesson[o.pos || START].i && !o.L[l.id]) o.L[l.id] = rec0('skip'); });
  o.side = []; o.calm = isObj(s.calm) && isDay(s.calm.d) ? { d: s.calm.d, n: num(s.calm.n, 0, 0, 9) } : null; // 예전의 1권 보충, 이어 하기는 쓰지 않는다
  o.rev = {}; if (isObj(s.rev)) for (const u in s.rev) { const r = s.rev[u]; if (byId[u] && isObj(r)) { const k = r.k === 'soft' ? 'soft' : 'pass'; o.rev[u] = { k, i: Math.round(num(r.i, 0, 0, RULE[k].length - 1)), due: isDay(r.due) ? r.due : today(), f: num(r.f, 0, 0, 9) }; } }
  o.ask = []; o.fast = []; o.sig = s.sig === true; o.vt = s.vt === true; o.vow = {}; if (isObj(s.vow)) for (const k in s.vow) if (/^[aeiou]-[aeiou]$/.test(k) && vowList(k).length && isObj(s.vow[k])) o.vow[k] = { i: Math.round(num(s.vow[k].i, 0, 0, 3)), due: isDay(s.vow[k].due) ? s.vow[k].due : today() };
  o.log = objs(s.log).filter(x => isDay(x.d)).slice(-400); o.ses = null; const vd = s.vid; o.vid = { d: isObj(vd) && isDay(vd.d) ? vd.d : '', run: isObj(vd) ? num(vd.run, 0, 0, 99) : 0 }; o.vrest = s.vrest === true; o.hard = s.hard === true; o.vopen = s.vopen === true; o.askDay = isDay(s.askDay) ? s.askDay : null; o.guard = isObj(s.guard) ? { n: num(s.guard.n, 0, 0, 99), until: num(s.guard.until, 0, 0, 1e15), more: s.guard.more === true } : { n: 0, until: 0, more: false }; o.checks = objs(s.checks).filter(x => isDay(x.d) && Array.isArray(x.w)).slice(-20); o.used = isObj(s.used) ? s.used : {}; o.last = lesson[s.last] ? s.last : null; o.lastDay = isDay(s.lastDay) ? s.lastDay : null; o.lastKind = typeof s.lastKind === 'string' ? s.lastKind : ''; o.alert = isObj(s.alert) && lesson[s.alert.id] && isDay(s.alert.d) ? s.alert : null; o.doneId = typeof s.doneId === 'string' ? s.doneId : '';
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
const LOOK = ['cup mug sip drink glass tap', 'dog pup pet cub wet vet', 'egg crack', 'bug insect', 'nose smell chin blow', 'smile glad kid eat', 'pan pot hot', 'cut use fix', 'kid man dad mom cute chin smile vet', 'water wet', 'lake sea swim beach dive', 'pine tree', 'rug quilt map mat', 'box block gift', 'peach apple fruit plum tomato grapes', 'boat ship', 'trip bag suit hike', 'van bus truck train track', 'ten six nine five', 'blue black gray red yellow', 'hop hope', 'rub tub', 'hit hug', 'jam jelly', 'can milk', 'ape gorilla kangaroo', 'jet plane', 'dig stick pit', 'hole pit', 'ram lamb goat', 'bake cake snack', 'coat vest suit', 'cape dress', 'clam shell', 'dish plate tray', 'mix dish', 'otter seal', 'hen crow', 'leg feet', 'pole kite', 'dot top', 'smoke train'].map(s => s.split(' '));
const lookAlike = (a, b) => LOOK.some(g => g.includes(a) && g.includes(b)), sameWordSound = (a, b) => !!vowelOf(a) && vowelOf(a) === vowelOf(b);
const canPic = (w) => !!ART[w] && !NOPIC.includes(w);
const readOr = (st, w, u, o) => canPic(w) ? readQ(st, w, u, o) : cardQ(st, w, u); // 그림으로 안 전해지는 단어는 듣고 찾기로
function readQ(st, w, u, o = {}) {
  let op = (READ[w] || []).slice();
  const mate = op.find(x => vowelPair(w, x) && ART[x]); // 2권: 모음만 다른 그림은 바꾸지 않고 남긴다
  if (o.other && op.length === 2) { const lim = lesson[UNIT_OF[u]].b, tail = wordsOf(u).filter(x => x !== w && !op.includes(x) && canPic(x) && !lookAlike(x, w) && !(mate && lookAlike(x, mate))), head = Object.keys(READ).filter(x => x !== w && !op.includes(x) && x[0] === w[0] && canPic(x) && !lookAlike(x, w) && lesson[UNIT_OF[unitOfWord(x)]].b <= lim && !(lim === 5 && sameWordSound(x, w)));
    if (tail.length) op[0] = pick(tail); const h = head.filter(x => x !== op[0] && !lookAlike(x, op[0])); if (mate) op[1] = mate; else if (h.length && lim !== 3) op[1] = pick(h); }
  if (o.pure) { const own = [...mix(wordsOf(u)), ...mix(teamUnits(u).filter(x => x !== u).flatMap(wordsOf))].filter((x, i, a) => x !== w && a.indexOf(x) === i && canPic(x) && !lookAlike(x, w)), two = own.reduce((l, x) => l.length < 2 && !l.includes(x) && !l.some(y => lookAlike(x, y)) ? [...l, x] : l, []); if (two.length === 2) op = two; }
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
// 냠냠에서 견줄 친구: 같은 묶음에서, 배운 소리를 먼저
const feedMate = (st, u, ok) => { const x = byId[u]; if (x.b === 1) return null; const know = learned(st); return mix(teamUnits(u).filter(y => y !== u && byId[y].snd !== x.snd && ok(byId[y]))).sort((a, b) => know.includes(b) - know.includes(a))[0] || null; };
function feedQ(st, u, o = {}) {
  const x = byId[u], ok = (y) => x.words.filter(w => !contains(w, y)).length >= Math.min(2, x.words.length) && y.words.some(w => !contains(w, x));
  const y0 = byId[o.rival], r = y0 && y0.b === x.b && y0.key !== 'x' && ok(y0) && y0.snd !== x.snd && (o.review || x.b > 1 || !confused(x.key, y0.key)) ? o.rival : feedMate(st, u, ok) || rivals(st, u, 1, { ...o, ok })[0];
  return { k: 'feed', u, w: pickWord(x.words.filter(w => !contains(w, byId[r])), o.seen), a: u, o: mix([u, r]) };
}
const pickWord = (ws, seen) => { const f = seen ? ws.filter(w => !seen.includes(w)) : ws, w = pick(f.length ? f : ws); if (seen) { if (!f.length) seen.length = 0; seen.push(w); } return w; };
const CONS = 'bcdfghjklmnprstvw'.split('');
const near3 = (ans, pool, review) => { const out = []; for (const k of mix(pool)) { if (out.length === 2) break; if (k !== ans && [ans, ...out].every(y => y !== k && !sameSnd(y, k) && (review || !confused(y, k)))) out.push(k); } return out; };
// 단어를 글자 타일로. 두 글자가 한 소리이거나 첫머리 이중자음(gr, bl)이면 한 타일, 소리가 같은 타일이 둘이면 덩어리로 묶는다
function tilesOf(w) {
  const out = []; for (let i = 0; i < w.length;) { const two = w.slice(i, i + 2), dig = i === 0 && w.length > 3 && BLENDS.includes(two) || ['ck', 'ss', 'll', 'ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'ue', 'ui', 'ch', 'sh'].includes(two) && !(two === 'ue' && i === 0); out.push(dig ? two : w[i]); i += dig ? 2 : 1; }
  const same = out.some((a, i) => out.some((b, j) => i < j && a !== b && tileSnd(a) === tileSnd(b))); if (same || out.length > 5) { const m = w.match(/^([^aeiou]+)(.+)$/); if (m && same) return [m[1], m[2]]; if (m && m[1].length > 1) return [m[1], ...tilesOf(m[2])]; }
  return out;
}
const tileSnd = (t) => ({ ck: 'K', ss: 's', ll: 'l' })[t] || SAME[t] || t;
const BLENDS = 'bl cl gl pl cr dr gr tr sm st sw sn'.split(' '), DIGV = ['ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'ue', 'ui'];
const isSilent = (tiles, i) => tiles[i] === 'e' && i > 1 && i >= tiles.length - 2 && tiles.slice(0, i).some(t => /^[aeiou]$/.test(t)); // 매직 e
const trainWords = (l, u, neu) => { const ws = (byId[u].b === 4 || byId[u].b === 5 ? wordsOf(u).filter(w => READ[w] && !(byId[u].b === 4 && LISTEN.includes(w))) : wordsOf(u).filter(w => w !== byId[u].pat)); return ws.length < 2 && neu ? [...ws, ...neu.slice(0, 1)] : ws; };
const readWords = (u) => byId[u].b === 1 ? wordsOf(u) : (lesson[UNIT_OF[u]].read || []);
// 첫 두 주에는 헷갈리는 소문자가 든 단어를 먼저
const tricky = (st, ws) => st.first && gapDays(st.first, today()) < 14 ? mix(ws).sort((a, b) => trick(b) - trick(a)) : mix(ws), trick = (w) => [...new Set(w)].reduce((n, k) => n + ('bdpgq'.includes(k) ? 2 : 'aenhr'.includes(k) ? 1 : 0), 0);
const anyRead = (st, u, o = {}) => byId[u].b === 1 ? firstQ(st, u, o) : readQ(st, tricky(st, readWords(u))[0], u, o);

/* ---- 오늘의 주제 ---- 하루 소리 하나. 단어, 보기, 타일이 모두 같은 묶음에서 나온다 */
const lessonOf = (u) => lesson[UNIT_OF[u]], teamUnits = (u) => team(lessonOf(u)).filter(l => l.u).map(l => l.u);
const bookWords = (u) => byId[u].b === 1 ? wordsOf(u) : lessonOf(u).read;
const freshWords = (u) => byId[u].b === 1 ? [] : [...new Set([...(lessonOf(u).neu || []), ...(XTRA[u] || [])])].filter(w => !AVOID.includes(w));
const family = (u) => [...new Set([...bookWords(u), ...freshWords(u)])];
const dueList = (st, day = today()) => Object.keys(st.rev).filter(u => byId[u].b > 1 && st.rev[u].due <= day).sort((a, b) => (st.rev[b].k === 'soft') - (st.rev[a].k === 'soft') || (st.rev[a].due < st.rev[b].due ? -1 : 1));
// 책을 다 끝낸 뒤의 복습: 가장 오래 안 한 묶음부터. 단모음 묶음이 고르게 섞인다
const REST = 'R2-1 R3-1 R2-2 R4-1 R2-3 R5-1 R2-4 R3-2 R2-5 R4-2 R3-3 R5-2 R4-3 R5-3'.split(' ');
const restNext = (st) => { const last = (id) => Math.max(-1, ...st.log.map((x, i) => x.lid === id || x.id === id ? i : -1)); return REST.slice().sort((a, b) => last(a) - last(b))[0]; };
function nextMission(st) { return st.pos ? { type: 'main', id: st.pos } : { type: 'rest', id: restNext(st) }; }
const Q = (p, q, f = {}) => ({ a: 'q', p, q: { ...q, ...f } });

// 틀린 타일: 오늘 단어의 글자 → 같은 묶음 단어의 글자. 소리가 같은 타일과 이상한 말은 뺀다
function rivalTiles(units, w, tiles, at, n, not = []) {
  const a = tiles[at], kind = (t) => /[aeiou]/.test(t) ? (t.length > 1 && !DIGV.includes(t) ? 'r' : 'v') : 'c', cut = (us) => us.flatMap(family).filter(x => x !== w).map(tilesOf), own = cut(units), wide = units.length ? cut(teamUnits(units[0])) : [], out = [];
  const ok = (t) => t !== a && !not.includes(t) && !out.includes(t) && [a, ...not, ...out].every(x => tileSnd(x) !== tileSnd(t)) && !AVOID.includes([...tiles.slice(0, at), t, ...tiles.slice(at + 1)].join(''));
  const spot = (bag) => mix([...new Set(bag.filter(t => at < t.length).map(t => t[at]))].filter(t => kind(t) === kind(a))), any = (bag) => mix([...new Set(bag.flat())].filter(t => kind(t) === kind(a)));
  for (const list of !units.length ? [mix([...'aeiou'])] : [spot(own), spot(wide), any(own), any(wide), kind(a) === 'v' ? mix([...'aeiou']) : kind(a) === 'r' ? teamUnits(units[0]).map(u => byId[u].pat) : mix(['m', 't', 'p', 's', 'n'])]) for (const t of list) if (out.length < n && ok(t)) out.push(t);
  return out;
}
// 이 타일들로 단어를 만드는 길이 몇 가지인지: 둘 이상이면(gr 과 g r) 맞게 놓고도 틀렸다고 나온다
const ways = (w, pool) => { const s = new Set(), go = (rest, left, done) => { if (!rest) return s.add(done.join('|')); left.forEach((t, i) => { if (rest.startsWith(t)) go(rest.slice(t.length), left.filter((_, j) => j !== i), [...done, t]); }); }; go(w, pool, []); return s.size; };
function buildQ(st, w, u, o = {}) { // 글자를 차례로 놓아 단어 만들기
  const tiles = tilesOf(w), pool = tiles.slice(), extra = tiles.length > 3 ? 1 : 2; [0, tiles.length - 1].slice(0, extra).forEach(at => { const t = rivalTiles(o.units || [u], w, tiles, at, 6, pool).find(x => ways(w, [...pool, x]) === 1); if (t) pool.push(t); }); return { k: 'build', u, w, tiles, pool: mix(pool) };
}
function oneStep(from, w) { // 타일 하나만 바꾸거나 끼우면 되는지
  const rime = from.length === w.length && /[aeiou][^aeiou]e$/.test(w) && from.slice(-3) === w.slice(-3), tries = [rime ? [[from.slice(0, -3), from.slice(-3)], [w.slice(0, -3), w.slice(-3)]] : null, [tilesOf(from), tilesOf(w)], [[...from], [...w]]].filter(Boolean);
  for (const [a, b] of tries) { if (a.length === b.length) { const d = b.map((t, i) => t === a[i] ? -1 : i).filter(i => i >= 0); if (d.length === 1) return { tiles: b, at: d[0], old: a[d[0]] }; } else if (b.length === a.length + 1) for (let i = 0; i < b.length; i++) if ([...b.slice(0, i), ...b.slice(i + 1)].join('|') === a.join('|')) return { tiles: b, at: i, old: '' }; } return null;
}
function swapQ(st, from, w, u, o = {}) { const s = oneStep(from, w); return { k: 'swap', u, from, w, tiles: s.tiles, at: s.at, old: s.old, a: s.tiles[s.at], o: mix([s.tiles[s.at], ...rivalTiles(o.units || [u], w, s.tiles, s.at, 2, s.old ? [s.old] : [])]) }; }
// 단어 셋을 이어 만들기: 앞 단어에서 한 글자만 바꾸면 되면 바꾸기, 아니면 새로 만들기
function makes(st, list, units) { let prev = null; return list.map(([w, u], i) => { const vow = i === 1 && byId[u].b === 2 && VSWAP[w], base = byId[u].b > 2 ? BASE.find(([a, b]) => b === w && oneStep(a, b)) : null, q = vow ? swapQ(st, vow, w, u, { units: [] }) : prev && oneStep(prev, w) ? swapQ(st, prev, w, u, { units }) : base ? swapQ(st, base[0], w, u, { units }) : buildQ(st, w, u, { units }); prev = w; return Q(3, q, { core: 1 }); }); }
const chainScore = (l) => l.slice(1).filter(([w], i) => oneStep(l[i][0], w)).length + (l[1] && byId[l[1][1]].b === 2 && VSWAP[l[1][0]] ? 2 : 0); // 2권은 가운데에 모음 바꾸기
// 어느 단어?: 소리를 듣고 글자 찾기. 모음만 다른 짝이 있으면 꼭 넣는다
function cardQ(st, w, u) { const mate = AVOID.includes(VMATE[w]) ? null : VMATE[w], fam = mix(family(u).filter(x => x !== w && x !== mate)), more = mix(teamUnits(u).flatMap(family).filter(x => x !== w && x !== mate && x[0] === w[0] && !sameWordSound(x, w))), o = [w]; if (mate) o.push(mate); [fam[0], more[0], fam[1], ...(NEU[w] || []), ...mix(teamUnits(u).flatMap(family))].forEach(x => { if (x && !AVOID.includes(x) && o.length < 3 && !o.includes(x)) o.push(x); }); return { k: 'new', u, w, a: w, o: mix(o), neu: 1, ...(mate && vowelPair(w, mate) ? { vow: 1 } : {}) }; }
function warmup(st, us) { // 어제 배운 소리나 날짜가 된 소리 하나만
  const know = learned(st).filter(u => !us.includes(u)), due = dueList(st).filter(u => know.includes(u)), u = due[0] || know.slice().sort((a, b) => lessonOf(b).i - lessonOf(a).i)[0]; if (!u) return [];
  const old = arr(st.used.warm), ws = tricky(st, bookWords(u)).sort((a, b) => old.indexOf(a) - old.indexOf(b)), w = ws[0]; st.used.warm = [...old.filter(x => x !== w), w].slice(-30); return [Q(1, readOr(st, w, u, { other: true }), { due: due[0] ? 1 : 0 })];
}
const sentWords = (x) => x.t.toLowerCase().match(/[a-z]+/g);
function sentOther(set, x, w) { // 다른 카드 두 장: 모음만 다른 단어와 같은 묶음의 단어
  const u = unitOfWord(w), l = u ? lessonOf(u) : null, no = [w, ...sentWords(x)], out = [], list = [AVOID.includes(VMATE[w]) ? null : VMATE[w], ...mix(READ[w] || []), ...mix(u ? family(u) : []), ...mix(l ? teamUnits(u).flatMap(bookWords) : [])];
  if (x.any) list.forEach(k => { if (k && out.length < 2 && !no.includes(k) && !out.includes(k) && !AVOID.includes(k)) out.push(k); }); return x.any ? out : x.other.slice(0, 2);
}
function sentence(st, sets, turn, used, last) { // 오늘 문장 하나. 전에 나온 문장, 두 번 나온 단어, 바로 앞 단어는 피한다
  const old = arr(st.used.sent), all = sets.filter(k => SENT[k]).flatMap(k => rotate(SENT[k].map((x, i) => ({ k, i, x })), turn)).filter(o => o.x.blank), bad = (o) => { const w = o.x.blank.toLowerCase(); return ((used[w] || 0) > 1 ? 1000 : 0) + (w === last ? 500 : 0) + old.indexOf(o.k + ' ' + o.i) + 1; }; if (!all.length) return null;
  const { k: set, i, x } = all.sort((a, b) => bad(a) - bad(b))[0], w = x.blank.toLowerCase(); st.used.sent = [...old.filter(y => y !== set + ' ' + i), set + ' ' + i].slice(-200); return { a: 'q', p: 5, q: { k: 'sent', u: '', set, i, w, a: w, o: mix([w, ...sentOther(set, x, w)]) } };
}
const songOf = (u, turn) => SONGS[u][turn % 2]; // 처음은 노래, 다시 하는 날은 챈트
const tally = (steps) => { const n = {}; steps.forEach(s => { if (s.q && s.p > 1) n[s.q.w] = (n[s.q.w] || 0) + 1; }); return n; };
const rotate = (a, n) => a.length ? [...a.slice(n % a.length), ...a.slice(0, n % a.length)] : [];

const tells = (set, turn) => { const n = SENT[set].length, i = turn * 2 % n; return n < 2 ? [{ a: 'tell', p: 5, set, one: i }] : [{ a: 'tell', p: 5, set, one: i, more: 1 }, { a: 'tell', p: 5, set, one: (i + 1) % n }]; }; // 1권도 문장 둘
function buildLesson(st, l, turn, pure) { // pure: 지도에서 직접 누른 소리. 어제 소리를 끼우지 않고 보기도 같은 묶음에서만
  const u = l.u, steps = [{ a: 'song', p: 0, u, id: songOf(u, turn) }];
  if (l.b === 1) { rotate(wordsOf(u), turn).slice(0, 3).forEach(w => steps.push(Q(4, firstQ(st, u, { w }), { core: 1 }))); return [...steps, ...tells(u, turn)]; }
  if (!pure) steps.push(...warmup(st, [u]));
  const bw = rotate(l.read, turn), nw = rotate(freshWords(u), turn), [A, B, C0] = bw, N = nw[0], N2 = nw[1];
  // 만들기 셋, 읽기 셋. 한 단어는 두 번까지
  const mk = C0 ? [A, B, N || C0] : [A, N, B].filter(Boolean), rd = C0 ? N ? [['r', C0], ['r', A], ['c', N]] : [['r', C0], ['r', A]] : [['r', A], ...(N ? [['c', N]] : []), ...(N2 ? [['c', N2]] : [])];
  let order = mk.map(w => [w, u]); for (let t = 0; t < 12; t++) { const m = mix(order); if (chainScore(m) > chainScore(order)) order = m; }
  steps.push(...makes(st, order, [u])); const lastMake = order[order.length - 1][0]; let reads = rd; for (let t = 0; t < 12 && reads[0][1] === lastMake; t++) reads = mix(rd);
  reads.forEach(([k, w]) => steps.push(Q(4, k === 'r' ? readOr(st, w, u, { other: turn % 2 === 1, pure }) : cardQ(st, w, u), { core: 1 })));
  const s = sentence(st, turn % 2 ? [u + '+', u] : [u, u + '+'], turn >> 1, tally(steps), steps[steps.length - 1].q.w); s.q.u = u; return [...steps, s];
}
function buildMagic(st, turn) { // 3-0: 이미 읽는 짧은 단어에 e 붙이기
  const o4 = { tap: ['tape', 'cap'], tape: ['tap', 'cape'], cap: ['cape', 'tap'], cape: ['cap', 'tape'] }, ap = (w) => w.endsWith('e') ? '3:ape' : '2:ap', flip = turn % 2, x = flip ? ['cap', 'cape', 'tap', 'tape'] : ['tap', 'tape', 'cap', 'cape'], song = EXTRA[3].find(([, t]) => t === (flip ? 'ape English' : 'ape 한국어')) || EXTRA[3][0];
  const steps = [{ a: 'song', p: 0, u: '3:ape', id: song[0] }, ...warmup(st, ['3:ape', '2:ap']), { a: 'magic', p: 2, m: [x[0], x[1]] }, Q(3, swapQ(st, x[2], x[3], '3:ape'), { core: 1 }), Q(4, { k: 'read', u: '2:ap', w: x[0], a: x[0], o: mix([x[0], ...o4[x[0]]]) }, { core: 1 }), Q(4, { k: 'new', u: ap(x[3]), w: x[3], a: x[3], o: mix([x[3], ...o4[x[3]]]) }, { core: 1 }), Q(4, { k: 'read', u: '3:ape', w: x[1], a: x[1], o: mix([x[1], ...o4[x[1]]]) }, { core: 1 })];
  const s = sentence(st, ['3-0', '3-0+'], turn, tally(steps), x[1]); if (s) { s.q.u = '3:ape'; steps.push(s); } return steps;
}
function buildReview(st, l, turn) { // 묶음 복습: 그 묶음의 소리끼리만 견준다
  const us = l.units && l.units.length ? l.units : team(l).filter(x => x.u).map(x => x.u), lead = us[turn % us.length], steps = [{ a: 'song', p: 0, u: lead, id: SONGS[lead][1] }];
  if (l.b === 1) { mix(us).slice(0, 6).forEach(u => steps.push(Q(4, firstQ(st, u, { review: 1 }), { core: 1 }))); return [...steps, ...tells(l.id, turn)]; }
  const all = us.flatMap(u => bookWords(u).filter(w => w !== byId[u].pat).map(w => [w, u])); let best = null; // 세 단어가 한 글자씩 바뀌며 이어지게
  for (let t = 0; t < 200; t++) { const c = mix(all).slice(0, 3); if (new Set(c.map(x => x[1])).size < Math.min(3, us.length)) continue; const s = chainScore(c); if (!best || s > best.s) best = { c, s }; }
  steps.push(...makes(st, best.c, us)); const done = best.c.map(x => x[0]), us2 = mix(us).sort((a, b) => best.c.some(x => x[1] === a) - best.c.some(x => x[1] === b)), rd = []; for (let i = 0; rd.length < 3 && i < 8; i++) { const u = us2[i % us2.length], w = mix(bookWords(u)).find(x => !done.includes(x) && !rd.some(r => r[0] === x)); if (w) rd.push([w, u]); }
  rd.forEach(([w, u]) => steps.push(Q(4, readOr(st, w, u, { other: turn % 2 === 1 }), { core: 1 })));
  if (l.b === 2) { const vs = mix(us.flatMap(u => family(u).filter(w => VMATE[w] && !rd.some(r => r[0] === w)).map(w => [w, u]))).sort((a, b) => done.includes(a[0]) - done.includes(b[0])); if (vs[0]) steps.push(Q(4, cardQ(st, vs[0][0], vs[0][1]), { core: 1 })); }
  const s = sentence(st, [l.id, ...us.flatMap(u => [u, u + '+'])], turn, tally(steps), steps[steps.length - 1].q.w); if (s) { s.q.u = us.find(u => family(u).includes(s.q.w) || wordsOf(u).includes(s.q.w)) || us[0]; steps.push(s); } return steps;
}
/* ---- 쉬운 단계(기본) ---- 오늘 소리 한 칸만 채워 만들기 2, 보기 둘에서 읽기 2, 듣고 찾기 1, 문장은 듣기만.
   어제 소리, 모음 바꾸기, 틀린 타일은 내지 않는다. 보기 둘은 첫 글자부터 다르다 */
function easyPick(w, u, ok) { const l = [...mix(family(u)), ...mix(teamUnits(u).filter(x => x !== u).flatMap(family)), ...mix(book(byId[u].b).flatMap(x => bookWords(x.id)))].filter(x => x !== w && !AVOID.includes(x) && ok(x)); return l.find(x => x[0] !== w[0]) || l[0]; }
function easyQ(k, w, u) {
  if (k === 'fill') { // 나머지 글자는 채워 두고 오늘 소리 한 칸만: [gr] ill
    const y = byId[u], tiles = chunks(w, u), at = Math.max(0, tiles.indexOf(y.pat)), a = tiles[at], far = mix(book(y.b).filter(x => x.snd !== y.snd && x.pat[0] !== a[0] && !AVOID.includes(tiles.map((t, i) => i === at ? x.pat : t).join('')))), x = far.find(z => z.pat.length === a.length && z.pat.slice(-1) !== a.slice(-1)) || far[0];
    return Q(3, { k: 'swap', u, from: '', w, tiles, at, old: '', a, o: mix([a, x.pat]) }, { core: 1, easy: 1 }); }
  const pic = k === 'read' && canPic(w), x = easyPick(w, u, y => pic ? canPic(y) && !lookAlike(y, w) : true); return Q(4, { k: pic ? 'read' : 'new', u, w, a: w, o: mix([w, x]) }, { core: 1, easy: 1, ...(pic ? {} : { neu: 1 }) });
}
// 문장 하나 더: 같은 소리의 다른 문장. 듣고 따라 말한다
function twoSent(st, steps, l) {
  const us = l.units && l.units.length ? l.units : l.u ? [l.u] : team(l).filter(x => x.u).map(x => x.u), i = steps.findIndex(s => s.q && s.q.k === 'sent' || s.a === 'tell'), x = steps[i]; if (!x) return steps;
  const set = x.q ? x.q.set : x.set, at = x.q ? x.q.i : x.one, s2 = sentence(st, l.type === 'magic' ? ['3-0', '3-0+'] : l.u ? [l.u, l.u + '+'] : [l.id, ...us.flatMap(u => [u, u + '+'])], 1, {}, SENT[set][at].blank.toLowerCase());
  if (!s2 || s2.q.set === set && s2.q.i === at) return steps; (x.q || x).more = 1; return [...steps, { a: 'tell', p: 5, set: s2.q.set, one: s2.q.i }];
}
function easier(st, steps, l) {
  const head = steps.filter(s => s.a === 'song' || s.a === 'magic'), sent = steps.find(s => s.q && s.q.k === 'sent'), end = sent ? [{ a: 'tell', p: 5, set: sent.q.set, one: sent.q.i }] : [], ws = [];
  if (l.type === 'magic') return [...head, ...steps.filter(s => s.q && s.p > 3 && s.q.k !== 'sent').map(s => ({ ...s, q: { ...s.q, easy: 1, o: mix([s.q.a, s.q.o.find(x => x !== s.q.a && x[0] === s.q.a[0]) || s.q.o.find(x => x !== s.q.a)]) } })), ...end];
  const add = (w, u) => { if (w && !ws.some(x => x[0] === w)) ws.push([w, u]); }, qs = steps.filter(s => s.q && s.p > 1 && s.q.k !== 'sent').map(s => s.q);
  qs.filter(q => canPic(q.w)).forEach(q => add(q.w, q.u)); qs.forEach(q => { if (bookWords(q.u).includes(q.w)) add(q.w, q.u); }); qs.forEach(q => add(q.w, q.u)); const [a, b, c0 = a] = ws;
  return [...head, easyQ('fill', ...a), easyQ('fill', ...b), easyQ('read', ...a), easyQ('read', ...b), easyQ('new', ...c0), ...end];
}
function buildMission(st, pickId) { // pickId: 지도에서 직접 누른 소리
  const m = pickId && pickId !== st.pos ? { type: 'free', id: pickId } : nextMission(st), l = lesson[m.id], r = st.L[l.id] || rec0(), turn = (m.type === 'free' ? st.log.filter(x => x.id === l.id).length : r.tries) + num(st.calm && st.calm.d === today() ? st.calm.n : 0, 0), units = l.u ? [l.u] : l.type === 'magic' ? ['3:ape'] : team(l).filter(x => x.u).map(x => x.u);
  const M = { v: FORM, id: today() + '#' + clock.now().toString(36) + rnd(100, 999), d: today(), type: m.type, lid: l.id, why: '', mode: 'normal', at: 0, sec: 0, res: [], cur: null, end: '', redo: 0, sung: false, units, review: l.type === 'review' };
  M.steps = l.type === 'magic' ? buildMagic(st, turn) : l.type === 'review' ? buildReview(st, l, turn) : buildLesson(st, l, turn, !!pickId); if (!st.hard && l.b > 1) M.steps = easier(st, M.steps, l); if (l.b > 1) M.steps = twoSent(st, M.steps, l); M.core = M.steps.filter(s => s.q && s.q.core).length; return M;
}
// 저장된 미션이 오늘 것이고 모양이 맞을 때만 이어 한다
function okMission(M, st) { return isObj(M) && M.v === FORM && M.d === today() && typeof M.id === 'string' && M.id !== st.doneId && Array.isArray(M.steps) && M.steps.length > 0 && Number.isInteger(M.at) && M.at >= 0 && M.at <= M.steps.length && Array.isArray(M.res) && M.res.every(isObj) && Array.isArray(M.units) && M.units.length > 0 && M.units.every(u => byId[u]) && typeof M.sec === 'number' && !!lesson[M.lid] && M.steps.every(okStep) && (M.cur === null || isObj(M.cur)); }
const okOpt = (q, v) => q.k === 'first' ? !!byId[v] : typeof v === 'string';
const okStep = (s) => { if (!isObj(s)) return false; if (s.a === 'song') return typeof s.id === 'string'; if (s.a === 'tell') return !!SENT[s.set]; if (s.a === 'magic') return Array.isArray(s.m) && s.m.every(w => ART[w]); const q = s.q; if (s.a !== 'q' || !isObj(q) || !byId[q.u]) return false;
  if (q.k === 'build') return Array.isArray(q.tiles) && Array.isArray(q.pool) && q.tiles.join('') === q.w && q.tiles.every(t => q.pool.includes(t)) && ways(q.w, q.pool) === 1; if (q.k === 'swap') return Array.isArray(q.tiles) && Array.isArray(q.o) && q.tiles[q.at] === q.a && q.o.includes(q.a) && typeof q.from === 'string';
  if (q.k === 'sent') return !!SENT[q.set] && !!SENT[q.set][q.i] && !!SENT[q.set][q.i].blank && Array.isArray(q.o) && q.o.includes(q.a); return ['first', 'read', 'new'].includes(q.k) && Array.isArray(q.o) && q.o.includes(q.a) && q.o.every(v => okOpt(q, v)) && (q.k !== 'read' || q.o.every(v => ART[v])); };

/* ---- 한 문항이 끝났을 때 ---- */
function answered(st, M, r) { // r: {s 막힘, wrong:[고른 것], miss:[놓친 글자], ms, tap}
  const step = M.steps[M.at], q = step.q, mate = q.vow ? q.o.find(x => vowelPair(q.w, x)) : null; M.res.push({ k: q.k, p: step.p, u: q.u, w: q.w, pair: mate ? vowelPair(q.w, mate).key : '', core: q.core ? 1 : 0, neu: q.neu ? 1 : 0, due: q.due ? 1 : 0, vow: mate ? 1 : 0, re: q.re ? 1 : 0, ...r }); M.at++; M.cur = null;
  // 막힌 단어만 문장 바로 앞에서 한 번 더 (두 개까지)
  if (r.s && q.core && !q.re && M.redo < 2) { M.redo++; let i = M.steps.findIndex((s, k) => k >= M.at && s.p === 5); if (i > M.at && M.steps[i].q && M.steps[i].q.w === q.w) i--; const again1 = { ...q, core: 0, re: 1 }; if (again1.o) again1.o = mix(again1.o); if (again1.pool) again1.pool = mix(again1.pool); M.steps.splice(i < 0 ? M.steps.length : i, 0, { a: 'q', p: step.p, q: again1 }); }
}

/* ---- 미션이 끝났을 때: 통과, 복습 날짜, 오늘의 놀이 ---- */
function schedule(st, u, k, i = 0) { st.rev[u] = { k, i, due: plus(today(), RULE[k][i]), f: 0 }; }
function setPass(st, l, kind) { const r = rec(st, l.id); r.st = kind; if (l.u && l.b > 1) schedule(st, l.u, kind === 'soft' ? 'soft' : 'pass'); st.last = l.id; }
function advance(st) { if (!st.pos) return; const from = lesson[st.pos].i, nx = LESSONS.find(l => l.i >= from && !doneLesson(st, l.id)); st.pos = nx ? nx.id : null; }
// 마구 눌러서 끝낸 것: 막힌 문항이 많고, 문제를 듣기도 전에 누른 문항이 절반이 넘음
const rushed = (M) => { const n = M.res.length, s = M.res.filter(x => x.s).length; return n > 3 && s >= n * RULE.rushPart && M.res.filter(x => x.s && x.ft > 0 && x.ft < RULE.rushMs).length >= n / 2; };
function finish(st, M) { frozen = M.d; try { return finish1(st, M); } finally { frozen = null; } } // 자정을 넘겨도 시작한 날의 것
function finish1(st, M) {
  const day = today(), l = lesson[M.lid], res = M.res, core = res.filter(r => r.core), k = core.filter(r => r.s).length; let out = M.type; if (st.doneId === M.id) return out;
  if (!st.calm || st.calm.d !== day) st.calm = { d: day, n: 0 }; if (M.type !== 'free' && rushed(M) && st.calm.n < 2) { st.calm.n++; st.doneId = M.id; return 'rush'; } // 천천히 한 번 더. 하루 두 번까지만
  res.filter(x => x.due || M.review && st.rev[x.u] && st.rev[x.u].due <= day).forEach(x => { const R = st.rev[x.u]; if (!R || R.due > day) return; const d = RULE[R.k]; if (!x.s) { if (R.i + 1 < d.length) { R.due = plus(day, d[R.i + 1] - d[R.i]); R.i++; } else delete st.rev[x.u]; } else { R.f++; R.due = plus(day, 1); if (R.f > 1) { R.f = 0; R.k = 'soft'; R.i = 0; } } });
  Object.keys(st.rev).forEach(u => { if (gapDays(st.rev[u].due, day) > 12) delete st.rev[u]; });
  res.filter(x => x.k === 'new').forEach(x => { const miss = (x.wrong || []).map(w => vowelPair(x.w, w)).find(Boolean); if (miss) st.vow[miss.key] = { i: 0, due: plus(day, 1) }; else if (x.vow && !x.s) delete st.vow[x.pair]; });
  if (M.type === 'main') { const R = rec(st, l.id); R.tries++; R.n.push({ r: core.filter(r => r.p === 4 && r.s).length, t: core.filter(r => r.p === 3 && r.s).length, s: 0, full: true }); R.n = R.n.slice(-5);
    out = k <= (M.review ? 2 : 1) ? 'pass' : R.tries >= 3 || R.tries >= 2 && k <= 3 ? 'soft' : 'again';
    if (out !== 'again') { setPass(st, l, out); if (M.review && l.b > 1 && out === 'soft') core.filter(r => r.s).forEach(r => schedule(st, r.u, 'soft')); advance(st); } }
  const reads = res.filter(x => x.k === 'read' && !x.s && x.ms > 0 && x.ms < 60000).map(x => x.ms), conf = []; res.forEach(x => (x.wrong || []).forEach(w => { if (w && conf.length < 6) conf.push([['build', 'swap'].includes(x.k) ? (x.miss || [])[0] || x.w : x.k === 'first' ? byId[x.u].pat : x.w, byId[w] ? byId[w].pat : w]); }));
  const cnt = (ks) => [res.filter(x => ks.includes(x.k) && x.s).length, res.filter(x => ks.includes(x.k)).length];
  st.log.push({ d: day, type: M.type, id: M.lid, mode: 'normal', out, end: '', sec: Math.round(M.sec), S: cnt(['new', 'first']), T: cnt(['build', 'swap']), R: cnt(['read', 'sent']), nb: core.filter(x => !x.neu && x.s).length, nn: core.filter(x => x.neu && x.s).length, nw: core.filter(x => x.neu).length, conf, tap: res.filter(x => x.tap).length, ms: reads.length ? Math.round(reads.reduce((a, b) => a + b, 0) / reads.length) : 0 }); st.log = st.log.slice(-400);
  const pd = { d: day, units: M.units, review: M.review, magic: l.b === 3, first: l.id, games: chooseGames(M.units, M.review, l.b === 3, st.lastGames) }; st.play = pd; st.lastGames = pd.games; st.doneId = M.id; if (M.type === 'free') return out;
  st.first = st.first || day; st.checked = st.checked || day; st.lastDay = day; st.lastKind = M.type; st.doneId = M.id;
  st.day = pd; return out;
}
// 오늘의 게임 3개: 오늘 차시에서 쓸 수 있는 것만, 날마다 다른 차례와 조합
function chooseGames(units, review, magic, last) {
  const has = mix(['merge', 'feed', 'draw', ...(magic ? ['magic'] : [])]), g = review ? ['choir', ...has.slice(0, 2)] : has.slice(0, 3), all = g.flatMap(a => g.filter(b => b !== a).map(b => [a, b, g.find(c0 => c0 !== a && c0 !== b)])).filter(a => !last || a.join() !== last.join()); return pick(all); }
function moveTo(st, id) { // 부모가 옮긴다: 앞은 지나온 길, 여기부터 다시 차례로
  if (!lesson[id]) return; const at = lesson[id].i; LESSONS.forEach(l => { if (l.i < at) { if (!doneLesson(st, l.id)) st.L[l.id] = rec0('skip'); } else delete st.L[l.id]; }); st.pos = id; st.play = null; st.alert = null; st.checked = st.checked || today(); st.first = st.first || today(); st.lastDay = null;
  Object.keys(st.rev).forEach(u => { if (UNIT_OF[u] && lesson[UNIT_OF[u]].i >= at) delete st.rev[u]; });
}
