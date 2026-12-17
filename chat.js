/* ARKAIN 온라인 쇼룸 — AI 상담 위젯 (chat.js)
   쇼룸의 모든 화면 오른쪽 아래에 말풍선 단추를 띄우고, 누르면 상담 창을 연다. 한 파일(순수 JS + CSS, 외부 라이브러리 없음).
   넣는 법: 각 화면 </body> 바로 위에 한 줄  <script src="../chat.js?v=1" defer></script>  (맨 위 폴더의 화면은 src="chat.js?v=1")
   · 답은 아카인 서버 함수(showroom-chat)가 만든다(자주 묻는 질문은 정해진 답 · 그 밖은 AI). 자세한 상담은 네이버 톡톡 단추로 잇는다.
   · 이 파일에는 열쇠 · 비밀 값이 없다(공개 저장소).
   · 대화는 이 탭에서만 이어진다(sessionStorage). 「새 대화」 를 누르면 새로 시작한다.
   · 보고 있는 제품(라인 · 색 · 크기)을 읽어 함께 보낸다 — 읽기만 한다: window.ARKAIN_CHAT_CTX() → 맞춤 화면 주소(#mono-600-450-…) → ?l=라인
   · 맞춤 화면이 다른 화면 안에 들어가 있을 때(?embed=1)는 띄우지 않는다(바깥 화면의 단추 하나만).
   · 끄기: 아래 CHAT_URL 을 '' 로 바꾸거나, 화면에서 window.ARKAIN_CHAT_OFF = true */
(function () {
  'use strict';
  // ───── 설정(여기 한 곳) ─────
  var CHAT_URL = 'https://csjaahxrllmfdcjhjqxd.supabase.co/functions/v1/showroom-chat';   // 서버 함수 주소
  var TALK_URL = 'https://talk.naver.com/ct/w49ii45?frm=psf';   // 네이버 톡톡 상담 — config.js 의 talk 와 같은 값(config.js 를 읽지 않는 화면용)
  var KAKAO_HOME = 'https://pf.kakao.com/_qvjvn';   // 보조: 카카오톡 채널 — config.js 의 kakao 주소에서 /chat 을 뗀 것과 같은 값
  var MAX = 500, WAIT_MS = 30000, KEEP = 60;
  var K_SID = 'arkchat.sid', K_LOG = 'arkchat.log';
  var T = {
    title: '아카인 AI 상담', open: 'AI 상담', openLabel: 'AI 상담 열기', close: '상담 창 닫기', fresh: '새 대화', send: '보내기',
    hello: '안녕하세요, 아카인 AI 상담입니다. 크기 · 가격 · 제작 기간처럼 궁금한 점을 물어봐 주세요.',
    notice: ['AI 가 답하는 자동 상담입니다.', '대화 내용은 상담 품질을 높이기 위해 아카인에 저장됩니다(90일 보관).', '주문번호 · 전화번호 · 주소 같은 개인정보는 적지 마세요.', '실제 가격 · 일정은 상담원이 확정합니다.'],
    place: '궁금한 점을 적어 주세요', typing: '답변을 쓰는 중…', talk: '네이버 톡톡 상담', kakao: '카카오톡 채널', foot: 'AI 자동 상담 · 실제 가격 · 일정은 상담원이 확정',
    copyHint: '톡톡 상담을 시작할 때 아래 문장을 붙여 넣어 주세요.', copy: '문장 복사', copied: '복사했습니다',
    fail: '지금은 AI 상담 연결이 원활하지 않습니다. 잠시 뒤 다시 시도하시거나 네이버 톡톡으로 문의해 주세요.',
    limit: '문의가 많아 잠시 쉬어 갑니다. 조금 뒤 다시 시도하시거나 네이버 톡톡으로 문의해 주세요.'
  };
  var CHIPS = [
    ['크기 · 맞춤', '제 수조 크기에 맞춰 만들 수 있나요? 추가금은 어떻게 되나요?', 'size_custom'],   // 셋째 값 = 서버의 정해진 답 규칙 id(AI 를 부르지 않고 바로 답한다)
    ['가격 · 할인', '가격은 어떻게 정해지나요? 할인도 있나요?', 'price'],
    ['제작 · 배송 기간', '주문하면 받기까지 얼마나 걸리나요?', 'leadtime'],
    ['색상 · 옵션', '어떤 색과 옵션을 고를 수 있나요?', 'option_color'],
    ['주문 변경 · 취소', '주문한 뒤에 변경이나 취소를 할 수 있나요?', 'cancel_change'],
    ['상담원 연결', '상담원과 연결해 주세요.', 'agent']
  ];
  var ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var CSS = [
    ':host{all:initial;position:fixed;right:0;bottom:0;width:0;height:0;z-index:70;font-family:"Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;--ink:#1d1d1f;--sub:#6e6e73;--line:#e5e2dc;--bg2:#f5f3ef;--esp:#2b211b;--wal:#8a5a3b;--b:20px}',
    '*{box-sizing:border-box;letter-spacing:-.01em}',
    'button,textarea{font:inherit;color:inherit}',
    'button:focus-visible,a:focus-visible,textarea:focus-visible{outline:2px solid var(--wal);outline-offset:2px}.pn:focus{outline:none}',
    '.fab{position:fixed;right:20px;bottom:var(--b);height:52px;min-width:52px;padding:0 20px 0 16px;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:var(--esp);color:#fff;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 6px 22px rgba(0,0,0,.22);transition:transform .2s,bottom .25s}',
    '.fab:hover{background:#3d2f26}.fab:active{transform:scale(.96)}.fab[hidden],.pn[hidden],.chips[hidden],.ty[hidden]{display:none}',
    '.pn{position:fixed;right:20px;bottom:var(--b);width:380px;max-width:calc(100vw - 24px);height:min(620px,calc(100vh - var(--b) - 84px));min-height:340px;display:flex;flex-direction:column;background:#fff;color:var(--ink);border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,.24);overflow:hidden;animation:in .22s ease}',
    '@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '.hd{flex:none;display:flex;align-items:center;gap:8px;padding:14px 12px 12px 18px;border-bottom:1px solid var(--line)}',
    '.hd b{flex:1;font-size:17px;font-weight:800;word-break:keep-all}',
    '.hb{flex:none;height:44px;min-width:44px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--sub);font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.hb:hover{background:var(--bg2);color:var(--ink)}',
    '.lg{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 16px 8px;display:flex;flex-direction:column;gap:10px}',
    '.nt{margin:0;padding:10px 12px 10px 28px;border-radius:12px;background:var(--bg2);color:var(--sub);font-size:12.5px;line-height:1.6;word-break:keep-all}',
    '.m{max-width:86%;padding:10px 14px;border-radius:16px;font-size:15px;line-height:1.6;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}',
    '.m.a,.m.e{align-self:flex-start;background:var(--bg2);border-bottom-left-radius:6px}.m.u{align-self:flex-end;background:var(--esp);color:#fff;border-bottom-right-radius:6px}.m.e{background:#fff;box-shadow:inset 0 0 0 1.5px var(--line)}',
    '.kk{align-self:flex-start;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;background:#fff;color:var(--esp);box-shadow:inset 0 0 0 1.5px var(--esp);font-size:14.5px;font-weight:700;text-decoration:none}.kk:hover{background:var(--bg2)}',
    '.kk.tk{background:#03c75a;color:#fff;box-shadow:none;min-height:48px;padding:0 22px;font-size:15.5px}.kk.tk:hover{background:#02b351}',
    '.hf{align-self:stretch;display:flex;flex-direction:column;gap:8px;align-items:flex-start}.cp{align-self:stretch;padding:10px 12px;border-radius:12px;background:var(--bg2);color:var(--sub);font-size:12.5px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}.cp q{display:block;margin:4px 0 8px;color:var(--ink);quotes:none}',
    '.cb,.k2{min-height:44px;padding:0 14px;border:0;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}.k2{color:var(--sub);background:transparent}',
    '.chips{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 6px}',
    '.chip{min-height:44px;padding:0 14px;border:0;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--line);font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}.chip:hover{box-shadow:inset 0 0 0 1.5px var(--esp)}',
    '.ty{align-self:flex-start;padding:10px 14px;border-radius:16px;background:var(--bg2);color:var(--sub);font-size:14px;animation:pulse 1.2s ease-in-out infinite}',
    '@keyframes pulse{50%{opacity:.45}}',
    '.ft{flex:none;border-top:1px solid var(--line);padding:10px 12px calc(8px + env(safe-area-inset-bottom))}',
    '.row{display:flex;align-items:flex-end;gap:8px}',
    '.in{flex:1;min-width:0;min-height:44px;max-height:120px;resize:none;border:0;border-radius:14px;background:var(--bg2);padding:11px 14px;font-size:16px;line-height:1.4;word-break:keep-all}',
    '.sd{flex:none;height:44px;min-width:64px;padding:0 16px;border:0;border-radius:999px;background:var(--esp);color:#fff;font-size:15px;font-weight:700;cursor:pointer}.sd:disabled{opacity:.4;cursor:default}',
    '.sm{display:flex;justify-content:space-between;gap:10px;margin-top:6px;padding:0 4px;color:var(--sub);font-size:11.5px;line-height:1.5;word-break:keep-all}.sm span:last-child{flex:none;font-variant-numeric:tabular-nums}',
    '@media (max-width:600px){.fab{right:14px;width:52px;padding:0;justify-content:center}.fab span{display:none}.pn{right:0;left:0;bottom:0;width:100%;max-width:none;height:min(86vh,640px);height:min(86dvh,640px);border-radius:20px 20px 0 0}}',
    '@media (prefers-reduced-motion:reduce){.pn,.ty{animation:none}.fab{transition:none}}',
    '@media print{:host{display:none!important}}'
  ].join('');

  if (!CHAT_URL || window.ARKAIN_CHAT_OFF || window.ArkainChat) return;
  try { if (/[?&]embed=1/.test(location.search) || window.top !== window.self) return; } catch (e) { return; }

  // ───── 이 탭의 대화(세션 번호 · 주고받은 글) ─────
  var store = { get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { } }, del: function (k) { try { window.sessionStorage.removeItem(k); } catch (e) { } } };
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { }
    var b = [], i; try { b = Array.prototype.slice.call(crypto.getRandomValues(new Uint8Array(16))); } catch (e) { for (i = 0; i < 16; i++) b.push(Math.floor(Math.random() * 256)); }
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = b.map(function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  // 서버가 준 값도 그대로 믿지 않는다: 톡톡 주소는 talk.naver.com 만, 후속 단추는 글자 값만
  function talkUrl(u) { return typeof u === 'string' && /^https:\/\/talk\.naver\.com\/[A-Za-z0-9\/?=&_.-]+$/.test(u) ? u : ''; }
  function handoffOk(h) { var u = h && talkUrl(h.url); return u ? { url: u, copy: typeof h.copy === 'string' ? h.copy.slice(0, 200) : '' } : null; }
  function chipsOk(c) { return Array.isArray(c) ? c.filter(function (x) { return x && typeof x.label === 'string' && typeof x.q === 'string' && typeof x.id === 'string'; }).slice(0, 3).map(function (x) { return { id: x.id.slice(0, 40), label: x.label.slice(0, 30), q: x.q.slice(0, 120) }; }) : []; }
  var S = { open: false, busy: false, sid: store.get(K_SID) || '', log: [] };
  try { var saved = JSON.parse(store.get(K_LOG) || '[]'); if (Array.isArray(saved)) S.log = saved.filter(function (m) { return m && typeof m.t === 'string' && /^[uae]$/.test(m.r); }).map(function (m) { return { r: m.r, t: m.t, h: handoffOk(m.h), c: chipsOk(m.c) }; }).slice(-KEEP); } catch (e) { }
  function sid() { if (!S.sid) { S.sid = uuid(); store.set(K_SID, S.sid); } return S.sid; }
  function keep() { store.set(K_LOG, JSON.stringify(S.log.slice(-KEEP))); }

  // ───── 보고 있는 제품(읽기만) ─────
  function ctx() {
    var c = null, f, m, q, page = 'home', p = String(location.pathname || '');
    if (/fit\.html/.test(p)) page = 'fit'; else if (/lines\.html/.test(p)) page = 'lines'; else if (/line\.html/.test(p)) page = 'line'; else if (/v4\.html/.test(p)) page = 'v4';
    try { if (typeof window.ARKAIN_CHAT_CTX === 'function') c = window.ARKAIN_CHAT_CTX(); } catch (e) { c = null; }
    if (!c) try { f = document.getElementById('fitf'); if (f && f.contentWindow && typeof f.contentWindow.ARKAIN_CHAT_CTX === 'function') c = f.contentWindow.ARKAIN_CHAT_CTX(); } catch (e) { c = null; }
    if (!c) try {
      m = /^#(mono|pure|light)-(\d+)-(\d+)-(\d+)-([^-]+)/.exec(decodeURIComponent(location.hash || ''));
      if (m) c = m[1] === 'light' ? { line: m[1], w: +m[2], d: +m[3], tier: +m[4], fin: m[5] } : { line: m[1], w: +m[2], d: +m[3], h: +m[4], fin: m[5] };
      else { q = /[?&]l=(mono|pure|light)\b/.exec(location.search || ''); if (q) c = { line: q[1] }; }
    } catch (e) { c = null; }
    c = c && typeof c === 'object' ? c : {};
    if (c.line === 'plain') c = {};      // v6.2: 상담 서버가 플레인을 배우기 전까지 제품 정보를 붙이지 않음
    return { line: c.line, fin: c.fin, w: c.w, d: c.d, h: c.h, tier: c.tier, page: page };
  }
  function fallbackTalk() { var k = window.ARKAIN_LINKS && window.ARKAIN_LINKS.talk; return { url: talkUrl(k) || TALK_URL, copy: '' }; }
  function kakaoUrl() {
    var k = window.ARKAIN_LINKS && window.ARKAIN_LINKS.kakao;
    return /^https:\/\/pf\.kakao\.com\/_[A-Za-z0-9]+(\/chat\/?)?$/.test(k || '') ? k.replace(/\/chat\/?$/, '') : KAKAO_HOME;
  }

  // ───── 화면 만들기(그림자 DOM: 쇼룸 화면의 CSS 와 서로 섞이지 않는다) ─────
  function el(tag, cls, text, attrs) {
    var e = document.createElement(tag), k;
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (attrs) for (k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  var host = el('div', '', null, { id: 'arkain-chat' });
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var style = el('style'); style.textContent = CSS; root.appendChild(style);
  var fab = el('button', 'fab', null, { type: 'button', 'aria-label': T.openLabel, 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'akc-panel' });
  fab.innerHTML = ICON; fab.appendChild(el('span', '', T.open));
  var pn = el('div', 'pn', null, { id: 'akc-panel', role: 'dialog', 'aria-label': T.title, tabindex: '-1' }); pn.hidden = true;
  var hd = el('div', 'hd'); hd.appendChild(el('b', '', T.title));
  var bNew = el('button', 'hb', T.fresh, { type: 'button' });
  var bX = el('button', 'hb', null, { type: 'button', 'aria-label': T.close }); bX.innerHTML = ICON_X;
  hd.appendChild(bNew); hd.appendChild(bX);
  var lg = el('div', 'lg', null, { role: 'log', 'aria-live': 'polite', 'aria-label': '대화 내용' });
  var nt = el('ul', 'nt'); T.notice.forEach(function (s) { nt.appendChild(el('li', '', s)); });
  var chips = el('div', 'chips', null, { role: 'group', 'aria-label': '자주 묻는 질문' });
  CHIPS.forEach(function (c) { var b = el('button', 'chip', c[0], { type: 'button' }); b.addEventListener('click', function () { send(c[1], c[2]); }); chips.appendChild(b); });
  var more = el('div', 'chips', null, { role: 'group', 'aria-label': '이어서 물어보기' }); more.hidden = true;
  var ty = el('div', 'ty', T.typing, { role: 'status' }); ty.hidden = true;
  var ft = el('div', 'ft'), row = el('div', 'row');
  var input = el('textarea', 'in', null, { rows: '1', maxlength: String(MAX), placeholder: T.place, 'aria-label': T.place, enterkeyhint: 'send' });
  var bSend = el('button', 'sd', T.send, { type: 'button' }); bSend.disabled = true;
  var count = el('span', '', '0/' + MAX);
  var sm = el('div', 'sm'); sm.appendChild(el('span', '', T.foot)); sm.appendChild(count);
  row.appendChild(input); row.appendChild(bSend); ft.appendChild(row); ft.appendChild(sm);
  pn.appendChild(hd); pn.appendChild(lg); pn.appendChild(ft);
  root.appendChild(fab); root.appendChild(pn);

  function copyText(text, btn) {
    var okFn = function () { btn.textContent = T.copied; };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(okFn, function () { }); return; } } catch (e) { }
    try { var ta = el('textarea'); ta.value = text; root.appendChild(ta); ta.select(); document.execCommand('copy'); root.removeChild(ta); okFn(); } catch (e) { }
  }
  function clicked() {   // 톡톡 단추를 눌렀다는 기록만 남긴다(글 없음)
    try { fetch(CHAT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session: sid(), event: 'handoff_click' }), keepalive: true }).catch(function () { }); } catch (e) { }
  }
  function bubble(m) {
    var b = el('div', 'm ' + m.r, m.t), box, a, cp, cb; lg.insertBefore(b, more);
    if (!m.h) return;
    box = el('div', 'hf');   // 자세한 상담 → 네이버 톡톡(큰 단추) · 붙여 넣을 한 줄 · 보조로 카카오톡 채널
    a = el('a', 'kk tk', T.talk, { href: m.h.url, target: '_blank', rel: 'noopener' }); a.addEventListener('click', clicked); box.appendChild(a);
    if (m.h.copy) { cp = el('div', 'cp', T.copyHint); cp.appendChild(el('q', '', m.h.copy)); cb = el('button', 'cb', T.copy, { type: 'button' }); cb.addEventListener('click', function () { copyText(m.h.copy, cb); }); cp.appendChild(cb); box.appendChild(cp); }
    box.appendChild(el('a', 'k2', T.kakao, { href: kakaoUrl(), target: '_blank', rel: 'noopener' }));
    lg.insertBefore(box, more);
  }
  function follow() {   // 마지막 답에 딸린 후속 단추 1~3개
    var last = S.log[S.log.length - 1], c = last && last.r === 'a' ? (last.c || []) : [];
    while (more.firstChild) more.removeChild(more.firstChild);
    c.forEach(function (x) { var b = el('button', 'chip', x.label, { type: 'button' }); b.addEventListener('click', function () { send(x.q, x.id); }); more.appendChild(b); });
    more.hidden = !c.length || S.busy;
  }
  function paint() {   // 대화 전체를 다시 그린다: 인사 → 안내 → (빠른 질문) → 주고받은 글 → 쓰는 중
    while (lg.firstChild) lg.removeChild(lg.firstChild);
    lg.appendChild(el('div', 'm a', T.hello)); lg.appendChild(nt); lg.appendChild(chips); lg.appendChild(more); lg.appendChild(ty);
    chips.hidden = S.log.length > 0;
    S.log.forEach(bubble); follow();
    bottom();
  }
  function bottom() { lg.scrollTop = lg.scrollHeight; }
  function add(r, t, h, c) { var m = { r: r, t: String(t), h: handoffOk(h), c: chipsOk(c) }; S.log.push(m); if (S.log.length > KEEP) S.log = S.log.slice(-KEEP); keep(); chips.hidden = true; bubble(m); follow(); bottom(); }
  function sync() {
    var v = String(input.value || ''), n = Array.from(v).length;
    if (n > MAX) { input.value = v = Array.from(v).slice(0, MAX).join(''); n = MAX; }
    count.textContent = n + '/' + MAX; bSend.disabled = S.busy || !v.trim();
  }
  function busy(on) { S.busy = on; ty.hidden = !on; if (on) more.hidden = true; input.disabled = on; if (on) lg.setAttribute('aria-busy', 'true'); else lg.removeAttribute('aria-busy'); sync(); bottom(); }

  // ───── 보내기 ─────
  function send(text, chip) {
    var msg = Array.from(String(text == null ? input.value : text).trim()).slice(0, MAX).join('');
    if (!msg || S.busy) return;
    if (text == null) { input.value = ''; }
    add('u', msg); busy(true);
    var ac = typeof AbortController === 'function' ? new AbortController() : null, timer = setTimeout(function () { if (ac) ac.abort(); }, WAIT_MS);
    var done = function (r, t, h, c) { clearTimeout(timer); busy(false); add(r, t, h, c); if (S.open && wide()) try { input.focus(); } catch (e) { } };
    fetch(CHAT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(chip ? { session: sid(), message: msg, ctx: ctx(), chip: chip } : { session: sid(), message: msg, ctx: ctx() }), signal: ac ? ac.signal : undefined })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { status: res.status, d: d || {} }; }); })
      .then(function (x) {
        var d = x.d;
        if (x.status === 200 && typeof d.reply === 'string' && d.reply) done('a', d.reply, d.handoff, d.chips);
        else done('e', typeof d.message === 'string' && d.message ? d.message : (x.status === 429 ? T.limit : T.fail), handoffOk(d.handoff) || fallbackTalk());
      })
      .catch(function () { done('e', T.fail, fallbackTalk()); });
  }

  // ───── 열기 · 닫기 · 새 대화 ─────
  function wide() { try { return window.matchMedia('(min-width: 601px)').matches; } catch (e) { return true; } }
  function open() {
    if (S.open) return; S.open = true; pn.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true'); paint(); place();
    try { (wide() ? input : pn).focus(); } catch (e) { }
  }
  function close() {
    if (!S.open) return; S.open = false; pn.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false');
    try { fab.focus(); } catch (e) { }
  }
  function reset() { if (S.busy) return; S.sid = ''; S.log = []; store.del(K_SID); store.del(K_LOG); input.value = ''; sync(); paint(); try { input.focus(); } catch (e) { } }
  fab.addEventListener('click', open); bX.addEventListener('click', close); bNew.addEventListener('click', reset);
  bSend.addEventListener('click', function () { send(); });
  input.addEventListener('input', sync);
  input.addEventListener('keydown', function (e) {   // Enter = 보내기, Shift+Enter = 줄바꿈. 한글 조합 중에는 보내지 않는다
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(); }
  });
  pn.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Esc') { e.stopPropagation(); close(); } });
  document.addEventListener('keydown', function (e) { if (S.open && (e.key === 'Escape' || e.key === 'Esc')) close(); });

  // ───── 자리 잡기: 화면 아래 고정 막대(맞춤 화면의 주문 단추 줄 .foot — 안에 넣은 맞춤 화면 포함)와 겹치지 않게 위로 올린다 ─────
  function rects() {
    var out = [], i, a, f, ir, r, fd;
    try { a = document.querySelectorAll('.foot'); for (i = 0; i < a.length; i++) { r = a[i].getBoundingClientRect(); if (r.width && r.height) out.push({ top: r.top, bottom: r.bottom, right: r.right }); } } catch (e) { }
    try {
      f = document.getElementById('fitf'); fd = f && f.contentDocument; a = fd ? fd.querySelectorAll('.foot') : [];
      if (a.length) { ir = f.getBoundingClientRect(); for (i = 0; i < a.length; i++) { r = a[i].getBoundingClientRect(); if (r.width && r.height) out.push({ top: ir.top + r.top, bottom: ir.top + r.bottom, right: ir.left + r.right }); } }
    } catch (e) { }
    return out;
  }
  function place() {
    var vh = window.innerHeight || 0, vw = window.innerWidth || 0, b = 20, size = 52, gap = 12, side = 14;
    rects().forEach(function (r) {   // 단추 자리(오른쪽 아래 모서리)에 걸치는 막대만
      if (r.right > vw - side - size && r.top < vh - b && r.bottom > vh - b - size - gap && r.top > vh * 0.45) b = Math.max(b, Math.round(vh - r.top + gap));
    });
    host.style.setProperty('--b', b + 'px');
  }
  var raf = 0, later = function () { if (raf) return; raf = (window.requestAnimationFrame || setTimeout)(function () { raf = 0; place(); }, 50); };
  window.addEventListener('resize', later); window.addEventListener('scroll', later, { passive: true });
  document.addEventListener('click', function () { setTimeout(place, 350); });   // 단계가 바뀌면 아래 막대 높이가 달라진다
  setTimeout(place, 800); setTimeout(place, 2500);
  if (document.getElementById('fitf')) setInterval(place, 1500);   // 안에 넣은 맞춤 화면의 아래 막대는 누를 때마다 높이가 달라진다

  function mount() { (document.body || document.documentElement).appendChild(host); place(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.ArkainChat = { open: open, close: close, reset: reset };
})();
