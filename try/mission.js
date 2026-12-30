/* 첫날 확인 놀이와 매일 미션 화면. 문항의 상태는 엔진의 미션 안에 저장하고, 화면은 그 상태만 보고 다시 그린다. */
(() => {
  'use strict';
  const NF = window.NF, K = NF.C, E = NF.E, D = NF.D, A = NF.A, { h, icon, friend, say } = D, { L, SLOT } = K;
  const THEME = [['#55AD7C', '#F1F8F2'], ['#F2814F', '#FEF4EC'], ['#5DBBD0', '#EEF8FA'], ['#6293E0', '#EFF4FD'], ['#55AD7C', '#F0F8F2'], ['#EC7690', '#FEF1F4'], ['#A78DDA', '#F5F1FC'], ['#6293E0', '#EFF4FD'], ['#F2814F', '#FEF4EC']];
  let root, tok = 0, busy = false, timers = [], view = null, clock = null;
  const later = (ms, f) => { const k = tok; timers.push(setTimeout(() => k === tok && f(), ms)); };
  const stop = () => { tok++; busy = false; timers.forEach(clearTimeout); timers = []; D.hush(); view = null; clock = null; };
  const theme = (z) => { root.style.setProperty('--ac', THEME[z][0]); root.style.setProperty('--bg', THEME[z][1]); return THEME[z][0]; };

  // ---- 식. 자리에 맞춰 가장 크게 ----
  const eqEl = (toks, val, cls = '') => h('div', 'eq ' + cls, toks.map(x => { const isSlot = x === SLOT, e = h('span', isSlot ? 'slot' + (val === '' || val === null || val === undefined ? ' empty' : '') : /^[\d]/.test(x) ? 'n' : 'op', isSlot ? (val === '' || val === null || val === undefined ? '?' : String(val)) : x); return e; }));
  const width = (toks, slot) => toks.reduce((s, x) => s + (x === SLOT ? Math.max(1.25, slot * .6 + .55) : /^\d/.test(x) ? x.length * .6 : .62) + .2, 0);
  const fitEq = (e, toks, slot, maxW, maxH) => { e.style.fontSize = Math.max(22, Math.min(maxH, maxW / width(toks, slot))) + 'px'; };

  // ---- 화면 배치: 안내, 식, 그림, 답을 한 덩어리로 보고 사이를 고르게 벌려 화면 가운데에 둔다 ----
  // hosts: [{ el, w(나눠 가질 몫), max, draw() -> { used: [위, 아래] } }]. 자리가 모자라면 그림만 줄인다
  function arrange(hosts = []) {
    if (innerHeight < 500) { hosts.forEach(o => o.draw()); return; }
    // 그림이 없고 세로로 긴 화면에서는 덩어리를 조금 올려 식이 가운데보다 살짝 위에 오게 한다
    root.style.setProperty('--low', !hosts.length && innerHeight > innerWidth ? '14.5vh' : '8vh');
    const H = root.clientHeight, cs = getComputedStyle(root), avail = H - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), mid = root.querySelector('.mid'), foot = root.querySelector('.foot'), els = [root.querySelector('.tip'), ...mid.children, ...(root.classList.contains('nofoot') || !foot ? [] : [foot])], isHost = (e) => hosts.some(o => o.el === e), n = els.length - 1, min = H * .022;
    const fixed = els.filter(e => !isHost(e)).reduce((a, e) => a + e.offsetHeight, 0), room = avail - fixed - n * min, tot = hosts.reduce((a, o) => a + o.w, 0);
    let sum = fixed; hosts.forEach(o => { const hh = Math.max(60, Math.min(o.max * H, room * o.w / tot)); o.el.style.height = hh + 'px'; const m = o.draw(), svg = o.el.querySelector('svg.draw'), [y0, y1] = m.used || [0, hh]; svg.style.top = -y0 + 'px'; o.el.style.height = (y1 - y0) + 'px'; sum += y1 - y0; });
    root.style.setProperty('--g', Math.max(4, Math.min(H * (hosts.length ? .07 : .1), (avail - sum) / n)) + 'px');
  }

  // ---- 숫자판 ----
  function pad(max, onKey, onOk) {
    let v = ''; const p = h('div', 'pad'), ok = h('button', 'key ok', icon('ok')); ok.setAttribute('aria-label', '다 썼어요'); ok.dataset.key = 'ok';
    const upd = () => { ok.classList.toggle('ready', v !== ''); onKey(v); };
    const num = (n) => { const b = h('button', 'key', String(n)); b.dataset.key = n; b.onclick = () => { if (busy) return; if (v.length >= max) v = ''; v = v === '0' ? String(n) : v + n; D.tone(523, .07, .07); upd(); }; return b; };
    const del = h('button', 'key del', icon('del')); del.dataset.key = 'del'; del.setAttribute('aria-label', '지우기'); del.onclick = () => { if (busy) return; v = v.slice(0, -1); D.tone(392, .06, .05); upd(); };
    ok.onclick = () => { if (busy || v === '') return; onOk(+v); };
    p.append(...[1, 2, 3, 4, 5].map(num), del, ...[6, 7, 8, 9, 0].map(num), ok);
    p.clear = () => { v = ''; upd(); }; p.hint = (ans) => { [...p.children].forEach(b => b.classList.remove('hint')); const s = String(ans), i = s.startsWith(v) ? v.length : 0; if (i < s.length) p.querySelector(`[data-key="${s[i]}"]`).classList.add('hint'); else ok.classList.add('hint'); }; return p;
  }
  // ---- 고르기 단추 ----
  const noArt = () => { const s = D.svg('0 0 120 64', 'noart', D.S('path', { d: 'M4 56H74', stroke: '#434870', 'stroke-width': 7, 'stroke-linecap': 'round' }), D.S('path', { d: 'M92 8V58', stroke: 'var(--ac)', 'stroke-width': 9, 'stroke-linecap': 'round' }), D.S('path', { d: 'M12 34q17 -30 36 -2', fill: 'none', stroke: '#434870', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 9' })); const f = D.pal(0, D.C.yellow, 'calm', .32); f.setAttribute('transform', 'translate(56 36)'); s.append(f); return s; };
  function tiles(opts, kind, total, pick) {
    const w = h('div', 'tiles n' + opts.length); opts.forEach(v => { const b = h('button', 'tile' + (v === 'no' ? ' no' : '')); b.dataset.v = v;
      if (v === 'no') b.append(noArt(), h('small', '', '안 넘어요')); else if (kind === 'pair') { b.classList.add('pair'); b.append(h('i', 'a', String(v)), h('i', 'b', String(total - v))); } else b.append(kind === 'floor' ? h('span', '', String(v), h('small', '', '층')) : String(v));
      b.onclick = () => pick(v, b); w.append(b); }); return w;
  }
  const head = (tip, o = {}) => { const c = h('button', 'round', icon('x')); c.id = 'close'; c.setAttribute('aria-label', '처음 화면으로'); c.onclick = () => { D.tone(330); stop(); NF.app.home(); }; const t = h('div', 'tip', h('b', '', tip)); t.id = 'tip'; return [h('header', 'bar', c, o.steps || h('i', 'pips'), o.right || h('i', 'round ghost')), t]; };

  // ==== 미션 ====
  const PARTS = ['warm', 'demo', 'act1', 'act2', 'eq', 'end'];
  const pips = (m) => { const has = PARTS.filter(p => m.items.some(i => i.part === p)), cur = has.indexOf(m.items[m.i].part), w = h('div', 'pips'); has.forEach((_, i) => w.append(h('i', i < cur ? 'on' : i === cur ? 'now' : ''))); return w; };
  const ten = (q) => { const [x] = K.base(q), f = K.firstStep(q); if (f) return f.at; if (q.t === 'sub') return x - (K.u(x) || 0) || 10; return x - K.u(x) + 10; };
  const phaseOf = (it) => it.s.phase || (it.role === 'demo' ? 'demo' : it.act === 'twin' && it.role === 'core' ? 'top' : A.asks(it) ? 'first' : 'ans');
  const topOf = (it) => L[it.src].twin(it.q);
  // 지금 물어보는 것: 식, 답, 안내, 말
  function asking(it) {
    const q = it.q, p = phaseOf(it), hp = K.help(q), plain = (x, tip) => ({ q: x, ans: x.ans, toks: K.tokens(x), tip, say: K.words(x) });
    if (p === 'first') {
      const kind = A.asks(it), s = it.s; if (!s.fo) s.fo = K.firstOptions(q, kind); const b = q.c ? q.b + q.c : K.base(q)[1], T = ten(q);
      const tip = { n: [`${T}까지 먼저 몇 개?`, `How many to get to ${T}?`], pair: [`${K.eul(b)} 두 칸에 나눠요`, `Split ${b} into two cars.`], floor: ['먼저 어디에서 쉴까?', 'Where do we stop first?'], value: ['십 먼저 뛰면 몇?', 'Jump the tens first. Where are we?'] }[kind];
      return { q, ans: s.fo.ans, toks: K.tokens(q), tip: tip[0], say: [`${K.words(q)[0]} ${tip[1]}`, `${K.words(q)[1]} ${tip[0]}`], kind, opts: s.fo.opts, total: s.fo.total };
    }
    if (p === 'top') return plain(topOf(it), '위에 있는 식 먼저');
    if (p === 'sub') return plain(hp.sub, '작은 것부터 해 볼까?');
    if (p === 'last') return plain(hp.last, '이제 마지막 한 걸음!');
    return plain(q, it.s.miss ? '다시 볼까?' : it.act === 'hive' ? '다음 칸은 어디?' : it.act === 'twin' ? '아래 식은 몇?' : q.t === 'next' ? '다음 수는?' : q.t === 'prev' ? '앞의 수는?' : q.t === 'part' || q.t === 'upto' ? '빈칸은 몇?' : q.t.startsWith('sub') ? '몇이 남을까?' : '모두 몇?');
  }

  function show(turned) {
    stop(); const m = E.mission(); if (!m) return NF.app.home(); NF.app.screen = 'mission'; const it = m.items[m.i]; if (!it) return finish();
    const z = L[m.id].zone; root = NF.app.stageEl('ms'); const col = theme(z);
    if (it.part === 'act2' && !m.moved) return interlude(m, col);
    const s = it.s, p = phaseOf(it), q = it.q; if (turned) s.nort = true;
    const mid = h('div', 'mid act-' + it.act), foot = h('footer', 'foot'), helpB = h('button', 'round help', friend(0, D.C.yellow, 'look')); helpB.id = 'help'; helpB.setAttribute('aria-label', '같이 해 볼까'); helpB.append(h('b', '', '같이')); helpB.onclick = () => help();
    root.replaceChildren(...head('', { steps: pips(m), right: p === 'demo' ? null : helpB }), mid, foot);
    view = { m, it, col, mid, foot, helpB, z };
    if (p === 'demo') return demo();
    layout(); ask();
  }
  // 화면 가운데 짜기: 식, 모델, 벌집
  function layout() {
    const { it, mid, col, m, z } = view, s = it.s, p = phaseOf(it), a = asking(it), q = it.q; root.classList.toggle('nofoot', it.act === 'hive' && p === 'ans'); mid.replaceChildren(); view.model = view.hive = null; view.hosts = [];
    const helping = p === 'sub' || p === 'last', isModel = ['frame', 'train', 'stairs'].includes(it.act), hive = it.act === 'hive' && !helping, needModel = isModel || s.help || helping, H = innerHeight, W = innerWidth, low = H < 500, tall = H > W;
    mid.className = `mid act-${it.act}${needModel ? ' has-model' : ''}${hive ? ' has-hive' : ''}${helping ? ' helping' : ''}`;
    const slotLen = 2, side = low && needModel ? W * .42 : W - (W < 560 ? 28 : 90);
    if (it.act === 'twin' && it.role === 'core' && !helping) {
      const tq = topOf(it), e1 = eqEl(K.tokens(tq), p === 'top' ? '' : tq.ans, p === 'top' ? 'cur' : 'done'), e2 = eqEl(K.tokens(q), '', p === 'top' ? 'wait' : 'cur'), tw = h('div', 'twin', e1, e2); mid.append(tw); const fs = Math.min(H * (needModel ? .1 : .15), side / 6.6); [e1, e2].forEach(e => { e.style.fontSize = fs + 'px'; });
      grid2(tw);
    } else { const e = eqEl(a.toks, ''); mid.append(e); fitEq(e, a.toks, slotLen, side, H * (hive ? (low ? .16 : .12) : needModel ? (low ? .2 : tall ? .13 : .165) : low ? .3 : tall ? .2 : .25)); }
    const cell = hive ? h('div', 'hive') : null;
    if (helping) { const e = eqEl(K.tokens(q), null, 'small'); e.style.fontSize = Math.min(H * .05, W * .07, 40) + 'px'; mid.append(e); } // 원래 식은 작게 아래에
    if (needModel) { const b = h('div', 'mod'); mid.append(b); if (hive) { b.classList.add('mini'); mid.append(cell); } const kind = isModel ? it.act : 'frame'; view.hosts.push({ el: b, w: hive ? .42 : 1, max: hive ? .2 : .42, draw: () => { view.model = A.model(b, kind, q, col, { ask: !!A.asks(it), zone: L[it.src] ? L[it.src].zone : z }); view.model.set(s.step || 0, true); return view.model; } }); }
    if (hive) { mid.append(cell); view.hosts.push({ el: cell, w: 1, max: .62, draw: () => { drawHive(cell); return view.hive; } }); }
    void m;
  }
  const grid2 = (tw) => { const w = [0, 0]; [...tw.children].forEach(r => { w[0] = Math.max(w[0], r.firstChild.offsetWidth); }); [...tw.children].forEach(r => { r.firstChild.style.minWidth = w[0] + 'px'; }); };
  function drawHive(b) {
    const { m, it, col } = view, sec = m.items.filter(i => i.part === it.part), k = sec.indexOf(it), n = Math.max(3, sec.length), P = A.hivePath(n, m.seed); if (!it.s.vals || it.s.vals.length !== P.opts(k).length) it.s.vals = A.hiveVals(P, k, it.q.ans);
    const seen = [it.chain || (sec[0].chain && k === 0) ? sec[0].q.a : null, ...sec.slice(0, k).map(i => i.q.ans)]; if (it.chain && it.start === undefined && k && !sec[0].chain) seen[0] = null;
    view.hive = A.hive(b, P, { k, vals: it.s.vals, seen, col, pick: (v, el) => answer(v, el) });
  }
  // 물어보기: 안내, 답 고르는 곳, 말, 시간 재기
  function ask(quiet) {
    const { it, foot, mid } = view, s = it.s, p = phaseOf(it), a = asking(it); view.a = a; busy = false; NF.app.tip(a.tip);
    const inHive = it.act === 'hive' && p === 'ans'; root.classList.toggle('nofoot', inHive); foot.replaceChildren(); view.pad = null;
    const slot = () => mid.querySelector('.eq:not(.small):not(.done):not(.wait) .slot'), setSlot = (v) => { const e = slot(); if (e) { e.textContent = v === '' ? '?' : v; e.classList.toggle('empty', v === ''); } }; view.setSlot = setSlot;
    if (it.act === 'eq') { view.pad = pad(Math.max(2, String(it.q.t === 'next' || it.q.t === 'prev' || it.q.a > 99 || it.q.b > 99 ? 999 : 99).length), (v) => { setSlot(v); if (v !== '' && clock && clock.first === null) clock.first = performance.now(); if (s.lm > 0 && p === 'last') view.pad.hint(a.ans); }, (v) => answer(v, null)); foot.append(view.pad); if (s.lm > 0 && p === 'last') view.pad.hint(a.ans); }
    else if (!inHive) { const key = p === 'first' ? null : 'o_' + p; if (key && !s[key]) s[key] = K.options(a.ans); foot.append(tiles(p === 'first' ? a.opts : s[key], a.kind, a.total, (v, el) => answer(v, el))); if ((p === 'last' && s.lm > 0) || (p === 'top' && s.tm > 1)) { const e = foot.querySelector(`[data-v="${a.ans}"]`); if (e) e.classList.add('hint'); } }
    if (view.hosts) { arrange(view.hosts); view.hosts = null; }
    clock = { at: performance.now(), voice: null, first: null }; const c = clock; E.save();
    if (quiet) c.voice = c.at; else say(a.say, () => { c.voice = performance.now(); });
    view.helpB.classList.remove('nudge'); const n = view.nudge = {}; later(10000, () => { if (view && view.nudge === n) view.helpB.classList.add('nudge'); });
  }
  const reaction = () => { const s = view.it.s; if (s.nort || !clock || clock.first === null) return null; const base = clock.voice !== null && clock.first > clock.voice ? clock.voice : clock.at; return Math.max(0, (clock.first - base) / 1000); };

  function answer(v, el) {
    if (busy || !view) return; busy = true; const { it, m } = view, s = it.s, p = phaseOf(it), a = view.a, right = v === a.ans;
    if (right) {
      D.tone(523, .1, .1); D.tone(659, .14, .1, .08);
      if (p === 'first') { if (el) el.classList.add('pick'); s.phase = 'ans'; s.step = a.ans === 'no' ? 0 : 1; E.save(); if (s.step) view.model.set(1); const nx = asking(it); if (a.ans !== 'no') { const f = K.firstStep(it.q); say(it.src[0] === '8' ? [`Tens first!`, '십 먼저 뛰었네!'] : [`${f.at} first!`, `${f.at}을 먼저 만들었네!`]); } later(a.ans === 'no' ? 500 : 1500, () => { ask(); void nx; }); return; }
      if (p === 'top') { s.phase = 'ans'; E.save(); view.setSlot(a.ans); later(700, () => { layout(); ask(); }); return; }
      if (p === 'sub') { s.phase = 'last'; if (K.firstStep(it.q)) s.step = 1; E.save(); view.setSlot(a.ans); if (view.model && s.step) view.model.set(1); later(1400, () => { layout(); ask(); }); return; }
      return complete(el);
    }
    // 막힘: 소리도 색도 없이 도움이 한 단계씩 나온다
    if (p === 'ans' && !it.s.stuck) { const d = Math.abs(v - a.ans); if (d === 1) m.wrong.one++; if (d === 10) m.wrong.ten++; }
    if (el) D.again(el, 'nope'); step(['Let’s look again.', '다시 볼까?']);
  }
  function help() { if (busy || !view || phaseOf(view.it) === 'demo') return; busy = true; step(['Let’s do it together.', '같이 해 볼까?']); }
  function step(words) {
    const { it } = view, s = it.s, p = phaseOf(it); clock = null;
    if (p === 'first') { s.fstuck = true; s.fm = (s.fm || 0) + 1; if (s.fm >= 2) { s.phase = 'ans'; s.step = K.firstStep(it.q) ? 1 : 0; E.save(); view.model.set(s.step); NF.app.tip('이렇게 먼저 가요'); say(words); return later(1800, () => ask()); } }
    else if (p === 'top') s.tm = (s.tm || 0) + 1;
    else if (p === 'ans') { s.stuck = true; s.miss = (s.miss || 0) + 1; s.help = 1; if (s.miss >= 2) { const hp = K.help(it.q); s.phase = hp.sub ? 'sub' : 'last'; if (!hp.sub && K.firstStep(it.q)) s.step = 1; } }
    else if (p === 'sub') { s.phase = 'last'; if (K.firstStep(it.q)) s.step = 1; }
    else if (p === 'last') s.lm = (s.lm || 0) + 1;
    E.save(); say(words); later(1150, () => { layout(); ask(); });
  }
  function complete(el) {
    const { it, m } = view, s = it.s, q = it.q, p = phaseOf(it), rt = it.act === 'eq' && !s.stuck ? reaction() : null; if (el) el.classList.add('pick');
    view.setSlot(p === 'last' ? K.help(q).last.ans : q.ans); view.helpB.classList.remove('nudge'); if (view.pad) view.pad.classList.add('rest');
    if (view.hive) view.hive.mark(q.ans); if (view.model) view.model.set(2); root.classList.add('yes'); const part = it.part, coreFirst = it.role === 'core' && K.firstStep(q) && !K.firstStep(q).tens && L[it.src].zone >= 5;
    E.finishItem(rt); const next = m.items[m.i], endPart = !next || next.part !== part; let voice = false, min = false; const go = () => { if (voice && min) { E.timeUp(); if (m.items[m.i] && NF.app.roundEnd()) return; show(); } };
    const words = K.words(q, true); say(coreFirst && endPart ? [`${words[0]} You made ${K.firstStep(q).at} first!`, `${words[1]} ${K.firstStep(q).at}을 먼저 만들었네!`] : words, () => { voice = true; go(); }); later(1300, () => { min = true; go(); }); later(4200, () => { voice = min = true; go(); });
  }

  // ---- 보기: 첫 문항은 앱이, 둘째는 아이가 움직인다 ----
  function demo() {
    const { it, mid, foot, col } = view, q = it.q, H = innerHeight, W = innerWidth, low = H < 500, tall = H > W, f = K.firstStep(q), steps = f ? [1, 2] : [2]; let at = 0; const e = eqEl(K.tokens(q), ''), b = h('div', 'mod');
    mid.className = 'mid has-model act-demo'; mid.append(e, b); fitEq(e, K.tokens(q), 2, low ? W * .42 : W - (W < 560 ? 28 : 90), H * (low ? .2 : tall ? .13 : .165)); const nextB = h('button', 'big go', icon('go')); nextB.id = 'next'; nextB.disabled = true; foot.append(nextB); let mod; arrange([{ el: b, w: 1, max: .42, draw: () => mod = view.model = A.model(b, it.act, q, col, { ask: false, zone: L[it.src].zone }) }]);
    const setSlot = () => { const x = e.querySelector('.slot'); x.textContent = q.ans; x.classList.remove('empty'); };
    const talk = (s) => s === 1 ? (f.tens ? ['Tens first!', '십 먼저!'] : [`${f.at} first!`, `먼저 ${f.at}까지!`]) : K.words(q, true);
    nextB.setAttribute('aria-label', '다음'); nextB.onclick = () => { if (busy) return; busy = true; E.finishItem(null); if (NF.app.roundEnd()) return; show(); };
    const end = () => { later(700, () => { nextB.disabled = false; nextB.classList.add('hint'); busy = false; }); };
    const move = () => { const s = steps[at++]; mod.set(s); D.note(at * 2); if (s === 2) setSlot(); return s; };
    NF.app.tip(it.child ? '그림을 눌러 움직여 봐' : '잘 봐!');
    if (it.child) {
      const hand = h('button', 'tapme', D.svg('0 0 60 60', '', D.S('circle', { cx: 30, cy: 30, r: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 6, 'stroke-dasharray': '9 7' }), D.S('circle', { cx: 30, cy: 30, r: 10, fill: 'currentColor' }))); hand.setAttribute('aria-label', '움직이기'); b.append(hand); b.classList.add('touch'); busy = false; say(K.words(q));
      b.onclick = () => { if (busy || at >= steps.length) return; busy = true; const s = move(); hand.classList.toggle('gone', at >= steps.length); say(talk(s)); later(1100, () => { if (at >= steps.length) { b.classList.remove('touch'); end(); } else busy = false; }); };
    } else {
      // 말이 끝나면 다음으로. 말이 끊겨도(다른 소리, 화면 꺼짐) 시간이 되면 넘어가서 멈추지 않는다
      busy = true; say(K.words(q)); const run = () => { const s = move(); let done = false; const next = () => { if (done) return; done = true; at < steps.length ? later(600, run) : end(); }; say(talk(s), next); later(4500, next); }; later(1900, run);
    }
  }

  // ---- 활동 사이의 짧은 움직임 ----
  function interlude(m, col) {
    const [ko, en, cls] = D.pick([['두 번 손뼉!', 'Clap two times!', 'clap'], ['세 번 콩콩!', 'Jump three times!', 'jump'], ['쭉 기지개!', 'Stretch up high!', 'grow'], ['한 바퀴 빙글!', 'Turn around!', 'spin']]);
    const go = h('button', 'big go', icon('go')); go.id = 'next'; go.setAttribute('aria-label', '다음'); go.disabled = true; go.onclick = () => { if (busy) return; busy = true; m.moved = true; E.save(); show(); };
    root.replaceChildren(...head(ko, { steps: pips(m) }), h('div', 'mid move', friend(0, col, 'grin', cls), friend(3, D.C.yellow, 'up', cls)), h('footer', 'foot', go)); arrange(); say([en, ko]); later(1800, () => { go.disabled = false; go.classList.add('hint'); });
  }
  const finish = () => { const m = E.st.mission, id = m.id; E.judge(); NF.app.done(id); };

  // ==== 첫날 확인 놀이 ====
  function first(turned) {
    stop(); NF.app.screen = 'first'; root = NF.app.stageEl('ms first'); const col = theme(1), nx = E.firstNext(), res = E.st.first.res;
    const cars = h('div', 'cars', h('div', 'car eng', friend(3, D.INK, null), D.svg('-56 -58 112 116', 'cab', D.face('look', 0, 0, .72, '#fff'))), res.map((_, i) => h('div', 'car', friend(i * 3 % 7, i % 2 ? D.C.yellow : col, D.KINDS[i % 9]))));
    if (!nx) return firstEnd(cars);
    const q = nx.q, mid = h('div', 'mid'), e = eqEl(K.tokens(q), ''), foot = h('footer', 'foot'), un = h('button', 'round help', D.friend(0, D.C.yellow, 'lazy')); un.id = 'dunno'; un.append(h('b', '', '몰라')); un.setAttribute('aria-label', '몰라');
    root.replaceChildren(...head('친구를 태워 줘!', { right: un }), mid, foot); mid.append(e, cars); const H = innerHeight, W = innerWidth, low = H < 500; fitEq(e, K.tokens(q), 2, W - (W < 560 ? 28 : 90), H * (low ? .26 : H > W ? .18 : .24));
    const c = clock = { at: performance.now(), voice: null, first: null }, take = (right, v) => { if (busy) return; busy = true; let rt = null; if (c.first !== null && !turned) { const b = c.voice !== null && c.first > c.voice ? c.voice : c.at; rt = (c.first - b) / 1000; } else if (c.first !== null) rt = null; E.firstAnswer(nx.no, right, rt);
      // 맞으면 식과 답을 끝까지 읽고, 틀리면 아니라고 알린 뒤 맞는 식을 읽어 준다
      const w = K.words(q, true), slot = e.querySelector('.slot'); let voice = false, min = false; const go = () => { if (!voice || !min) return; voice = false; if (NF.app.roundEnd()) return; first(); };
      if (right) { D.tone(523, .1, .1); D.tone(659, .14, .1, .08); root.classList.add('yes'); } else { D.tone(262, .16, .08); if (v !== undefined) D.again(slot, 'nope'); }
      later(right ? 0 : 700, () => { slot.textContent = q.ans; slot.classList.remove('empty'); }); say(right || v === undefined ? w : [`Not ${v}. ${w[0]}`, `${v}? 아니야! ${w[1]}`], () => { voice = true; go(); }); later(1700, () => { min = true; go(); }); later(6500, () => { voice = min = true; go(); });
      const r = E.st.first.res.length - 1, nw = h('div', 'car in', friend(r * 3 % 7, r % 2 ? D.C.yellow : col, D.KINDS[r % 9])); cars.append(nw); cars.scrollLeft = 1e4; };
    const slot = e.querySelector('.slot'); foot.append(pad(q.a > 99 ? 3 : 2, (v) => { slot.textContent = v === '' ? '?' : v; slot.classList.toggle('empty', v === ''); if (v !== '' && c.first === null) c.first = performance.now(); }, (v) => take(v === q.ans, v))); un.onclick = () => take(false);
    arrange(); cars.scrollLeft = 1e4; busy = false; say(K.words(q), () => { c.voice = performance.now(); });
  }
  function firstEnd(cars) {
    const go = h('button', 'big go hint', icon('go')); go.id = 'next'; go.setAttribute('aria-label', '다음'); go.onclick = () => { if (busy) return; busy = true; NF.app.home(); };
    root.replaceChildren(...head('모두 탔어! 출발!'), h('div', 'mid', cars), h('footer', 'foot', go)); arrange(); cars.classList.add('leave'); say(['Everyone is here! Let’s go!', '모두 탔어! 출발!']); D.tada();
  }

  NF.M = { show, first, stop, eqEl, fitEq, tiles, head, THEME, pad, get busy() { return busy; } };
})();
