"""그림 모음 페이지: python3 -I gallery.py <new.html 을 만든 src 폴더> <출력 html>"""
import sys, re, json
S, out = sys.argv[1:3]; rd = lambda f: open(S + '/' + f, encoding='utf-8').read()
b = rd('baked.js'); art = json.loads(b[b.index('const ART = ') + 12:b.index(';\nART.Swiss')]); k = rd('ko.js'); k = k[k.index('`') + 1:]; ko = dict(x.split(' ', 1) for x in re.split(r'[|\n]', k[:k.index('`')]))
c = rd('curriculum.js'); c = c[c.index('const WORDS'):]; W = re.findall(r"^  (\d): '([^']*)'", c, re.M)[:5]; N = {'1': '알파벳', '2': '단모음', '3': '매직 e', '4': '이중자음', '5': '특별한 소리'}
h = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>글자 친구들 그림 모음</title><style>body{margin:0;background:#FFFAEA;color:#434870;font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}main{max-width:900px;margin:auto;padding:24px 14px 60px}h1{font-size:24px;margin:0 0 6px}h2{font-size:18px;margin:30px 0 10px}p{margin:0;line-height:1.6}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:10px}.c{background:#fff;border-radius:18px;padding:8px 6px;text-align:center;font-weight:700}.c svg{width:100%;display:block}small{display:block;font-weight:600;font-size:13px;color:#5F6696}</style><main><h1>그림 모음</h1><p>앱에 나오는 단어 그림 전체예요. 마음에 안 드는 그림은 단어 이름만 알려 주세요.</p>'
n = 0
for i in '23451':
    ws = list(dict.fromkeys(w for r in dict(W)[i].split('|') for w in r.split(' ')[1:])); h += f'<h2>{i}권 {N[i]}</h2><div class="g">'
    for w in ws:
        n += 1; h += f'<div class="c"><svg viewBox="-62 -58 124 118" role="img" aria-label="{w}">{(art.get(w) or art[w.lower()]).replace("@", "-" + str(n))}</svg>{w}<small>{ko.get(w.lower(), "")}</small></div>'
    h += '</div>'
open(out, 'w', encoding='utf-8').write(h + '</main></html>'); print(n)
