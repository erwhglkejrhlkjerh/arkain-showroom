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
