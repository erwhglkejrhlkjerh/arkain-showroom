/* 라인 페이지 「실제 후기」 (v5.9) — 예전 「실제 모습」 사진 칸을 바꿈
 * 자료 = ../reviews.json (네이버 스마트스토어 별점 5점 후기, 작성자 가림 · 사진은 img/reviews/ 에 직접 둔 것)
 * 이 라인 후기를 먼저, 「다른 라인 후기도 보기」로 나머지. 사진을 누르면 크게 (← → · 밀어 넘기기 · ESC)
 * 후기를 못 읽거나 0건이면 칸 전체를 숨김
 */
(function () {
  const sec = document.getElementById('reviews'); if (!sec) return;
  const grid = sec.querySelector('.rvgrid'), more = sec.querySelector('.rvmore'), cnt = sec.querySelector('.rvcount');
  const LK = (q => ['mono', 'pure', 'light', 'plain'].includes(q) ? q : 'mono')(new URLSearchParams(location.search).get('l'));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let NAMES = {};

  function card(r) {
    const ph = (r.photos || []).map(p => '../' + p);
    const el = document.createElement('article'); el.className = 'rv';
    el.innerHTML = (ph.length ? `<button class="rvph" type="button" aria-label="후기 사진 크게 보기"><img src="${ph[0]}" alt="${esc(NAMES[r.model] || '')} ${esc(r.color || '')} 구매 고객 사진" loading="lazy">${ph.length > 1 ? `<i>+${ph.length - 1}</i>` : ''}</button>` : '')
      + `<div class="rvtx"><div class="rvst" aria-label="별점 ${r.score}점">${'★'.repeat(r.score)}</div>`
      + `<p class="rvtag">${esc(NAMES[r.model] || '')}${r.color ? ' · ' + esc(r.color) : ''}</p>`
      + `<p class="rvbody">${esc(r.text).replace(/\n+/g, '<br>')}</p>`
      + `<p class="rvwho">${esc(r.name)} · ${esc(r.month)}</p></div>`;
    const b = el.querySelector('.rvph'); if (b) b.onclick = () => openBox(ph, 0, r);
    return el;
  }

  // 사진 크게 보기
  let box = null, cur = { ph: [], i: 0 };
  function openBox(ph, i, r) {
    if (!box) {
      box = document.createElement('div'); box.className = 'rvbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '후기 사진');
      box.innerHTML = '<button class="x" aria-label="닫기">✕</button><button class="nv pv" aria-label="이전 사진">‹</button><img alt=""><button class="nv nx" aria-label="다음 사진">›</button><p></p>';
      document.body.appendChild(box);
      box.onclick = e => { if (e.target === box || e.target.classList.contains('x')) closeBox(); };
      box.querySelector('.pv').onclick = () => step(-1); box.querySelector('.nx').onclick = () => step(1);
      let x0 = null; box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); x0 = null; });
      addEventListener('keydown', e => { if (!box.classList.contains('on')) return; if (e.key === 'Escape') closeBox(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
    }
    cur = { ph, i }; box.querySelector('p').textContent = `${NAMES[r.model] || ''}${r.color ? ' · ' + r.color : ''} · ${r.name}`;
    show(); box.classList.add('on'); document.documentElement.style.overflow = 'hidden';
  }
  function show() { const img = box.querySelector('img'); img.src = cur.ph[cur.i]; box.querySelectorAll('.nv').forEach(b => b.hidden = cur.ph.length < 2); }
  function step(d) { cur.i = (cur.i + d + cur.ph.length) % cur.ph.length; show(); }
  function closeBox() { box.classList.remove('on'); document.documentElement.style.overflow = ''; }

  fetch('../reviews.json?v=3').then(r => r.ok ? r.json() : null).then(d => {
    const all = d && Array.isArray(d.reviews) ? d.reviews.filter(r => r && r.text) : [];
    if (!all.length) { sec.hidden = true; return; }
    NAMES = d.products || {};
    const mine = all.filter(r => r.model === LK), rest = all.filter(r => r.model !== LK);
    const first = mine.length ? mine : all;
    first.forEach(r => grid.appendChild(card(r)));
    if (cnt) cnt.textContent = mine.length ? `${NAMES[LK] || ''} 후기 ${mine.length}개` : LK === 'plain' ? '아카인 가구를 쓰시는 분들의 후기예요.' : '';
    if (mine.length && rest.length) { more.hidden = false; more.onclick = () => { rest.forEach(r => grid.appendChild(card(r))); more.hidden = true; if (window.ARKAIN_TRACK) ARKAIN_TRACK('reviews_more'); }; }
  }).catch(() => { sec.hidden = true; });
})();
