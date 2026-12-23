/* 수족관 타이쿤 — 도트 그림. 전부 코드로 직접 그린 원본(가져온 그림 없음) */
(function (R) {
  const A = {}, D = R.AQD;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  A.mk = mk;
  const OUT = '#2a2233';
  // 글 그림 → 캔버스. '.' 비움
  const map = (rows, pal) => { const h = rows.length, w = Math.max(...rows.map(r => r.length)), [c, x] = mk(w, h); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  A.map = map;

  // ---- 물고기 (오른쪽을 봄)
  const F = {
    guppy: [['..oo.......', '.oOOo......', 'oOOOoogggg.', 'oOYOggggwKg', 'oOOOoggggg.', '.oOOo.gg...', '..oo.......'], { o: '#e8562e', O: '#ff8a3c', Y: '#ffd75a', g: '#8fb7c9', w: '#fff', K: OUT }],
    neon: [['.b.bbbbb..', 'bbbcccccKb', '.srrrrsss.', 's.rr.ss...'], { b: '#2b4a7a', c: '#37d6ff', r: '#ff3d4a', s: '#d9e6ee', K: OUT }],
    shrimp: [['......r..r', '.rrrr..rr.', 'rRRRRRRRKr', 'r.rRRRRrr.', '..r.r.r...'], { r: '#e23b36', R: '#ff6b55', K: OUT }],
    cory: [['....bb.....', 'b..bbbbbb..', 'bbcccccccb.', 'bccdcdccKcb', 'b.wwwwwwww.', '...w..w..bb'], { b: '#6d5a48', c: '#b79a72', d: '#4b3c33', w: '#eadfc6', K: OUT }],
    gold: [['.....ooo.....', '.oo..ooooo...', 'oOOo.oooRRR..', 'oOOOoooooRRR.', '.oOOooooowKo.', 'oOOOooooooooo', 'oOOo.wwwwww..', '.oo...o..o...'], { o: '#ff8b2c', O: '#ffb45a', R: '#e84a26', w: '#ffe3b0', K: OUT }],
    betta: [['..pp.ppppp....', '.pPPpPPPPpp...', 'pPPPpPPPPPp...', 'pPVPPvvvvvvvv.', 'pPPPPvvvvvvKv.', 'pPVPpvvvvvvv..', '.pPPpPPPp.....', '..pp.pPPp.....', '......pp......'], { p: '#5b2bb8', P: '#8c4df0', V: '#ff6aa8', v: '#3c56d6', K: '#fff' }],
    pleco: [['...bbb......', 'b.bbbbbb....', 'bbcbcbcbbb..', 'bbbcbcbbKbb.', 'b.bbbbbbbbbb', '....b..b.y.y'], { b: '#3f362f', c: '#8a785c', y: '#c9b28a', K: '#fff' }],
    angel: [['....ss.....', '...sss.....', '..ssKs.....', 's.sKssK....', 'ssgKssKsy..', 'ssgKssKsKs.', 's.sKssKss..', '..ssKs.....', '...sss.....', '....ss.s...', '.....s.....'], { s: '#dfe5ea', g: '#b8c4cd', y: '#f2c14e', K: '#3b3b4a' }],
    ram: [['...yyyy....', 'b.yyKyyy...', 'bbbybybyyr.', 'bybbcbcbyKy', 'bbbybybyyy.', 'b..rr.r....'], { y: '#f7c13f', b: '#3fa0e8', c: '#7ee2ff', r: '#ff6a4a', K: OUT }],
    axo: [['..........m.m.', '...pppppppmmm.', 'ppPPPPPPPPPPPm', '.pPPPPPPPKPPKP', 'p.ppppppPPwwP.', '...p.p..p.p...'], { p: '#f3a6bd', P: '#ffd0dc', m: '#e0527f', w: '#c96e8c', K: OUT }],
    discus: [['....bbbb....', '..bbooooob..', '.booBoBoooo.', 'bboBooBooooo', 'booBooBooKoo', 'bboBooBooooo', '.booBoBoooo.', '..bbooooob..', '....bbbb....'], { o: '#ff7b3a', B: '#38b5d8', b: '#d1502a', K: OUT }],
    clown: [['...oooo....', 'k.owoowo...', 'ookwoowooo.', 'okowoowoKoo', 'ookwoowooo.', 'k.owoowo...', '...k..k....'], { o: '#ff7a24', w: '#ffffff', k: '#33272a', K: OUT }],
    coral: [['..p..p.p..p..', '.pPp.PpP.pPp.', '..P.pPpPp.P..', '.pPp.PPP.pPp.', '..PP.PPP.PP..', '...PPPPPPP...', '....QQQQQ....', '...ggggggg...'], { p: '#ff9fd0', P: '#e55fa6', Q: '#b43f83', g: '#8a7a86' }],
    tang: [['....bbbbb...', '..bbBBBBBb..', 'y.bKKKKBBBb.', 'yybBBBKKBBBb', 'yybKKKKBBKBb', 'y.bBBBBBBBb.', '..bbBBBBBb..', '....bbbb....'], { b: '#1c3fb0', B: '#2f6cf0', y: '#ffd23f', K: '#0f1a3f' }],
    horse: [['...yyy...', '..yyyyy..', '..yKyyyyy', '..yyy....', 'yyyyyy...', 'yYYyYYy..', '.yYYYYy..', '..yYYy...', '...yy....', '...yy.y..', '...yyy...'], { y: '#e8a33a', Y: '#ffd98a', K: OUT }],
    ray: [['......bbbbb.......', '....bbbdbbbbb.....', '..bbbdbbbdbbbbb...', 'bbbbbbbdbbbbdbKbb.', 't.bbdbbbbbdbbbKbbb', '..bbbbdbbdbbbbb...', '....bbbbbbbbb.....', '......bbbbb.......'], { b: '#5b4a3e', d: '#e0b05a', t: '#5b4a3e', K: '#fff' }],
    aro: [['..............rr....', 'r..rrrrrrrrrrrrrrr..', 'rrrRGRGRGRGRGRRRRKr.', 'rrrGRGRGRGRGRGRRRRRr', 'r..rrRRRRRRRRRRRRrw.', '...rrrrr...rr....w..', '....rrr.............'], { r: '#b3232b', R: '#e0443c', G: '#ffb14a', w: '#ffd9a0', K: OUT }],
  };
  const RARE = { hue: 150 }, fc = {};
  A.fish = (id, flip, rare) => { const k = id + (flip ? 1 : 0) + (rare ? 'r' : ''); if (fc[k]) return fc[k]; let c = map(F[id][0], F[id][1]); if (rare) { const [d, x] = mk(c.width, c.height), im = c.getContext('2d').getImageData(0, 0, c.width, c.height), p = im.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const l = (p[i] * .4 + p[i + 1] * .4 + p[i + 2] * .2), dark = l < 60; if (!dark) { p[i] = Math.min(255, l * .55 + 120); p[i + 1] = Math.min(255, l * .5 + 95); p[i + 2] = Math.min(255, 60 + l * .3); } } x.putImageData(im, 0, 0); c = d; } if (flip) { const [d, x] = mk(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); c = d; } return fc[k] = c; };

  // ---- 아이콘 12×12
  const I = {
    coin: ['...oooooo...', '..oYYYYYYo..', '.oYYWYYYYYo.', 'oYYWYooYYYYo', 'oYYWYooYYYYo', 'oYYYYooYYYYo', 'oYYYYooYYYYo', 'oYYYYooYYyYo', 'oYYYYYYYyyYo', '.oYYYYYyyYo.', '..oYYYYYYo..', '...oooooo...'],
    star: ['.....oo.....', '.....YYo....', '....oYYo....', 'ooooYYYYoooo', 'oYYYYYYYYYYo', '.oYYYYYYYYo.', '..oYYYYYYo..', '..oYYYYYYo..', '.oYYYooYYYo.', '.oYYo..oYYo.', '.ooo....ooo.', '............'],
    heart: ['............', '.ooo..ooo...', 'oRRRooRRRo..', 'oRWRRRRRRo..', 'oRWRRRRRRo..', 'oRRRRRRRRo..', '.oRRRRRRo...', '..oRRRRo....', '...oRRo.....', '....oo......', '............', '............'],
    bolt: ['......ooo...', '.....oYYo...', '....oYYo....', '...oYYo.....', '..oYYYooo...', '.oYYYYYYo...', '..oooYYYo...', '....oYYo....', '...oYYo.....', '..oYYo......', '..ooo.......', '............'],
    drop: ['.....oo.....', '....oBBo....', '....oBBo....', '...oBBBBo...', '..oBBBBBBo..', '..oBWBBBBo..', '.oBWBBBBBBo.', '.oBWBBBBBBo.', '.oBBBBBBbBo.', '..oBBBBbBo..', '...oBBBBo...', '....oooo....'],
    food: ['............', '..oooooooo..', '..oWWWWWWo..', '..oooooooo..', '.oOOOOOOOOo.', '.oOYYYYYYOo.', '.oOYooYYYOo.', '.oOYYYoYYOo.', '.oOYYYYYYOo.', '.oOOOOOOOOo.', '.oooooooooo.', '............'],
    bed: ['............', '....VVVV....', '...VVVV.....', '..VVVV......', '..VVVV......', '..VVVVV.....', '..VVVVVVV.V.', '...VVVVVVVV.', '....VVVVVV..', '.....VVV....', '............', '............'],
    play: ['............', '..oo........', '..oWoo......', '..oWWWoo....', '..oWWWWWoo..', '..oWWWWWWWo.', '..oWWWWWoo..', '..oWWWoo....', '..oWoo......', '..oo........', '............', '............'],
    pause: ['............', '.oooo..oooo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oWWo..oWWo.', '.oooo..oooo.', '............', '............'],
    cart: ['............', 'ooo.........', 'oWoooooooooo', '..oOOOOOOOOo', '..oOoOoOoOOo', '..oOOOOOOOo.', '..oOoOoOoOo.', '...oooooooo.', '...oWWWWWo..', '....ooooo...', '...oo...oo..', '...oo...oo..'],
    biz: ['............', '....oooo....', '....o..o....', '.oooooooooo.', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', 'oTTTTYYTTTTo', 'ooooooooooo.', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', '.oooooooooo.', '............'],
    man: ['....oooo....', '...oTTTTo...', '..oTTTTTTo..', '..oSSSSSSo..', '..oSoSSoSo..', '..oSSSSSSo..', '...oSSSSo...', '..ooooooo...', '.oBBBBBBBBo.', '.oBBBBBBBBo.', '.oBBBBBBBBo.', '.oooooooooo.'],
    lab: ['....oooo....', '.....WWo....', '....oWWo....', '....oWWo....', '....oWWo....', '...oWWWWo...', '..oWGGGGWo..', '.oGGGWGGGGo.', '.oGWGGGGGGo.', '.oGGGGGWGGo.', '..oooooooo..', '............'],
    book: ['............', '.oooooooooo.', 'oVVVVVVVVVWo', 'oVYYYYYYVVWo', 'oVVVVVVVVVWo', 'oVVVYYVVVVWo', 'oVVYYYYVVVWo', 'oVVVYYVVVVWo', 'oVVVVVVVVVWo', 'oVVVVVVVVVWo', '.oooooooooo.', '............'],
    mail: ['............', '.oooooooooo.', 'oWWWWWWWWWWo', 'oWoWWWWWWoWo', 'oWWoWWWWoWWo', 'oWWWoWWoWWWo', 'oWWWWooWWWWo', 'oWWWWWWWWWWo', 'oWWWWWWWWWWo', '.oooooooooo.', '............', '............'],
    gear: ['....oooo....', '.oo.oGGo.oo.', 'oGGooGGooGGo', '.oGGGGGGGGo.', '..oGGooGGo..', 'oooGo..oGooo', 'oGGGo..oGGGo', 'ooGGGooGGGoo', '..oGGGGGGo..', '.oGGooooGGo.', '.oo.oGGo.oo.', '....oooo....'],
    cup: ['..oooooooo..', 'oooYYYYYYooo', 'o.oYWYYYYo.o', 'o.oYWYYYYo.o', '.ooYWYYYYoo.', '..oYYYYYYo..', '...oYYYYo...', '....oYYo....', '.....YY.....', '....oYYo....', '...oTTTTo...', '..oooooooo..'],
    fish: ['............', '.....oooo...', '...ooOOOOo..', 'oo.oOOOOOOo.', 'oOooOOOOWoOo', 'oOOOOOOOWoOo', 'oOOOOOOOOOOo', 'oOooOOOOOOo.', 'oo.oOOOOOo..', '...ooOOoo...', '.....oo.....', '............'],
    sound: ['............', '.....oo..o..', '....oWo...o.', '.oooWWo.o.o.', 'oWWWWWo..o.o', 'oWWWWWo..o.o', 'oWWWWWo..o.o', 'oWWWWWo..o.o', '.oooWWo.o.o.', '....oWo...o.', '.....oo..o..', '............'],
    mute: ['............', '.....oo.....', '....oWo.....', '.oooWWoR...R', 'oWWWWWo.R.R.', 'oWWWWWo..R..', 'oWWWWWo.R.R.', 'oWWWWWoR...R', '.oooWWo.....', '....oWo.....', '.....oo.....', '............'],
    home: ['.....oo.....', '....oRRo....', '...oRRRRo...', '..oRRRRRRo..', '.oRRRRRRRRo.', 'oRRRRRRRRRRo', 'ooWWWWWWWWoo', '.oWWooWBBWo.', '.oWWTToBBWo.', '.oWWTToWWWo.', '.oWWTToWWWo.', '.oooooooooo.'],
    lock: ['............', '...oooooo...', '..oGGooGGo..', '..oGo..oGo..', '..oGo..oGo..', '.oooooooooo.', '.oYYYYYYYYo.', '.oYYYooYYYo.', '.oYYYooYYYo.', '.oYYYYYYYYo.', '.oooooooooo.', '............'],
    bell: ['.....oo.....', '....oYYo....', '...oYYYYo...', '..oYWYYYYo..', '..oYWYYYYo..', '..oYWYYYYo..', '..oYYYYYYo..', '.oYYYYYYYYo.', 'oYYYYYYYYYYo', 'oooooooooooo', '....oTTo....', '.....oo.....'],
    sun: ['.....YY.....', '.Y...YY...Y.', '..Y......Y..', '....YYYY....', '...YYYYYY...', 'YY.YYWYYY.YY', 'YY.YYYYYY.YY', '...YYYYYY...', '....YYYY....', '..Y......Y..', '.Y...YY...Y.', '.....YY.....'],
    cloud: ['............', '............', '.....WWW....', '....WWWWW...', '..WWWWWWWW..', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW', '.cccccccccc.', '............', '............', '............'],
    rain: ['.....WWW....', '....WWWWW...', '..WWWWWWWW..', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', '.cccccccccc.', '............', '..B...B...B.', '.B...B...B..', '............', '...B...B....', '..B...B.....'],
    storm: ['.....ccc....', '....ccccc...', '..cccccccc..', '.cccccccccc.', 'cccccccccccc', '.....YY.....', '....YY......', '...YYYYY....', '.B...YY...B.', 'B...YY...B..', '...YY.......', '...Y........'],
    snow: ['.....BB.....', '.B...BB...B.', '..B..BB..B..', '...B.BB.B...', '....BWWB....', 'BBBBWWWWBBBB', 'BBBBWWWWBBBB', '....BWWB....', '...B.BB.B...', '..B..BB..B..', '.B...BB...B.', '.....BB.....'],
    fog: ['............', '............', '..WWWWWWW...', '............', 'cccccccccc..', '............', '..WWWWWWWWWW', '............', 'ccccccccc...', '............', '...WWWWWWW..', '............'],
    dusk: ['............', '............', '.....OO.....', '.O...OO...O.', '..O......O..', '....OOOO....', '...OOYYOO...', '...OYYYYO...', 'OOOOOOOOOOOO', '............', '..OOOOOOOO..', '............'],
    smile: ['...oooooo...', '..oYYYYYYo..', '.oYYYYYYYYo.', 'oYYoYYYYoYYo', 'oYoYoYYoYoYo', 'oYYYYYYYYYYo', 'oYYYYYYYYYYo', 'oYoYYYYYYoYo', 'oYYoYYYYoYYo', '.oYYooooYYo.', '..oYYYYYYo..', '...oooooo...'],
    sad: ['...oooooo...', '..oBBBBBBo..', '.oBBBBBBBBo.', 'oBBoBBBBoBBo', 'oBBoBBBBoBBo', 'oBBWBBBBBBBo', 'oBBWBBBBBBBo', 'oBBBBooBBBBo', 'oBBBoBBoBBBo', '.oBBBBBBBBo.', '..oBBBBBBo..', '...oooooo...'],
    wow: ['...oooooo...', '..oYYYYYYo..', '.oYYYYYYYYo.', 'oYYoYYYYoYYo', 'oYYoYYYYoYYo', 'oYYYYYYYYYYo', 'oYYYYooYYYYo', 'oYYYoRRoYYYo', 'oYYYoRRoYYYo', '.oYYYooYYYo.', '..oYYYYYYo..', '...oooooo...'],
    sweat: ['...oooooo...', '..oYYYYYYoB.', '.oYYYYYYYoBB', 'oYYYYYYYYoBB', 'oYooYYYooYoo', 'oYYYYYYYYYYo', 'oYYYYYYYYYYo', 'oYYYYooYYYYo', 'oYYYoYYoYYYo', '.oYYYYYYYYo.', '..oYYYYYYo..', '...oooooo...'],
    ask: ['...oooooo...', '..oOOOOOOo..', '.oOOOWWOOOo.', 'oOOOWOOWOOOo', 'oOOOOOOWOOOo', 'oOOOOOWOOOOo', 'oOOOOWOOOOOo', 'oOOOOWOOOOOo', 'oOOOOOOOOOOo', '.oOOOWOOOOo.', '..oOOOOOOo..', '...oooooo...'],
    spark: ['.....oo.....', '.....YYo....', '....oYYo....', '...oYWWYo...', '.ooYWWWWYoo.', 'oYYWWWWWWYYo', '.ooYWWWWYoo.', '...oYWWYo...', '....oYYo....', '....oYYo....', '.....oo.....', '............'],
    note: ['......ooooo.', '.....oGGGGo.', '.....oGGGGo.', '.....oGooGo.', '.....oGo.oGo', '.....oGo.oGo', '..oooGo.ooGo', '.oGGGGooGGGo', 'oGGGGGoGGGGo', 'oGGGGooGGGo.', '.oooo..ooo..', '............'],
    g_feed: ['...oooooo...', '..oRRRRRRo..', '..oooooooo..', '.oOOOOOOOOo.', '.oOWWWWWWOo.', '.oOWoOOWWOo.', '.oOWOOOOoOo.', '.oOWoOOWWOo.', '.oOWWWWWWOo.', '.oOOOOOOOOo.', '.oOOOOOOOOo.', '..oooooooo..'],
    g_cond: ['....oooo....', '....oWWo....', '....oooo....', '...oBBBBo...', '..oBBBBBBo..', '..oWWWWWWo..', '..oWBBBBWo..', '..oWBBBBWo..', '..oWWWWWWo..', '..oBBBBBBo..', '..oBBBBBBo..', '...oooooo...'],
    g_net: ['..........oo', '.........oTo', '........oTo.', '..oooooooo..', '.oGGGGGGo...', 'oGcGcGcGo...', 'oGGcGcGGo...', 'oGcGcGcGo...', 'oGGcGcGGo...', '.oGcGcGo....', '..oGGGo.....', '...ooo......'],
    g_sand: ['............', '..oooooooo..', '.oTTTTTTTTo.', '.oTYYYYYYTo.', '.oTYoYYoYTo.', '.oTYYYYYYTo.', '.oTTTTTTTTo.', '.oTyTTyTTTo.', '.oTTTyTTyTo.', '.oTyTTTTTTo.', '.oTTTTyTTTo.', '..oooooooo..'],
    g_weed: ['..o....o....', '.oGo..oGo.o.', '.oGGo.oGooGo', '..oGGooGoGGo', '...oGGGGGGo.', '.oo.oGGGGo..', 'oGGooGGGo...', '.oGGGGGGo...', '..ooGGGo....', '...oTTTTo...', '...oTTTTo...', '...oooooo...'],
    g_wood: ['............', '.oo......oo.', 'oTTo...ooTTo', '.oTToooTTTo.', '..oTTTTTTo..', '.ooTTyTTo...', 'oTTTTTTTo...', '.ooTyTTTTo..', '..oTTooTTTo.', '.oTTo..oTTTo', '.oTo....oTTo', '.oo......oo.'],
    g_heat: ['....oooo....', '....oRRo....', '....oRRo....', '...oooooo...', '...oWWWWo...', '...oWROWo...', '...oWRWWo...', '...oWOWWo...', '...oWWROo...', '...oWROWo...', '...oWWWWo...', '...oooooo...'],
    g_filt: ['.oooooooooo.', '.oVVVVVVVVo.', '.oVooooooVo.', '.oVoBBBBoVo.', '.oVoBWBBoVo.', '.oVooooooVo.', '.oVVVVVVVVo.', '.oVoVoVoVVo.', '.oVoVoVoVVo.', '.oVoVoVoVVo.', '.oVVVVVVVVo.', '.oooooooooo.'],
    g_lamp: ['............', 'oooooooooooo', 'oVVVVVVVVVVo', 'oooooooooooo', '.YYYYYYYYYY.', '..YWWWWWWY..', '..Y.WWWW.Y..', '.Y...WW...Y.', '.Y...YY...Y.', 'Y....YY....Y', '............', '............'],
    g_salt: ['............', '...oooooo...', '..oWWWWWWo..', '.oWWWWWWWWo.', '.oBBBBBBBBo.', '.oBWWBBWWBo.', '.oBBWWWWBBo.', '.oBBBBBBBBo.', '.oWWWWWWWWo.', '.oWWWWWWWWo.', '.oWWWWWWWWo.', '..oooooooo..'],
    box: ['............', '.oooooooooo.', 'oTTTTooTTTTo', 'oTTTTooTTTTo', 'oooooooooooo', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', 'oTTTyyyyTTTo', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', 'oooooooooooo', '............'],
    clock: ['...oooooo...', '..oWWWWWWo..', '.oWWWoWWWWo.', 'oWWWWoWWWWWo', 'oWWWWoWWWWWo', 'oWWWWoWWWWWo', 'oWWWWooooWWo', 'oWWWWWWWWWWo', 'oWWWWWWWWWWo', '.oWWWWWWWWo.', '..oWWWWWWo..', '...oooooo...'],
    up: ['.....oo.....', '....oGGo....', '...oGGGGo...', '..oGGGGGGo..', '.oGGGGGGGGo.', 'ooooGGGGoooo', '...oGGGGo...', '...oGGGGo...', '...oGGGGo...', '...oooooo...', '............', '............'],
  };
  const IP = { o: OUT, Y: '#ffd34d', y: '#e0a52a', W: '#ffffff', R: '#f0506a', B: '#4fb4f0', b: '#3492cf', O: '#ff9a4a', V: '#8a7be0', T: '#a96f42', S: '#ffd9b8', G: '#63c08a', c: '#a9bfd2' }, ic = {};
  const LT = ['cart', 'lock', 'sound', 'mute', 'cup', 'gear', 'home', 'lab', 'biz', 'man', 'pause', 'play']; // 어두운 메뉴에서는 테두리를 밝게
  A.iconL = n => ic['l' + n] || (ic['l' + n] = map(I[n], LT.includes(n) ? { ...IP, o: n === 'cup' ? '#c98a1f' : n === 'lock' ? '#f3e3b4' : n === 'cart' ? '#ffd9b0' : n === 'pause' || n === 'play' ? '#00000000' : '#dbe7f2' } : IP));
  A.icon = n => ic[n] || (ic[n] = A.iconL(n).toDataURL());
  A.iconC = n => ic['c' + n] || (ic['c' + n] = map(I[n], IP));
  A.icons = Object.keys(I);

  // ---- 사람 14×20. look = 겉모습 번호, dir d 앞 · u 뒤 · r 오른쪽(l 은 뒤집음), f = 걸음 0~3
  const HAIR = ['#3a2a28', '#6b4226', '#a5673a', '#2b2b38', '#d8a24a', '#7a3b3b', '#8d8d96'], SKIN = ['#ffdcc0', '#f6c9a2', '#e2a878', '#b97a50'], TOP = ['#e76f51', '#2a9d8f', '#e9c46a', '#5b8bd0', '#c77dbb', '#6fbf5a', '#f4f1ea', '#d14b5a', '#4a4e8a', '#f0a35e'], BOT = ['#3d4a63', '#5a4636', '#2f3b3a', '#7b6a8c', '#8a8172'];
  const pc = {};
  A.person = (look, dir, f, uni) => {
    const flip = dir === 'l'; if (flip) dir = 'r'; const k = look + dir + f + (flip ? 'l' : '') + (uni || ''); if (pc[k]) return pc[k];
    const h = HAIR[look % 7], s = SKIN[(look >> 2) % 4], t = uni || TOP[(look >> 1) % 10], b = BOT[(look >> 3) % 5], long = (look >> 4) % 3, kid = !uni && look % 9 === 4;
    const [c, x] = mk(14, 20), p = (X, Y, W, H, C) => { x.fillStyle = C; x.fillRect(X, Y, W, H); }, up = f % 2 ? 0 : 1; let y = kid ? 4 : 0; y += (f % 2 ? 0 : 0);
    const L = kid ? 2 : 4;
    // 다리
    const ly = y + 14 - (kid ? 1 : 0); if (dir === 'r') { const d = [0, 2, 0, -2][f]; p(6 + d, ly, 3, L, b); p(6 - d, ly, 3, L, b); p(6 + d, ly + L, 4, 1, OUT); p(6 - d, ly + L, 4, 1, OUT); } else { const a = f === 1 ? 1 : 0, e = f === 3 ? 1 : 0; p(4, ly, 3, L - a, b); p(8, ly, 3, L - e, b); p(4, ly + L - a, 3, 1, OUT); p(8, ly + L - e, 3, 1, OUT); }
    const by = y + 9; // 몸
    p(3, by, 9, 6, OUT); p(4, by, 7, 5, t); p(4, by + 5, 7, 1, b); if (dir === 'r') { const d = [0, 1, 0, -1][f]; p(6 + d, by + 1, 2, 4, t); p(6 + d, by + 4, 2, 1, s); p(5 + d, by + 1, 1, 4, OUT); } else { p(2, by + 1 + (f === 1 ? 1 : 0), 2, 4, t); p(11, by + 1 + (f === 3 ? 1 : 0), 2, 4, t); p(2, by + 4 + (f === 1 ? 1 : 0), 2, 1, s); p(11, by + 4 + (f === 3 ? 1 : 0), 2, 1, s); }
    if (uni && dir === 'd') p(5, by + 1, 5, 4, '#fff8ea');
    // 머리
    p(3, y, 9, 10, OUT); p(2, y + 2, 11, 6, OUT); p(3, y + 1, 9, 8, s); p(3, y + 1, 9, 3, h);
    if (dir === 'u') { p(3, y + 1, 9, 7, h); } else if (dir === 'd') { p(3, y + 3, 1, 3, h); p(11, y + 3, 1, 3, h); p(5, y + 5, 1, 2, OUT); p(9, y + 5, 1, 2, OUT); p(4, y + 7, 1, 1, '#ff9a8a'); p(10, y + 7, 1, 1, '#ff9a8a'); } else { p(3, y + 1, 5, 6, h); p(9, y + 5, 1, 2, OUT); p(10, y + 7, 1, 1, '#ff9a8a'); }
    if (long === 1 && dir !== 'u') { p(2, y + 4, 2, 7, h); if (dir === 'd') p(11, y + 4, 2, 7, h); } if (long === 1 && dir === 'u') p(3, y + 7, 9, 4, h); if (long === 2 && !uni) p(3, y, 9, 2, TOP[(look >> 5) % 10]);
    if (uni) { p(3, y, 9, 2, uni); if (dir === 'd') p(4, y + 2, 7, 1, uni); if (dir === 'r') p(9, y + 2, 4, 1, uni); }
    let o = c; if (flip) { const [d, z] = mk(14, 20); z.translate(14, 0); z.scale(-1, 1); z.drawImage(c, 0, 0); o = d; } return pc[k] = o;
  };
  // ---- 동물 (미션)
  A.crab = f => pc['crab' + f] || (pc['crab' + f] = map([['r..........r', 'rr..k..k..rr', '.r..r..r..r.', '..rrRRRRrr..', '.rRRRRRRRRr.', '..rRRRRRRr..', '.r.r....r.r.', 'r...r..r...r'], ['.r........r.', 'rr..k..k..rr', '.r..r..r..r.', '..rrRRRRrr..', '.rRRRRRRRRr.', '..rRRRRRRr..', 'r..r....r..r', '..r......r..']][f % 2], { r: '#c23a2e', R: '#ff6d4d', k: OUT }));
  A.cat = f => pc['cat' + f] || (pc['cat' + f] = map([['..........o..o.', 'o.........oooo.', 'o........oOKOKo', '.o.ooooooOOOOOo', '.oOOoOOoOOOOwo.', '..oOOoOOoOOOo..', '..oOOOOOOOOo...', '..o.o....o.o...', '..o..o...o..o..'], ['..........o..o.', '.o........oooo.', '.o.......oOKOKo', '.o.ooooooOOOOOo', '.oOOoOOoOOOOwo.', '..oOOoOOoOOOo..', '..oOOOOOOOOo...', '...oo.....oo...', '...o.......o...']][f % 2], { o: '#5a3a24', O: '#f0a04b', w: '#fff', K: '#2f8f5a' }));

  // ---- 수조 + 받침대. 물고기는 살아 움직임
  const WT = { f: ['#8fd6e8', '#5fb4d2'], p: ['#9fe0cf', '#5cb8a4'], m: ['#6db7f2', '#3b78d0'] };
  A.WT = WT;
  A.cabinet = (x, id, X, Y, W, H) => {
    const c = D.CABS.find(k => k.id === id).c, p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    if (id === 'rack') { p(X, Y, W, 2, c[0]); p(X, Y + H - 4, W, 2, c[1]); [X, X + W - 2].forEach(a => p(a, Y, 2, H, c[1])); p(X + 3, Y + H - 9, 6, 5, '#9a8f7a'); }
    else if (id === 'plain') { p(X, Y, W, 3, c[0]); p(X, Y + 2, W, 1, c[1]); p(X, Y + H - 5, W, 2, c[0]); [X + 1, X + W - 5].forEach(a => { p(a, Y + 3, 4, H - 3, c[0]); p(a + 3, Y + 3, 1, H - 3, c[1]); }); p(X + 7, Y + H - 11, 5, 6, '#4b5563'); }
    else if (id === 'light') { p(X, Y, W, 2, c[0]); p(X, Y + 2, W, 3, c[1]); p(X, Y + 2, 2, H - 2, c[0]); p(X + W - 2, Y + 2, 2, H - 2, c[0]); p(X + 2, Y + 5, W - 4, H - 8, '#cfc6b4'); p(X, Y + H - 3, W, 3, c[0]); p(X + 6, Y + H - 9, 5, 6, '#3f7d5a'); }
    else { p(X, Y, W, H, c[1]); p(X, Y, W, H - 2, c[0]); p(X, Y, W, 1, '#ffffff55'); p(X + 1, Y + 2, W - 2, H - 5, c[0]); if (id === 'pure') for (let i = 3; i < H - 4; i += 3) p(X + 2, Y + i, W - 4, 1, '#00000018'); p(X + (W >> 1), Y + 2, 1, H - 5, c[1]); p(X + (W >> 1) - 3, Y + 4, 1, 3, id === 'mono' ? '#33302c' : '#e8c48a'); p(X + (W >> 1) + 3, Y + 4, 1, 3, id === 'mono' ? '#33302c' : '#e8c48a'); p(X + 1, Y + H - 2, W - 2, 2, '#2b211b'); }
  };
  A.water = (x, t, X, Y, W, H, T, seed) => {
    const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, w = t && t.t ? WT[t.t] : WT.f, d = t ? 1 - t.water / 100 : 0;
    p(X, Y, W, H, w[0]); p(X, Y + Math.floor(H * .5), W, Math.ceil(H * .5), w[1]); x.globalAlpha = .5; p(X, Y + Math.floor(H * .3), W, Math.floor(H * .2), w[1]); x.globalAlpha = 1;
    for (let i = 0; i < W; i += 7) { x.globalAlpha = .16; p(X + (i + Math.floor(T * 3)) % W, Y, 2, H, '#fff'); } x.globalAlpha = 1;
    p(X, Y + H - 2, W, 2, t && t.t === 'm' ? '#f3ead2' : t && t.t === 'p' ? '#6b5139' : '#d9b980');
    const n = Math.floor(W / 7); for (let i = 0; i < n; i++) { const sx = X + 2 + i * 7 + (seed * 3 + i * 5) % 4, hh = 3 + (seed + i * 7) % Math.max(3, Math.floor(H * .5)); if (t && t.t === 'p') for (let k = 0; k < hh; k++) p(sx + Math.round(Math.sin(T * 1.6 + k * .7 + i) * .8), Y + H - 3 - k, k % 2 ? 1 : 2, 1, i % 3 ? '#3f9b55' : '#d0584a'); else if (t && t.t === 'm') { p(sx, Y + H - 5, 4, 3, ['#b06a9a', '#e08a5a', '#7a6fc0'][i % 3]); p(sx + 1, Y + H - 6, 2, 1, '#ffd0e0'); } else if (i % 2) { p(sx, Y + H - 4, 4, 2, '#8a8078'); p(sx + 1, Y + H - 5, 2, 1, '#a59b92'); } else for (let k = 0; k < Math.min(5, hh); k++) p(sx + Math.round(Math.sin(T * 1.4 + k + i) * .7), Y + H - 3 - k, 1, 1, '#4c9a5a'); }
    if (d > .3) { x.globalAlpha = Math.min(.62, (d - .3) * .95); p(X, Y, W, H, '#6d7a35'); x.globalAlpha = 1; }
    p(X, Y, W, 1, '#ffffffaa');
  };
  // 헤엄: 저마다 다른 속도 · 방향, 돌 때 잠깐 멈춤
  A.swim = (x, t, X, Y, W, H, T, seed, rare, big) => {
    if (!t || !t.n || !t.sp) return; const s = D.SPECIES.find(k => k.id === t.sp), im = A.fish(t.sp), fw = im.width, fh = im.height, max = big ? 14 : Math.max(1, Math.floor(W * H / (fw * fh * 1.7))), n = Math.min(t.n, max), floor = ['cory', 'shrimp', 'pleco', 'axo', 'ray', 'coral'].includes(t.sp), sick = t.hp < 35;
    for (let i = 0; i < n; i++) { const r = Math.sin((seed + 1) * 12.9 + i * 78.2) * 43758.5, q = r - Math.floor(r), v = (.1 + q * .16) * (s.sp > 5 ? .5 : 1) * (sick ? .35 : 1), rx = Math.max(0, W - fw), ph = T * v + q * 9 + i, sw = t.sp === 'coral' ? (i + .5) / n : (1 - Math.cos(ph)) / 2, dir = Math.sin(ph) > 0, fy = floor ? H - fh - 1 - (t.sp === 'shrimp' ? (i % 3) * 3 : 0) : (H - fh - 3) * (.08 + .84 * ((q * 7.3 + i * .37) % 1)) + Math.sin(T * (1 + q) + i) * 1.2; x.drawImage(A.fish(t.sp, t.sp !== 'coral' && !dir, rare && i === 0), Math.round(X + rx * sw), Math.round(Y + Math.max(1, Math.min(H - fh - 1, fy)) + (sick ? Math.sin(T) - 1 : 0))); }
    for (let i = 0; i < 3; i++) { const b = (T * .35 + i * .33 + seed * .17) % 1; x.fillStyle = '#ffffffcc'; x.fillRect(Math.round(X + W * .82 + Math.sin(T * 3 + i * 2)), Math.round(Y + H - 3 - b * (H - 4)), 1, 1); }
  };
  A.tank = (x, t, X, Y, T, seed, rare) => { // X = 가운데, Y = 바닥(발)
    const z = D.SIZES.find(k => k.id === t.size), W = z.w, H = z.h, CH = 14, L = X - (W >> 1), top = Y - CH - H;
    x.fillStyle = '#00000030'; x.fillRect(L - 1, Y - 1, W + 4, 3); A.cabinet(x, t.cab, L - 1, Y - CH, W + 2, CH);
    x.fillStyle = OUT; x.fillRect(L - 1, top - 3, W + 2, H + 3); x.fillStyle = '#f7fbff'; x.fillRect(L, top - 2, W, 2); x.save(); x.beginPath(); x.rect(L, top, W, H); x.clip(); A.water(x, t, L, top, W, H, T, seed); A.swim(x, t, L, top, W, H, T, seed, rare); x.restore(); x.fillStyle = '#ffffff66'; x.fillRect(L + 1, top + 2, 1, H - 6); x.fillRect(L + 3, top + 2, 1, 4);
  };

  // ---- 꾸미기 물건 (X 가운데, Y 바닥)
  A.deco = (x, id, X, Y, T) => {
    const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(X + a), Math.round(Y + b), w, h); }, sh = w => p(-w / 2, -1, w, 3, '#00000028');
    if (id === 'plant') { sh(12); p(-4, -8, 9, 8, '#c96f4a'); p(-5, -9, 11, 2, '#e08a5f'); for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4 + Math.sin(T * .9 + i) * .05; for (let k = 2; k < 11; k++) p(Math.sin(a) * k, -9 - Math.cos(a) * k, 2, 2, i % 2 ? '#3f9b55' : '#5cbf6a'); } }
    if (id === 'bench') { sh(28); p(-13, -8, 26, 3, '#c98f55'); p(-13, -5, 26, 1, '#9a6538'); p(-11, -5, 3, 5, '#7b4d2b'); p(8, -5, 3, 5, '#7b4d2b'); }
    if (id === 'rug') { const w = 44; for (let i = 0; i < 12; i++) p(-w / 2 + Math.abs(i - 5.5) * .8, -12 + i, w - Math.abs(i - 5.5) * 1.6, 1, ['#3f8fb0', '#58aac8', '#dff3f5'][(Math.floor(i / 2)) % 3]); }
    if (id === 'cafe') { sh(30); p(-15, -14, 30, 14, OUT); p(-14, -13, 28, 12, '#8a5a3b'); p(-14, -13, 28, 3, '#e8c48a'); p(-11, -19, 7, 6, '#4a4e57'); p(-10, -18, 5, 2, '#d14b5a'); p(3, -17, 3, 4, '#fff'); p(8, -17, 3, 4, '#fff'); for (let i = 0; i < 3; i++) { const b = (T * .5 + i * .33) % 1; x.globalAlpha = 1 - b; p(4 + Math.sin(T * 2 + i * 2), -19 - b * 7, 1, 1, '#fff'); x.globalAlpha = 1; } p(-14, -26, 28, 4, '#fff8ea'); for (let i = 0; i < 28; i += 8) p(-14 + i, -26, 4, 4, '#d14b5a'); p(-14, -22, 1, 9, OUT); p(13, -22, 1, 9, OUT); }
    if (id === 'jelly') { sh(20); p(-9, -44, 18, 44, OUT); p(-8, -5, 16, 5, '#3a3450'); p(-8, -43, 16, 4, '#3a3450'); const g = ['#2a3f8f', '#4a5fd0', '#7a4fc0'][Math.floor(T * .3) % 3]; p(-8, -39, 16, 34, g); for (let i = 0; i < 3; i++) { const yy = -14 - ((T * 3 + i * 11) % 30) * .75, sx = -4 + i * 3 + Math.sin(T + i * 2), sq = Math.sin(T * 3 + i) > 0 ? 1 : 0; x.globalAlpha = .85; p(sx - 2 + sq, yy, 5 - sq * 2, 2 + sq, '#ffd6f5'); p(sx - 1, yy + 2, 1, 4, '#ffb0e8'); p(sx + 1, yy + 2, 1, 3, '#ffb0e8'); x.globalAlpha = 1; } p(-7, -38, 1, 30, '#ffffff66'); }
  };
  A.wallDeco = (x, id, X, Y, T, W) => { const p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(X + a), Math.round(Y + b), w, h); };
    if (id === 'sign') { const on = Math.sin(T * 9) > -.95; p(-17, 0, 34, 13, OUT); p(-16, 1, 32, 11, '#2b2f55'); const c = on ? '#5ff0ff' : '#3a6a80', d = on ? '#ff7ac0' : '#7a4a66'; [[-12, 4, 8, 1], [-13, 5, 1, 3], [-12, 8, 8, 1], [-4, 5, 1, 1], [-3, 6, 1, 1], [-4, 7, 1, 1], [-2, 4, 1, 1], [-2, 8, 1, 1]].forEach(r => p(...r, c)); p(-10, 6, 1, 1, '#fff'); [2, 5, 8, 11].forEach((a, i) => p(a, 5 + Math.round(Math.sin(T * 3 + i) * 1), 2, 3, d)); }
    if (id === 'photo') { p(-13, 0, 26, 30, OUT); p(-12, 1, 24, 28, '#ffd9e6'); p(-12, 17, 24, 12, '#ffb3cc'); p(-7, 6, 14, 9, '#fff'); x.drawImage(A.fish('clown'), Math.round(X - 6), Math.round(Y + 7)); p(-10, 3, 2, 2, '#fff'); p(8, 4, 2, 2, '#fff'); }
    if (id === 'tunnel') { p(-W / 2, 0, W, 27, OUT); x.save(); x.beginPath(); x.rect(X - W / 2 + 1, Y + 1, W - 2, 25); x.clip(); A.water(x, { t: 'm', water: 100 }, X - W / 2 + 1, Y + 1, W - 2, 25, T, 3); A.swim(x, { sp: 'ray', n: 2, hp: 100 }, X - W / 2 + 1, Y + 1, W - 2, 20, T * .8, 8, 0, 1); A.swim(x, { sp: 'tang', n: 4, hp: 100 }, X - W / 2 + 1, Y + 1, W - 2, 20, T, 5, 0, 1); x.restore(); }
  };
  // 상패
  A.trophy = (x, X, Y, c, T) => { const p = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X + a), Math.round(Y + b), w, h); }; p(-9, -26, 18, 12, OUT); p(-8, -25, 16, 10, c); p(-6, -15, 12, 3, OUT); p(-5, -15, 10, 2, c); p(-2, -12, 4, 5, c); p(-13, -24, 4, 1, c); p(-13, -23, 1, 5, c); p(-12, -18, 3, 1, c); p(9, -24, 4, 1, c); p(12, -23, 1, 5, c); p(9, -18, 3, 1, c); p(-7, -7, 14, 7, OUT); p(-6, -6, 12, 5, '#6b4226'); p(-3, -5, 6, 3, '#ffe9a8'); p(-6, -24, 2, 7, '#ffffff99'); const s = (T * 1.2) % 2; if (s < 1) { p(4, -23 + s * 2, 1, 3, '#fff'); p(3, -22 + s * 2, 3, 1, '#fff'); } };
  R.AQA = A;
})(window);
