# 렌더 사진 만들기 (lab 스크롤 장면)

1. 쇼룸 폴더에서 서버: `python -m http.server 8790`
2. 장면 내보내기 (크롬 GPU 헤드리스, node 22+):
   `node tools/render/exp.mjs <작업폴더> 120`  → 프레임마다 GLB + frames.json
3. Blender 4.5 (Cycles, GPU) 로 렌더:
   `blender -b -P tools/render/render.py -- <작업폴더> <출력폴더> 96 1600 1000`
   - 1장 약 12~17초 (GTX 1060 · OptiX · 96샘플 + 노이즈 제거)
4. 출력 JPG 를 `lab/frames/mono/0000.jpg…` 로 복사하고 `index.json` = `{"n": 120}`

재질: HPL 화이트 / 월넛(img/tex/walnut.jpg) + 자작합판 옆면(쇼룸과 같은 그림). 조명: 위 앞 왼쪽 소프트박스 + 보조 + 뒤 테두리 빛, 이음매 없는 배경.
장면(카메라 · 문 · 가로 · 색)은 lab/index.html 의 `K` 표 — 바꾸면 2~4 를 다시.
