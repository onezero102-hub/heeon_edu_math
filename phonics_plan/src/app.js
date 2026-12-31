/* 화면과 하루의 흐름: 표지 → 지도 → 오늘의 미션 → 발자국 → 오늘의 게임과 노래 → 잠금. 부모 화면 */
const PAGES = ['home', 'map', 'play', 'tv', 'lock', 'parent', 'pin']; let page = '', nowBook = 2, M = null, game = null, warnT, pinned = null;
const COVER = { 1: '#FCF3D2', 2: '#FBE9F0', 3: '#E7F4F9', 4: '#FCEEE0', 5: '#EEF5E0' }, HUE = { 1: C.Y, 2: C.R, 3: C.C, 4: C.O, 5: C.G };
const show = (id) => { run++; hush(); stopVideo(); page = id; tvFrom = ''; probe.q = null; probe.go = null; if (id !== 'play') { game = null; } PAGES.forEach(q => { $(q).hidden = q !== id; }); $('close').hidden = !['map', 'play', 'tv'].includes(id); $('gear').hidden = !['home', 'map'].includes(id); $('note').hidden = true; $('skip').hidden = true; $('tv').classList.remove('solo'); };
const doneToday = () => !!(st.day && st.day.d === today());
const isFree = () => !!M && M.type === 'free'; // 지도에서 골라 누른 소리. 오늘의 미션과 따로 저장한다
const saveM = () => M ? store.set(isFree() ? 'free' : 'mission', M) : store.del('mission');
const backToMain = () => { if (!isFree()) return; M = store.get('mission'); if (!okMission(M, st)) M = null; };
const svgOf = (inner, vb = '-56 -56 112 112') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const face0 = (id, kind) => svgOf(label(id, kind).innerHTML);
const PLAYICON = '<svg class="go" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 8l18 12-18 12z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>';
const TVPIC = `<rect x="-46" y="-30" width="92" height="64" rx="18" fill="${C.C}"/><path d="M-10 -14v32l28-16z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;

/* ---- 첫 화면: 실제 책 표지 ---- */
const herePos = () => lesson[st.pos] || LESSONS[LESSONS.length - 1];
function goHome() {
  warmApi();
  if (locked()) return; show('home'); const at = herePos().b;
  $('home').replaceChildren(...[1, 2, 3, 4, 5].map(b => { const x = btn('cover' + (b === at ? ' here' : ''), `<img src="covers/book${b}.jpg" alt="슈퍼 매직 파닉스 ${b}권 ${NAMES[b]}">${b === at ? svgOf(friend('', 1, 'up').innerHTML) : ''}`, () => { tone(523); openMap(b); }); x.style.setProperty('--c', COVER[b]); return x; }));
}

/* ---- 지도 ---- */
const listBtn = (b) => { const x = btn('song more', `${svgOf(TVPIC)}<b>${b}권 영상</b>`, () => { if (needRest(x)) return; tone(587); tv(bookVideos(b), -1, 'map'); }); x.id = 'allv'; return x; }; // 그 권의 영상 목록: 미션 전에도 언제든
const nextUnits = () => { if (M && okMission(M, st)) return M.units; const l = lesson[nextMission(st).id]; return l.u ? [l.u] : l.type === 'magic' ? ['3:ape'] : team(l).filter(x => x.u).map(x => x.u); };
const themeWords = () => { const us = nextUnits(), l = us.length > 1 ? us.map(u => bookWords(u)[0]) : bookWords(us[0]); return l.filter(w => ART[w]).slice(0, us.length > 1 ? 4 : 3); };
function openMap(b, step) {
  if (locked()) return; backToMain(); show('map'); nowBook = b; $('map').style.setProperty('--c', COVER[b]); const done = doneToday(), hero = el('div', 'hero ' + (done ? 'done' : 'todo'));
  const d = playDay(), pics = { merge: `<g transform="translate(-26 0) scale(.55)">${friend('', 0, 'grin').innerHTML}</g><g transform="translate(28 0) scale(.55)">${friend('', 3, 'up').innerHTML}</g>`, feed: `<g transform="translate(-8 8) scale(.82)">${friend('', 2, 'yum').innerHTML}</g><g transform="translate(36 -30) scale(.36)">${ART.apple}</g>`, draw: `<g transform="rotate(38) scale(1.02)">${ART.pencil.replace('<g transform="rotate(35)">', '<g>')}</g>`, magic: pal('e', 'wink').innerHTML, choir: [[-26, 14, 0], [26, 14, 2], [0, -22, 3]].map(([x, y, n]) => `<g transform="translate(${x} ${y}) scale(.48)">${friend('', n, 'up').innerHTML}</g>`).join('') };
  const g = el('div', 'games'); d.games.forEach(k => { const x = btn('game', `${svgOf(pics[k])}<b>${GAME[k]}</b>`, () => { tone(587); startGame(k); }); x.dataset.k = k; g.append(x); });
  if (!done) { // 놀이와 영상은 미션 전에도 열려 있다
    const us = nextUnits(), begun = M && okMission(M, st) && M.res.length > 0, start = btn('mission', `<span class="pics">${us.slice(0, 1).map(u => face0(u, 'up')).join('')}</span><span class="trio">${themeWords().map(w => svgOf(ART[w])).join('')}</span><b>${begun ? '이어서 하기' : '오늘의 미션'}</b>${PLAYICON}`, () => { tone(587); startMission(); }); start.id = 'start'; hero.append(start, g, listBtn(b));
  } else {
    const sg = btn('song', `${svgOf(TVPIC)}<b>오늘의 영상</b>`, () => { if (needRest(sg)) return; tone(587); tv(todayVideos(), 0, 'map'); }); sg.id = 'song'; const two = el('div', 'pair'); two.append(sg, listBtn(b)); if (tired()) two.classList.add('rest');
    hero.append(el('h1', '', '오늘의 게임'), g, two);
  }
  const land = el('div', 'land'); $('map').replaceChildren(hero, land); drawLand(land, b, step);
}
const HOUSE = `<path d="M-46 -4L0 -46 46 -4z" fill="${C.O}" stroke="${C.O}" stroke-width="8" stroke-linejoin="round"/><rect x="-36" y="-4" width="72" height="48" rx="10" fill="${C.M}"/><path d="M-12 44V22a12 12 0 0124 0v22z" fill="${INK}"/>`;
// 묶음은 마을 한 줄, 차시는 디딤돌, 복습은 다리. 모든 줄은 왼쪽에서 오른쪽으로 읽는다
function drawLand(box, b, step) {
  const w = box.clientWidth, h = box.clientHeight, s = S('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` }); box.append(s); const teams = []; LESSONS.filter(l => l.b === b).forEach(l => (teams[l.team] = teams[l.team] || []).push(l));
  const rows = teams.length, rh = h / rows, most = Math.max(...teams.map(t => t.length)), cw = w / (most + .25), R = Math.min(rh * .36, cw * .43, 54), pts = [];
  teams.forEach((t, i) => { s.append(S('rect', { x: 4, y: i * rh + 5, width: w - 8, height: rh - 10, rx: Math.min(30, rh * .3), fill: '#fff', opacity: .62 })); const gap = (w - cw * 1.25) / (t.length - 1), row = t.map((l, k) => ({ l, x: cw * .625 + gap * k, y: rh * (i + .5), bridge: l.type === 'review' })); s.append(S('path', { d: `M${row[0].x} ${row[0].y}H${row[row.length - 1].x - R}`, fill: 'none', stroke: HUE[b], 'stroke-width': Math.max(6, R * .22), 'stroke-linecap': 'round', 'stroke-dasharray': '.1 ' + Math.max(13, R * .42) })); pts.push(...row); });
  // 친구의 색과 모양은 늘 같다. 지나온 곳은 그대로, 지금 자리는 크게 테두리, 앞으로 갈 곳은 옅게
  let cur = null, picked = false; pts.forEach(q => { const { l, x, y } = q, ok = doneLesson(st, l.id), now = l.id === st.pos, g = G(G()), t = l.u ? byId[l.u].label : 'e', n = numOf(t), ring = now ? `stroke="${INK}" stroke-width="7" stroke-linejoin="round"` : ''; g.dataset.id = l.id; g.setAttribute('class', 'stone');
    if (q.bridge) g.firstChild.innerHTML = `<path d="M-46 26q46 -56 92 0v14h-14q-32 -36 -64 0h-14z" fill="${HUE[b]}" ${ring}/><path d="M-24 8v-20M0 -2v-22M24 8v-20M-30 -10q30 -22 60 0" stroke="${now ? INK : HUE[b]}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    else g.firstChild.innerHTML = `<path d="${shapeOf(n)}" fill="${colorOf(n)}" ${ring}/>${pal(t, now ? 'up' : undefined).firstChild.innerHTML.replace(/^<path[^>]*>(<\/path>)?/, '')}`;
    if (!ok && !now) { if (q.bridge) g.firstChild.style.opacity = .72; else { const f = g.firstChild, tx = f.querySelector('text'), dim = S('g', { opacity: .72 }, ...[...f.childNodes].filter(z => z !== tx)); tx.setAttribute('opacity', .85); f.append(S('path', { d: shapeOf(n), fill: '#fff' }), dim, tx); } } put(g, x, y, R / 50 * (now ? 1.14 : .94)); if (now) { g.firstChild.classList.add('sway'); cur = q; } s.append(g); g.addEventListener('click', () => { again(g.firstChild, 'boing'); if (l.u) speak(snd(l.u)); else tone(523); if (picked) return; picked = true; later(750, () => startLesson(l.id)); }); });
  if (step) { const from = pts.find(q => q.l.id === step), to = cur || from; if (from && to) { const n = 3; for (let i = 0; i < n; i++) { const k = (i + 1) / (n + 1), f = G(G(S('path', { d: 'M-9 0q-7-16 0-26 8-6 14 4 4 12-2 22-6 8-12 0zM-6 12q6 6 12 0 2 14-6 14t-6-14z', fill: INK }))); const same = from === to; same ? put(f, from.x + (i - 1) * R * .5, from.y + R * .98 + (i % 2 ? 5 : 0), R / 70) : put(f, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + (i % 2 ? 6 : -6), R / 62, Math.atan2(to.y - from.y, to.x - from.x) * 57.3 + 90); f.style.opacity = 0; f.style.pointerEvents = 'none'; s.insertBefore(f, s.querySelector('.stone')); later(500 + i * 380, () => { f.style.opacity = .75; f.firstChild.classList.add('pop'); tone(SC[i + 2], .1, .07); }); } } }
}

// 놀이에 쓰는 소리: 방금 한 소리, 오늘 미션의 소리, 아직 안 했으면 오늘 할 소리
function playDay() {
  if (st.play && st.play.d === today()) return st.play; if (doneToday()) return st.day;
  const l = lesson[nextMission(st).id], units = nextUnits(), review = l.type === 'review', magic = l.b === 3; return st.play = { d: today(), units, review, magic, games: chooseGames(units, review, magic, st.lastGames) };
}
// 지도에서 아무 소리나 눌러 하기. 지금 차례인 소리면 오늘의 미션, 아니면 자유롭게 한 판(순서와 통과에는 넣지 않는다)
function startLesson(id) {
  if (locked()) return; if (id === st.pos) { if (!M || !okMission(M, st) || !M.at) M = buildMission(st, id); } else { M = store.get('free'); if (!okMission(M, st) || M.lid !== id) M = buildMission(st, id); }
  saveM(); show('play'); $('play').dataset.mode = 'mission'; run1();
}

/* ---- 오늘의 미션 ---- */
function startMission() {
  if (locked() || doneToday()) return; if (!M || !okMission(M, st)) { M = buildMission(st); saveM(); }
  show('play'); $('play').dataset.mode = 'mission'; run1();
}
function run1(intro) {
  if (M && M.at >= M.steps.length) return complete(); // 다 푼 미션은 시간이 끝났어도 먼저 적는다
  if (locked()) return; if (!M) return openMap(herePos().b); if (M.steps[M.at].a !== 'song' && page !== 'play') show('play'); $('play').dataset.mode = 'mission';
  if (!intro) saveM();
  const i = M.at, step = M.steps[i], id = M.id, mine = () => M && M.id === id && M.at === i, next = () => { if (!mine()) return; M.at++; M.cur = null; saveM(); run1(); }, before = M.steps[i - 1], first = !before || before.a !== step.a || before.q && before.q.k !== step.q.k;
  if (step.a === 'song') return songStep(step, next);
  if (step.a !== 'q') { ({ meet, merge, magic: magicE, tell })[step.a](step, next); return trail(); }
  const q = step.q, t0 = clock.now(), kept = !!M.cur; M.cur = M.cur || { tries: 0, wrong: [], miss: [] };
  ask(q, { check: !!q.check, tries: M.cur.tries, intro: first, wrong(v, miss) { if (!mine()) return; M.cur.tries++; if (!kept && M.cur.tries === 1) M.cur.ft = Math.max(1, clock.now() - t0); if (v) M.cur.wrong.push(v); if (miss) M.cur.miss.push(miss); saveM(); },
    solved(r) { if (!mine()) return; const c0 = M.cur || { tries: 0, wrong: [], miss: [] }; answered(st, M, { s: r.s !== undefined ? r.s : c0.tries ? 1 : 0, wrong: r.wrong || c0.wrong, miss: c0.miss, ft: c0.ft || 0, ms: qSeen ? Math.round(r.ms || 0) : 0, tap: r.tap ? 1 : 0 }); saveM(); const me = run; if (r.then) return r.then(() => { if (me === run) run1(); }); later(q.check ? 1300 : 2100 + (r.long || 0), () => { if (me === run) run1(); }); } });
  qSeen = true; trail();
}
let qSeen = true; // 화면이 숨겨졌던 문항의 시간은 세지 않는다
function trail() { const d = el('div', 'trail'), n = M.steps.length - 1; for (let i = 1; i <= n; i++) d.append(el('i', i < M.at ? 'ok' : i === M.at ? 'on' : '')); tools.prepend(d); }
function complete() {
  const was = M, free = isFree(), out = finish(st, M); if (free) { store.del('free'); M = store.get('mission'); if (!okMission(M, st)) M = null; } else { M = null; saveM(); } save(); store.set('backup', st); if (locked()) return;
  if (out === 'rush') { M = buildMission(st); M.sung = true; saveM(); return calmDown(); }
  const l = lesson[was.lid]; openMap(l.b, free ? undefined : l.id); tada(); later(700, () => speak(ko(free ? '다 했어요! 참 잘했어요.' : '오늘의 미션을 다 했어요!')));
}
function calmDown() { show('play'); setStage('meet'); const a = area(), me = item(pal(byId[nextUnits()[0]].label, 'calm'), W / 2, a.cy, Math.min(a.h * .56, W * .5, 300)); me.g.firstChild.classList.add('sway'); title('천천히 한 번 더 해 봐요'); later(400, () => speak(ko('천천히 한 번 더 해 봐요.'))); probe.q = null; probe.go = null; later(3400, () => run1()); }
// 미션의 첫 순서: 오늘 소리의 공식 노래 한 편. 끝나면 저절로 문제로. 오른쪽 위 단추로 언제든 건너뛸 수 있고, 영상이 안 되면 저절로 넘어간다
let skipAct = () => {}; holdGate($('skip'), () => skipAct());
function songStep(step, next) {
  if (M.sung || navigator.onLine === false) { M.sung = true; return next(); }
  show('tv'); $('tv').classList.add('solo'); const mine = run, skip = $('skip'); let begun = false, over = false; const go = () => { if (over || mine !== run) return; over = true; if (M) M.sung = true; next(); };
  skipAct = () => { tone(330); go(); }; probe.go = go; video({ id: step.id, more: () => null, onplay() { if (begun) return; begun = true; later(45000, () => { if (M) { M.sung = true; saveM(); } }); }, end: go, fail: () => later(1200, go) });
  skip.hidden = false; later(45000, () => { if (!begun) go(); }); // 시작되지 않으면 기다리지 않는다
}

/* ---- 오늘의 게임과 노래 ---- */
function startGame(k) {
  const day = playDay(); if (locked() || !day.games.includes(k)) return; show('play'); $('play').dataset.mode = 'game'; game = k; const back = () => { vids().run = 0; save(); if (game === k && !locked()) openMap(nowBook); };
  // 게임은 오늘 차시의 소리와 단어만
  const us = k === 'magic' ? day.units.filter(u => byId[u].b === 3).concat('3:ape') : day.units.filter(u => k !== 'merge' || byId[u].b === 1 || byId[u].words.some(w => w !== byId[u].pat)); games[k](us, back);
}
// 영상: 기본은 편수 제한 없음(하루 시간에는 들어간다). 부모가 켜면 이어서 3편을 본 뒤 쉬고, 놀이를 하나 하면 다시 열린다
const vids = () => { if (st.vid.d !== today()) st.vid = { d: today(), run: 0 }; return st.vid; }, tired = () => st.vrest && vids().run >= RULE.videos;
const needRest = (b) => { if (!tired()) return false; again(b, 'nod'); speak(ko('놀이를 하나 하면 영상이 다시 열려요.')); note('놀이를 하나 하면 다시 열려요', 2600); return true; };
const unitVideos = (u) => [{ id: SONGS[u][0], t: `${byId[u].pat} 노래` }, { id: SONGS[u][1], t: `${byId[u].pat} 챈트` }], todayVideos = () => st.day.units.flatMap(unitVideos), bookVideos = (b) => [...EXTRA[b].map(([id, t]) => ({ id, t })), ...book(b).flatMap(u => unitVideos(u.id))];
let tvFrom = ''; // map: 아이, parent: 부모 화면에서 튼 것 (잠금과 편수에 걸리지 않지만 시간은 센다)
function tv(list, start, from) {
  tvFrom = from; if (from === 'map' && locked()) return; show('tv'); tvFrom = from; let k = Math.max(0, start), played = false; const mine = run, leave = () => from === 'parent' ? goHome() : openMap(nowBook), vl = $('vlist');
  vl.replaceChildren(...list.map((v, i) => { const x = btn('', `<img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt=""><span></span>`, () => go(i)); x.lastChild.textContent = v.t; return x; })); vl.scrollTop = 0;
  const lit = () => { [...vl.children].forEach((x, i) => x.classList.toggle('on', i === k)); const e = vl.children[k]; if (e) vl.scrollTop = e.offsetTop - vl.offsetTop - vl.clientHeight / 3; };
  const rested = () => card('눈 쉬는 시간이에요', btn('big', '놀러 가기', leave));
  const go = (i) => { if (mine !== run) return; if (from === 'map' && (locked() || tired())) return tired() && rested(); k = i; played = false; lit(); if (yt && $('frame').querySelector('iframe') && $('frame').swap && $('frame').swap(list[k].id)) return;
    video({ id: list[k].id, more: () => { if (mine !== run || from === 'map' && (locked() || tired()) || k + 1 >= list.length) return null; k++; played = false; lit(); return list[k].id; }, onplay() { if (!played) { played = true; if (from === 'map') { vids().run++; save(); } } }, end() { if (mine !== run) return; if (from === 'map' && tired()) return rested(); leave(); } }); };
  if (start < 0) card('보고 싶은 영상을 골라요'); else go(k);
}

/* ---- 영상: 고른 영상 하나만. 멈추거나 끝나면 플레이어를 치워 추천 영상이 나오지 않는다 ---- */
// 영상 잠금(기본): 나오는 동안 화면을 눌러도 멈추지 않고, 뒤로와 건너뛰기는 2초 꾹 눌러야 된다. 부모 화면에서 끌 수 있다
let playing = false; const vlocked = () => page === 'tv' && tvFrom !== 'parent' && !st.vopen && playing;
function holdGate(b, act) { let t = 0, done = 0; const stop = () => { clearTimeout(t); t = 0; b.classList.remove('hold'); };
  b.addEventListener('pointerdown', () => { if (!vlocked()) return; stop(); b.classList.add('hold'); t = setTimeout(() => { stop(); done = Date.now(); act(); }, 2000); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop)); b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.onclick = () => { if (Date.now() - done < 800) return; if (vlocked()) return note('어른이 2초 동안 꾹 눌러 주세요', 2600); act(); }; }
let yt = null, guard, apiP; function stopVideo() { playing = false; clearInterval(guard); if (yt) { try { yt.destroy(); } catch {} yt = null; } const f = $('frame'); if (f && f.querySelector('iframe')) f.replaceChildren(); }
const warmApi = () => { if (navigator.onLine !== false) api().catch(() => {}); };
const api = () => apiP = apiP || new Promise((ok, no) => { if (window.YT && YT.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiP = null; s.remove(); no(); }; document.head.append(s); });
const card = (text, ...bs) => { stopVideo(); const q = el('div'); q.textContent = text; $('frame').replaceChildren(q, ...bs.filter(Boolean)); };
function video(o, from = 0) {
  const me = run, box = $('frame'), tok = box.tok = {}; card('노래를 가져오는 중이에요'); const live = () => me === run && box.tok === tok;
  api().then(() => { if (!live()) return; const f = document.createElement('iframe'); let id = o.id; f.title = '슈퍼 매직 파닉스 영상'; f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=1&playsinline=1&controls=0&disablekb=1&fs=0&rel=0&iv_load_policy=3&start=${Math.floor(from)}`; stopVideo(); box.replaceChildren(f);
    // 멈춰도 플레이어를 없애지 않는다: 태블릿은 새로 만든 플레이어가 저절로 재생되는 것을 막는다. 덮개로 추천 영상만 가리고, 그래도 안 되면 영상을 직접 누르게 한다
    let begun = false, bufT = 0; const st0 = () => { try { return pl.getPlayerState(); } catch { return -1; } }, bare = () => { box.querySelectorAll('.cover0,.tap0,.shield').forEach(x => x.remove()); playing = false; }, hint = () => { bare(); note('영상을 한 번 눌러 주세요', 5000); box.append(el('div', 'tap0', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><path d="M39 28l34 22-34 22z"/></svg>')); }; // tap0 은 보이기만 한다: 손가락은 그대로 영상에 닿는다
    const cover = (text, label, act) => { bare(); const q = el('div', 'cover0'), t = el('div'); t.textContent = text; q.append(t, btn('big', label, act)); box.append(q); };
    const again0 = () => { try { pl.playVideo(); } catch {} setTimeout(() => { if (!live() || yt !== pl) return; if (![1, 3].includes(st0())) hint(); }, 1500); };
    box.swap = (n) => { if (!live() || !yt) return false; id = n; begun = false; from = 0; bare(); try { yt.loadVideoById(n); } catch { return false; } setTimeout(() => { if (live() && id === n && !begun && st0() !== 3) hint(); }, 3500); return true; }; // 같은 플레이어로 다음 영상: 한 번 누른 뒤에는 계속 이어진다
    const pl = yt = new YT.Player(f, { events: { onReady() { if (yt !== pl || !live()) return; try { pl.playVideo(); } catch {} setTimeout(() => { if (live() && yt === pl && !begun && st0() !== 3) hint(); }, 3500); }, onStateChange(ev) { if (yt !== pl || !live()) return; clearTimeout(bufT); if (ev.data === 1) { bare(); begun = playing = true; if (tvFrom !== 'parent' && !st.vopen) box.append(el('div', 'shield')); $('note').hidden = true; if (o.onplay) o.onplay(); }
      const end = () => { const n = o.more(); if (n) { id = n; begun = false; from = 0; pl.loadVideoById(n); } else { stopVideo(); o.end(); } }; if (ev.data === 0) return end();
      if (ev.data === 3) bufT = setTimeout(() => { if (live() && yt === pl && st0() === 3) cover('영상이 느려요', '다시 틀기', () => video({ ...o, id }, pl.getCurrentTime() || from)); }, 15000);
      if (ev.data === 2) { const t = pl.getCurrentTime() || 0, D = pl.getDuration(); if (begun && D && t > D - 1.5) return end(); if (!begun || t < from + 1.5) return setTimeout(() => { if (live() && yt === pl && st0() === 2) hint(); }, 300); setTimeout(() => { if (live() && yt === pl && st0() === 2) cover('잠깐 멈췄어요', '이어 보기', again0); }, 250); } }, onError() { if (yt === pl) { card('이 영상은 지금 볼 수 없어요'); if (o.fail) o.fail(); } } } });
    guard = setInterval(() => { try { const v = pl.getVideoData().video_id; if (v && v !== id) pl.loadVideoById(id); } catch {} }, 700);
  }).catch(() => { if (!live()) return; if (o.fail) { card('노래는 다음에 들어요'); return o.fail(); } card('인터넷을 확인해 주세요', btn('big', '다시', () => video(o, from))); });
}

/* ---- 시간: 화면에 떠 있는 동안만 센다. 부모 화면과 잠금 화면은 세지 않는다 ---- */
const note = (t, ms = 4000) => { const n = $('note'); n.innerHTML = `${svgOf(friend('', 2, 'calm').innerHTML)}<b></b>`; n.lastChild.textContent = t; n.hidden = false; clearTimeout(warnT); warnT = setTimeout(() => { n.hidden = true; }, ms); };
const counting = () => ['home', 'map', 'play', 'tv'].includes(page) && document.visibilityState === 'visible' && !$('home').dataset.intro;
let lastT = 0, dayNow = today();
function tick() {
  seeDay(); const t = clock.now(), dt = lastT ? Math.max(0, Math.min(2.5, (t - lastT) / 1000)) : 0; lastT = t;
  if (today() !== dayNow) { dayNow = today(); if (M && page !== 'play' && page !== 'tv') { M = null; saveM(); } if (['home', 'map', 'lock'].includes(page)) return goHome(); }
  if (!counting()) return; Time.tick(dt); if (page === 'play' && !game && M) { M.sec += dt; if (Math.floor(M.sec) % 5 === 0) saveM(); }
  const left = Time.left(st), T0 = Time.now(), lim = Time.allowed(st);
  if (left <= RULE.warn && left > 0 && T0.warned !== lim) { T0.warned = lim; Time.save(); note('조금 뒤에 쉬어요', 6000); if (page === 'home' || page === 'map') speak(ko('조금 있으면 쉬는 시간이에요.')); }
  // 다 되면 하던 문항이나 놀이만 마치고(최대 1분) 잠근다. 지도에서는 바로
  if (left <= 0 && (page === 'home' || page === 'map' || left <= -RULE.grace)) locked();
}
function locked() { if (!Time.over(st) || page === 'tv' && tvFrom === 'parent') return false; if (page !== 'lock') { M ? saveM() : 0; showLock(); } return true; }
function showLock() { show('lock'); $('lock').replaceChildren(el('div', 'moon', svgOf(`<path d="${SHAPES[0]}" fill="${C.V}"/>${faceStr('calm', 0, -4, .8)}`)), el('h1', '', '오늘은 여기까지'), el('p', '', '내일 또 만나요'), btn('mom', '부모님', () => gate(() => openParent()))); $('lock').firstChild.firstChild.classList.add('sway'); speak(ko('오늘은 여기까지! 내일 또 만나요.')); }

/* ---- 부모 암호 ---- */
function keypad(head, sub, onFour, ...more) {
  show('pin'); let v = ''; const dots = el('div', 'dots'), draw = () => { dots.replaceChildren(...[0, 1, 2, 3].map(i => el('i', i < v.length ? 'on' : ''))); }, keys = el('div', 'keys'), h = el('h1', '', head), p0 = el('p', '', sub); draw();
  const press = (k) => { if (k === '지움') v = v.slice(0, -1); else if (v.length < 4) v += k; draw(); if (v.length === 4) { const w = v; v = ''; setTimeout(() => { if (page !== 'pin' || pinned !== press) return; draw(); const msg = onFour(w); if (msg) p0.textContent = msg; }, 160); } }; pinned = press;
  [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '지움'].forEach(k => keys.append(k === '' ? el('span') : btn(k === '지움' ? 'del' : '', String(k), () => press(String(k))))); $('pin').replaceChildren(el('div', 'pad')); $('pin').firstChild.append(h, p0, dots, keys, ...more);
}
const back = () => btn('text', '돌아가기', () => goHome());
function newPin(next, skip) { keypad('부모님 암호 정하기', '시간을 추가할 때 쓸 숫자 4개를 눌러 주세요', (a) => { keypad('한 번 더 눌러 주세요', '같은 숫자 4개', (b) => { if (a !== b) { newPin(next, skip); $('pin').querySelector('p').textContent = '두 번이 달라요. 처음부터 다시 정해 주세요'; return ''; } st.pin = a; st.intro = true; save(); next(); }, ...(skip ? [skip()] : [back()])); }, ...(skip ? [skip()] : [back()])); }
const HAN = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], hanNum = (n) => [...String(n)].map((d, i) => +d ? (d === '1' && i < 3 ? '' : HAN[d]) + ['천', '백', '십', ''][i] : '').join('');
// 세 번 틀리면 1분, 그다음 세 번부터는 5분 쉰다. 저장하므로 새로 고침해도 남는다
const waitLeft = () => { const g = st.guard, w = g.until - clock.now(); if (w > 300000) { g.until = clock.now() + 300000; save(); return 300; } return Math.max(0, Math.ceil(w / 1000)); };
function missed() { const g = st.guard; g.n++; tone(220); if (g.n >= 3) { g.until = clock.now() + (g.more ? 300000 : 60000); g.more = true; g.n = 0; } save(); }
const passed = () => { st.guard = { n: 0, until: 0, more: false }; save(); };
function waiting(again0) { const left = waitLeft(); if (!left) return false; show('pin'); pinned = null; const box = el('div', 'pad wait'), p0 = el('p'), draw = () => { p0.textContent = `${Math.floor(waitLeft() / 60)}분 ${waitLeft() % 60}초 뒤에 다시 할 수 있어요`; }; box.append(el('h1', '', '잠깐 쉬었다 해요'), p0, back()); $('pin').replaceChildren(box); draw(); const turnOn = () => later(1000, () => { if (!waitLeft()) return again0(); draw(); turnOn(); }); turnOn(); return true; }
function gate(next) { if (!st.pin) return adult(() => newPin(next)); if (waiting(() => gate(next))) return; keypad('부모님 암호', '숫자 4개를 눌러 주세요', (v) => { if (v === st.pin) { passed(); return next(); } missed(); if (waiting(() => gate(next))) return; return '암호가 달라요'; }, btn('text', '암호를 잊었어요', () => adult(() => newPin(next))), back()); }
function adult(next, sub = '') { if (waiting(() => adult(next))) return; const n = rnd(2112, 9899); keypad('어른 확인', `${sub}글로 쓴 수를 숫자로 눌러 주세요: ${hanNum(n)}`, (v) => { if (+v === n) { passed(); return next(); } missed(); adult(next, '숫자가 달라요. '); }, back()); }

/* ---- 부모 화면 ---- */
const nameOf = (l) => !l ? '모두 마침' : l.type === 'review' ? `${l.b}권 ${l.v || '묶음 ' + (l.team + 1)}${l.v ? ' 마을' : ''} 복습` : l.type === 'magic' ? '3권 매직 e 만나기' : `${l.b}권 ${byId[l.u].key}`;
const OUT = { free: '골라서 하기', check: '확인 놀이', pass: '통과', soft: '임시 통과', easy: '다음은 쉬운 판', normal: '쉬운 판 마침', again: '한 번 더', detour: '앞 소리로 다지기', cut: '내일 이어서', more: '아는 소리 복습', side: '다지기', main: '연습', catch: '밀린 복습', rest: '아는 소리로 쉬기' };
function openParent() {
  show('parent'); const box = el('div', 'sheet'), sec = (h, ...k) => { const s = el('section', '', `<h2>${h}</h2>`); s.append(...k.filter(Boolean)); box.append(s); return s; }, para = (t, c0) => { const x = el('p', c0 || ''); x.textContent = t; return x; }, redraw = () => { const y = $('parent').scrollTop; openParent(); $('parent').scrollTop = y; };
  const week = st.log.filter(x => gapDays(x.d, today()) < 7 && x.type !== 'check'), sum = (k) => week.reduce((n, x) => { const v = Array.isArray(x[k]) ? x[k] : [0, 0]; return [n[0] + num(v[0], 0), n[1] + num(v[1], 0)]; }, [0, 0]), word = ([s, n]) => n < 4 ? '아직 볼 만큼 하지 않았어요' : s / n <= .1 ? '편안해요' : s / n <= .3 ? '연습하는 중이에요' : '도움이 필요해요';
  const usedMin = Math.floor(Time.now().sec / 60), leftMin = Math.max(0, Math.ceil(Time.left(st) / 60));
  const head = el('header', '', '<h1>부모님</h1>'); head.append(btn('ok', '닫기', () => goHome())); box.append(head);
  const row = (...k) => { const r0 = el('div', 'row'); r0.append(...k); return r0; };
  sec('오늘 시간', para(`${usedMin}분 썼고 ${leftMin}분 남았어요. 하루 ${st.limit}분이에요.`), row(btn('', '+10분', () => { Time.more(st, 10); redraw(); }), btn('', '+20분', () => { Time.more(st, 20); redraw(); }), btn('', '오늘은 끝', () => { Time.stop(st); redraw(); })), row(btn('', '하루 5분 줄이기', () => { st.limit = Math.max(5, st.limit - 5); save(); redraw(); }), btn('', '하루 5분 늘리기', () => { st.limit = Math.min(120, st.limit + 5); save(); redraw(); })));
  const al = st.alert && gapDays(st.alert.d, today()) < 7 ? para(`${nameOf(lesson[st.alert.id])}에서 여러 번 막혔어요. 며칠은 아는 소리로 쉬어 가요.`, 'hot') : null, m = nextMission(st), pos = lesson[st.pos], after = pos && LESSONS.find(l => l.i > pos.i && !doneLesson(st, l.id));
  sec('지금 위치', para(`지금 ${nameOf(pos)}${after ? `, 그다음은 ${nameOf(after)}` : ''}.`), m.type === 'rest' ? para('5권까지 모두 마쳤어요. 미션은 복습으로 이어져요.') : null, al);
  if (topDay > dayOf(clock.now())) sec('기기 날짜', para(`기기 날짜가 앱이 마지막으로 본 날(${topDay})보다 앞이에요. 기기 날짜가 맞다면 아래를 눌러 주세요.`), row(btn('', '기기 날짜로 맞추기', () => { topDay = ''; seeDay(); M = null; saveM(); save(); redraw(); })));
  sec('난이도', row(...[['쉬움', false], ['보통', true]].map(([t, h]) => btn(st.hard === h ? 'on' : '', t, () => { st.hard = h; save(); store.del('free'); M = null; saveM(); redraw(); }))), para(st.hard ? '글자를 하나씩 태우고, 보기 셋에서 고르고, 문장 빈칸을 채워요.' : '오늘 소리 한 칸만 채우고, 보기 둘에서 골라요. 문장은 듣고 따라 말해요.', 'dim'));
  sec('영상', row(...[1, 2, 3, 4, 5].map(b => btn('', `${b}권 영상`, () => tv(bookVideos(b), -1, 'parent')))), row(btn('', st.vrest ? '이어서 3편 보면 쉬기' : '영상 편수 제한 없음', () => { st.vrest = !st.vrest; save(); redraw(); }), btn('', st.vopen ? '영상 잠금 꺼짐' : '영상 잠금 켜짐', () => { st.vopen = !st.vopen; save(); redraw(); })), para(st.vopen ? '아이가 영상을 눌러 멈추거나 나갈 수 있어요.' : '영상이 나오는 동안 아이가 눌러도 멈추지 않아요. 나가기와 건너뛰기는 2초 동안 꾹 눌러 주세요.', 'dim'), para(!st.vrest ? '아이가 책을 누르면 언제든 영상 목록을 열 수 있어요. 영상도 하루 시간에 들어가요.' : '아이는 3편을 이어 보면 쉬고, 놀이를 하나 하면 다시 볼 수 있어요. 영상도 하루 시간에 들어가요.', 'dim'));
  const mv = el('select'); LESSONS.forEach(l => { const o = el('option'); o.value = l.id; o.textContent = nameOf(l); if (l.id === st.pos) o.selected = true; mv.append(o); }); mv.setAttribute('aria-label', '옮길 위치'); let sure = false; const go = btn('', '여기로 옮기기', () => { if (!sure) { sure = true; go.textContent = '앞은 지나온 길, 여기부터 다시. 옮길까요?'; return; } moveTo(st, mv.value); M = null; saveM(); save(); redraw(); }); mv.onchange = () => { sure = false; go.textContent = '여기로 옮기기'; }; sec('위치 옮기기', row(mv, go), doneToday() ? para('오늘 미션은 끝났어요. 옮긴 곳은 내일부터 시작해요.', 'dim') : null);
  const conf = {}; week.forEach(x => arr(x.conf).filter(Array.isArray).forEach(([a, b]) => { const k = [a, b].map(String).sort().join(', '); conf[k] = (conf[k] || 0) + 1; })); const cf = Object.keys(conf).filter(k => conf[k] > 1).sort((a, b) => conf[b] - conf[a]).slice(0, 2);
  sec('이번 주 모습', para(`소리 듣기: ${word(sum('S'))}`), para(`소리 나누기: ${word(sum('T'))}`), para(`글자 보고 읽기: ${word(sum('R'))}`), cf.length ? para(`헷갈린 것: ${cf.join(' / ')}`) : null, para(speedWord()), week.reduce((n, x) => n + num(x.tap, 0), 0) ? para('글자를 눌러 소리를 들으며 읽었어요. 좋은 방법이에요.') : null);
  const weak = [...new Set([...st.side.filter(x => x.id !== 'bridge' && lesson[x.id].u).map(x => lesson[x.id].u), ...Object.keys(st.rev).filter(u => st.rev[u].k === 'soft' || st.rev[u].f > 0)])].slice(0, 3); const homeTip = (u) => { const w = byId[u].b === 1 ? byId[u].words[0] : (lesson[UNIT_OF[u]].read || byId[u].words)[0]; return byId[u].b === 1 ? `${w} 그림을 보며 첫소리 ${byId[u].key}를 천천히 말해 보세요.` : `${w}를 쓰고 ${chunks(w, u).join(', ')}를 이어 말해 보세요.`; };
  sec('더 만날 소리', para(weak.length ? weak.map(u => byId[u].key).join(', ') : '지금은 없어요.'), ...Object.keys(st.vow).slice(0, 2).map(k => { const [a, b] = k.split('-'); return para(`${a}와 ${b}를 헷갈려요.`); }), weak.length ? para('집에서 한 가지: ' + homeTip(weak[0])) : null, (() => { const s = LESSONS.filter(l => st.L[l.id] && st.L[l.id].st === 'soft').map(nameOf); return s.length ? para(`임시 통과해서 복습을 더 자주 하는 곳: ${s.join(', ')}`) : null; })());
  const nb = week.reduce((n, x) => n + num(x.nb, 0), 0), nn = week.reduce((n, x) => n + num(x.nn, 0), 0), nw = week.reduce((n, x) => n + num(x.nw, 0), 0); sec('책 단어와 새 단어', para(nw < 3 ? '새 단어를 조금 더 만난 뒤에 보여 드릴게요.' : nn / nw > .4 && nb <= 2 ? '책 단어는 잘 읽고 새 단어는 아직이에요. 모양을 외워서 맞히는 중일 수 있어요.' : nn / nw <= .2 ? '처음 보는 단어도 잘 읽어요.' : '책 단어와 새 단어를 함께 연습하고 있어요.'));
  weekly(sec);
  const logs = st.log.slice(-24).reverse(); const ul = el('div', 'log'); logs.forEach(x => ul.append(para(`${x.d.slice(5).replace('-', '월 ')}일  ${x.type === 'check' ? '확인 놀이' : x.type === 'catch' ? '밀린 복습' : x.type === 'more' ? '아는 소리 복습' : x.id === 'bridge' ? '소리 이어 듣기' : nameOf(lesson[x.id])}  ${['check', 'more', 'catch'].includes(x.type) ? '' : x.type === 'side' && x.out === 'side' ? '다지기' : OUT[x.out] || ''}${x.end === 'early' ? ' (짧게 마침)' : ''}  ${num(x.sec, 0) < 60 ? '1분 안 됨' : Math.round(num(x.sec, 0) / 60) + '분'}`))); sec('기록', logs.length ? ul : para('아직 기록이 없어요.'));
  sec('설정', row(btn('', `소리 ${st.sound ? '켜짐' : '꺼짐'}`, () => { st.sound = !st.sound; save(); if (!st.sound) hush(); redraw(); }), btn('', '암호 바꾸기', () => newPin(() => openParent()))), para('암호를 잊으면 암호 화면의 "암호를 잊었어요"를 누르고, 글로 쓴 수를 숫자로 눌러 새로 정할 수 있어요. 기록은 그대로예요.', 'dim'));
  $('parent').replaceChildren(box); $('parent').scrollTop = 0;
}
// 빠르기는 말로만. 통과에는 쓰지 않는다
function speedWord() { const l = st.log.filter(x => num(x.ms, 0) > 0).slice(-8).map(x => x.ms); if (l.length < 4) return '소문자 읽는 빠르기는 조금 더 지켜볼게요.'; const h = l.length >> 1, av = (a) => a.reduce((x, y) => x + y, 0) / a.length, a = av(l.slice(0, h)), b = av(l.slice(h)); return b < a * .9 ? '소문자 읽기가 빨라지고 있어요.' : b > 6000 ? '소문자를 아직 천천히 읽어요.' : '소문자를 꾸준한 빠르기로 읽고 있어요.'; }
// 주 1회 1분 확인: 부모가 듣는다. 통과를 막지 않는다
function weekly(sec) {
  const last = st.checks[st.checks.length - 1], p1 = (t) => { const x = el('p'); x.textContent = t; return x; }, A = ['스스로 읽음', '소리를 하나씩 읽음', '아직']; const ls = LESSONS.filter(l => l.type === 'new' && ['pass', 'soft'].includes((st.L[l.id] || {}).st)).slice(-5);
  if (!ls.length) return sec('1분 확인', p1('차시를 하나 지나면 여기서 읽는 소리를 들어 볼 수 있어요.')); const age = last ? gapDays(last.d, today()) : 99;
  if (age < 7) return sec('1분 확인', p1(`지난 확인: ${last.w.filter(Array.isArray).map(([w, v]) => `${w} ${A[v] || ''}`).join(', ')}`), p1('다음 확인은 일주일 뒤에 열려요.'));
  const box = el('div', 'week'), bw = mix(ls.flatMap(l => l.read)).slice(0, 3), nw = mix([...new Set(ls.flatMap(l => l.neu))]).slice(0, 2), ws = [...bw, ...nw], ans = {}; ws.forEach(w => { const r0 = el('div', 'one', `<b>${w}</b>`); A.forEach((t, v) => { const x = btn('', t, () => { ans[w] = v; [...r0.querySelectorAll('button')].forEach(q => q.classList.toggle('on', q === x)); if (Object.keys(ans).length === ws.length) { fin.disabled = false; } }); r0.append(x); }); box.append(r0); }); const fin = btn('ok', '적어 두기', () => { st.checks.push({ d: today(), w: ws.map(w => [w, ans[w]]) }); st.checks = st.checks.slice(-20); save(); openParent(); }); fin.disabled = true; box.append(fin); sec('1분 확인 (일주일에 한 번)', p1('단어를 보여 주고 아이가 읽는 소리를 들어 보세요.'), box);
}

/* ---- 시작 ---- */
holdGate($('close'), () => { tone(330); if (page === 'map' || page === 'tv' && tvFrom === 'parent') goHome(); else { if (M) saveM(); openMap(page === 'play' && !game && !isFree() ? herePos().b : nowBook); } });
$('gear').onclick = () => gate(() => openParent());
let rt; const redraw = () => { if (page === 'play') { if (Math.abs(innerWidth - W) < 40 && Math.abs(innerHeight - H) < 90) return; if (game) { const k = game; startGame(k); } else if (M) run1(true); } else if (page === 'map') openMap(nowBook); };
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(redraw, 220); });
document.addEventListener('visibilitychange', () => { lastT = 0; if (document.visibilityState !== 'visible') { qSeen = false; hush(); Time.save(); if (M) saveM(); } else tick(); }); addEventListener('pagehide', () => { Time.save(); if (M) saveM(); });
['contextmenu', 'gesturestart', 'dblclick'].forEach(n => document.addEventListener(n, v => v.preventDefault())); if (synth) synth.getVoices();
setInterval(tick, 1000);
function boot() { M = store.get('mission'); if (!okMission(M, st)) { M = null; saveM(); } if (st.day && st.day.d === today() && st.day.games.length < 1) st.day.games = chooseGames(st.day.units, st.day.review, st.day.magic); save(); if (!st.intro && !Time.over(st)) { const skip = () => btn('text', '나중에 정하기', () => { st.intro = true; save(); goHome(); }); return newPin(() => goHome(), skip); } goHome(); }
boot();
window.SF = { st, clock, Time, store, LESSONS, lesson, UNITS, byId, READ, NEU, ART, MAGIC, TABLE, SAME, RULE, WORDS, LISTEN, SENT, KO, BASE, VMATE, XTRA, AVOID, SONGS, EXTRA, probe, heard, core: { nextMission, buildMission, buildLesson, buildReview, buildMagic, finish, answered, moveTo, dueList, clean, contains, chunks, bits, okMission, rushed, oneStep, family, teamUnits, today, colorOf, shapeOf, numOf, resetTop: () => { topDay = ''; seeDay(); }, topDay: () => topDay, feedQ, readQ, ways, buildQ, swapQ, tilesOf, tileSnd, wordBits, FORM, schedule, rec0, plus, gapDays, sameSnd, vowelOf, learned, chooseGames }, ui: { goHome, openMap, startMission, startLesson, playDay, startGame, tv, todayVideos, bookVideos, tired, openParent, showLock, tick, run1, items: () => items, page: () => page, M: () => M, setM: (x) => { M = x; saveM(); }, game: () => game, save, clean, gate, ask, games, load } };
