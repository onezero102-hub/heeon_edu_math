/* 그림: 색, 얼굴, 글자 친구, 단어 그림. 모두 직접 그린 SVG */
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a, pick = (a) => a[rnd(0, a.length - 1)];
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (t, c, h) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const btn = (c, h, f) => { const b = el('button', c, h); b.onclick = f; return b; };
const INK = '#434870';
const C = { O: '#F2814F', P: '#EC7690', C: '#5DBBD0', N: '#5A62AC', M: '#F6DDB3', Y: '#F6CB57', G: '#55AD7C', R: '#F2ACC7', V: '#A78DDA', B: '#6293E0', K: INK, W: '#fff', S: '#C3CADB', T: '#B98460', D: '#8C6248', L: '#BFE3EE', E: '#E0574C', Z: '#DDE4F3' };
const S = (t, at = {}, ...k) => { const e = document.createElementNS(NS, t); for (const n in at) e.setAttribute(n, at[n]); k.flat().forEach(x => x && e.append(x)); return e; };
const G = (...k) => S('g', {}, ...k);
const T = (x, y, s, size, fill = INK) => { const t = S('text', { x, y: y + size * .355, 'font-size': size, fill }); t.textContent = s; return t; };
const put = (g, x, y, s = 1, r = 0) => { g.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; return g; };
const again = (e, c) => { e.classList.remove(c); void e.getBoundingClientRect(); e.classList.add(c); };
const LN = `fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`, dot = (x, y, r, f = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const FACES = {
  calm: `<path d="M-42 -8q15 18 30 0M12 -8q15 18 30 0M-34 20q34 30 68 0" ${LN}/>`,
  look: `<g class="lid">${dot(-24, -6, 19, '#fff') + dot(24, -6, 19, '#fff') + dot(-16, -3, 9) + dot(32, -3, 9)}</g><path d="M-16 26q16 14 32 0" ${LN}/>`,
  up: `<g class="lid">${dot(-23, -8, 20, '#fff') + dot(23, -8, 20, '#fff') + dot(-20, -16, 9) + dot(26, -16, 9)}</g><path d="M-26 20q26 34 52 0z" fill="${INK}"/>`,
  grin: `<g class="lid">${dot(-28, -14, 7) + dot(28, -14, 7)}</g><path d="M-40 6q40 52 80 0z" fill="${INK}"/><path d="M-13 6h26v10q-13 6-26 0z" fill="#fff"/>`,
  wink: `<g class="lid">${dot(24, -8, 18, '#fff') + dot(27, -6, 9)}</g><path d="M-42 -4q15 -18 30 0M-26 22q28 22 52 -3" ${LN}/>`,
  yum: `<path d="M-42 -10q15 -18 30 0M12 -10q15 -18 30 0" ${LN}/><path d="M-32 10q32 50 64 0z" fill="${INK}"/><ellipse cx="6" cy="28" rx="14" ry="8" fill="#FF7E9D"/>`,
  lazy: `<g class="lid"><path d="M-44 -10h36a18 18 0 01-36 0zM8 -10h36a18 18 0 01-36 0z" fill="#fff"/>${dot(-26, -4, 7) + dot(26, -4, 7)}</g><path d="M-47 -10h42M5 -10h42M-14 26h28" ${LN}/>`
};
const KINDS = Object.keys(FACES);
const faceStr = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" pointer-events="none">${FACES[k]}</g>`;
const SHAPES = ['M-50 0a50 50 0 11100 0 50 50 0 11-100 0', 'M-48 50V-2a48 48 0 0196 0v52z', 'M-30-50h60a18 18 0 0118 18v64a18 18 0 01-18 18h-60a18 18 0 01-18-18v-64a18 18 0 0118-18z', 'M-49-30q6-24 25-14Q0-62 24-44q19-10 25 14v54q0 26-49 26t-49-26z'];
const FC = [C.O, C.Y, C.G, C.C, C.V, C.P, C.B, C.R];
const shapeOf = (n) => SHAPES[(n + Math.floor(n / 8)) % 4], colorOf = (n) => FC[n % 8];
const friend = (label, n, kind) => { const g = G(); g.innerHTML = `<path d="${shapeOf(n)}" fill="${colorOf(n)}"/>${faceStr(kind || KINDS[n % KINDS.length], 0, -21, .43)}<text y="${/[gjpqy]/.test(label) ? 32 : 37}" font-size="${label.length > 3 ? 30 : label.length > 2 ? 36 : 42}" fill="${INK}" text-anchor="middle" font-weight="900" letter-spacing="-2">${label}</text>`; return G(g); };

/* ===== 단어 그림: 이모지 없이 전부 같은 그림체. (0,0) 중심, 폭 100 ===== */
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[f]}"/>`, e = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${C[f]}"/>`;
const r = (x, y, w, h, q, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${C[f]}"/>`, p = (d, f) => `<path d="${d}" fill="${C[f]}"/>`;
const l = (d, f, w = 6) => `<path d="${d}" fill="none" stroke="${C[f]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (k, x = 0, y = 0, s = .42) => faceStr(k, x, y, s);
const tri = (d, f) => p(d, f);
const cup = (f) => r(24, -14, 26, 32, 13, f) + r(31, -7, 12, 18, 6, 'W') + p('M-36 -30h68v48a24 24 0 01-24 24h-20a24 24 0 01-24-24z', f);
const digit = (n, f, q) => r(-42, -42, 84, 84, 26, f) + `<text y="26" font-size="72" font-weight="900" fill="${INK}" text-anchor="middle">${n}</text>`;
const wheel = (x, y, q = 11) => c(x, y, q, 'K') + c(x, y, q * .4, 'W');
const sun = Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})">${r(-5, -50, 10, 18, 5, 'O')}</g>`).join('') + c(0, 0, 31, 'Y') + F('grin', 0, 0, .4);
const box = p('M-40 -14h80v52a6 6 0 01-6 6h-68a6 6 0 01-6-6z', 'T') + p('M-40 -14l-10-18h42l8 18zM40 -14l10-18H8L0 -14z', 'M') + F('look', 0, 14, .4);
const lip = p('M-46 0q18-30 34-24 8 4 12 6 4-2 12-6 16-6 34 24-20 32-46 32T-46 0z', 'P') + l('M-40 0q20 6 40 2 20 4 40-2', 'K', 5);
const bug = l('M-30 0h-16M30 0h16M-26 22l-14 10M26 22l14 10M-10 -36l-8-12M10 -36l8-12', 'K', 5) + c(0, -24, 18, 'K') + c(0, 8, 34, 'P') + l('M0 -24v64', 'K', 4) + dot(-15, 2, 6) + dot(15, 2, 6) + dot(-13, 24, 5) + dot(13, 24, 5) + dot(-7, -28, 3.5, '#fff') + dot(7, -28, 3.5, '#fff');
const drop = (f, k) => p('M0 -48q38 44 38 60a38 36 0 01-76 0q0-16 38-60z', f) + F(k, 0, 14, .4), tap = r(-40, -26, 62, 22, 8, 'S') + p('M4 -26h22a18 18 0 0118 18V8H26V-4H4z', 'S') + r(-14, -44, 10, 20, 4, 'K') + r(-28, -48, 38, 10, 5, 'K') + p('M35 16q11 14 11 20a11 11 0 01-22 0q0-6 11-20z', 'C');
const tree = r(-8, 14, 16, 34, 5, 'D') + c(-20, 0, 22, 'G') + c(20, 0, 22, 'G') + c(0, -20, 27, 'G') + F('calm', 0, -8, .36), egg = e(0, 4, 34, 42, 'M') + F('look', 0, 6, .4), snake = l('M-38 34q20 14 32 0T22 20 14 -8 24 -34', 'G', 18) + c(26, -34, 15, 'G') + dot(22, -38, 3.5) + dot(32, -38, 3.5) + l('M38 -28l10 4', 'P', 4);
const ART = {
  apple: l('M2 -30q2-12 10-16', 'D', 6) + p('M10 -36q12-14 28-8-8 16-28 8z', 'G') + p('M0 -26q-14-8-28 0-20 14-10 44 10 26 26 26 8 0 12-4 4 4 12 4 16 0 26-26 10-30-10-44-14-8-28 0z', 'P') + F('grin', 0, 4, .4),
  ant: l('M-20 14l-10 20M0 16v20M20 14l10 20M34 -14l6-18M42 -12l10-14', 'K', 5) + c(-28, 4, 19, 'K') + c(4, 6, 13, 'K') + c(32, -2, 18, 'K') + dot(28, -4, 5, '#fff') + dot(39, -4, 5, '#fff'),
  bag: l('M-18 -24q0-22 18-22t18 22', 'D', 8) + r(-38, -26, 76, 68, 18, 'O') + r(-24, 12, 48, 22, 8, 'Y') + F('calm', 0, -6, .32),
  bus: r(-48, -32, 96, 60, 14, 'Y') + r(-40, -24, 22, 22, 5, 'L') + r(-12, -24, 22, 22, 5, 'L') + r(16, -24, 26, 22, 5, 'L') + r(-48, 8, 96, 7, 0, 'O') + wheel(-26, 30) + wheel(26, 30),
  fan: p('M0 40L-46 -8Q0 -54 46 -8z', 'P') + l('M0 38L-24 -20M0 38V-30M0 38L24 -20', 'W', 4) + c(0, 38, 6, 'K'),
  gift: r(-38, -14, 76, 54, 8, 'C') + r(-43, -24, 86, 18, 6, 'B') + r(-7, -24, 14, 64, 0, 'Y') + l('M0 -26q-26-2-20-16t20 16q26-2 20-16t-20 16', 'Y', 7),
  hat: e(0, 22, 48, 13, 'V') + p('M-28 22v-32q0-22 28-22t28 22v32z', 'V') + r(-28, 6, 56, 12, 0, 'Y'),
  igloo: p('M-46 34v-8a46 46 0 0192 0v8z', 'L') + l('M-42 10h84M-28 -10h56M-12 -20v10M14 -10v20M-26 10v24M28 10v24', 'W', 4) + p('M-15 34V22a15 15 0 0130 0v12z', 'N'),
  jug: r(20, -20, 28, 42, 14, 'V') + r(28, -11, 12, 24, 6, 'W') + p('M-34 -40h56q-6 14 0 26 14 14 14 32 0 24-40 24t-38-24q0-18 12-32 4-12-4-26z', 'V') + F('wink', -4, 14, .36),
  lip,
  lamp: p('M-24 -42h48l16 42h-80z', 'Y') + r(-5, 0, 10, 34, 0, 'D') + r(-24, 32, 48, 10, 5, 'D') + F('look', 0, -18, .3),
  nut: p('M-32 -6h64q0 48-32 50-32-2-32-50z', 'T') + r(-38, -22, 76, 20, 10, 'D') + l('M0 -22v-14', 'D', 7) + F('wink', 0, 14, .32),
  octopus: p('M-34 6v-10a34 36 0 0168 0v10q10 6 10 24-8 6-14-6-2 16-12 16-4-4-6-14-4 14-10 14t-10-14q-2 14-10 14-8-6-10-18-8 12-16 6 0-14 10-22z', 'V') + F('up', 0, -6, .4),
  popcorn: [[-20, -24], [0, -34], [20, -24], [-8, -16], [12, -14]].map(([x, y]) => c(x, y, 14, 'M')).join('') + p('M-34 -14h68l-9 56h-50z', 'P') + p('M-15 -14h10l2 56h-9zM10 -14h10l-6 56h-7z', 'W'),
  robot: l('M0 -34v-12', 'K', 5) + c(0, -46, 6, 'O') + r(-38, -34, 76, 66, 14, 'S') + r(-28, -22, 56, 34, 8, 'N') + dot(-12, -6, 6, C.Y) + dot(12, -6, 6, C.Y) + r(-16, 18, 32, 7, 3, 'K'),
  sun,
  tap,
  tent: p('M0 -40L48 36h-96z', 'O') + p('M0 -14L18 36h-36z', 'K') + l('M0 -40v-8', 'D', 5),
  umbrella: l('M0 -8v40q0 12 12 10', 'D', 6) + p('M-46 0a46 44 0 0192 0q-10-9-20 0-10-9-26 0-16-9-26 0-10-9-20 0z', 'V'),
  van: p('M-48 26v-44q0-10 10-10h50q8 0 12 6l16 24q8 2 8 10v14z', 'C') + p('M12 -18h6l14 20H12z', 'W') + r(-38, -18, 40, 18, 5, 'W') + wheel(-24, 28) + wheel(26, 28),
  volcano: p('M-16 -20h32l32 60h-96z', 'D') + p('M-16 -20h32l8 14-10 10-8-10-8 14-10-12-10 0z', 'O') + c(-8, -36, 9, 'O') + c(10, -40, 7, 'Y') + F('look', 0, 20, .32),
  water: drop('C', 'grin'),
  watermelon: p('M-48 -14h96q-4 50-48 50T-48 -14z', 'G') + p('M-40 -14h80q-6 40-40 40T-40 -14z', 'P') + dot(-18, -2, 4) + dot(0, 6, 4) + dot(18, -2, 4),
  box,
  six: digit(6, 'C'),
  zipper: r(-30, -44, 60, 88, 10, 'B') + l('M0 -40v80', 'Y', 9) + `<path d="M0 -40v80" stroke="${INK}" stroke-width="9" stroke-dasharray="3 5"/>` + r(-9, -8, 18, 24, 6, 'O'),
  cap: p('M-38 14v-8a34 34 0 0168 0v8z', 'B') + p('M-10 14h52q12 2 8 12h-60z', 'N') + c(-4, -28, 5, 'N'),
  pen: `<g transform="rotate(35)">${r(-9, -26, 18, 48, 4, 'B') + p('M-8 22h16l-4 16h-8z', 'S') + dot(0, 41, 4) + r(-11, -50, 22, 32, 8, 'N') + r(5, -44, 6, 34, 3, 'Y')}</g>` + l('M-42 40q8-10 16 0t12 0', 'B', 5),
  pencil: `<g transform="rotate(35)">${r(-10, -48, 20, 68, 5, 'B') + p('M-10 20h20L0 44z', 'M') + dot(0, 40, 3.5) + r(-10, -48, 20, 12, 5, 'P')}</g>`,
  pot: r(-50, -8, 100, 12, 6, 'K') + r(-36, -16, 72, 54, 14, 'O') + r(-40, -24, 80, 10, 5, 'K') + c(0, -30, 6, 'K') + F('calm', 0, 12, .34),
  tub: c(-24, -20, 11, 'L') + c(-6, -26, 14, 'L') + c(14, -19, 10, 'L') + l('M38 -10v-24q0-10-10-10t-10 8', 'S', 8) + p('M-42 -4h84q-2 40-30 40h-24q-28 0-30-40z', 'C') + r(-50, -12, 100, 13, 6, 'N') + l('M-20 38v7M20 38v7', 'K', 8) + F('grin', 0, 14, .3),
  cake: r(-42, -6, 84, 46, 10, 'M') + p('M-42 6v-8q0-12 12-12h60q12 0 12 12v8q-10 12-20 0-10 12-22 0-10 12-22 0-10 12-20 0z', 'P') + r(-4, -34, 8, 22, 3, 'C') + p('M0 -50q8 10 0 16-8-6 0-16z', 'O') + F('yum', 0, 24, .24),
  lake: p('M-20 -8L2 -44l22 36z', 'G') + p('M6 -8l18-24 18 24z', 'G') + e(0, 14, 48, 24, 'C') + l('M-26 10q8-6 16 0t16 0M-2 24q8-6 16 0', 'W', 4),
  bike: l('M-28 18L-10 -14h28L-4 18h-24M-4 18L-14 -22M28 18L14 -26h10', 'P', 6) + l('M-22 -24h16', 'K', 6) + `<g fill="none" stroke="${INK}" stroke-width="6"><circle cx="-28" cy="18" r="17"/><circle cx="28" cy="18" r="17"/></g>`,
  nine: digit(9, 'O'),
  pine: r(-7, 28, 14, 18, 3, 'D') + p('M0 -48l26 34h-12l20 24h-12l18 22h-80l18-22h-12l20-24h-12z', 'G') + F('look', 0, 6, .28),
  five: digit(5, 'G'),
  hive: r(-22, -44, 44, 18, 9, 'Y') + r(-34, -28, 68, 20, 10, 'Y') + r(-42, -10, 84, 22, 11, 'Y') + r(-34, 10, 68, 20, 10, 'Y') + r(-22, 28, 44, 16, 8, 'Y') + c(0, 2, 11, 'K') + l('M-28 -9h56M-36 11h72', 'O', 3),
  block: r(-44, 0, 42, 42, 8, 'O') + r(2, 0, 42, 42, 8, 'C') + r(-21, -44, 42, 42, 8, 'Y') + F('grin', 0, -22, .26),
  clock: c(0, 0, 42, 'C') + c(0, 0, 33, 'W') + l('M0 0v-20M0 0h14', 'K', 6) + l('M-10 16q10 8 20 0', 'K', 4),
  globe: c(0, -6, 34, 'C') + p('M-20 -24q14-12 24-2 0 12-12 14-10 8-12-12zM8 0q14-6 18 4-4 16-14 16-10-10-4-20z', 'G') + l('M-38 14q16 24 44 20 28-4 34-34', 'D', 6) + r(-20, 38, 40, 9, 4, 'D'),
  crane: r(-6, -40, 12, 82, 2, 'Y') + r(-34, -42, 82, 10, 3, 'Y') + l('M38 -34v28', 'K', 4) + r(28, -6, 20, 18, 3, 'P') + r(-24, 36, 48, 10, 4, 'K') + r(-36, -36, 14, 16, 3, 'K'),
  drum: r(-36, -12, 72, 46, 8, 'P') + e(0, -12, 36, 13, 'W') + l('M-34 0l17 32L0 4l17 28L34 0', 'Y', 4) + l('M-10 -14l-26-28M10 -14l26-28', 'T', 6),
  dress: p('M-16 -44l6 12h20l6-12 8 4-6 32 26 48q-44 18-88 0l26-48-6-32z', 'P') + r(-18, -12, 36, 9, 3, 'Y'),
  grass: p('M-46 40q2-44-10-60 24 14 24 44 0-50 2-64 14 22 14 58 4-40 16-62 4 34 0 62 8-34 30-44-14 24-6 66z', 'G'),
  grill: l('M-22 20l-8 26M22 20l8 26', 'K', 6) + p('M-44 -4h88q-4 30-44 30T-44 -4z', 'K') + r(-26, -18, 52, 12, 6, 'O') + l('M-18 -28q-6-8 0-16M4 -28q-6-8 0-16M24 -28q-6-8 0-16', 'S', 5),
  truck: r(-50, -30, 60, 54, 6, 'G') + p('M12 -12h20l16 20v16H12z', 'O') + p('M19 -5h10l9 12H19z', 'W') + wheel(-30, 28) + wheel(30, 28),
  stick: l('M-30 38L28 -38M0 0l24 4', 'D', 11),
  swing: l('M-36 44L-24 -42h48L36 44', 'P', 7) + l('M-13 -40v56M13 -40v56', 'K', 4) + r(-20, 14, 40, 9, 4, 'Y'),
  Swiss: r(-42, -42, 84, 84, 14, 'P') + r(-9, -28, 18, 56, 2, 'W') + r(-28, -9, 56, 18, 2, 'W'),
  snake,
  rain: p('M-40 4a18 18 0 014-34 26 26 0 0150-6 22 22 0 0122 40z', 'S') + l('M-24 18l-4 12M0 18l-4 12M24 18l-4 12M-12 34l-3 9M12 34l-3 9', 'B', 6) + F('lazy', 0, -12, .3),
  train: r(-44, -34, 36, 60, 6, 'P') + r(-36, -26, 20, 20, 4, 'W') + r(-10, -10, 52, 36, 10, 'P') + r(18, -30, 14, 22, 3, 'K') + wheel(-28, 32) + wheel(4, 32) + wheel(30, 32) + dot(18, 4, 4) + dot(32, 4, 4),
  tree,
  boat: l('M-2 -44v52', 'D', 6) + p('M4 -40l34 42H4z', 'Z') + p('M-8 -30L-34 2h26z', 'Y') + p('M-46 10h92l-16 28h-60z', 'P') + F('grin', 0, 22, .24),
  snow: [0, 60, 120].map(a => `<g transform="rotate(${a})">${l('M0 -44v88M-10 -34l10 10 10-10M-10 34l10-10 10 10', 'B', 7)}</g>`).join(''),
  ship: r(-20, -20, 48, 24, 4, 'Z') + r(-6, -42, 12, 22, 2, 'O') + r(12, -38, 12, 18, 2, 'O') + p('M-48 4h96l-14 34h-68z', 'N') + dot(-20, 18, 5, '#fff') + dot(0, 18, 5, '#fff') + dot(20, 18, 5, '#fff'),
  shape: c(-20, -18, 20, 'P') + r(4, -38, 38, 38, 6, 'C') + p('M0 4l24 38h-48z', 'Y'),
  trash: p('M-32 -22h64l-8 66h-48z', 'S') + r(-38, -34, 76, 12, 5, 'K') + r(-10, -44, 20, 12, 4, 'K') + F('lazy', 0, 8, .34),
  pin: p('M-16 -44h32v10l-6 4v16l12 12h-44l12-12v-16l-6-4z', 'P') + l('M0 -2v44', 'S', 6),
  kit: r(-42, -16, 84, 54, 10, 'P') + l('M-16 -16v-10q0-8 8-8h16q8 0 8 8v10', 'K', 7) + r(-6, -2, 12, 28, 2, 'W') + r(-14, 6, 28, 12, 2, 'W'),
  cube: p('M0 -44l38 20v44L0 42l-38-22v-44z', 'V') + p('M0 -44l38 20L0 -4l-38-20z', 'R') + l('M0 -4v44', 'K', 3)
};
const art = (w) => { const g = G(); g.innerHTML = ART[w] || ART[w.toLowerCase()]; return G(g); };

