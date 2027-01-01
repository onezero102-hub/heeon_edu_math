/* 소리와 무대: 낱소리 녹음, 기기 음성, 끌고 누르는 친구들 */
const st = load(); Time.load(); { const d = store.get('top'); topDay = isDay(d) ? d : ''; } const seeDay = () => { const d = dayOf(clock.now()); if (d > topDay) { topDay = d; store.set('top', d); } }; seeDay(); const save = () => store.set('state', st);
let ac, turn = 0, src; const bufs = {}, synth = window.speechSynthesis;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; };
const buffer = (id) => { const i = SOUND.map[id]; return bufs[i] = bufs[i] || audio().decodeAudioData(Uint8Array.from(atob(SOUND.data[i]), z => z.charCodeAt(0)).buffer); };
const tone = (f, d = .13, v = .11, at = 0) => { if (!st.sound) return; try { const a = audio(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); } catch {} };
const SC = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], tada = () => [0, 2, 4, 5, 7].forEach((n, i) => tone(SC[n], .2, .1, i * .09)), ding = () => { tone(660); tone(880, .13, .11, .08); };
let recEnd = null; // 녹음 중이면 멈추는 함수
const hush = () => { turn++; if (recEnd) recEnd(); if (synth) synth.cancel(); if (src) { try { src.stop(); } catch {} src = null; } };
/* 아이 목소리 녹음: 화면을 떠나면 사라진다. 저장하지도 보내지도 않는다 */
const canRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), sess = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
function record(cb) { // 말이 끝나면(1.8초 조용하면) 저절로, 길어도 9초에 멈춘다
  hush(); let dead = false, stream = null, mr = null, iv = 0; const parts = [], off = () => { clearInterval(iv); if (stream) stream.getTracks().forEach(t => t.stop()); sess('playback'); }, stop = () => { if (mr && mr.state !== 'inactive') mr.stop(); };
  const kill = recEnd = () => { dead = true; if (recEnd === kill) recEnd = null; try { stop(); } catch {} off(); }; sess('play-and-record'); const a = audio();
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then((s) => { stream = s; if (dead) return off(); mr = new MediaRecorder(s); mr.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
    mr.onstop = () => { if (recEnd === kill) recEnd = null; off(); if (dead) return; new Blob(parts, { type: mr.mimeType || 'audio/mp4' }).arrayBuffer().then(b => audio().decodeAudioData(b)).then(b => { if (!dead) cb.done(b); }, () => { if (!dead) cb.done(null); }); };
    mr.start(); cb.start(); const an = a.createAnalyser(); an.fftSize = 1024; a.createMediaStreamSource(s).connect(an); const d = new Uint8Array(an.fftSize), t0 = Date.now(); let loud = 0;
    iv = setInterval(() => { an.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); cb.level(m / 128); const t = Date.now(); if (m > 9) loud = t; if (loud && t - loud > 1800 || !loud && t - t0 > 7000 || t - t0 > 9000) { clearInterval(iv); stop(); } }, 90);
  }).catch((e) => { const was = dead; kill(); if (!was) cb.fail(e); }); return { stop };
}
function replay(b, then) { // 작은 목소리는 키워서
  hush(); const a = audio(), d = b.getChannelData(0); let m = .05; for (let i = 0; i < d.length; i += 8) m = Math.max(m, Math.abs(d[i])); const g = a.createGain(), n = src = a.createBufferSource(), me = turn; g.gain.value = Math.min(6, .9 / m); n.buffer = b; n.connect(g).connect(a.destination); n.onended = () => { if (me === turn && then) then(); }; n.start();
}
const voice = (ko) => { const vs = synth.getVoices(), names = ko ? ['Yuna', '유나', 'Google 한국의'] : ['Samantha', 'Ava', 'Google US English']; return names.map(n => vs.find(v => v.name.startsWith(n))).find(Boolean) || vs.find(v => v.lang.replace('_', '-') === (ko ? 'ko-KR' : 'en-US')); };
const ko = (t) => ({ ko: t }), snd = (id) => ({ id }), rest = (ms) => ({ wait: ms });
const heard = []; // 검사용: 방금 낸 소리들
// snd('2:am') → 녹음, 'ham' → 영어, ko('다시 볼까?') → 한국어. 한 덩어리는 한 언어
function speak(...seq) {
  hush(); const list = seq.flat().filter(Boolean); heard.push(...list); heard.splice(0, heard.length - 40); if (!st.sound) return; const me = turn;
  const next = (i) => { if (me !== turn || i >= list.length) return; const q = list[i]; let went = false; const go = () => { if (!went) { went = true; next(i + 1); } };
    if (q.wait) return void setTimeout(go, q.wait);
    if (q.id) return void Promise.resolve().then(() => buffer(q.id)).then(b => { if (me !== turn) return; src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.onended = go; src.start(); setTimeout(go, b.duration * 1000 + 600); }).catch(go);
    if (!synth) return go(); const t = new SpeechSynthesisUtterance(q.ko || q); t.lang = q.ko ? 'ko-KR' : 'en-US'; t.rate = q.ko ? .95 : .8; t.pitch = 1.1; const v = voice(q.ko); if (v) t.voice = v; t.onend = t.onerror = go; synth.speak(t); };
  next(0);
}
// 글자 덩어리를 녹음된 소리로: am → am, tr → tr, ane → ai + n, ock → o + k
const soundCache = {};
function bits(t) {
  if (soundCache[t]) return soundCache[t]; const whole = (k) => k.length === 1 ? byId['1:' + k] : UNITS.find(u => u.b > 1 && u.key === k); let out = [];
  if (whole(t)) out = [snd(whole(t).id)]; else { const m = t.match(/^(.*?)([aou])([^aeiou])e(s?)$/), m2 = !m && t.match(/^(.*?)i([^aeiou])e$/);
    if (m) out = [...(m[1] ? bits(m[1]) : []), snd({ a: '5:ai', o: '5:oa', u: '5:ue' }[m[2]]), ...bits(m[3]), ...(m[4] ? bits('s') : [])]; else if (m2) out = [...(m2[1] ? bits(m2[1]) : []), 'i' + m2[2] + 'e'];
    else for (let i = 0; i < t.length;) { const two = t.slice(i, i + 2), d = { ck: '1:k', ss: '1:s', ll: '1:l' }[two], w = two.length === 2 && UNITS.find(u => u.b > 3 && u.pat === two && (u.key[0] !== '-')); if (d) { out.push(snd(d)); i += 2; } else if (w) { out.push(snd(w.id)); i += 2; } else { if (byId['1:' + t[i]]) out.push(snd('1:' + t[i])); i++; } } }
  return soundCache[t] = out;
}
const partsOf = (w, u) => chunks(w, u).flatMap(bits);

/* ---- 무대 ---- */
const stage = $('stage'), cap = $('cap'), tools = $('tools'); let W = 0, H = 0, run = 0, items = [], held = null, on = {}, stir = () => {};
const later = (ms, f) => { const me = run; setTimeout(() => me === run && f(), ms); };
const title = (t = '') => { cap.textContent = t; };
const pt = (v) => { const q = stage.getBoundingClientRect(); return [v.clientX - q.left, v.clientY - q.top]; };
// 친구 하나: {g, x, y, r | hw,hh, s, drop(), tap()}
const item = (g, x, y, z, o = {}) => { const it = Object.assign({ g, x, y, hx: x, hy: y, s: z / 100, z, r: z * .56 }, o); g.classList.add('mv'); put(g, x, y, it.s); stage.append(g); items.push(it); return it; };
const move = (it, x, y, s = it.s) => { it.x = x; it.y = y; it.s = s; put(it.g, x, y, s); }, home = (it) => move(it, it.hx, it.hy), gone = (it) => { items = items.filter(q => q !== it); it.g.remove(); };
const inside = (q, x, y) => q.hw ? Math.abs(q.x - x) < q.hw && Math.abs(q.y - y) < q.hh : Math.hypot(q.x - x, q.y - y) < q.r;
const hit = (x, y) => items.filter(q => !q.off && inside(q, x, y)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
stage.addEventListener('pointerdown', (v) => { v.preventDefault(); if (held || v.isPrimary === false) return; stir(); const [x, y] = pt(v); try { stage.setPointerCapture(v.pointerId); } catch {} if (on.down) return on.down(x, y); const it = hit(x, y); if (!it) return; if (it.drop) { held = { it, dx: it.x - x, dy: it.y - y, far: 0 }; it.g.classList.remove('mv'); stage.append(it.g); if (it.lift) it.lift(); } else if (it.tap) it.tap(); });
stage.addEventListener('pointermove', (v) => { if (v.isPrimary === false) return; const [x, y] = pt(v); if (on.move) return on.move(x, y); if (!held) return; const { it, dx, dy } = held; held.far = Math.max(held.far, Math.hypot(x + dx - it.hx, y + dy - it.hy)); move(it, x + dx, y + dy); });
['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, (v) => { if (v.isPrimary === false) return; if (on.up) return on.up(); if (!held) return; const { it, far } = held; held = null; it.g.classList.add('mv'); if (!items.includes(it) || it.off) return; if (far < 12 && it.tap) { home(it); return it.tap(); } if (n === 'pointercancel') return home(it); it.drop(); }));
const near = (a, b, k = 1) => Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * k;
const buzz = (it, c0 = 'boing') => again(it.g.firstChild, c0);
function party() { tada(); for (let i = 0; i < 22; i++) { const g = G(S('path', { d: pick(SHAPES), fill: pick([C.Y, C.O, C.C]) })); g.style.pointerEvents = 'none'; const x = rnd(0, W), z = rnd(12, 24) / 100; put(g, x, -40, z, rnd(0, 360)); g.style.transition = `transform ${rnd(14, 26) / 10}s cubic-bezier(.3,.2,.6,1)`; stage.append(g); void g.getBoundingClientRect(); put(g, x + rnd(-90, 90), H + 60, z, rnd(360, 900)); setTimeout(() => g.remove(), 2800); } }
const scenery = () => { const g = G(), h = H * .74; g.innerHTML = `<path d="M0 ${h + 40}Q${W * .25} ${h - 50} ${W * .55} ${h + 20}T${W} ${h - 10}V${H}H0z" fill="#fff" opacity=".4"/><path d="M0 ${h + 90}Q${W * .35} ${h + 30} ${W * .65} ${h + 90}T${W} ${h + 60}V${H}H0z" fill="#fff" opacity=".4"/>`; g.style.pointerEvents = 'none'; return g; };
const area = () => { const low = H < 500, top = low ? 62 : W <= 560 ? 124 : Math.max(96, H * .12), bot = H - (low ? 62 : 100); return { top, bot, h: bot - top, cy: (top + bot) / 2 }; };
const BG = { merge: '#FEF3EB', magic: '#F4F0FB', meet: '#FFFAEA', hear: '#EEF8FA', feed: '#EDF7F0', train: '#EFF3FC', read: '#FFFAEA', new: '#FEF3EB', first: '#FFFAEA', blend: '#EEF8FA', build: '#EFF3FC', swap: '#EFF3FC', sent: '#FDF7EA', story: '#FDF7EA', choir: '#FFFAEA', draw: '#FDF1F4' };
// 같은 글자 친구는 어디서나 같은 색과 모양. 글자가 곧 이름표다
const numOf = (t) => { const u = t.length === 1 ? byId['1:' + t] : UNITS.find(x => x.b > 1 && x.pat === t); return u ? u.n : [...t].reduce((s, k) => s * 7 + k.charCodeAt(0), 3) % 32; };
const pal = (t, kind) => friend(t, numOf(t), kind), label = (id, kind) => pal(byId[id].label, kind);
const setStage = (bg) => { run++; hush(); items = []; held = null; on = {}; stir = () => {}; W = innerWidth; H = innerHeight; $('play').style.setProperty('--c', BG[bg]); stage.replaceChildren(scenery()); document.querySelectorAll('#play .rec, #play .line').forEach(e => e.remove()); tools.replaceChildren(); title(''); };
const still = (g, x, y, s) => { g.style.pointerEvents = 'none'; stage.append(put(g, x, y, s / 100)); return g; };
const EAR = () => G(G(S('circle', { r: 50, fill: '#fff' }), S('path', { d: 'M-26 -10v20h13l19 16v-52l-19 16zM16 -14q12 14 0 28M27 -24q20 24 0 48', fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
const textW = (t) => { if (!t) return 0; // 글자 크기 1일 때의 폭. 화면에 그려 재고, 못 재면 어림한다
  const e0 = T(0, 0, t, 100); e0.style.visibility = 'hidden'; stage.append(e0); let n = 0; try { n = e0.getComputedTextLength() / 100; } catch {} e0.remove(); if (n > 0) return n - .045 * t.length; // 자간 -.045em 은 잰 값에 들어 있지 않다
  for (const k of t) n += 'mw'.includes(k) ? .86 : 'ijl'.includes(k) ? .29 : 'frt'.includes(k) ? .4 : .57; return n;
};

// 단어 하나를 소리로 나누기 (매직 e 는 묶음 녹음을 쓴다)
const wordBits = (w) => { const r0 = UNITS.find(u => u.b === 3 && w.endsWith(u.pat)); return r0 ? [...bits(w.slice(0, -3)), snd(r0.id)] : /[aeiou][^aeiou]es?$/.test(w) ? bits(w) : tilesOf(w).flatMap(bits); };
const tileSounds = (w, tiles) => tiles.some((_, i) => isSilent(tiles, i)) || /[aiou][^aeiou]e$/.test(w) ? wordBits(w) : tiles.flatMap(bits);

/* ---- 문장 줄과 장면 ---- */
function sentLine(x, top, height, gap) { // 무대 위 글줄. 단어를 누르면 그 단어만 읽는다
  document.querySelectorAll('#play .line').forEach(e => e.remove()); const box = el('div', 'line', '<b></b><small></small>'), b = box.firstChild; box.style.cssText = `top:${top}px;height:${height}px`; box.spans = [];
  const word = (w, blank) => { const e = el('span', blank ? 'gap' : 'w'); e.textContent = blank ? '' : w; e.word = w; e.addEventListener('pointerdown', (v) => { v.stopPropagation(); v.preventDefault(); if (e.classList.contains('gap')) return; box.touched = true; speak(e.word.replace(/[^A-Za-z]/g, '')); box.spans.forEach(q => q.classList.toggle('lit', q === e)); later(900, () => e.classList.remove('lit')); }); box.spans.push(e); return e; };
  let i = 0; x.t.split(' ').forEach((w) => { if (i++) b.append(' '); const bare = w.replace(/[^A-Za-z]/g, ''), here = gap && !box.gap && bare === x.blank && x.t.split(' ').slice(0, i - 1).join(' ').length === x.cut[0].trim().length; const e = word(w, here); if (here) { box.gap = e; e.tail = w.slice(bare.length); b.append(e); if (e.tail) { const t = el('i'); t.textContent = e.tail; b.append(t); } } else b.append(e); });
  $('play').append(box); box.ko = () => { box.lastChild.textContent = x.ko; }; box.fill = () => { const g = box.gap; g.className = 'w mine'; g.textContent = x.blank; }; return box;
}
// 천천히 읽으며 읽는 단어를 짚는다. 기기가 단어 신호를 주면 따르고, 없으면 글자 수로 시간을 나눈다
function readAloud(box, text, then, rate = .62) {
  hush(); const me = run, sp = box.spans, ws = text.split(' '), len = ws.map(w => (230 + 62 * w.replace(/[^A-Za-z]/g, '').length + (/[.!?,]$/.test(w) ? 240 : 0)) * .62 / rate), all = len.reduce((a, b) => a + b, 0); let over = false, begun = false, sync = false; heard.push(text);
  const lit = (i) => sp.forEach((e, k) => e.classList.toggle('lit', k === i)), end = () => { if (over || me !== run) return; over = true; lit(-1); then(); };
  const go = () => { if (begun || me !== run) return; begun = true; let t = 0; len.forEach((d, i) => { later(t, () => { if (!over && !sync) lit(i); }); t += d; }); };
  if (!st.sound || !synth) { go(); return later(all + 500, end); }
  const mine = turn, u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate; u.pitch = 1.1; const v = voice(); if (v) u.voice = v; u.onstart = go; u.onboundary = (e) => { if (e.name && e.name !== 'word' || me !== run || over) return; sync = true; lit(text.slice(0, e.charIndex + 1).split(' ').length - 1); }; u.onend = () => { if (mine === turn) later(250, end); }; u.onerror = () => later(600, end); synth.speak(u); later(900, go); later(all * 1.9 + 3500, end);
}
// 장면: a b 나란히, a>b 위에, a<b 안에, a*6 여섯 개. apart 면 모두 떼어 놓고 answer 에 고리를 두른다
// IN: 넣을 자리 x y, 크기, 앞면이 시작되는 높이(앞면이 넣은 것을 가린다) / TOP: 물건이 놓이는 높이 (그림 좌표)
const IN = { tub: [0, -18, .56, -12], box: [0, -22, .62, -14], cup: [0, -26, .56, -14], jam: [0, -42, .5, -38], trash: [0, -40, .5, -34], keg: [0, -42, .56, -36], nest: [0, -16, .5, 6], hole: [0, -6, .52, 14], pit: [0, 12, .42], pan: [-14, 0, .46], dish: [0, 0, .4], glass: [0, 6, .5], log: [28, 2, .36], igloo: [0, 22, .34], tent: [0, 20, .36] };
const TOP = { rug: 6, mat: 4, bed: 6, log: -14, tray: 8, plate: -4, dish: 4, boat: 12, ship: -16, train: -8, truck: -28, plane: -10, stone: -10, cake: -2, grass: 10, grill: -14, pine: -20, tree: -20, line: 22, tap: -46, pot: -12, leg: 12, feet: 0, lip: 2, beach: 34, cap: -24, nose: -24, chin: 8, map: -30, block: -40, crane: -40, pole: -48, cape: -6, tub: -14, box: -14 };
const many = (t) => { const [w, n] = t.split('*'); if (!n) return art(w); const per = n > 5 ? Math.ceil(n / (n > 8 ? 3 : 2)) : 3, rows = Math.ceil(n / per), k = Math.min(1 / per, 1 / rows) * 1.08; let h = ''; for (let i = 0; i < n; i++) { const y = Math.floor(i / per), m = Math.min(per, n - y * per); h += `<g transform="translate(${((i % per) - (m - 1) / 2) * 106 * k} ${(y - (rows - 1) / 2) * 106 * k}) scale(${k})">${ART[w]}</g>`; } const g = G(); g.innerHTML = h; return G(g); };
const barePan = () => { const g = G(); g.innerHTML = ART._pan; return G(g); };
let clipN = 0; const frontOf = (w, y) => { const g = G(), id = 'fr' + ++clipN; g.innerHTML = `<clipPath id="${id}"><rect x="-70" y="${y}" width="140" height="130"/></clipPath><g clip-path="url(#${id})">${ART[w]}</g>`; const o = G(g); o.style.pointerEvents = 'none'; return o; };
function scene(list, cy, h, answer) {
  const parts = answer ? [...new Set(list.flatMap(t => t.split(/[<>]/)))] : list, z = Math.min(W / (parts.length + .3) * .9, h, 300), out = [], add = (w, x, y, q, g) => { const it = item(g || many(w), x, y, q, { tap() { buzz(it); speak(w.split('*')[0]); } }); out.push(it); return it; };
  parts.forEach((t, i) => { const x = W / 2 + (i - (parts.length - 1) / 2) * z * 1.14, [a, b] = t.split(/[<>]/), k = z * .84 / 100;
    if (!b) { if (t === answer) stage.append(S('circle', { cx: x, cy, r: z * .56, fill: '#fff', stroke: C.S, 'stroke-width': 4, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round' })); return add(t, x, cy, z * (answer && t !== answer ? .8 : .86)); }
    if (t.includes('>')) { const by = cy + z * .22, s = .64, it = (add(b, x, by, k * 100), add(a, x, by, k * 100 * s)), bb = it.g.firstChild.getBBox(), top = TOP[b] === undefined ? -32 : TOP[b]; it.y = it.hy = by + (top - (bb.y + bb.height) * s) * k; it.g.classList.remove('mv'); put(it.g, x, it.y, it.s); void it.g.getBoundingClientRect(); it.g.classList.add('mv'); return; }
    const [ix, iy, s, fy] = IN[b] || [0, 0, .5], by = cy + (iy < -10 ? z * .14 : 0); add(b, x, by, k * 100, b === 'pan' ? barePan() : null); add(a, x + ix * k, by + iy * k, k * 100 * s); if (fy !== undefined) add(b, x, by, k * 100, frontOf(b, fy)).tap = () => {}; }); return out;
}
