/* 첫 화면, 지도, 오늘의 게임, 30분 시간, 마무리와 잠금, 부모 화면 */
(() => {
  'use strict';
  const NF = window.NF, K = NF.C, E = NF.E, D = NF.D, M = NF.M, G = NF.G, { h, icon, friend, say, C, INK } = D, { L, order, ZONES } = K, app = document.getElementById('app'), store = E.store;
  const A = NF.app = { screen: 'home' };
  let guard = false, again = null; const lockTap = (f) => (e) => { if (guard) return; guard = true; setTimeout(() => { guard = false; }, 350); D.tone(523, .08, .08); f(e); };
  const btn = (cls, f, ...k) => { const b = h('button', cls, ...k); b.onclick = lockTap(f); return b; };
  A.stageEl = (cls) => { G.close(); again = null; let e = app.firstElementChild; if (!e || e.dataset.k !== 'ms') { e = h('section'); e.dataset.k = 'ms'; app.replaceChildren(e); } e.className = 'scr ' + cls; return e; };
  A.tip = (t) => { const e = document.querySelector('#tip b'); if (e) e.textContent = t; };
  const screen = (name, cls, draw) => { M.stop(); G.close(); A.screen = name; again = draw; const s = h('section', 'scr ' + cls); app.replaceChildren(s); draw(s); return s; };
  const re = () => { const s = app.firstElementChild; if (again && s) { s.replaceChildren(); again(s, true); } };

  // ==== 하루 시간 ====
  const LIM = () => +(store.get('limit') || 30) * 60; let day = store.json('day'); const newDay = () => ({ d: E.today(), used: 0, extra: 0, end: false, warned: false });
  if (!day || day.d !== E.today()) day = newDay(); const saveDay = () => store.set('day', JSON.stringify(day)), left = () => LIM() + day.extra - day.used, over = () => day.end || left() <= 0; let late = 0, lastTick = 0;
  const OFF = ['lock', 'bye', 'parent', 'pin'];
  function tick() {
    if (day.d !== E.today()) { day = newDay(); saveDay(); late = 0; if (['lock', 'bye', 'home', 'games', 'map'].includes(A.screen)) A.home(); return; }
    const now = Date.now(), gap = now - lastTick; if (gap < 700 && gap >= 0) return; lastTick = now; // 화면에 떠 있는 1초만 센다
    if (document.hidden || OFF.includes(A.screen)) return;
    if (!over()) { day.used++; if (A.screen === 'mission') { const m = E.mission(); if (m) { m.used++; if (m.used % 5 === 0) E.save(); } } }
    if (left() <= 120 && left() > 0 && !day.warned && !day.end) { day.warned = true; soon(); }
    saveDay();
    if (over()) { late++; if (!['mission', 'first', 'game'].includes(A.screen) || late > 60) A.bye(); }
  }
  function soon() { const t = h('div', 'toast', friend(5, C.yellow, 'lazy'), h('b', '', '조금 있으면 쉬는 시간')); document.body.append(t); D.tone(392, .3, .06); setTimeout(() => t.remove(), 5000); }
  // 문항이나 놀이 한 판이 끝날 때마다 부른다. 시간이 다 됐으면 마무리로 가고 true
  A.roundEnd = () => { if (!over()) return false; A.bye(); return true; };
  A.bye = () => { late = 0; screen('bye', 'bye', (s) => { s.append(h('div', 'mid', h('div', 'pals', friend(0, C.yellow, 'yum', 'sway'), friend(3, C.orange, 'calm', 'sway'), friend(5, C.yellow, 'wink', 'sway')), h('h1', '', '오늘은 여기까지!'))); }); say(['Great day! See you tomorrow!', '오늘도 즐거웠어! 내일 또 만나!']); setTimeout(() => { if (A.screen === 'bye') A.lock(); }, 5000); };
  A.lock = () => screen('lock', 'lock', (s) => { s.append(h('div', 'mid', friend(0, C.yellow, 'calm', 'sleep'), h('h1', '', '내일 또 만나')), btn('key-parent', () => gate(() => A.parent()), icon('lock'), h('span', '', '어른'))); });

  // ==== 첫 화면 ====
  const tagOf = (m) => { const l = L[m ? m.id : E.plan().id]; const N = m ? m.N : l.cycle ? l.cycle[E.les(l.id).n % l.cycle.length] : null; return l.cycle && N ? l.tagN(N) : l.tag; };
  A.home = () => {
    if (over()) return A.lock();
    screen('home', 'home', (s, turned) => {
      const fresh = !E.st.placed, done = E.doneToday(), m = E.mission(), z = fresh ? 1 : L[done && E.st.today ? E.st.today.id : m ? m.id : E.plan().id].zone, th = M.THEME[z]; s.style.setProperty('--ac', th[0]); s.style.setProperty('--bg', th[1]);
      const go = done ? () => A.games() : fresh ? () => M.first() : () => { if (!E.mission()) E.build(); M.show(); };
      const hero = btn('hero', go, h('div', 'words', h('b', '', done ? '오늘의 게임' : fresh ? '숫자 친구 찾기' : '오늘의 미션'), done || fresh ? null : h('div', 'tag', tagOf(m))), h('div', 'pals', friend(0, C.yellow, 'look', 'sway'), friend(3, '#fff', 'grin', 'sway'), friend(5, C.yellow, 'wink', 'sway')), h('span', 'play', icon('go'))); hero.id = 'hero';
      const map = btn('side map', () => A.map(), mini(z), h('b', '', '지도')); map.id = 'toMap';
      const gm = done ? btn('side did', () => { say(['Today’s mission is done!', '오늘 미션은 끝났어!']); }, friend(0, C.yellow, 'yum'), h('b', '', '미션 끝!')) : btn('side games', locked, h('span', 'door', friend(3, C.yellow, 'calm'), h('i', '', icon('lock'))), h('b', '', '게임')); gm.id = 'toGames';
      const gear = btn('gear', () => gate(() => A.parent()), h('i')); gear.id = 'gear'; gear.setAttribute('aria-label', '어른 화면'); s.append(hero, h('div', 'row', map, gm), gear);
      if (!turned && fresh && !store.get('pin') && !store.get('pinSkip')) gateNew(() => A.home(), true);
    });
  };
  const mini = (z) => D.svg('0 0 200 100', 'mini', D.S('path', { d: 'M14 74C50 74 44 26 80 30s30 46 66 40 24-34 40-44', fill: 'none', stroke: 'var(--ac)', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '1 17' }), (() => { const g = D.pal(z % 7, C.yellow, 'look', .5); g.setAttribute('transform', 'translate(112 50)'); return g; })());
  // 잠긴 까닭: 미션 → 문 열림 그림
  function locked() {
    const o = h('div', 'over why'), close = () => o.remove(), go = btn('big go hint', () => { close(); document.getElementById('hero').click(); }, icon('go')); go.id = 'whyGo'; go.setAttribute('aria-label', '미션 하러 가기');
    o.append(h('div', 'card', h('div', 'why-row', friend(0, C.yellow, 'look'), h('span', 'why-ar', icon('go')), h('span', 'door', friend(3, 'var(--ac)', 'calm'), h('i', '', icon('lock')))), h('b', '', '미션을 하면 문이 열려요'), go)); o.onclick = (e) => { if (e.target === o) close(); }; app.firstElementChild.append(o); say(['Finish the mission first. Then the door opens!', '미션을 먼저 해요. 그러면 문이 열려요!']);
  }

  // ==== 지도 ====
  A.map = (stamp) => screen(stamp ? 'done' : 'map', 'mapscr', (s) => {
    const st = E.st, cur = st.placed ? st.cur : null, curZ = cur ? L[cur].zone : 0; s.style.setProperty('--ac', C.green); s.style.setProperty('--bg', '#F1F8F2');
    const x = btn('round', () => A.home(), icon('x')); x.id = 'close'; x.setAttribute('aria-label', '처음 화면으로');
    const g = h('div', 'zones'); (curZ === 0 && cur ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8]).forEach((z, i) => {
      const ls = order.filter(id => L[id].zone === z), all = !!cur && ls.every(E.isDone), now = z === curZ && cur, c = h('div', `zone z${z}${all ? ' done' : now ? ' now' : ' soon'}`), dots = h('div', 'dots', ls.map(id => { const d = h('i', E.isDone(id) ? 'on' : id === cur ? 'here' : ''); if (stamp === id) d.classList.add('stamp'); return d; }));
      c.style.order = i; c.append(h('span', 'num', String(z)), friend((z + 1) % 7, all ? C.green : now ? C.yellow : '#fff', all ? 'yum' : now ? 'look' : 'calm', now ? 'sway' : ''), h('b', '', ZONES[z]), dots); if (stamp && L[stamp].zone === z) c.append(D.svg('0 0 60 60', 'foot-print', D.S('path', { d: 'M22 34c-7-9-6-24 3-24s10 14 6 24zM20 38h11q2 11-6 11t-5-11z', fill: INK, transform: 'rotate(8 30 30)' }), D.S('path', { d: 'M22 34c-7-9-6-24 3-24s10 14 6 24zM20 38h11q2 11-6 11t-5-11z', fill: INK, transform: 'translate(62 6) scale(-1 1) rotate(8 30 30)' }))); g.append(c);
    });
    s.append(h('header', 'bar', x), h('div', 'tip', h('b', '', stamp ? '미션 끝! 문이 열렸어!' : '숫자 지도')), g);
    if (stamp) { const go = btn('big wide hint', () => A.games(), friend(3, C.yellow, 'yum'), h('b', '', '오늘의 게임'), icon('go')); go.id = 'openGames'; s.append(h('footer', 'foot', go)); }
  });
  A.done = (id) => { if (A.roundEnd()) return; A.map(id); D.tada(); say(['Mission complete! The game door is open!', '미션 끝! 게임 문이 열렸어!']); };

  // ==== 오늘의 게임 ====
  const ART = {
    hive: () => { const g = D.svg('0 0 120 100', ''); [[36, 30], [36, 70], [71, 50]].forEach(([x, y], i) => g.append(D.S('path', { d: SVGHEX(x, y, 22), fill: i === 2 ? C.yellow : '#fff' }))); g.append(D.face('look', 71, 50, .3)); return g; },
    train: () => { const g = D.svg('0 0 120 100', ''); g.append(D.S('path', { d: 'M4 78H116', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '14 9' }), D.S('rect', { x: 8, y: 36, width: 46, height: 32, rx: 9, fill: '#fff' }), D.S('rect', { x: 60, y: 24, width: 50, height: 44, rx: 11, fill: C.yellow }), D.face('grin', 85, 46, .36)); return g; },
    join: () => { const g = D.svg('0 0 120 100', ''); g.append(D.S('rect', { x: 12, y: 26, width: 40, height: 52, rx: 11, fill: '#fff' }), D.S('rect', { x: 66, y: 26, width: 40, height: 52, rx: 11, fill: C.yellow }), D.face('look', 32, 52, .3), D.face('up', 86, 52, .3)); return g; },
    shop: () => { const g = D.svg('0 0 120 100', ''); g.append(D.S('circle', { cx: 42, cy: 54, r: 30, fill: C.yellow }), D.S('circle', { cx: 86, cy: 62, r: 22, fill: '#fff' }), D.T(42, 54, 10, 28), D.T(86, 62, 1, 24)); return g; },
    dots: () => { const g = D.svg('0 0 120 100', ''), p = [[20, 70], [40, 24], [74, 40], [100, 18], [92, 78]]; g.append(D.S('path', { d: 'M' + p.map(q => q.join(' ')).join('L'), fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }), ...p.map((q, i) => D.S('circle', { cx: q[0], cy: q[1], r: 11, fill: i % 2 ? C.yellow : '#fff' }))); return g; },
    bundle: () => { const g = D.svg('0 0 120 100', ''); [34, 86].forEach(x => { g.append(D.S('circle', { cx: x, cy: 50, r: 25, fill: '#fff' })); [[-9, -7], [9, -7], [0, 9]].forEach(([a, b]) => g.append(D.S('circle', { cx: x + a, cy: 50 + b, r: 7.5, fill: C.yellow }))); }); return g; },
    clock: () => { const g = D.svg('0 0 120 100', ''); g.append(D.S('circle', { cx: 60, cy: 50, r: 40, fill: '#fff' }), D.S('path', { d: 'M60 50V22M60 50l17 10', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' })); return g; },
    tan: () => { const g = D.svg('0 0 120 100', ''); g.append(D.S('path', { d: 'M14 78L52 26 90 78z', fill: C.yellow }), D.S('path', { d: 'M64 24h42v42z', fill: '#fff' }), D.face('look', 52, 60, .28)); return g; }
  };
  const SVGHEX = (x, y, r) => 'M' + Array.from({ length: 6 }, (_, i) => `${x + Math.cos(i * Math.PI / 3) * r} ${y + Math.sin(i * Math.PI / 3) * r}`).join('L') + 'z';
  A.games = () => {
    if (over()) return A.bye(); if (!E.doneToday()) return A.home();
    screen('games', 'gamescr', (s) => {
      s.style.setProperty('--ac', C.orange); s.style.setProperty('--bg', '#FEF4EC'); const x = btn('round', () => A.home(), icon('x')); x.id = 'close'; x.setAttribute('aria-label', '처음 화면으로');
      const tile = (k, cls) => { const off = k === 'bundle' && E.st.bundleDay === E.today(), b = btn(`g ${cls}${off ? ' off' : ''}`, () => off ? say(['See you tomorrow!', '내일 또 만나!']) : A.game(k), ART[k](), h('b', '', G.GAMES[k].name)); b.dataset.g = k; return b; };
      s.append(h('header', 'bar', x), h('div', 'tip', h('b', '', '오늘의 게임')), h('div', 'today', E.games().map(k => tile(k, 'main'))), h('div', 'free', h('b', '', '자유 놀이'), tile('tan', 'sub'), tile('clock', 'sub')));
    });
  };
  A.game = (k) => {
    M.stop(); G.close(); A.screen = 'game'; again = null; const s = h('section'); s.id = 'play'; s.innerHTML = '<div id="ghost" hidden></div><svg id="stage" role="application" aria-label="놀이판"></svg><div id="say"></div><div id="tools"></div>'; const x = btn('round', () => { G.close(); A.games(); }, icon('x')); x.id = 'close'; x.setAttribute('aria-label', '게임 고르기로'); s.append(x); app.replaceChildren(s); G.open(k);
  };

  // ==== 어른: 암호 ====
  const mask = (p) => { let x = 7; for (const c of 'nf' + p) x = (x * 131 + c.charCodeAt(0)) % 1000003; return String(x); };
  function pinPad(title, sub, onDone, extra) {
    const o = h('div', 'over pin'), was = A.screen; A.screen = 'pin'; let v = ''; const dots = h('div', 'pdots', [0, 1, 2, 3].map(() => h('i'))), H1 = h('h2', '', title), P = h('p', '', sub || '');
    const close = () => { o.remove(); if (A.screen === 'pin') A.screen = was; }, upd = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < v.length));
    const key = (n) => { const b = h('button', 'key', String(n)); b.dataset.p = n; b.onclick = () => { if (v.length > 3) return; v += n; upd(); if (v.length === 4) setTimeout(() => { const r = onDone(v, { close, title: (a, b2) => { H1.textContent = a; P.textContent = b2 || ''; } }); v = ''; upd(); if (r === false) D.again(dots, 'nope'); }, 120); }; return b; };
    const del = h('button', 'key', icon('del')); del.onclick = () => { v = v.slice(0, -1); upd(); }; const x = h('button', 'round', icon('x')); x.id = 'pinClose'; x.setAttribute('aria-label', '닫기'); x.onclick = () => { close(); if (extra && extra.cancel) extra.cancel(); };
    o.append(h('div', 'card', x, H1, P, dots, h('div', 'pkeys', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(key), extra && extra.skip ? btn('key txt', () => { close(); extra.skip(); }, '건너뛰기') : h('i'), key(0), del), extra && extra.forgot ? btn('link', () => forgot(), '암호를 잊었어요') : null)); document.body.append(o);
  }
  const FORGOT = '암호는 이 기기에만 있어서 알려 드릴 수 없습니다. 홈 화면의 앱 아이콘을 지우고 다시 추가하면 처음부터 시작합니다. 이때 앱에 저장된 기록도 함께 지워지므로, 다시 시작한 뒤 부모 화면의 "차시 옮기기"에서 하던 차시로 옮겨 주세요.';
  function forgot() { const o = h('div', 'over'); const b = h('button', 'pbtn ok', '알겠습니다'); b.onclick = () => o.remove(); o.append(h('div', 'card', h('h2', '', '암호를 잊었을 때'), h('p', 'long', FORGOT), b)); document.body.append(o); }
  function gateNew(then, first) { let one = null; const cancel = () => { if (first) store.set('pinSkip', 1); }; pinPad('부모님, 암호를 정해 주세요', '숫자 4자리. 시간 추가와 설정에 씁니다.', (v, ui) => { if (one === null) { one = v; ui.title('한 번 더 눌러 주세요', ''); return; } if (one !== v) { one = null; ui.title('서로 달라요. 처음부터 다시', '숫자 4자리를 정해 주세요.'); return false; } store.set('pin', mask(v)); ui.close(); then(); }, first ? { cancel, skip: cancel } : null); }
  function gate(then) { if (!store.get('pin')) return gateNew(then); pinPad('부모님 암호', '숫자 4자리', (v, ui) => { if (mask(v) !== store.get('pin')) return false; ui.close(); then(); }, { forgot: true }); }

  // ==== 어른: 화면 ====
  A.parent = () => screen('parent', 'parent', (s) => {
    const st = E.st, sec = (t, ...k) => h('section', 'psec', h('h3', '', t), ...k), pb = (t, f, on, id) => { const b = btn('pbtn' + (on ? ' on' : ''), f, t); if (id) b.id = id; return b; }, row = (...k) => h('div', 'prow', ...k), min = Math.max(0, Math.ceil(left() / 60));
    const x = btn('round', () => { over() ? A.lock() : A.home(); }, icon('x')); x.id = 'close'; x.setAttribute('aria-label', '닫기'); const add = (m) => () => { day.extra = Math.max(day.extra, day.used - LIM()) + m * 60; day.end = false; day.warned = false; late = 0; saveDay(); re(); };
    const body = h('div', 'scroll');
    body.append(sec('오늘 시간', h('p', '', day.end ? '오늘은 끝냈습니다.' : `${Math.floor(day.used / 60)}분 썼고 ${min}분 남았습니다.`), row(pb('+10분', add(10), false, 'add10'), pb('+20분', add(20), false, 'add20'), pb('오늘은 끝', () => { day.end = true; saveDay(); A.lock(); }, false, 'endDay'))),
      sec('하루 시간', row([15, 20, 30, 40, 60].map(m => pb(m + '분', () => { store.set('limit', m); re(); }, LIM() === m * 60)))));
    if (st.notes.length) body.append(sec('알림', ...st.notes.slice(-3).reverse().map(n => h('p', '', `${n[0].slice(5)}  ${n[1]}`))));
    const sig = E.signals(); if (sig.length) body.append(sec('참고 신호', ...sig.map(t => h('p', '', t))));
    if (E.doneToday()) body.append(sec('오늘 손가락으로 셌나요?', row(['예', '아니오', '못 봄'].map(v => pb(v, () => { st.fingers[E.today()] = v; E.save(); re(); }, st.fingers[E.today()] === v)))));
    const G2 = { now: '바로', count: '셈', stuck: '막힘' }; if (st.first.res.length) body.append(sec('첫날 확인 놀이', h('p', '', st.placed ? `시작 차시 ${st.placed.id}. 손가락을 편 문제는 눌러서 표시해 주세요.${st.log.length ? '' : ' 첫 미션을 마치기 전까지는 시작 차시도 다시 정해집니다.'}` : '아직 하는 중입니다.'), row(st.first.res.map((r, i) => { const q = r.no === 'x' ? K.EXTRA : r.no === 0 ? K.LAST : K.FIRST[r.no - 1]; return pb(`${K.tokens(q).join(' ')}  ${G2[r.finger && r.g === 'now' ? 'count' : r.g]}${r.finger ? ' · 손가락' : ''}`, () => { E.setFinger(i, !r.finger); re(); }, r.finger); }))));
    const sel = h('select'); sel.id = 'jump'; order.forEach(id => { const o = h('option', '', `${id}  ${ZONES[L[id].zone]} · ${L[id].name}`); o.value = id; if (id === st.cur) o.selected = true; sel.append(o); }); body.append(sec('차시 옮기기', h('p', '', st.cur ? `지금 ${st.cur} (${L[st.cur].name})` : '아직 시작 전입니다.'), h('div', 'prow', sel, pb('여기로 옮기기', () => { E.jump(sel.value); re(); }, false, 'jumpGo'))));
    const MODE = { normal: '보통 판', light: '쉬운 판' }; body.append(sec('기록', st.log.length ? h('div', 'log', st.log.slice(-14).reverse().map(l => h('div', 'lrow', h('b', '', `${l.day.slice(5)}  ${l.id}  ${l.name}`), h('span', '', `${MODE[l.mode]} · ${Math.max(1, Math.round(l.sec / 60))}분 · 도움 받은 새 문제 ${l.core[1]}/${l.core[0]}${l.slow ? ` · 천천히 ${l.slow}` : ''}${l.first ? ` · 첫 걸음 도움 ${l.first}` : ''} · ${l.verdict}${st.fingers[l.day] ? ` · 손가락 ${st.fingers[l.day]}` : ''}`), l.stuck.length ? h('span', '', `함께 푼 식: ${l.stuck.join(',  ')}`) : null))) : h('p', '', '아직 기록이 없습니다.')));
    body.append(sec('소리와 말', row(pb('소리 ' + (D.sound ? '켜짐' : '꺼짐'), () => { D.sound = !D.sound; re(); }, D.sound), pb('영어 숫자', () => { D.lang = 'en'; say('One, two, three!'); re(); }, D.lang === 'en'), pb('한국어 숫자', () => { D.lang = 'ko'; say('하나, 둘, 셋!'); re(); }, D.lang === 'ko'))),
      sec('암호', row(pb('암호 바꾸기', () => gateNew(() => re()))), h('p', '', '암호를 잊었을 때: ' + FORGOT)));
    s.append(h('header', 'bar', x, h('div', 'tip', h('b', '', '어른 화면')), h('i', 'round ghost')), body);
  });

  // ==== 시작 ====
  let rt, vw = innerWidth, vh = innerHeight; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === vw && innerHeight === vh) return; vw = innerWidth; vh = innerHeight; if (A.screen === 'mission') M.show(true); else if (A.screen === 'first') M.first(true); else if (A.screen === 'game') G.resize(); else re(); }, 200); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { D.hush(); E.save(); saveDay(); const m = E.mission(); if (A.screen === 'mission' && m && m.items[m.i]) m.items[m.i].s.nort = true; } else tick(); });
  ['contextmenu', 'dblclick', 'gesturestart'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
  addEventListener('DOMContentLoaded', () => { A.home(); setInterval(tick, 1000); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
