// 아카인 쇼룸 설정 — 상담 연결 주소를 여기에 넣으면 '상담하기' 버튼이 생깁니다.
// kakao: 카카오톡 채널 채팅 주소 (예: https://pf.kakao.com/_xxxxx/chat)
// talk : 네이버 톡톡 주소 (예: https://talk.naver.com/ct/xxxxx)
// store: 네이버 스마트스토어 주소 (표준 크기 '바로 구매'에 씀, 비워도 됨)
window.ARKAIN_LINKS = {
  kakao: 'https://pf.kakao.com/_qvjvn/chat',      // 채널 홈은 https://pf.kakao.com/_qvjvn — /chat 이면 바로 대화창
  talk: 'https://talk.naver.com/ct/w49ii45?frm=psf',
  store: '',
  plain: { 1: '13825259978', 2: '13825261005' },      // 플레인 스토어 상품 번호 (1단 · 2단). 비우면 스토어 첫 화면 + 상담으로 안내
};
// v6.7 영업 상담 화면(lab/sales.html) — 확인서에 들어가는 값. 비우면 「담당자가 안내」로 나옴 (고객 정보는 여기 넣지 않기 — 공개 저장소)
window.ARKAIN_SALES = {
  bank: '',        // 입금 계좌 (예: '○○은행 000-0000-0000 아카인') — 대표 확인 뒤 넣기
  pickup: '',      // 직접 수령 장소 (예: 공방 주소)
  freight: '',     // 화물 안내 한 줄 (운임 기준이 정해지면)
  kakaoSend: '',   // v6.8 카카오톡 안내 보내기 연결 (나중에): 비즈메시지 중계 서버 주소 — 비우면 「복사」로 동작
};
// v7.5 소식 카드 광고 (맞춰 보기 화면 왼쪽 패널 아래). ey = 작은 윗글 · t = 큰 글 · s = 아랫글 · img = 사진 · at = 사진 중심
//   누르면: go = [라인, 색, 가로mm, 세로mm, 단] 쇼룸에서 열기 · sec = 'size' 이 화면의 그 칸으로 · url = 새 창. line = 그 라인을 볼 때는 숨김
//   그림 문자 · 재촉 문구 · 확인 안 된 숫자는 쓰지 않기 (docs/톤앤매너.md)
window.ARKAIN_ADS = [
  { ey: '맞춤 제작', t: '놓을 자리에 맞춰 5cm 단위로', s: '5cm마다 15,000원', img: '../img/intro/3.webp', at: '50% 40%', sec: 'size' },
  { ey: '쉬어 가기', t: '초보 사장의 수족관 타이쿤', s: '미니게임 베타 해 보기', img: '../img/ad/wide_game2.jpg', at: '50% 45%', url: 'game.html' },
  { ey: '아카인 퓨어', t: '나뭇결 그대로, 원목 수조 가구', s: '멀바우 · 고무나무', img: '../img/intro/8.webp', at: '50% 62%', go: ['pure', '멀바우', 600, 450] },
  { ey: '아카인 라이트', t: '작은 수조엔, 가벼운 1단', s: '쇼룸에서 3D로 보기', img: '../img/ad/wide_light1.jpg', at: '50% 40%', go: ['light', '화이트', 300, 300, 1] },
  { ey: '아카인 모노', t: '거실에 놓는 HPL 수조 가구', s: '화이트 · 월넛', img: '../img/intro/2.webp', at: '60% 50%', go: ['mono', '화이트', 600, 450] },
  { ey: '큐브스탠드', t: '작은 수조를 위한 조명 스탠드', s: '스토어에서 보기', img: '../img/ad/wide_cube.jpg', url: 'https://smartstore.naver.com/arkain/products/13765557095' },
];
