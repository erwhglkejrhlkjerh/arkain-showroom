/* 방문 통계 (GA4) — v5.8
 * 하루 방문자 · 유입 경로 = GA4 가 자동으로 셉니다 (보고서 › 획득 · 참여).
 * 제품별로 오래 머문 곳 = 아래 'dwell' 이벤트 (product · section · seconds).
 * 켜기: GA_ID 에 GA4 측정 ID(G-로 시작)를 넣으면 끝. 비어 있으면 아무것도 보내지 않음 (쿠키도 없음).
 * 측정 ID 는 비밀이 아니라 공개 저장소에 올려도 됩니다. 고객 이름 · 전화 같은 개인정보는 절대 보내지 않습니다.
 */
(function () {
  var GA_ID = '';      // 예: 'G-ABC123XYZ'
  if (!GA_ID || /[?&]notrack=1/.test(location.search) || window.top !== window) return;      // 맞춤 칸(iframe) 안에서는 두 번 세지 않음

  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  var Q = new URLSearchParams(location.search), PAGE = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  var PRODUCT = PAGE === 'line' ? (Q.get('l') || 'mono') : PAGE === 'quote' ? (Q.get('l') || 'mono') : '';
  gtag('js', new Date());
  gtag('config', GA_ID, { page_title: document.title, content_group: PAGE, product: PRODUCT || undefined });

  // 쇼룸 안 이벤트를 다른 파일에서도 보낼 수 있게: ARKAIN_TRACK('이름', { ... })
  window.ARKAIN_TRACK = function (name, p) { try { gtag('event', name, Object.assign({ product: PRODUCT || undefined, page: PAGE }, p || {})); } catch (e) { } };

  // 머문 시간: data-track="이름" 이 붙은 칸이 화면 가운데에 있던 시간을 칸마다 더해 두었다가, 떠날 때 한 번에 보냄
  var acc = {}, cur = null, since = 0;
  function now() { return performance.now(); }
  function stop() { if (cur && since) acc[cur] = (acc[cur] || 0) + (now() - since); since = 0; }
  function start(k) { if (document.hidden) return; cur = k; since = now(); }
  function pick() {
    var els = document.querySelectorAll('[data-track]'), mid = innerHeight / 2, at = null; if (!els.length) return cur;
    for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.height && r.top <= mid && r.bottom >= mid) at = els[i].getAttribute('data-track'); }
    return at;
  }
  var q = 0;
  function onScroll() { if (q) return; q = requestAnimationFrame(function () { q = 0; var k = pick(); if (k !== cur) { stop(); cur = null; if (k) start(k); } }); }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('load', onScroll);
  window.ARKAIN_SECTION = function (k) { stop(); cur = null; if (k) start(k); };      // 스크롤 없는 화면(현장 견적)에서 직접 알림
  function flush() {
    stop();
    Object.keys(acc).forEach(function (k) { var sec = Math.round(acc[k] / 1000); if (sec >= 2) gtag('event', 'dwell', { product: PRODUCT || 'none', section: k, seconds: sec, value: sec, transport_type: 'beacon' }); });
    acc = {};
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); else if (cur) start(cur); });
  addEventListener('pagehide', flush);
})();
