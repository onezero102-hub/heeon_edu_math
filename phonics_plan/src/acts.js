/* 활동: 문항 하나 또는 짧은 놀이 하나를 그린다. 차례, 기록, 통과는 mission.js 와 core.js 가 맡는다. */
const EARPIC = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12v8h5l7 6V6l-7 6zM22 11q4 5 0 10M25.500 7q7 9 0 18"/></svg>`;
const probe = { q: null }; // 자동 검사용 손잡이

/* ===== 문항 하나 =====
   o: { check, tries, wrong(값, 놓친 글자), solved({tap, ms}), free } */
const SAY = { hear: '누구 소리일까요?', feed: '누구에게 줄까요?', train: '빈칸에 누가 탈까요?', build: '글자를 차례로 태워요.', swap: '한 글자만 바꿔요.', sent: '빈칸에 맞는 단어를 골라요.', read: '읽고 그림을 찾아요.', new: '어느 단어일까요?', first: '첫소리를 찾아요.', blend: '무슨 말이 될까요?' };
const CHEER = { hear: '소리를 잘 들었네!', feed: '같은 소리를 찾았네!', train: '소리를 하나씩 태웠네!', build: '소리를 모아 단어를 만들었네!', swap: '한 글자를 바꿨네!', sent: '문장이 되었네!', read: '글자를 붙여서 읽었네!', new: '글자를 보고 찾았네!', first: '첫소리를 찾았네!', blend: '소리를 이어 붙였네!' };
let cheerN = 0;
function ask(q, o) {
  setStage(q.k); const a = area(), low = H < 500, k = q.k, picks = [], rail = ['train', 'build', 'swap'].includes(k), text = k === 'sent' ? SENT[q.set][q.i] : null; let last = null, lock = false, over = false, lv = 0, slot = -1, used = false, idleT, t0 = clock.now(), ready = false, tokens = [], paused = false;
  const say = k === 'swap' && q.easy ? '빈칸에 누가 탈까요?' : k === 'first' && q.u === '1:x' || k === 'train' && q.u === '1:x' ? '끝소리를 찾아요.' : SAY[k];
  const name = (v) => k === 'hear' || k === 'feed' || k === 'first' ? snd(v) : rail ? bits(v) : v;
  const ear = () => k === 'hear' ? snd(q.u) : k === 'sent' ? [text.cut[0].trim() || null, rest(500), text.cut[1].replace(/^[^A-Za-z]+$/, '').trim() || null] : k === 'read' ? null : k === 'blend' ? q.parts.flatMap((p, i) => [i ? rest(380) : null, ...bits(p)]) : q.w;
  title(say);

  /* 가운데 큰 것 */
  const y1 = a.top + a.h * (low ? .24 : .27), y2 = k === 'sent' ? a.top + a.h * (low ? .86 : .87) : Math.min(a.bot - 20, a.top + a.h * (low ? .74 : W > H ? .75 : .7)); let main = null, cars = [];
  if (k === 'hear' || k === 'new') { const z = Math.min(a.h * .42, W * .34, 210); main = item(EAR(), W / 2, y1, z, { tap() { buzz(main); speak(ear()); } }); }
  if (k === 'feed' || k === 'first' || k === 'blend') { const z = Math.min(a.h * .46, W * .42, 250); if (k === 'blend') main = item(EAR(), W / 2, y1, z * .8, { tap() { buzz(main); speak(ear()); } });
    else { main = item(artKo(q.w), W / 2, y1, z, { tap() { buzz(main); speak(q.w); } }); if (k === 'feed') { main.lift = () => speak(q.w); main.drop = () => { const m = picks.find(p => !p.off && near(main, p, .85)); home(main); if (m) choose(m); }; } } }
  if (k === 'read') { // 소리 없이 글자만. 누르면 그 글자의 소리만 난다
    const ch = chunks(q.w, q.u), fs = Math.min(a.h * (low ? .4 : .4), W * .74 / textW(q.w), 260), wd = ch.map(textW).map(n => n * fs), sum = wd.reduce((x, y) => x + y, 0); let x = W / 2 - sum / 2;
    tokens = ch.map((t, i) => { const it = item(G(G(T(0, 0, t, 100))), x + wd[i] / 2, y1, fs, { t, w: wd[i], hw: wd[i] / 2, hh: fs * .6, tap() { used = true; buzz(it); speak(bits(t)); } }); x += wd[i]; return it; });
    tokens.gapTo = (gap, colors) => { let x0 = W / 2 - (sum + gap * (ch.length - 1)) / 2; tokens.forEach((it, i) => { it.hx = x0 + it.w / 2; home(it); it.hw = it.w / 2 + gap / 2; x0 += it.w + gap; if (colors) it.g.querySelector('text').setAttribute('fill', byId[q.u].pat === it.t ? '#D9573A' : INK); }); };
    tokens.caps = () => tokens.forEach(it => { if (it.g.querySelector('.cap')) return; const whole = textW(it.t); [...it.t].forEach((k0, i) => { const c0 = T(100 * (textW(it.t.slice(0, i) || '') + textW(k0) / 2 - whole / 2), -60, k0.toUpperCase(), 28, '#7F86B4'); c0.setAttribute('class', 'cap'); it.g.firstChild.append(c0); }); });
  }
  if (k === 'read' && q.easy) tokens.gapTo(Math.min(W * .02, 16), true); // 쉬운 단계: 덩어리를 색으로 갈라 보여 준다
  let line = null; if (k === 'sent') { line = sentLine(text, a.top - (low ? 8 : 0), a.h * (low ? .27 : .25), true); picks.scene = scene(text.scene, a.top + a.h * .52, a.h * (low ? .42 : .4), q.a); }
  if (rail) {
    q = k === 'train' ? q : { ...q, cars: k === 'build' ? q.tiles.map(t => ({ t, o: 1 })) : q.tiles.map((t, i) => i === q.at ? { t, o: q.o, old: q.old } : { t }) };
    const n = q.cars.length, pw = Math.min(a.h * (low ? .4 : .42), W / (n + (W > H ? 2.4 : 1.7)), 170), total = n + 1.15, x0 = W / 2 - pw * total / 2 + (low ? pw * .5 : 0), yy = y1 + pw * (low ? 0 : .12), mx = low ? x0 - pw * .55 : x0 + pw * .5, my = low ? yy : yy - pw * .92; /* 낮은 화면에서는 그림을 기차 왼쪽에 */
    const eng = G(); eng.innerHTML = `<path d="M-46 40V-30q0-14 14-14h26q14 0 14 14v18h22q18 0 18 18v34z" fill="${C.N}"/><rect x="20" y="-34" width="16" height="24" rx="5" fill="${INK}"/><rect x="-34" y="-32" width="30" height="26" rx="8" fill="#fff"/>${wheel(-24, 42, 13)}${wheel(24, 42, 13)}`; const pic = ART[q.w] && !q.cars.some(c0 => c0.pic);
    still(G(eng), x0 + pw * .5, yy, pw * 1.02);
    main = pic ? item(artKo(q.w, low ? 64 : 0, 26), mx, my, pw * .72, { tap() { buzz(main); speak(q.w); } }) : item(EAR(), mx, my, pw * .6, { tap() { buzz(main); speak(q.w); } });
    let kt = main.g.querySelector('.ko'); if (!kt && koOf(q.w)) main.g.firstChild.append(kt = koText(q.w, low ? 64 : 0, 30)); if (kt && !low) { kt.setAttribute('x', 60); kt.style.textAnchor = 'start'; } main.ko = kt; // 기차 위에서는 그림 오른쪽에 뜻
    stage.append(S('path', { d: `M${x0 - 30} ${yy + pw * .58}H${x0 + pw * total + 30}`, stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round' }));
    cars = q.cars.map((c0, i) => { const x = x0 + pw * (1.65 + i), g = G(G()), draw = (full) => { g.firstChild.innerHTML = `<path d="M-60 34h20" stroke="${INK}" stroke-width="7"/><rect x="-46" y="-46" width="92" height="84" rx="20" fill="${full ? '#fff' : 'none'}" ${full ? '' : `stroke="${C.N}" stroke-width="6" stroke-dasharray="12 11"`}/>${wheel(-24, 42, 13)}${wheel(24, 42, 13)}${!full && c0.old ? `<text y="20" font-size="${c0.old.length > 2 ? 46 : 62}" fill="${INK}" opacity=".3" text-anchor="middle" font-weight="900" letter-spacing="-3">${c0.old}</text>` : ''}${full && !c0.pic ? `<text y="${20}" font-size="${c0.t.length > 2 ? 46 : 62}" fill="${INK}" text-anchor="middle" font-weight="900" letter-spacing="-3">${c0.t}</text>` : ''}${full && c0.pic ? `<g transform="translate(0 -4) scale(.78)">${ART[q.w]}</g>` : ''}`; };
      const it = item(g, x, yy, pw, { c0, draw, tap() { if (it.full && !c0.pic) { buzz(it); speak(bits(c0.t)); } else speak(q.w); } }); it.full = !c0.o; draw(it.full); return it; });
  }

  /* 고르는 카드 */
  const ans = () => rail ? cars[slot].c0.t : q.a;
  function deal(opts) {
    picks.splice(0).forEach(gone); const n = opts.length, friendly = rail || ['hear', 'feed', 'first'].includes(k), z = Math.min((W - 24) / (n + .35), a.h * (k === 'sent' ? low ? .3 : .24 : low ? .5 : k === 'new' ? .36 : .42), k === 'feed' ? 240 : 230), gap = Math.min((W - 24) / n, z * 1.35);
    opts.forEach((v, i) => { const x = W / 2 + (i - (n - 1) / 2) * gap; let g;
      if (friendly) { const u = rail ? null : byId[v]; g = pal(u ? u.label : v, k === 'feed' ? 'yum' : undefined); }
      else if (k === 'new') g = G(G(S('rect', { x: -50, y: -38, width: 100, height: 78, rx: 18, fill: '#fff' }), T(0, -9, v, Math.min(38, 88 / textW(v))), koText(v, 25, 14))); else if (k === 'sent') g = G(G(S('rect', { x: -50, y: -34, width: 100, height: 68, rx: 18, fill: '#fff' }), T(0, 0, v, Math.min(40, 88 / textW(v))))); else g = G(G(S('rect', { x: -50, y: -50, width: 100, height: 100, rx: 20, fill: '#fff' }), S('g', { transform: 'translate(0 -10) scale(.66)' }, art(v).firstChild), koText(v, 38, 14)));
      const it = item(g, x, y2, z * ((k === 'new' || k === 'sent') && W > H ? 1.2 : 1) * (friendly ? .92 : 1), { v, tap() { choose(it); } }); it.r = Math.min(gap / 2, z * .58); if (it.g.firstChild) it.g.firstChild.classList.add('pop'); picks.push(it); });
    probe.q.opts = picks;
  }
  const nextSlot = () => { slot = cars.findIndex((it, i) => i > slot && !it.full); cars.forEach((it, i) => it.g.firstChild.classList.toggle('sway', i === slot)); lv = 0; if (k !== 'build') return deal(cars[slot].c0.o); if (!picks.length) return deal(q.pool); picks.forEach(p => { if (p.hold) { p.hold = p.off = 0; p.g.style.opacity = 1; } p.g.firstChild.classList.remove('hint'); }); };

  /* 고르기 */
  const early = () => clock.now() - t0 < 350; // 화면이 바뀌는 순간의 손짓은 답으로 치지 않는다
  function choose(it) {
    if (over || lock || it.off || !ready || early()) return; const ok = it.v === ans(); wakeIdle();
    if (o.check) { over = true; buzz(it); picks.forEach(p => { if (p !== it) p.g.style.opacity = .35; }); return o.solved({ s: ok ? 0 : 1, wrong: ok ? [] : [it.v] }); }
    if (ok) return win(it);
    lock = true; const miss = rail ? ans() : k === 'read' && q.w[0] !== it.v[0] && q.w.slice(1) === it.v.slice(1) ? q.w[0] : null; o.wrong(it.v, miss); buzz(it, 'no'); speak(name(it.v)); later(RULE.lockWrong, () => { lock = false; last = it.v; help(++lv); });
  }
  function win(it) {
    if (rail) { const car = cars[slot]; car.full = true; it.off = 1; if (k === 'build') picks.splice(picks.indexOf(it), 1); else picks.forEach(p => { if (p !== it) p.g.style.opacity = 0; }); move(it, car.x, car.y, .2); later(260, () => { gone(it); car.draw(true); buzz(car); }); if (cars.some(c0 => !c0.full)) { lock = true; if (!isSilent(q.tiles || [], slot)) speak(bits(car.c0.t)); ding(); return later(k === 'build' ? 650 : 900, () => { lock = false; nextSlot(); }); } }
    over = true; clearTimeout(idleT); tools.replaceChildren(...[...tools.children].filter(x => !x.classList.contains('help'))); ding(); const cheer = !o.free && ++cheerN % 3 === 0 ? ko(k === 'swap' && q.easy ? CHEER.build : CHEER[k]) : null; const slow = k === 'build' || k === 'swap'; o.solved({ tap: used, ms: clock.now() - t0, long: (cheer ? 1300 : 0) + (slow ? 500 + cars.length * 520 : 0), then: k === 'sent' ? (go) => { line.fill(); line.ko(); picks.scene.forEach(gone); stage.querySelectorAll('circle[stroke-dasharray]').forEach(e => e.remove()); scene(text.scene, a.top + a.h * .56, a.h * .44).forEach(e => e.g.firstChild.classList.add('pop')); title(''); later(650, () => readAloud(line, text.t, () => ender(line, text.t, go, q.more))); } : null });
    picks.forEach(p => { if (p !== it) p.g.style.opacity = .22; });
    if (k === 'read') { tokens.gapTo(0, true); speak(q.w, cheer); buzz(it); it.g.firstChild.classList.add('dance'); }
    else if (k === 'hear') { buzz(it); it.g.firstChild.classList.add('dance'); speak(snd(q.u), cheer); }
    else if (k === 'feed') { main.off = 1; stage.append(main.g); move(main, it.x, it.y + it.z * .05, .03); later(260, () => { main.g.style.opacity = 0; buzz(it); it.g.firstChild.classList.add('dance'); const c0 = chunks(q.w, q.u), t = G(T(0, 0, q.w, 100)); still(t, W / 2, y1, Math.min(a.h * .34, W * .6 / textW(q.w), 190)).firstChild.classList.add('pop'); }); speak(snd(q.u), q.w, cheer); }
    else if (slow) { picks.forEach(p => { p.g.style.opacity = 0; p.off = 1; }); title(''); later(420, () => speak(tileSounds(q.w, q.tiles), rest(200), q.w, cheer)); cars.forEach((c0, i) => later(420 + i * 520, () => buzz(c0))); later(600 + cars.length * 520, () => { if (main) { stage.append(main.g); if (main.ko) { main.ko.setAttribute('x', 0); main.ko.setAttribute('y', 68); main.ko.setAttribute('font-size', 17); main.ko.style.textAnchor = ''; } move(main, W / 2, y2 - (low ? 0 : 14), Math.min(a.h * (ART[q.w] ? .36 : .28), 220) / 100); buzz(main); } }); }
    else if (k === 'sent') { picks.forEach(p => { p.off = 1; p.g.style.opacity = 0; }); }
    else if (k === 'train') { speak(q.w, cheer); cars.forEach((c0, i) => later(300 + i * 90, () => buzz(c0))); if (main) buzz(main); }
    else if (k === 'new') { picks.forEach(p => { if (p !== it) p.g.style.opacity = 0; }); move(it, W / 2, y2, it.s * 1.12); it.g.firstChild.classList.add('dance'); speak(q.w, cheer); }
    else if (k === 'first') { move(it, W / 2 - main.z * .75, y1); move(main, W / 2 + main.z * .4, y1); speak(snd(q.u), q.w, cheer); }
    else { buzz(it); it.g.firstChild.classList.add('dance'); speak(q.w, cheer); }
  }

  /* 도움 세 단계: 다시 보기 → 가까이, 보기 둘 → 함께 읽고 정답으로 */
  const keep = (n) => { if (k === 'build') { const need = cars.filter(c0 => !c0.full).map(c0 => c0.c0.t); return picks.forEach(p => { if (!need.includes(p.v)) { p.off = 1; p.g.style.opacity = 0; } else if (!n && p.v !== ans()) { p.off = p.hold = 1; p.g.style.opacity = .25; } }); } const w = picks.filter(p => !p.off && p.v !== ans()); w.slice(n).forEach(p => { p.off = 1; p.g.style.opacity = 0; }); };
  function help(n) {
    n = lv = Math.min(3, Math.max(1, n)); wakeIdle(); const wide = q.k === 'read' ? Math.min(W * .1, 90) : 0;
    if (k === 'read') { title(''); tokens.gapTo(n === 1 ? wide : n === 2 ? wide * .25 : 0, true); tokens.caps(); }
    const vp = k === 'new' && vowelPair(q.a, last); // 모음만 다른 짝: 두 단어를 차례로 듣고, 다른 모음 글자만 색으로 본다
    if (vp) picks.filter(p => p.v === q.a || p.v === last).forEach(p => { const t = p.g.querySelector('text'); if (!t.querySelector('tspan')) t.innerHTML = [...p.v].map((c0, i) => i === vp.at ? `<tspan fill="#D9573A">${c0}</tspan>` : c0).join(''); });
    if (vp && n === 1) return speak(...picks.filter(p => p.v === q.a || p.v === last).flatMap(p => [p.v, rest(450)]), ko('다시 들어 볼까?'), q.w);
    if (n === 1) return speak(ko(k === 'read' ? '다시 볼까?' : '다시 들어 볼까?'), ear());
    keep(n === 2 ? 1 : 0); if (n === 2) return speak(k === 'read' ? partsOf(q.w, q.u).flatMap((x, i) => i ? [rest(150), x] : [x]) : rail ? [...(q.tiles ? tileSounds(q.w, q.tiles) : bits(ans())), rest(250), q.w] : k === 'first' ? [q.w] : k === 'feed' ? [q.w, rest(200), ...picks.flatMap(p => [snd(p.v)])] : k === 'blend' ? q.parts.flatMap(bits) : ear());
    speak(...(k === 'sent' ? [q.a] : k === 'hear' ? [snd(q.u)] : k === 'feed' || k === 'first' ? [q.w, snd(q.u)] : rail ? [q.w, ...(isSilent(q.tiles || [], slot) ? [] : bits(ans()))] : [q.w])); const g = picks.find(p => p.v === ans()); g.g.firstChild.classList.remove('pop'); g.g.firstChild.classList.add('hint');
  }
  let hb = null; const wakeIdle = () => { clearTimeout(idleT); if (hb) hb.classList.remove('wiggle'); if (!o.check && !o.free) { const me = run; idleT = setTimeout(() => { if (me === run && !over && hb) hb.classList.add('wiggle'); }, RULE.idle); } };
  if (o.check) tools.append(btn('help', '몰라요', () => { if (over || !ready || early()) return; over = true; o.solved({ s: 1, wrong: [] }); }));
  else if (!o.free) { hb = btn('help', '같이 해 볼까', () => { if (over || lock || !ready || early()) return; o.wrong(null, null); lock = true; later(RULE.lockHelp, () => { lock = false; }); help(lv + 1); }); tools.append(hb); }
  stir = wakeIdle;

  probe.q = { q, ans, opts: picks, choose: (v) => { const it = picks.find(p => p.v === v); if (it) choose(it); }, right: () => probe.q.choose(ans()), wrong: () => { const it = picks.find(p => !p.off && p.v !== ans()); it ? choose(it) : probe.q.right(); }, lv: () => lv, over: () => over };
  if (rail) nextSlot(); else deal(q.o); later(360, () => { ready = true; t0 = clock.now() - 360; wakeIdle(); });
  // 들려주기. 읽고 찾기는 그림 셋의 이름을 똑같이 한 번씩 (답을 알려 주지 않는다)
  if (o.tries && !o.check) later(500, () => help(Math.min(3, o.tries)));
  else if (k === 'read') later(o.intro ? 200 : 100, () => { const me = turn + 1, names = picks.slice(); speak(o.intro ? ko(say) : null, ...names.map(p => p.v)); names.forEach((p, i) => later((o.intro ? 1900 : 250) + i * 850, () => { if (turn === me && !over) buzz(p); })); });
  else later(150, () => speak(o.intro ? ko(say) : null, k === 'swap' && q.from ? [q.from, rest(450)] : null, ear(), rail && q.easy ? [rest(350), ...picks.flatMap(p => [...bits(p.v), rest(300)]), q.w] : null)); // 쉬운 단계: 단어, 두 친구의 소리, 다시 단어
}

/* ===== 만나기: 소리 한 번, 단어 그림의 이름, 친구를 한 번 불러 보기 ===== */
function meet(s, done) {
  setStage('meet'); const u = byId[s.u], a = area(), wide = W > H, z = Math.min(W * .42, a.h * .6, 330), cx = wide ? W * .3 : W / 2, cy = wide ? a.cy : a.top + a.h * .3; let ready = false, over = false;
  const end = () => { if (over) return; over = true; me.g.firstChild.classList.add('dance'); ding(); later(1100, done); };
  const me = item(label(s.u, 'up'), cx, cy, z, { tap() { buzz(me); speak(snd(s.u)); if (ready) end(); } }); me.g.firstChild.classList.add('pop'); let t = 300;
  if (s.big) { me.g.style.opacity = 0; const g = G(T(0, 0, u.label.toUpperCase(), 100)); still(g, cx, cy, z * .9); later(1300, () => { g.remove(); me.g.style.opacity = 1; again(me.g.firstChild, 'pop'); }); t = 1500; }
  later(t, () => { title(u.label); buzz(me); speak(snd(s.u)); }); t += 1600; probe.q = null; probe.go = () => me.tap();
  const extra = TWIN[s.u] ? [label(TWIN[s.u]), [snd(TWIN[s.u]), snd(s.u), ko('소리는 같고 옷이 달라요.')]] : DOUBLE[s.u] ? [pal(DOUBLE[s.u][0]), [snd(DOUBLE[s.u][1]), ko('두 글자가 한 소리를 내요.')]] : null;
  if (extra && !s.short) { later(t, () => { const it = item(extra[0], wide ? W * .7 : W / 2, wide ? a.cy : a.top + a.h * .78, z * .7, { tap() { buzz(it); speak(extra[1][0]); } }); it.g.firstChild.classList.add('pop'); speak(...extra[1]); later(3900, () => gone(it)); }); t += 4200; }
  if (!s.short) { const ws = u.words, sz = wide ? Math.min(a.h / ws.length * .92, W * .24) : Math.min(W / ws.length * .9, a.h * .34); ws.forEach((w, i) => { later(t, () => { const k = i - (ws.length - 1) / 2, it = item(art(w), wide ? W * .7 : W / 2 + k * sz * 1.08, wide ? a.cy + k * sz * 1.05 : a.top + a.h * .8, sz * .9, { tap() { buzz(it); speak(w); } }); it.g.firstChild.classList.add('pop'); speak(w); }); t += 1500; }); }
  later(t, () => { ready = true; title('친구를 불러 봐요'); me.g.firstChild.classList.remove('pop'); me.g.firstChild.classList.add('hint'); speak(ko('친구를 불러 봐요.')); }); later(t + 9000, end); // 부르지 않아도 넘어간다
}

/* ===== 합체: 덩어리를 붙이고, 3초 기다린 뒤 단어를 들려준다 ===== */
function merge(s, done) {
  setStage('merge'); const a = area(), u = byId[s.u], one = u.b === 1, two = u.b === 4 && s.w.startsWith(u.pat); let ch = one ? [u.key, null] : two ? [u.pat[0], u.pat[1], s.w.slice(2)] : chunks(s.w, s.u); if (!one && ch.length < 2) ch = [s.w[0], s.w.slice(1)].filter(Boolean);
  const n = ch.length, z = Math.min(W / (n + (n > 2 ? 1 : .55)), a.h * .6, 320), cy = a.top + a.h * .44, core = two ? 1 : one ? 0 : Math.max(0, ch.indexOf(u.pat)); let busy = false, over = false; const inn = new Set([core]);
  title('끌어다 붙여요'); const spread = (n - 1) * z * 1.32;
  const its = ch.map((t, i) => { const it = item(t === null ? artKo(s.w) : pal(t), W / 2 + (n > 1 ? (i / (n - 1) - .5) : 0) * Math.min(spread, W - z * 1.1), cy + (i === core ? 0 : (i % 2 ? -1 : 1) * Math.min(a.h * .12, 60)), z, { i, t, tap() { buzz(it); speak(t === null ? s.w : bits(t)); if (!inn.has(i)) later(500, () => { if (!it.off) join(it); }); else { const o1 = open(); if (o1.length === 1 && n === 2) later(500, () => join(o1[0])); } }, lift() { speak(t === null ? s.w : bits(t)); }, drop() { if (busy || over) return home(it); if (inn.has(i)) { const o1 = open().find(q => near(it, q, 1)); home(it); return o1 && join(o1); } its.some(q => inn.has(q.i) && near(it, q, 1)) ? join(it) : home(it); } }); return it; });
  if (two) { its[2].off = 1; its[2].g.style.opacity = .25; }
  const open = () => its.filter(q => !inn.has(q.i) && !q.off);
  const settle = () => { const g = [...inn].sort((x, y) => x - y), w0 = z * .95; g.forEach((i, k) => { const it = its[i]; it.hx = W / 2 + (k - (g.length - 1) / 2) * w0 - (g.length < n && n > 2 ? z * .3 * (Math.min(...its.filter(q => !inn.has(q.i)).map(q => q.i)) > core ? 1 : -1) : 0); it.hy = cy; it.g.classList.add('mv'); home(it); }); };
  function join(it) {
    if (busy || over || inn.has(it.i)) return; inn.add(it.i); busy = true; ding(); settle(); if (two && inn.size === 2) { its[2].off = 0; its[2].g.style.opacity = 1; later(350, () => speak(snd(s.u))); }
    if (inn.size < n) return later(two ? 1300 : 700, () => { busy = false; });
    over = true; its.forEach(q => { q.off = 1; }); title('읽어 볼까요?'); if (!two) later(350, () => speak(its.flatMap(q => q.t === null ? [] : bits(q.t))));
    const dots = [0, 1, 2].map(i => still(G(G(S('circle', { r: 50, fill: '#fff' }))), W / 2 + (i - 1) * 44, a.bot - 24, 24)); dots.forEach((d, i) => later(1300 + i * 1000, () => { d.firstChild.firstChild.setAttribute('fill', C.Y); again(d.firstChild, 'pop'); }));
    later(4300, () => { dots.forEach(d => d.remove()); title(''); speak(s.w); its.forEach(q => { const k = ART[s.w] && !one ? Math.min(.8, a.h * .42 / z) : 1; q.hy = k < 1 ? a.top + a.h * .24 : cy; move(q, W / 2 + (q.hx - W / 2) * k, q.hy, q.s * k); buzz(q); }); if (ART[s.w] && !one) { const g = still(artKo(s.w, 66, 20), W / 2, a.top + a.h * .68, Math.min(a.h * .42, W * .5, 250)); g.firstChild.classList.add('pop'); } later(2300, done); });
  }
  probe.q = null; probe.go = () => { const o1 = open()[0]; if (o1 && !busy) join(o1); }; const nudge = () => later(RULE.idle, () => { const q = open()[0]; if (q && !over) { q.g.firstChild.classList.add('hint'); nudge(); } }); nudge(); later(250, () => speak(its[core].t === null ? s.w : bits(its[core].t)));
}

/* ===== 매직 e: 짧은 단어 끝에 e ===== */
function magicE(s, done) {
  setStage('magic'); const [w, w2] = s.m, a = area(), z = Math.min(W / 5, a.h * .4, 180), y = a.top + a.h * .7, x0 = W / 2 - z * 1.5, py = a.top + a.h * .24, ps = Math.min(a.h * .42, 230); let over = false; title('e를 끌어다 붙여요');
  const ls = [...w].map((ch, i) => item(pal(ch), x0 + i * z, y, z * .95, { tap() { buzz(ls[i]); if (!over) speak(snd('1:' + ch)); } })); let pic = still(artKo(w), W / 2, py, ps); const slot = { x: x0 + 3 * z, y, r: z * .5 };
  stage.append(S('circle', { cx: slot.x, cy: y, r: z * .44, fill: 'none', stroke: C.V, 'stroke-width': 5, 'stroke-dasharray': '10 12', 'stroke-linecap': 'round' }));
  const e0 = item(pal('e', 'wink'), W - z * .75, a.top + z * .5, z * .95, { tap() { cast(); }, drop() { near(e0, slot, 1.1) ? cast() : home(e0); } });
  const cast = () => { if (over) return; over = true; e0.off = 1; move(e0, slot.x, y); [523, 784, 1047, 1568].forEach((f, i) => tone(f, .2, .1, i * .08)); title('읽어 볼까요?'); later(3000, () => { pic.remove(); pic = still(artKo(w2), W / 2, py, ps); pic.firstChild.classList.add('pop'); title(''); buzz(ls[1]); speak(w, rest(200), w2); later(2700, done); }); };
  probe.q = null; probe.go = cast; later(RULE.idle, () => over || e0.g.firstChild.classList.add('hint')); later(300, () => speak(w));
}

/* ===== 이어 듣기: 세 문장을 처음부터 끝까지. 문항은 없다 ===== */
function tell(s, done, k = s.one || 0) { // one: 그 문장 하나만 듣고 한 번 더 천천히
  setStage('story'); const one = s.one !== undefined, x = SENT[s.set][k], a = area(), low = H < 500, line = sentLine(x, a.top - (low ? 8 : 0), a.h * .32); if (x.blank) line.spans.forEach(e => { if (e.word.replace(/[^A-Za-z]/g, '') === x.blank) e.classList.add('mine'); }); line.ko(); if (one) title('문장을 들어요'); else if (!k) title('이야기를 들어요'); scene(x.scene, a.top + a.h * (one ? low ? .55 : .57 : .68), a.h * (one ? .44 : .58)).forEach(e => e.g.firstChild.classList.add('sway'));
  probe.q = null; probe.go = () => {}; later(500, () => readAloud(line, x.t, () => later(600, () => { const go = !one && k < 2; ender(line, x.t, go ? () => tell(s, done, k + 1) : done, go || s.more); // 어느 권이든 단추를 눌러야 넘어간다
    })));
}
// 문장 끝: 저절로 넘어가지 않는다. 단어를 눌러 보고, 따라 말해 녹음하고, 단추를 누르면 끝난다
const MICPIC = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="6" width="20" height="33" rx="10"/><path d="M13 30a19 19 0 0038 0M32 49v9M22 58h20"/></svg>', MEPIC = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="f" d="M20 12l32 20-32 20z"/></svg>';
function ender(line, text, done, more) {
  let quit = false, mine = null, rec = null; const me = run, here = () => me === run && !quit, finish = () => { if (quit) return; quit = true; hush(); ding(); later(500, done); }, read = (then) => { line.touched = false; readAloud(line, text, () => { if (here() && then) then(); }, .8); }, box = el('div', 'enders');
  box.append(btn('help again', EARPIC, () => read()), btn('help fin', more ? '다음 문장' : '다 했어요', finish)); box.firstChild.setAttribute('aria-label', '다시 듣기'); tools.append(box); title('따라 말해 봐요'); probe.q = null; probe.go = finish; line.touched = false;
  const bar = el('div', 'rec'), mic = btn('mic', MICPIC, () => { if (rec) return rec.stop(); mic.disabled = true; line.classList.add('busy'); const end = () => { rec = null; mic.disabled = false; mic.className = 'mic'; mic.style.removeProperty('--v'); line.classList.remove('busy'); };
    hush(); const r0 = record({ start() { if (!here()) return; rec = r0; mic.disabled = false; mic.className = 'mic on'; title('지금 말해요!'); }, level(v) { mic.style.setProperty('--v', Math.min(1, v * 2.2).toFixed(2)); },
      done(b) { end(); if (!here()) return; if (!b) return title('다시 해 볼까요?'); mine = b; my.hidden = false; title('내 목소리예요'); replay(b, () => { if (!here()) return; ding(); title('참 잘했어요!'); speak(ko('참 잘했어요!')); }); },
      fail() { end(); if (!here()) return; title('따라 말해 봐요'); note('마이크를 켜 주세요. 설정에서 허용할 수 있어요', 5000); } }); }), my = btn('mic me', MEPIC, () => { if (mine && !rec) { title('내 목소리예요'); replay(mine); } });
  mic.setAttribute('aria-label', '녹음하기'); my.setAttribute('aria-label', '내 목소리 듣기'); my.hidden = true; if (canRec()) { bar.append(mic, my); $('play').querySelectorAll('.rec').forEach(e => e.remove()); line.after(bar); }
  speak(ko('따라 말해 봐요.')); later(2400, () => { if (line.touched || !here() || rec || mic.disabled) return; read(() => { if (!canRec() || rec || mine || mic.disabled) return; mic.classList.add('call'); speak(ko('마이크를 누르고 말해 봐요.')); }); });
}

/* ===== 오늘의 게임 (기록하지 않음) ===== */
const GAME = { merge: '합체', feed: '냠냠', draw: '색칠', magic: '매직 e', choir: '합창단' };
function playSeq(list, one, done, i = 0) { const step = () => i >= list.length ? (party(), later(2200, done)) : one(list[i], () => { i++; step(); }); probe.at = () => i; return step(); }
// 요즘 놀이에 나온 단어는 뒤로
const newer = (k, ws, n) => { const old = arr(st.used[k]), out = mix([...new Set(ws)]).sort((a, b) => old.indexOf(a) - old.indexOf(b)).slice(0, n); st.used[k] = [...old.filter(w => !out.includes(w)), ...out].slice(-12); save(); return mix(out); };
const games = {
  merge(units, done) { const all = mix(units.flatMap(u => (byId[u].b === 1 ? byId[u].words : byId[u].words.filter(w => w !== byId[u].pat)).map(w => ({ u, w })))); const ws = newer('merge', all.map(x => x.w), 3); playSeq(ws.map(w => all.find(x => x.w === w)), merge, done); },
  magic(units, done) { const v = byId[units[0]].pat[0], own = mix(MAGIC.filter(m => m[0][1] === v)); playSeq(own.concat(mix(MAGIC.filter(m => m[0][1] !== v))).slice(0, 3).map(m => ({ m })), magicE, done); },
  feed(units, done) { // 그림 네 개를 두 친구에게. 글자는 먹은 뒤에 보인다
    setStage('feed'); const a = area(), u = byId[pick(units)], fit = (x, y) => x.words.some(w => !contains(w, y)) && y.words.some(w => !contains(w, x)), o = byId[mix(units).find(x => byId[x].snd !== u.snd && byId[x].b === u.b && x !== '1:x' && fit(u, byId[x])) || feedMate(st, u.id, y => fit(u, y)) || rivals(st, u.id, 1, { ok: y => fit(u, y) })[0]], pair = mix([u, o]), z = Math.min(W * .4, a.h * .5, 250), fy = a.bot - z * .5, s = Math.min(z * .72, W / 4.5, a.h * .34); let left = 0, wait = false; title('같은 소리 친구에게 먹여요');
    const eat = pair.map((q, i) => item(pal(q.label, 'yum'), W * (i ? .75 : .25), fy, z, { u: q, tap() { buzz(eat[i]); speak(snd(q.id)); } })), food = mix([u, o].flatMap(q => newer('feed', q.words.filter(w => !contains(w, q === u ? o : u)), 2).map(w => [w, q]))); left = food.length;
    const fs = food.map(([w, q], i) => { const it = item(artKo(w), W / 2 + (i - (food.length - 1) / 2) * Math.min((W - 16) / food.length, s * 1.6), a.top + s * .55, s, { q, w, tap() { buzz(it); speak(w); }, lift() { speak(w); }, drop() { const m = eat.find(e1 => near(it, e1, .85)); m ? give(it, m) : home(it); } }); return it; });
    const give = (it, m) => { if (wait || it.off) return home(it); if (m.u !== it.q) { home(it); buzz(m, 'no'); return speak(it.w); } it.off = 1; move(it, m.x, m.y + z * .06, .02); title(it.w); speak(snd(m.u.id), it.w); ding(); later(260, () => buzz(m)); later(520, () => gone(it)); if (!--left) { wait = true; later(1500, () => { party(); title('냠냠!'); later(2200, done); }); } };
    probe.q = null; probe.go = () => { const f = fs.find(q => !q.off); if (f) give(f, eat.find(q => q.u === f.q)); }; probe.bad = () => { const f = fs.find(q => !q.off); if (f) give(f, eat.find(q => q.u !== f.q)); }; probe.pair = [u, o]; later(200, () => speak(snd(pair[0].id), rest(250), snd(pair[1].id)));
  },
  draw(units, done) { // 손가락으로 칠하면 글자가 깨어난다
    setStage('draw'); const u = byId[pick(units)], a = area(), t = u.pat, col = colorOf(numOf(t)), cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true }), font = (s) => `900 ${s}px "Pretendard Variable", -apple-system, sans-serif`;
    x.font = font(100); const m = x.measureText(t), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, fs = Math.min(W * .82 / gw, a.h * .94 / gh) * 100, k = fs / 100, bx = W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 * k, by = a.cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 * k;
    cv.width = W; cv.height = H; x.font = font(fs); x.fillText(t, bx, by); const d = x.getImageData(0, 0, W, H).data, stp = Math.max(6, Math.round(fs / 45)), brush = fs * .2; let pts = [], prev = null, over = false; for (let i = 0; i < W; i += stp) for (let j = 0; j < H; j += stp) if (d[(j * W + i) * 4 + 3] > 128) pts.push([i, j]); const all = pts.length;
    const txt = (fill) => { const e0 = S('text', { x: bx, y: by, 'font-size': fs, fill }); e0.style.textAnchor = 'start'; e0.style.letterSpacing = '0'; e0.textContent = t; return e0; }, line = S('path', { fill: 'none', stroke: col, 'stroke-width': brush, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': 'url(#gl)' }); let path = ''; stage.append(S('clipPath', { id: 'gl' }, txt('#000')), txt('#fff'), line);
    const step = (px, py) => { const [ax, ay] = prev || [px, py], n = Math.max(1, Math.ceil(Math.hypot(px - ax, py - ay) / 10)); for (let i = 0; i <= n; i++) { const X = ax + (px - ax) * i / n, Y = ay + (py - ay) * i / n; pts = pts.filter(q => Math.hypot(q[0] - X, q[1] - Y) > brush / 2); } path += (prev ? 'L' : 'M') + `${px.toFixed(1)} ${py.toFixed(1)}` + (prev ? '' : 'l.1 0'); prev = [px, py]; line.setAttribute('d', path); if (pts.length < all * .1 && !over) win(); };
    const win = () => { over = true; prev = null; on = { down() {}, move() {}, up() {} }; const g = G(G(txt(col))); g.style.pointerEvents = 'none'; stage.append(g); g.firstChild.classList.add('dance'); title(''); speak(snd(u.id), u.words[0]); party(); later(2700, done); };
    on.down = (px, py) => { prev = null; step(px, py); tone(pick(SC), .08, .05); }; on.move = (px, py) => { if (prev && !over) step(px, py); }; on.up = () => { prev = null; };
    probe.q = null; probe.go = () => { for (let y = a.top - 20, f = 0; y < a.bot + 20 && !over; y += brush * .7, f ^= 1) { prev = null; step(f ? W : 0, y); if (!over) step(f ? 0 : W, y); } }; title('쓱쓱 칠해요'); later(200, () => speak(snd(u.id)));
  },
  choir(units, done) { // 지금까지 배운 소리가 모두 모인다
    setStage('choir'); let us = learned(st).slice(-24); if (us.length < 4) us = [...new Set([...us, ...units, ...teamUnits(units[0])])]; const a = area(), top = a.top, h = H - 20 - top; let best = [0, 1], last = null; const met = new Set(); for (let n = 2; n <= 14; n++) { const z = Math.min((W - 20) / n, h / Math.ceil(us.length / n)); if (z > best[0]) best = [z, n]; }
    const [z0, n] = best, z = Math.min(z0, 150), rows = Math.ceil(us.length / n); us.forEach((u, i) => { const rr = Math.floor(i / n), len = Math.min(n, us.length - rr * n); item(label(u), W / 2 + (i % n - (len - 1) / 2) * z, top + (h - rows * z) / 2 + (rr + .5) * z, z * .88, { u }); });
    let over = false; const sing = (it) => { buzz(it); speak(snd(it.u)); met.add(it.u); if (met.size >= Math.min(us.length, 12) && !over) { over = true; later(900, () => { party(); later(2200, done); }); } }; on.down = (x, y) => { last = hit(x, y) || {}; if (last.u) sing(last); }; on.move = (x, y) => { if (!last) return; const it = hit(x, y); if (it && it !== last) { last = it; sing(it); } }; on.up = () => { last = null; };
    probe.q = null; probe.go = () => items.forEach(sing); title('누르면 노래해요');
  }
};
