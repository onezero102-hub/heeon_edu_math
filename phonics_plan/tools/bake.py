"""그림 굽기: python3 -I bake.py <shot 실행파일> <임시 폴더>
art.js, art2.js, pics.js 의 그림을 읽어 동물과 사람에도 물건과 같은 굵기의 테두리를 두르고 src/baked.js 로 남긴다.
규칙: 앞에 그린 것 안에 들어 있는 조각(눈, 배, 볼)은 테두리 없음. 이어서 나오는 같은 색 조각은 하나로 묶어 두른다. 가는 줄은 테두리 색."""
import sys, os, subprocess, json, tempfile
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'); shot, tmp = sys.argv[1:3]
rd = lambda f: open(os.path.join(S, f), encoding='utf-8').read()
JS = r'''
const OBJ = new Set(OBJWORDS), NSV = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NSV, 'svg'); svg.setAttribute('viewBox', '-60 -60 120 120'); svg.setAttribute('width', 600); svg.setAttribute('height', 600); document.body.append(svg);
const nn = (v) => +(+v).toFixed(2);
function bake(w) {
  const root = document.createElementNS(NSV, 'g'); root.innerHTML = ART[w]; svg.replaceChildren(root); const base = root.getCTM().inverse(), leaves = [];
  const walk = (e, clip) => { for (const k of [...e.children]) { if (k.tagName === 'clipPath') continue; if (k.tagName === 'g') walk(k, clip || (k.getAttribute('clip-path') ? k : null)); else leaves.push({ e: k, clip }); } }; walk(root, null);
  const solid = [], out = []; let runPaint = null, runEls = null;
  const flush = () => { if (runEls) { out.push(runEls.map(x => x.under).join('') + runEls.map(x => x.top).join('')); runEls = null; runPaint = null; } };
  const doneClip = new Set();
  let uni = null; const uniEnd = () => { if (uni) { out.push(uni.under.join('') + uni.top.join('')); uni = null; } };
  for (const L of leaves) {
    const e = L.e, ug = (() => { let z = null; for (let q = e.parentNode; q && q !== root; q = q.parentNode) if (q.getAttribute('class') === 'u') z = q; return z; })(); if (uni && uni.g !== ug) uniEnd(); if (ug && !uni) { flush(); uni = { g: ug, under: [], top: [] }; } const m = base.multiply(e.getCTM()), sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), id = Math.abs(m.a - 1) < .001 && Math.abs(m.d - 1) < .001 && Math.abs(m.b) < .001 && Math.abs(m.c) < .001 && Math.abs(m.e) < .01 && Math.abs(m.f) < .01, tf = id ? '' : ` transform="matrix(${[m.a, m.b, m.c, m.d].map(v => +v.toFixed(4)).join(' ')} ${nn(m.e)} ${nn(m.f)})"`;
    if (L.clip) { if (doneClip.has(L.clip)) continue; doneClip.add(L.clip); const cid = L.clip.getAttribute('clip-path').slice(5, -1), cp = root.querySelector('#' + CSS.escape(cid)); const M = base.multiply(L.clip.getCTM()), t2 = `matrix(${[M.a, M.b, M.c, M.d].map(v => +v.toFixed(4)).join(' ')} ${nn(M.e)} ${nn(M.f)})`; flush(); out.push(`<g transform="${t2}">${cp.outerHTML.replace(/ xmlns="[^"]*"/g, '')}${L.clip.outerHTML.replace(/ xmlns="[^"]*"/g, '')}</g>`); continue; }
    const at = (n) => e.getAttribute(n), fill = at('fill') || '#000', stroke = at('stroke'), sw = +(at('stroke-width') || 0), len = e.getTotalLength(), N0 = 40; let inside = 0;
    for (let i = 0; i < N0; i++) { let q = e.getPointAtLength(len * i / N0).matrixTransform(m); if (solid.some(o => { const z = q.matrixTransform(o.inv); return o.fill && o.e.isPointInFill(z) || o.sw && o.e.isPointInStroke(z); })) inside++; }
    const thin = !e.closest('.o') && !at('stroke-dasharray') && stroke && fill === 'none' && sw * sc < 6.6 && !KEEP.includes(stroke), faint = +(at('opacity') || 1) < 1, bb = e.getBBox(), small = fill !== 'none' && Math.max(bb.width, bb.height) * sc < 6.5, forced = !faint && !!e.closest('.o'), detail = !forced && (faint || small || fill === C.Q || !!at('stroke-dasharray') || inside >= N0 * .9 || (stroke && fill === 'none' && sw * sc < 3.2));
    let html = e.outerHTML.replace(/ xmlns="[^"]*"/g, '').replace(/ transform="[^"]*"/, ''); const put = (h) => h.replace(/^<(\w+)/, `<$1${tf}`);
    if (thin && inside < N0 * .9) { if (!uni) flush(); html = html.replace(/stroke="[^"]*"/, `stroke="${INK}"`).replace(/stroke-width="[^"]*"/, `stroke-width="${nn(Math.max(3, Math.min(LW, sw * sc)) / sc)}"`); (uni ? uni.top : out).push(put(html)); continue; }
    if (detail) { if (!uni) flush(); (uni ? uni.top : out).push(put(html)); if (!faint && fill !== 'none') solid.push({ e, inv: m.inverse(), fill: true, sw: 0 }); continue; }
    const paint = fill + '|' + (stroke || ''); if (!uni && paint !== runPaint) { flush(); runPaint = paint; runEls = []; }
    let under = html; if (fill === 'none') under = under.replace(/stroke="[^"]*"/, `stroke="${INK}"`).replace(/stroke-width="[^"]*"/, `stroke-width="${nn(sw + LW * 2 / sc)}"`); else under = under.replace(/ stroke(-width|-linejoin|-linecap)?="[^"]*"/g, '').replace(/fill="[^"]*"/, `fill="${INK}" stroke="${INK}" stroke-width="${nn(LW * 2 / sc)}" stroke-linejoin="round"`);
    if (uni) { uni.under.push(put(under)); uni.top.push(put(html)); } else runEls.push({ under: put(under), top: put(html) }); solid.push({ e, inv: m.inverse(), fill: fill !== 'none', sw });
  }
  uniEnd(); flush(); return out.join('');
}
window.GO = () => JSON.stringify(Object.fromEntries(Object.keys(ART).map(w => [w, OBJ.has(w) ? ART[w] : bake(w)])));
'''
pics = rd('pics.js'); obj = pics[pics.index('const ART3 = {'):pics.index('/* ---------- 동물')]
import re
words = re.findall(r'^  (\w+): ', obj, re.M) + ['yellow', 'blue', 'black', 'gray', 'five', 'nine', 'ten', 'pencil']
html = '<!doctype html><meta charset=utf-8><body><script>' + rd('art.js') + rd('art2.js') + pics + "const KEEP=[C.s,C.t,C.P,C.Y,C.H,C.N,C.G,C.D,C.T,C.E,C.d,C.o,C.a,C.V,C.g];" + JS.replace('OBJWORDS', json.dumps(words)) + '</script>'
f = os.path.join(tmp, 'bake.html'); open(f, 'w', encoding='utf-8').write(html)
p = subprocess.run([shot, 'file://' + f, tmp], input='_b|600|600|.3|return GO()\n', capture_output=True, text=True).stdout
i = p.find('_b => {'); assert i >= 0, p[:600]
d = json.loads(p[i + 6:].strip().split('\n')[0]); d.pop('Swiss', None); assert all(d.values())
r = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</script', '<\\/script')
r = re.sub(r'(\d+\.\d\d)\d+', r'\1', r) if False else r
open(os.path.join(S, 'baked.js'), 'w', encoding='utf-8').write("/* tools/bake.py 가 만든 파일. 직접 고치지 말 것 (그림 원본: art.js, art2.js, pics.js) */\nconst ART = " + r + ";\nART.Swiss = ART.swiss;\n// 잘라내기 번호(@)는 꺼낼 때마다 새로: 숨은 화면의 같은 번호를 가리키면 그림이 사라진다\nlet cutId = 0; Object.keys(ART).forEach(w => { const s = ART[w]; if (s.includes('@')) Object.defineProperty(ART, w, { get() { const n = '-' + ++cutId; return s.replace(/@/g, n); }, enumerable: true }); });\n")
print(len(d), len(r))
