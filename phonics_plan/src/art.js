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
  pencil: `<g transform="rotate(35)">${r(-10, -48, 20, 68, 5, 'B') + p('M-10 20h20L0 44z', 'M') + dot(0, 40, 3.5) + r(-10, -48, 20, 12, 5, 'P')}</g>`,
  snake,
};
const art = (w) => { const g = G(); g.innerHTML = ART[w] || ART[w.toLowerCase()]; return G(g); };

