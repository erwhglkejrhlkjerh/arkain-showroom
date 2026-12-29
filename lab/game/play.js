/* 수족관 타이쿤 — 손님 상담 · 오늘의 손님 · 데일리 미션 · 도전과제 (v11). 규칙은 sim.js, 여기는 내용만.
 * 한 줄씩 늘려도 됨. id 는 바꾸지 않기(저장이 깨짐) */
(function (R) {
  const D = R.AQD, has = (...l) => s => l.includes(s.id);
  // 초기 용품 (v11): 첫날부터 놓을 수 있는 물생활 입문 용품. 그림 = icons.js g_id
  D.GOODS.push(
    { id: 'kit', n: '입문 어항 세트', cost: 9000, price: 19500, dem: 6, d: '처음 시작하는 손님이 통째로 사 가요.' },
    { id: 'bact', n: '여과 박테리아', cost: 5000, price: 11000, dem: 6, d: '새 수조 물을 잡아 줘요.' },
    { id: 'spg', n: '스펀지 여과기', cost: 5500, price: 12000, dem: 6, d: '새끼 물고기와 새우가 빨려 들지 않아요.' },
    { id: 'brush', n: '이끼 닦이', cost: 2200, price: 5200, dem: 6, d: '뿌연 유리를 쓱쓱.' },
    { id: 'thermo', n: '수온계', cost: 1800, price: 4400, dem: 5, d: '물 온도를 한눈에 봐요.' },
  );
  // 오늘의 손님: 하루마다 바뀜 (전날 정산에서 미리 알려 줌). fish = 잘 팔리는 물고기 · goods = 잘 팔리는 용품
  D.THEME = [
    { id: 'beg', n: '입문 손님이 많은 날', s: '입문', ic: 'smile', d: '작고 튼튼한 물고기와 시작 용품을 찾아요', fish: s => s.hard === 1 && s.cost < 1900, goods: ['kit', 'feed', 'cond', 'bact'] },
    { id: 'plant', n: '수초 손님이 많은 날', s: '수초', ic: 't_eco', d: '수초 수조에 어울리는 작은 물고기를 찾아요', fish: s => s.t === 'p', goods: ['weed', 'lamp', 'sand', 'wood'] },
    { id: 'kid', n: '가족 나들이 날', s: '가족', ic: 'heart', d: '아이가 고르는 부담 없는 물고기가 잘 팔려요', fish: s => s.cost < 3200, goods: ['net', 'feed', 'kit'] },
    { id: 'breed', n: '번식에 빠진 손님들', s: '번식', ic: 't_breed1', d: '새끼를 잘 낳는 물고기를 찾아요', fish: s => s.br > 0 && s.br <= 6, goods: ['spg', 'net', 'feed'] },
    { id: 'clean', n: '대청소하는 날', s: '청소', ic: 'spark', d: '이끼 먹는 친구와 물 관리 용품이 잘 나가요', fish: has('shrimp', 'cory', 'pleco', 'oto', 'crs', 'molly'), goods: ['brush', 'cond', 'bact', 'filt'] },
    { id: 'gift', n: '선물 고르는 손님들', s: '선물', ic: 'gift', d: '눈에 띄는 물고기를 찾아요. 값은 덜 따져요', fish: s => s.price >= 11000, goods: ['wood', 'lamp', 'kit'], rep: 14 },
    { id: 'sea', n: '바다를 꿈꾸는 손님들', s: '바다', ic: 't_marine', d: '바닷물고기와 해수 용품을 찾아요', fish: s => s.t === 'm', goods: ['salt', 'lamp'], tech: 'marine' },
  ];
  // 상담 손님. q 부탁 · w 짧은 이름(물고기 설명에 「이런 손님에게」로 보임) · fish 어울리는 물고기 · ok 맞았을 때 · why 틀렸을 때 귀띔
  D.ASK = [
    { id: 'first', w: '처음 키우는 손님', q: '물고기는 처음이에요. 튼튼한 친구로 추천해 주세요!', fish: s => s.hard === 1, ok: '“순하고 튼튼하다니 딱이에요!”', why: '처음이라면 까다롭지 않은 물고기가 좋아요' },
    { id: 'baby', w: '새끼를 보고 싶은 손님', q: '아이랑 새끼가 태어나는 걸 보고 싶어요.', fish: s => s.br > 0 && s.br <= 6, ok: '“벌써 이름을 지어 뒀어요!”', why: '구피처럼 번식이 빠른 물고기가 좋아요' },
    { id: 'group', w: '떼로 헤엄치는 걸 좋아하는 손님', q: '작은 물고기가 떼 지어 다니는 수조를 만들고 싶어요.', fish: has('neon', 'cardinal', 'rummy', 'zebra'), ok: '“한꺼번에 도는 게 정말 예뻐요!”', why: '테트라나 다니오처럼 무리 짓는 물고기가 좋아요' },
    { id: 'algae', w: '이끼 먹는 친구를 찾는 손님', q: '수조에 이끼가 자꾸 껴요. 이끼 먹는 친구가 있나요?', fish: has('shrimp', 'pleco', 'oto', 'crs', 'molly'), ok: '“귀여운 청소부네요. 데려갈게요!”', why: '새우나 안시가 이끼를 잘 먹어요' },
    { id: 'floor', w: '바닥 물고기를 찾는 손님', q: '바닥에서 노는 귀여운 물고기는 없나요?', fish: has('cory', 'pleco', 'ray', 'fgoby', 'mandarin'), ok: '“총총 걷는 것 좀 봐요!”', why: '코리도라스처럼 바닥에 사는 친구가 좋아요' },
    { id: 'weedy', w: '수초 수조를 꾸미는 손님', q: '수초가 가득한 수조예요. 잘 어울리는 물고기가 있을까요?', fish: s => s.t === 'p', ok: '“초록 사이로 다니니 그림 같아요.”', why: '수초 물고기(초록 물 수조)를 권해 보세요' },
    { id: 'cheap', w: '용돈으로 사는 꼬마 손님', q: '용돈을 모아 왔어요! 이걸로 살 수 있는 물고기요!', fish: s => s.price <= 5000, ok: '“와, 두 마리나 살 수 있어요!”', why: '값이 부담 없는 물고기를 권해 보세요' },
    { id: 'gold', w: '금붕어를 찾는 손님', q: '할머니가 좋아하실 둥글둥글한 물고기 있어요?', fish: has('gold', 'flower', 'puffer'), ok: '“할머니가 정말 좋아하시겠어요!”', why: '볼록하고 느긋한 금붕어가 딱이에요' },
    { id: 'gift', w: '선물을 고르는 손님', q: '집들이 선물이에요. 한눈에 확 띄는 물고기로 주세요.', fish: s => s.price >= 11000, ok: '“포장까지 예쁘게 부탁해요!”', why: '화려하고 귀한 물고기가 선물로 좋아요' },
    { id: 'solo', w: '한 마리만 키우는 손님', q: '책상 위에 한 마리만 두고 싶어요. 혼자서도 잘 지내는 친구요.', fish: has('betta', 'puffer', 'flower', 'aro'), ok: '“오늘부터 제 책상 친구예요.”', why: '베타처럼 혼자 있기를 좋아하는 물고기가 좋아요' },
    { id: 'face', w: '독특한 친구를 찾는 손님', q: '남들이 안 키우는 독특한 친구가 좋아요!', fish: has('axo', 'poly', 'horse', 'ray', 'puffer', 'killi'), ok: '“웃는 얼굴이라니, 반했어요.”', why: '우파루파나 폴립테루스처럼 독특한 친구를 권해 보세요' },
    { id: 'sea', w: '바닷물고기를 찾는 손님', q: '바닷속 같은 수조를 꾸미고 싶어요.', fish: s => s.t === 'm', ok: '“거실에 바다가 생겼네요!”', why: '해수어를 권해 보세요' },
    { id: 'g_feed', w: '밥이 떨어진 손님', q: '물고기 밥이 똑 떨어졌어요!', x: '“참, 밥은 뭘 줘야 하죠?”', good: ['feed'], ok: '“오늘 저녁은 굶기지 않겠네요!”', why: '사료를 찾고 있었어요' },
    { id: 'g_cond', w: '물갈이하는 손님', q: '수돗물을 바로 부어도 되나요? 뭘 넣어야 한다던데요.', x: '“수돗물을 그냥 부어도 되나요?”', good: ['cond'], ok: '“이걸 넣으면 되는군요!”', why: '수돗물에는 수질 안정제가 필요해요' },
    { id: 'g_net', w: '물고기를 옮기는 손님', q: '물고기를 다른 수조로 옮겨야 하는데 손으로는 안 되겠죠?', x: '“옮길 때는 손으로 잡나요?”', good: ['net'], ok: '“살살 떠서 옮길게요.”', why: '옮길 때는 뜰채가 필요해요' },
    { id: 'g_kit', w: '빈손으로 온 손님', q: '아무것도 없는데 오늘 바로 시작하고 싶어요!', x: '“아, 집에 어항도 없는데…”', good: ['kit'], ok: '“한 번에 다 있으니 편하네요!”', why: '처음 시작하는 손님에게는 입문 어항 세트가 좋아요' },
    { id: 'g_bact', w: '물이 뿌연 손님', q: '새 수조인데 물이 며칠째 뿌예요.', x: '“새 수조는 물부터 잡아야 한다면서요?”', good: ['bact', 'cond'], ok: '“물도 살아 있는 거군요!”', why: '새 수조에는 여과 박테리아가 필요해요' },
    { id: 'g_spg', w: '새우 · 새끼를 키우는 손님', q: '여과기에 새끼가 빨려 들어갈까 봐 걱정이에요.', x: '“새끼가 여과기에 빨려 들면 어떡하죠?”', good: ['spg'], ok: '“이제 마음 놓고 자겠어요.”', why: '새끼 수조에는 스펀지 여과기가 안전해요' },
    { id: 'g_brush', w: '유리를 닦는 손님', q: '유리에 이끼가 껴서 안이 안 보여요. 닦는 도구 있나요?', x: '“유리는 뭘로 닦아요?”', good: ['brush'], ok: '“속이 다 시원하네요!”', why: '유리는 이끼 닦이로 닦아요' },
    { id: 'g_thermo', w: '물 온도가 궁금한 손님', q: '물이 따뜻한지 차가운지 어떻게 알아요?', x: '“물 온도는 어떻게 재죠?”', good: ['thermo'], ok: '“숫자로 보이니 안심이에요.”', why: '수온계로 재면 돼요' },
    { id: 'g_sand', w: '바닥을 꾸미는 손님', q: '수조 바닥이 휑해요. 뭘 깔면 좋을까요?', x: '“바닥에는 뭘 깔아요?”', good: ['sand'], ok: '“벌써 물속 풍경 같아요.”', why: '바닥재를 권해 보세요' },
    { id: 'g_weed', w: '초록이 필요한 손님', q: '물고기가 숨을 초록이 있으면 좋겠어요.', x: '“숨을 곳도 있어야겠죠?”', good: ['weed', 'wood'], ok: '“물고기가 바로 숨네요!”', why: '수초 묶음이나 유목을 권해 보세요' },
    { id: 'g_heat', w: '추위가 걱정인 손님', q: '밤에 집이 추운데 열대어가 괜찮을까요?', x: '“겨울엔 물이 차가워지는데요…”', good: ['heat'], ok: '“이제 따뜻하게 재우겠어요.”', why: '열대어에게는 히터가 필요해요' },
    { id: 'g_filt', w: '물이 자주 더러워지는 손님', q: '큰 수조인데 물이 금방 더러워져요.', x: '“큰 수조는 물을 어떻게 돌려요?”', good: ['filt'], ok: '“물 가는 날이 줄겠네요!”', why: '큰 수조에는 힘 좋은 여과기가 필요해요' },
    { id: 'g_lamp', w: '수초가 안 자라는 손님', q: '수초가 자꾸 녹아요. 빛이 모자란 걸까요?', x: '“불빛은 따로 달아야 하나요?”', good: ['lamp'], ok: '“수초가 웃는 것 같아요.”', why: '수초에는 수조 조명이 필요해요' },
    { id: 'g_salt', w: '바닷물을 만드는 손님', q: '바닷물은 집에서 어떻게 만들어요?', x: '“바닷물은 뭘로 만들죠?”', good: ['salt'], ok: '“주방 소금은 안 되는군요!”', why: '해수염을 권해 보세요' },
  ];
  // 데일리 미션: 하루 셋 (무리 a 손질 · b 장사 · c 손님). can 나올 조건 · need 목표 · now 지금 · k 보상 배율 · go 누르면 갈 곳
  const cnt = o => Object.values(o).reduce((a, v) => a + v[0], 0);
  D.DAILY = [
    { id: 'feed', g: 'a', n: () => '물고기 밥 챙겨 주기', ic: 'food', can: g => g.tanks.some(t => t && t.n), need: () => 1, now: g => g.td.feed, k: 1 },
    { id: 'clean', g: 'a', n: v => `물 ${v}번 갈기`, ic: 'drop', can: g => g.tanks.filter(t => t && t.sp && t.water < 88).length > 0, need: g => Math.min(4, g.tanks.filter(t => t && t.sp && t.water < 88).length), now: g => g.td.clean, k: 1, go: 'water' },
    { id: 'shelf', g: 'a', n: v => `용품 ${v}가지 진열하기`, ic: 'box', can: g => g.shelf.filter(o => o && o.n).length < g.shelf.length, need: g => Math.min(g.shelf.length, Math.max(2, g.shelf.filter(o => o && o.n).length + 1)), now: g => Math.max(g.td.shelf || 0, g.shelf.filter(o => o && o.n).length), k: 1, go: 'shop:goods' },
    { id: 'sell', g: 'b', n: v => `물고기 ${v}마리 팔기`, ic: 'fish', can: () => true, need: g => Math.max(4, Math.round(g.av.sold * 1.05)), now: g => g.td.sold, k: 1.3, go: 'shop:market' },
    { id: 'goods', g: 'b', n: v => `용품 ${v}개 팔기`, ic: 'cart', can: g => g.st.days > 0, need: g => Math.max(3, Math.round(g.av.goods * 1.05)), now: g => cnt(g.td.goods), k: 1.3, go: 'shop:goods' },
    { id: 'kinds', g: 'b', n: v => `서로 다른 물고기 ${v}종 팔기`, ic: 'book', can: g => g.tanks.filter(Boolean).length >= 3, need: g => Math.min(6, Math.max(2, g.tanks.filter(Boolean).length - 1)), now: g => Object.keys(g.td.fish).length, k: 1.4, go: 'shop:market' },
    { id: 'theme', g: 'b', n: (v, g) => `「${(D.THEME.find(t => t.id === g.th) || {}).s}」 손님 물고기 ${v}마리 팔기`, ic: 'spark', can: g => !!g.th && g.st.days > 0, need: g => Math.max(3, Math.round(g.av.sold * (g.th === 'gift' || g.th === 'sea' ? .2 : .45))), now: g => { const t = D.THEME.find(x => x.id === g.th); return t ? Object.entries(g.td.fish).reduce((a, [k, v]) => a + (t.fish(D.SPECIES.find(s => s.id === k)) ? v[0] : 0), 0) : 0; }, k: 1.5, go: 'shop:market' },
    { id: 'ask', g: 'c', n: v => `손님 상담 ${v}번 성공하기`, ic: 'ask', can: () => true, need: g => g.st.days < 1 ? 1 : 2, now: g => g.td.askOk, k: 1.5 },
    { id: 'duo', g: 'c', n: () => '용품 함께 권해서 팔기', ic: 'smile', can: g => g.st.days > 0, need: () => 1, now: g => g.td.duo, k: 1.5, go: 'shop:goods' },
    { id: 'nego', g: 'c', n: v => `도매처 ${v}곳과 흥정하기`, ic: 'cart', can: g => g.st.days > 0, need: g => Math.min(2, D.SUP.filter(u => !u.rep || g.rep >= u.rep).length), now: g => Object.keys(g.mk.neg).length, k: 1.2, go: 'nego' },
    { id: 'want', g: 'c', n: () => '예약 손님 약속 지키기', ic: 'heart', can: g => g.want.length > 0, need: () => 1, now: g => g.td.want, k: 1.7, go: 'shop:market' },
    { id: 'ad', g: 'c', n: () => '가게 홍보하기', ic: 'a_flyer', can: g => g.unl.includes('biz') && !g.ads.length && g.sta > 45, need: () => 1, now: g => g.td.ads, k: 1.6, go: 'biz:ad' },
  ];
  // 도전과제: v 지금 · lv 단계. 한 단계를 채울 때마다 보상
  D.ACH = [
    { id: 'dm', n: '하루하루 성실하게', d: '데일리 미션', ic: 'gift', v: g => g.st.dm, lv: [3, 15, 50, 150] },
    { id: 'ask', n: '상담의 달인', d: '손님 상담 성공', ic: 'ask', v: g => g.st.ask, lv: [3, 20, 80, 250] },
    { id: 'duo', n: '이것도 필요하시죠?', d: '용품 함께 권하기', ic: 'smile', v: g => g.st.duo, lv: [2, 15, 60, 180] },
    { id: 'want', n: '약속을 지키는 가게', d: '예약 손님 맞이', ic: 'heart', v: g => g.st.want, lv: [1, 8, 30, 80] },
    { id: 'goods', n: '없는 게 없는 용품점', d: '용품 판매', ic: 'box', v: g => g.st.goods, lv: [10, 100, 600, 2500] },
    { id: 'sold', n: '물고기 중매쟁이', d: '물고기 판매', ic: 'fish', v: g => g.st.sold, lv: [30, 300, 2000, 8000] },
    { id: 'nego', n: '흥정의 고수', d: '10% 넘게 깎기', ic: 'cart', v: g => g.st.nego, lv: [1, 8, 40, 120] },
    { id: 'perf', n: '완벽한 하루', d: '별 3개 받은 날', ic: 'star', v: g => g.st.perf, lv: [1, 10, 40, 120] },
    { id: 'dex', n: '도감 수집가', d: '키워 본 물고기', ic: 'book', v: g => g.dex.length, lv: [5, 12, 22, 35] },
    { id: 'born', n: '생명의 탄생', d: '태어난 물고기', ic: 't_breed1', v: g => g.st.born, lv: [5, 60, 400, 1500] },
    { id: 'clean', n: '맑은 물 지킴이', d: '물 갈기', ic: 'drop', v: g => g.st.clean, lv: [10, 60, 250, 800] },
  ];
  D.ACHWIN = [{ m: 20000 }, { m: 100000, rp: 3 }, { m: 600000, rp: 6 }, { m: 2000000, r: 2 }];
})(typeof window === 'undefined' ? globalThis : window);
