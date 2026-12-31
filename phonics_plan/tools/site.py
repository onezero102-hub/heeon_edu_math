"""새 주소(onezero102-hub.github.io/phonics/)에 올릴 폴더를 만든다: python3 -I site.py <heeon_edu_math/phonics> <phonics_site>"""
import sys, os, shutil, json
S, P = sys.argv[1:3]; O = 'https://onezero102-hub.github.io/heeon_edu_math/phonics/'; N = 'https://onezero102-hub.github.io/phonics/'
s = open(S + '/new.html', encoding='utf-8').read(); assert s.count('href="new.webmanifest"') == 1
s = s.replace('href="new.webmanifest"', 'href="manifest.webmanifest"').replace(O + 'new.html', N).replace(O, N)
open(P + '/index.html', 'w', encoding='utf-8').write(s)
m = json.load(open(S + '/new.webmanifest')); m.update(id='/phonics/', start_url='./', scope='./'); open(P + '/manifest.webmanifest', 'w').write(json.dumps(m, ensure_ascii=False, indent=2))
os.makedirs(P + '/covers', exist_ok=True)
for i in range(1, 6): shutil.copy(f'{S}/covers/book{i}.jpg', P + '/covers/')
for f in ('180', '192', '512', 'mask'): shutil.copy(f'{S}/icon3-{f}.png', P)
open(P + '/.nojekyll', 'w').close(); open(P + '/README.md', 'w').write('# 글자 친구들\n\nhttps://onezero102-hub.github.io/phonics/\n\n원본 소스는 heeon_edu_math 저장소의 phonics_plan/src 에 있고, 이 저장소는 배포용이다.\n')
