"""python3 -I build.py <출력 html>
template.html 에 style.css, 앱 코드, 영상·이야기·소리 데이터를 넣어 한 파일로 만든다.
curriculum.js 차시표, sentences.js 문장과 글자 바꾸기(데이터) / core.js 규칙 / stage.js 소리와 무대 / acts.js 활동 / app.js 화면과 하루의 흐름"""
import sys, json, os
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
read = lambda n: open(os.path.join(D, n), encoding='utf-8').read()
songs, extra = {}, {str(b): [] for b in range(1, 6)}
for v in json.loads(read('videos.json')):
    p = v['t'].split(' | '); n = p[0]; b = str(v['b'])
    for k, i in ((' Phonics Song', 0), (' Word Chant', 1)):
        if n.endswith(k):
            key = n[:-len(k)]; key = key[-1] if b == '1' else key
            songs.setdefault(b + ':' + key, [None, None])[i] = v['id']; break
    else:
        extra[b].append([v['id'], n + (' 한국어' if p[1] == '장모음 송' else ' English') if p[1] in ('장모음 송', 'Long Vowels Song') else n])
assert len(songs) == 81 and all(all(x) for x in songs.values())
s = read('template.html')
js = '\n'.join(read(n) for n in ('art.js', 'ko.js', 'curriculum.js', 'sentences.js', 'core.js', 'stage.js', 'acts.js', 'app.js'))
import re
baked = read('baked.js'); js, n = re.subn(r'const ART = \{\n.*?\n\};', lambda m: baked, js, count=1, flags=re.S); assert n == 1  # 그림은 구운 것만 넣는다 (원본: art.js art2.js pics.js → tools/bake.py)
for tag, val in (('CSS', read('style.css')), ('JS', js), ('SONGS', json.dumps(songs, separators=(',', ':'))), ('SOUNDS', read('sounds.json')), ('EXTRA', json.dumps(extra, ensure_ascii=False, separators=(',', ':')))):
    assert s.count('/*%s*/' % tag) == 1, tag; s = s.replace('/*%s*/' % tag, val)
open(out, 'w', encoding='utf-8').write(s); print('ok', len(s))
