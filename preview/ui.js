/* 톡톡 수 놀이: 홈 → 놀이 지도 → 5문제 한 판 → 메달 */
(() => {
  'use strict';
  const TT = window.TT;
  const $ = (id) => document.getElementById(id);
  const ROUND = 5;

  // [id, view, 버튼 선택자, 지도 아이콘 글자, 이름]
  const L = (view, sel, icon, name, type = 'quiz') => ({ id: view + ':' + sel.split('=')[1], view, sel, icon, name, type });
  const WORLDS = {
    num: { name: '수 놀이', trails: [
      { name: '더하기·빼기', levels: [
        L('add', 'add=5', '5', '5까지'), L('add', 'add=10', '10', '10 짝꿍'),
        L('add', 'add=sub10', '−10', '10 빼기'), L('add', 'add=20', '20', '받아올림'),
        L('add', 'add=sub20', '−20', '받아내림'), L('add', 'add=100', '100', '100 만들기'),
        L('add', 'add=sub100', '−00', '두 자리 빼기'), L('add', 'add=1000', '1000', '1,000 짝꿍')
      ] },
      { name: '구구단·나누기', levels: [
        ...[2, 5, 3, 4, 6, 7, 8, 9].map(n => L('mul', 'dan=' + n, '×' + n, n + '단')),
        L('mul', 'dan=0', '×?', '모두 섞기'), L('mul', 'dan=div', '÷', '똑같이 나누기')
      ] }
    ] },
    geo: { name: '도형 놀이', trails: [
      { name: '칠교·규칙', levels: [
        L('pat', 'ptm=shape', 'pattern', '모양 규칙'), L('tangram', 'tg=square', 'square', '네모 칠교', 'tangram'),
        L('tangram', 'tg=triangle', 'triangle', '큰 산 칠교', 'tangram'), L('pat', 'ptm=num', '2 4', '뛰어 세기'),
        L('tangram', 'tg=boat', 'boat', '요트 칠교', 'tangram'), L('tangram', 'tg=para', 'para', '기운 네모 칠교', 'tangram'),
        L('tangram', 'tg=free', 'star', '마음대로 칠교', 'see')
      ] },
      { name: '입체도형', levels: [
        ['cube', '정육면체'], ['cuboid', '직육면체'], ['prism', '삼각기둥'], ['pyramid', '사각뿔'],
        ['cylinder', '원기둥'], ['cone', '원뿔'], ['sphere', '구']
      ].map(([k, n]) => L('solid', 'solid=' + k, k, n, 'see')) }
    ] },
    life: { name: '생활 수학', trails: [
      { name: '생활 수학', levels: [
        L('clock', 'ck=hour', 'clock', '몇 시'), L('clock', 'ck=half', 'clock6', '몇 시 반'),
        L('unit', 'un=ruler', 'cm', '길이 재기'), L('unit', 'un=money', '원', '돈 세기'),
        L('frac', 'fr=pie', 'pie', '피자 분수'), L('frac', 'fr=bar', 'bar', '막대 분수'),
        L('clock', 'ck=five', 'clock5', '5분씩 읽기')
      ] }
    ] }
  };
  const ALL = [];
  Object.entries(WORLDS).forEach(([w, W]) => W.trails.forEach((t, ti) => t.levels.forEach(l => ALL.push(Object.assign(l, { world: w, trail: ti })))));
  const byId = (id) => ALL.find(l => l.id === id);

  const clock = (x, y) => `<circle cx="20" cy="20" r="15"/><path d="M20 20V10M20 20L${x} ${y}"/>`;
  const ICONS = {
    pattern: '<circle class="f" cx="6" cy="20" r="3.5"/><path class="f" d="M20 16l4 7h-8z"/><circle class="f" cx="34" cy="20" r="3.5"/>',
    square: '<path d="M7 7h26v26H7zM7 7l26 26M33 7L7 33"/>', triangle: '<path d="M20 7l16 26H4zM20 7v26"/>',
    boat: '<path d="M21 5v20h12zM17 10v15H8zM5 29h30l-6 7H11z"/>', para: '<path d="M12 11h25l-9 18H3z"/>',
    star: '<path class="f" d="M20 4l5 10.5 11.5 1.5-8.4 8 2.1 11.4L20 30l-10.2 5.4 2.1-11.4-8.4-8L15 14.500z"/>',
    cube: '<path d="M20 5l13 7v15l-13 8-13-8V12zM7 12l13 8 13-8M20 20v15"/>', cuboid: '<path d="M4 16l8-7h24v15l-8 7H4zM4 16h24v15M28 16l8-7"/>',
    prism: '<path d="M4 31l9-19 9 19zM13 12l14-4 9 19-14 4"/>', pyramid: '<path d="M20 5L5 28l17 7 13-10zM20 5l2 30"/>',
    cylinder: '<ellipse cx="20" cy="10" rx="12" ry="5"/><path d="M8 10v20c0 6.500 24 6.500 24 0V10"/>',
    cone: '<path d="M8 29L20 5l12 24"/><ellipse cx="20" cy="29" rx="12" ry="5"/>', sphere: '<circle cx="20" cy="20" r="15"/><path d="M5 20c0 6 30 6 30 0"/>',
    clock: clock(27, 24), clock6: clock(20, 29), clock5: clock(29, 15),
    pie: '<circle cx="20" cy="20" r="15"/><path class="f" d="M20 20V5a15 15 0 0113 22.500z"/>', bar: '<path d="M4 12h32v16H4z"/><path class="f" d="M4 12h21v16H4z"/><path d="M14.700 12v16M25.300 12v16"/>'
  };
  const icon = (k) => ICONS[k] ? `<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">${ICONS[k]}</svg>` : `<span class="tx" data-len="${k.length}">${k}</span>`;
  const STAR = '<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l5 10.500 11.500 1.500-8.400 8 2.100 11.400L20 30l-10.200 5.400 2.100-11.400-8.400-8L15 14.500z" fill="#FFC21A" stroke="#E09A00" stroke-width="2" stroke-linejoin="round"/></svg>';
  const FLAME = '<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><path d="M21 3c2 8 12 12 12 22a13 13 0 01-26 0c0-6 4-9 6-13 2 2 3 4 3 6 4-4 6-9 5-15z" fill="#FF6A2B"/><path d="M20 21c1 4 6 5 6 10a6 6 0 01-12 0c0-4 4-6 6-10z" fill="#FFE36B"/></svg>';
  const MEDAL = ['', '#D98B4F', '#B9C4D4', '#FFC21A'];
  const MEDAL_NAME = ['', '동메달', '은메달', '금메달'];
  const medal = (m) => `<svg class="medal" viewBox="0 0 40 48" role="img" aria-label="${MEDAL_NAME[m]}"><path d="M9 1h9l5 17h-8zM31 1h-9l-5 17h8z" fill="#FF6FAE"/><circle cx="20" cy="31" r="15" fill="${MEDAL[m]}" stroke="#fff" stroke-width="3"/><path d="M20 22l2.800 5.800 6.300.8-4.600 4.300 1.200 6.300-5.700-3.100-5.700 3.100 1.200-6.300-4.600-4.300 6.300-.8z" fill="#fff"/></svg>`;

  // ---- 저장 ----
  let prog = {};
  try { prog = JSON.parse(TT.store.get('tk_lv') || '{}') || {}; } catch { prog = {}; }
  const done = (l) => !!prog[l.id];
  const award = (l, m) => { prog[l.id] = Math.max(prog[l.id] || 0, m); TT.store.set('tk_lv', JSON.stringify(prog)); };
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  function days() {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const last = TT.store.get('tk_day_last');
    return last === dayKey(new Date()) || last === dayKey(y) ? parseInt(TT.store.get('tk_day_n') || '0', 10) || 0 : 0;
  }
  function touchDay() {
    const t = dayKey(new Date());
    if (TT.store.get('tk_day_last') === t) return;
    const n = days() + 1;
    TT.store.set('tk_day_last', t); TT.store.set('tk_day_n', n);
  }

  // ---- 화면 이동 ----
  let world = 'num', trail = 0, cur = null, solved = 0, clean = 0, missed = false;
  const pills = () => { $('topPills').innerHTML = `<span class="pill">${STAR}<b>${TT.total()}</b></span>${days() ? `<span class="pill">${FLAME}<b>${days()}</b>일째</span>` : ''}`; };
  const nextLevel = () => {
    const last = byId(TT.store.get('tk_last'));
    if (last && !done(last)) return last;
    const pool = last ? WORLDS[last.world].trails[last.trail].levels : [];
    return pool.find(l => !done(l)) || ALL.find(l => !done(l)) || last || ALL[0];
  };

  function goHome() {
    cur = null;
    const n = nextLevel(), started = !!TT.store.get('tk_last');
    $('topTitle').textContent = '톡톡 수 놀이';
    $('hero').innerHTML = `${HERO}<div class="hero-text"><h1>${started ? '이어서 놀까?' : '같이 놀자!'}</h1><p>${WORLDS[n.world].name} · ${n.name}</p><button type="button" class="play-btn" id="heroPlay">시작</button></div>`;
    $('heroPlay').onclick = () => play(n);
    Object.keys(WORLDS).forEach(w => {
      const ls = ALL.filter(l => l.world === w), d = ls.filter(done).length;
      $('prog-' + w).innerHTML = `<i><u style="width:${d / ls.length * 100}%"></u></i><span>${d}/${ls.length}</span>`;
    });
    $('prog-stats').innerHTML = `<span>별 ${TT.total()}개</span>`;
    pills(); TT.openView('home');
  }

  function goMap(w, t) {
    cur = null; world = w; trail = t;
    const W = WORLDS[w];
    $('topTitle').textContent = W.name; pills();
    $('mapTabs').innerHTML = W.trails.length < 2 ? '' : W.trails.map((x, i) => `<button type="button" class="map-tab${i === t ? ' on' : ''}" aria-pressed="${i === t}">${x.name}</button>`).join('');
    [...$('mapTabs').children].forEach((b, i) => { b.onclick = () => goMap(w, i); });
    TT.openView('map', w);
    drawMap(true);
  }

  function drawMap(scroll) {
    const levels = WORLDS[world].trails[trail].levels, box = $('mapScroll'), cv = $('mapCanvas');
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const TOP = 26, END = 30;
    const cols = W < 560 ? 2 : H > W ? 3 : (levels.length > 8 ? 5 : 4), rows = Math.ceil(levels.length / cols);
    const rowH = Math.max(W < 560 ? 138 : 146, Math.min(300, (H - TOP - END) / rows)), cw = W / cols;
    const node = Math.min(126, Math.max(74, Math.min(rowH * .5, cw * .5)));
    const h = Math.max(H, rows * rowH + TOP + END), off = TOP + (h - rows * rowH - TOP - END) / 2;
    const pts = levels.map((_, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      const x = (r % 2 ? cols - 1 - c : c) * cw + cw / 2;
      return [x, off + r * rowH + rowH * .44 + (c % 2 ? 1 : -1) * rowH * (cols === 2 ? .1 : .07)];
    });
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      if (i % cols === 0) { // 줄이 바뀌는 곳은 바깥쪽으로 둥글게
        const out = ax > W / 2 ? 1 : -1, k = cw * .5 * out;
        d += ` C${ax + k},${ay} ${bx + k},${by} ${bx},${by}`;
      } else { const m = (ax + bx) / 2; d += ` C${m},${ay} ${m},${by} ${bx},${by}`; }
    }
    const here = levels.findIndex(l => !done(l));
    cv.style.height = h + 'px';
    cv.innerHTML = `<svg class="road" width="${W}" height="${h}" aria-hidden="true"><path class="r1" d="${d}"/><path class="r2" d="${d}"/></svg>`;
    levels.forEach((l, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'node' + (done(l) ? ' done' : '') + (i === here ? ' here' : '');
      b.style.cssText = `left:${pts[i][0]}px;top:${pts[i][1]}px;--n:${node}px`;
      b.innerHTML = `<span class="disc">${icon(l.icon)}${done(l) ? (l.type === 'see' ? '<i class="seen"><svg viewBox="0 0 20 20" aria-label="해 봤어요"><path d="M4 10.500l4 4 8-9"/></svg></i>' : medal(prog[l.id])) : ''}${i === here ? `<i class="buddy">${TT.MASCOT_SVGS[world]}</i>` : ''}</span><span class="nm">${l.name}</span>`;
      b.onclick = () => play(l);
      cv.appendChild(b);
    });
    if (scroll) box.scrollTop = here > 0 ? Math.max(0, pts[here][1] - H / 2) : 0;
  }

  function bar() {
    const show = cur && cur.type === 'quiz';
    $('roundBar').innerHTML = show ? Array.from({ length: ROUND }, (_, i) => `<i class="${i < solved ? 'on' : ''}"></i>`).join('') : '';
    $('roundBar').setAttribute('aria-valuenow', solved);
  }

  function play(l) {
    cur = l; world = l.world; trail = l.trail; solved = clean = 0; missed = false;
    TT.store.set('tk_last', l.id);
    $('result').hidden = true;
    $('topTitle').textContent = l.name;
    TT.openView(l.view);
    document.body.dataset.type = l.type;
    const [k, v] = l.sel.split('=');
    document.querySelector(`#view-${l.view} .chip[data-${k}="${v}"]`).click();
    if (l.type === 'see') award(l, 1);
    bar();
  }
  // 입체도형 화면 안에서 다른 도형을 골랐을 때
  document.querySelectorAll('#solidChips .chip').forEach(c => c.addEventListener('click', () => {
    const l = byId('solid:' + c.dataset.solid);
    if (!cur || cur.view !== 'solid' || cur === l) return;
    cur = l; award(l, 1); TT.store.set('tk_last', l.id); $('topTitle').textContent = l.name;
  }));

  TT.onMiss = () => { missed = true; };
  TT.onStar = () => {
    touchDay();
    if (!cur) return;
    solved++; if (!missed) clean++; missed = false; bar();
    const nb = document.querySelector('.view.active .next-btn');
    if (nb) nb.textContent = solved >= ROUND ? '메달 받기' : '다음';
  };
  document.addEventListener('click', (e) => {
    if (cur && cur.type === 'quiz' && solved >= ROUND && e.target.closest('.next-btn')) {
      e.stopImmediatePropagation(); e.preventDefault();
      finish(clean === ROUND ? 3 : clean >= 3 ? 2 : 1, clean >= 3 ? `${ROUND}문제 중 ${clean}문제를 한 번에 맞혔어요` : `${ROUND}문제를 끝까지 풀었어요`);
    }
  }, true);
  TT.onTangram = () => { const l = cur; touchDay(); setTimeout(() => { if (cur === l && l) finish(3, '일곱 조각을 모두 맞췄어요'); }, 1300); };

  function finish(m, text) {
    const l = cur, ls = WORLDS[l.world].trails[l.trail].levels, nx = ls[ls.indexOf(l) + 1];
    award(l, m);
    const el = $('result');
    el.innerHTML = `<div class="res-card" role="dialog" aria-modal="true" aria-label="놀이 결과"><div class="res-face">${TT.MASCOT_SVGS[l.world]}</div>${medal(m)}<h2>${MEDAL_NAME[m]}!</h2><p>${text}</p><div class="res-btns"><button type="button" class="sub-btn" data-a="again">한 번 더</button><button type="button" class="sub-btn" data-a="map">지도로</button>${nx ? `<button type="button" class="play-btn" data-a="next">다음: ${nx.name}</button>` : ''}</div></div>`;
    el.hidden = false;
    el.onclick = (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      el.hidden = true;
      if (b.dataset.a === 'again') play(l); else if (b.dataset.a === 'next') play(nx); else goMap(l.world, l.trail);
    };
    TT.burstConfetti(40); TT.playOk();
  }

  $('homeBtn').onclick = () => { $('result').hidden = true; cur ? goMap(world, trail) : goHome(); };
  document.querySelectorAll('.home-card').forEach(c => c.addEventListener('click', () => {
    const g = c.dataset.group;
    if (g !== 'stats') return goMap(g, Math.max(0, WORLDS[g].trails.findIndex(t => t.levels.some(l => !done(l)))));
    $('topTitle').textContent = '내 기록'; pills(); $('stDays').textContent = days(); TT.openView('stats');
  }));
  TT.onReset = () => { prog = {}; ['tk_lv', 'tk_last', 'tk_day_last', 'tk_day_n'].forEach(TT.store.del); $('stDays').textContent = 0; setTimeout(pills); };

  // 화면 크기가 바뀌면 지도·칠교판을 다시 배치
  TT.tall = () => { const r = document.querySelector('.stage'); return r.offsetHeight > r.offsetWidth; };
  let wasTall = TT.tall(), timer;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => {
    const v = document.body.dataset.view;
    if (v === 'map') drawMap();
    if (v === 'solid') TT.resizeSolidCanvas();
    if (TT.tall() !== wasTall) { wasTall = TT.tall(); TT.retray(); }
  }, 120); });

  // 언덕 뒤에서 인사하는 네 친구
  const eye = (x, y, r = 11, dx = 2) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y}" r="${r * .5}" fill="#14171F"/></g>`;
  const HERO = `<svg class="hero-art" viewBox="0 0 560 260" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <circle cx="500" cy="48" r="26" fill="#FFE84D"/><g fill="#fff"><path d="M330 62a18 18 0 0134-8 14 14 0 0120 12 11 11 0 01-2 22h-50a13 13 0 01-2-26z"/><path d="M190 40a13 13 0 0125-5 10 10 0 0114 9 8 8 0 01-1 15h-37a9.500 9.500 0 01-1-19z" opacity=".8"/></g>
    <path d="M-300 260V200Q0 230 150 196Q260 130 360 176T560 150V260z" fill="#8ADFA6"/>
    <g class="bob b1"><path d="M246 260V160c4-26 24-28 32-14 6-22 28-24 34-4 6-20 28-18 34 4 8-14 28-12 32 14v100z" fill="#FF511C" transform="translate(-20 6)"/>${eye(272, 184)}${eye(308, 184)}<path d="M272 204q18 26 36 0z" fill="#14171F"/><path d="M285 204h10v7h-10z" fill="#fff"/></g>
    <g class="bob b2"><path d="M352 260V128a40 40 0 0180 0v132z" fill="#00A859"/><path d="M352 118q40-14 80 0v12q-40-14-80 0z" fill="#fff"/>${eye(378, 150)}${eye(406, 150)}<rect x="381" y="172" width="22" height="7" rx="3.500" fill="#14171F"/></g>
    <g class="bob b3"><path d="M430 260v-52a48 48 0 0196 0v52z" fill="#F59E0B"/>${eye(462, 200)}${eye(492, 200)}<path d="M456 218q21 28 42 0q-21 9-42 0z" fill="#fff" stroke="#14171F" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M-300 260v-20Q-60 262 120 244Q230 206 350 236T560 222v38z" fill="#3CC777"/>
    <g fill="#fff"><circle cx="236" cy="240" r="4"/><circle cx="244" cy="246" r="4"/><circle cx="228" cy="246" r="4"/><circle cx="236" cy="251" r="4"/></g><circle cx="236" cy="246" r="3.500" fill="#FFC21A"/>
  </svg>`;

  goHome();
})();
