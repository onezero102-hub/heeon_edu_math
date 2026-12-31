# HANDOFF (2026-12-31, 새벽 갱신)

먼저 이 파일과 `CLAUDE.md`(숫자앱 iPad 터치 수정 기록)를 읽는다.

**주의: `main`에 푸시하면 GitHub Pages에 바로 공개된다.** 저장소도 공개다. 아이에 대한 개인적인 관찰은 저장소에 적지 않는다.

## 파닉스 앱: 고쳐서 배포함

새 주소: https://onezero102-hub.github.io/phonics/ (저장소 onezero102-hub/phonics, `phonics_plan/tools/site.py`로 만듦). 고칠 때마다 이곳과 `phonics/new.html` 둘 다 올린다.

2026-12-31 그림·내용 점검판: 단어 그림을 대부분 새로 그림(`phonics_plan/src/art2.js`), 2권 모음 바꾸기, 문장 85개 교체, 읽기 보기와 문장 장면 정리. 규칙은 `phonics_plan/03b_decisions.md` 마지막 절. 그림 모음: `phonics/shots/pictures.html`.
- 앱: `phonics/new.html`. 소스: `phonics_plan/src/`, 만들기: `python3 -I phonics_plan/src/build.py phonics/new.html`. 소스와 배포본은 같다.
- 규칙: `phonics_plan/03b_decisions.md` 맨 아래 **"짧은 미션"** 이 모든 것보다 우선한다. `03_curriculum.md` 에서는 차시 순서와 단어만 쓴다.
- 고친 것: 1권 글자 반복(원인은 확인 놀이의 남은 글자, 빈자리 채움, 8분 채우기), 미션을 해도 놀이가 안 열리던 것(8분 조건을 없앰), 긴 반복.
- 저장 이름은 `sfp_` 그대로다. 예전 진도, 암호, 남은 시간을 이어 쓴다.
- 검사: `phonics_plan/tools/harness.js`. `V.play(q => 맞힐지, 생각하는 ms)` 가 하루를 풀고 문제 목록(`log`)을 돌려준다. **고친 뒤에는 며칠 치 목록을 눈으로 읽는다.**

### 확인하지 못한 것
- 실제 iPad: 노래 자동 재생(한 번 눌러야 할 수 있음), 손가락 조작, 기기 영어 음성.
- 다 맞히면 약 71일, 85% 정도 맞히면 약 90일에 5권이 끝난다(가상 실행). 속도가 맞는지는 써 봐야 안다.

## 숫자앱
- 시험 주소는 `try/`(iPad 터치 수정 포함). 기획은 `math_plan/`. 맥의 다른 세션이 이어서 작업 중일 수 있으니 고치기 전에 최신 `main` 을 받는다.
- 루트 앱을 새 디자인으로 바꾸는 것은 부모가 "적용해줘"라고 할 때만 한다.

## 브랜치 `wip/local-2026-12-31`
맥 작업 폴더의 옛 상태를 남겨 둔 것. **병합하지 않는다.** 루트 앱이 바뀌고, 그 안의 `phonics/new.html` 은 켜지지 않는 중간 버전이다.
