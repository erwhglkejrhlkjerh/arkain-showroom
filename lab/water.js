/* 모노 전용 (v5.8): HPL 위로 물이 흘러도 괜찮다는 스크롤 장면
 * 스크롤 0 → 1 : 물을 붓는다 → 물이 방울로 맺힌다 → 판 끝으로 흘러내린다 → 행주로 닦으면 끝
 * 글 근거: HPL 표면은 물기 · 얼룩을 잘 먹지 않음 (소재 비교 자료 3), 판 옆면은 자작합판 → 닦아 달라는 말 함께
 * 3D 를 쓰지 않는 2D 캔버스 (휴대폰도 가볍게). '움직임 줄이기' 설정이면 마지막 장면만 보여 줌
 */
(function () {
  const sec = document.getElementById('water'); if (!sec) return;
  const cv = sec.querySelector('canvas'), g = cv.getContext('2d'), caps = [...sec.querySelectorAll('.wcap')];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, PR = 1, P = 0, SP = 0, vis = false, lastT = 0;

  // 판(위에서 비스듬히 본 상판) — 화면 비율에 맞춰 자리 계산
  let B = null, KS = 1;
  function layout() {
    PR = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * PR; cv.height = H * PR;
    const narrow = W < 760, bw = Math.min(W * (narrow ? 0.76 : 0.5), 900), cx = narrow ? W / 2 - bw * 0.03 : W * 0.64, cy = H * (narrow ? 0.62 : 0.56);
    const depth = bw * (narrow ? 0.5 : 0.38), skew = bw * 0.1, thick = Math.max(14, bw * 0.028);
    KS = Math.min(1.25, Math.max(0.7, bw / 640)); B = { bl: [cx - bw / 2 + skew, cy - depth / 2], br: [cx + bw / 2 + skew, cy - depth / 2], fl: [cx - bw / 2 - skew * 0.4, cy + depth / 2], fr: [cx + bw / 2 - skew * 0.4, cy + depth / 2], thick, bw, depth };
  }
  // 판 위 좌표 (u: 왼→오 0~1, v: 뒤→앞 0~1) → 화면
  function at(u, v) { const x0 = B.bl[0] + (B.br[0] - B.bl[0]) * u, y0 = B.bl[1] + (B.br[1] - B.bl[1]) * u, x1 = B.fl[0] + (B.fr[0] - B.fl[0]) * u, y1 = B.fl[1] + (B.fr[1] - B.fl[1]) * u; return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v]; }
  const sc = v => 0.78 + 0.22 * v;      // 앞쪽이 조금 크게

  // 물방울: 자리 · 크기 · 생기는 때 (고정 난수라 매번 같은 모양)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DROPS = []; for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.3; DROPS.push({ u: 0.46 + Math.cos(a) * r * 0.9, v: 0.42 + Math.sin(a) * r * 1.2, r: 5 + rnd() * rnd() * 17, t0: 0.08 + rnd() * 0.24, sp: 0.6 + rnd() * 0.8, ph: rnd() * 6 }); }
  DROPS.forEach(d => { d.u = Math.min(0.94, Math.max(0.06, d.u)); d.v = Math.min(0.9, Math.max(0.1, d.v)); });

  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (p, a, b) => ss((p - a) / (b - a));

  function board() {
    const { bl, br, fl, fr, thick } = B;
    // 바닥 그림자
    g.save(); g.filter = 'blur(' + Math.round(thick * 1.6) + 'px)'; g.fillStyle = 'rgba(40,30,20,.16)';
    g.beginPath(); g.moveTo(fl[0] + 10, fl[1] + thick + 26); g.lineTo(fr[0] + 30, fr[1] + thick + 26); g.lineTo(br[0] + 34, br[1] + thick + 40); g.lineTo(bl[0] + 14, bl[1] + thick + 40); g.closePath(); g.fill(); g.restore();
    // 앞 옆면: HPL 얇은 띠 + 자작합판 겹
    const n = 9; g.fillStyle = '#e6e2d9'; g.beginPath(); g.moveTo(fl[0], fl[1]); g.lineTo(fr[0], fr[1]); g.lineTo(fr[0], fr[1] + thick); g.lineTo(fl[0], fl[1] + thick); g.closePath(); g.fill();
    for (let i = 0; i < n; i++) { const y = fl[1] + thick * (0.12 + 0.8 * i / n), h = thick * 0.8 / n; g.fillStyle = i % 2 ? '#dcc395' : '#ecd8b2'; g.fillRect(fl[0], y, fr[0] - fl[0], h + 0.5); }
    g.fillStyle = '#f0efea'; g.fillRect(fl[0], fl[1], fr[0] - fl[0], thick * 0.1); g.fillRect(fl[0], fl[1] + thick * 0.92, fr[0] - fl[0], thick * 0.08);
    // 오른쪽 옆면
    g.fillStyle = '#d6cfc2'; g.beginPath(); g.moveTo(fr[0], fr[1]); g.lineTo(br[0], br[1]); g.lineTo(br[0], br[1] + thick); g.lineTo(fr[0], fr[1] + thick); g.closePath(); g.fill();
    // 윗면: 화이트 HPL (아주 옅은 빛 번짐)
    const gr = g.createLinearGradient(bl[0], bl[1], fr[0], fr[1]); gr.addColorStop(0, '#fbfaf7'); gr.addColorStop(0.55, '#f1efe9'); gr.addColorStop(1, '#e9e6de');
    g.fillStyle = gr; g.beginPath(); g.moveTo(bl[0], bl[1]); g.lineTo(br[0], br[1]); g.lineTo(fr[0], fr[1]); g.lineTo(fl[0], fl[1]); g.closePath(); g.fill();
    const sh = g.createLinearGradient(bl[0], bl[1], br[0], fr[1]); sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.4, 'rgba(255,255,255,.65)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.06)'; g.lineWidth = 1; g.stroke();
  }
  function clipTop() { const { bl, br, fl, fr } = B; g.beginPath(); g.moveTo(bl[0], bl[1]); g.lineTo(br[0], br[1]); g.lineTo(fr[0], fr[1]); g.lineTo(fl[0], fl[1]); g.closePath(); g.clip(); }

  // 물방울 하나: 그림자 → 몸 → 빛 반사 (표면에 스며들지 않고 동그랗게 맺힌 모양)
  function drop(x, y, r, k = 1, a = 1) {
    if (r < 0.6) return; const ry = r * 0.62 * k;
    g.globalAlpha = a;
    g.fillStyle = 'rgba(70,90,110,.13)'; g.beginPath(); g.ellipse(x + r * 0.28, y + ry * 0.5, r * 1.02, ry * 0.9, 0, 0, 7); g.fill();
    const body = g.createRadialGradient(x - r * 0.3, y - ry * 0.4, r * 0.1, x, y, r * 1.05);
    body.addColorStop(0, 'rgba(255,255,255,.55)'); body.addColorStop(0.55, 'rgba(196,216,232,.42)'); body.addColorStop(1, 'rgba(120,150,175,.55)');
    g.fillStyle = body; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(95,125,150,.35)'; g.lineWidth = Math.max(0.6, r * 0.06); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x - r * 0.38, y - ry * 0.38, r * 0.22, ry * 0.16, -0.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x + r * 0.35, y + ry * 0.35, r * 0.12, ry * 0.08, 0, 0, 7); g.fill();
    g.globalAlpha = 1;
  }
  // 물줄기 (위에서 붓는 물)
  function pour(p, t) {
    const on = seg(p, 0.02, 0.07) * (1 - seg(p, 0.28, 0.33)); if (on <= 0.01) return;
    const [hx, hy] = at(0.46, 0.42), top = -10, w = 9 * on * KS;
    const gr = g.createLinearGradient(hx - w, 0, hx + w, 0); gr.addColorStop(0, 'rgba(140,170,195,.25)'); gr.addColorStop(0.35, 'rgba(255,255,255,.85)'); gr.addColorStop(0.6, 'rgba(170,198,220,.55)'); gr.addColorStop(1, 'rgba(140,170,195,.25)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(hx - w * 1.4, top);
    for (let y = top; y <= hy; y += 12) g.lineTo(hx - w * (1.4 - 0.5 * (y - top) / (hy - top)) + Math.sin(y * 0.05 + t * 9) * 1.2, y);
    for (let y = hy; y >= top; y -= 12) g.lineTo(hx + w * (1.4 - 0.5 * (y - top) / (hy - top)) + Math.sin(y * 0.05 + t * 9 + 1) * 1.2, y);
    g.closePath(); g.fill();
    // 튀는 물: 떨어지는 곳 둘레의 작은 방울
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + t * 3, f = (t * 2.3 + i * 0.37) % 1, rr = 12 + f * 50 * KS;
      drop(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * 0.35 - Math.sin(f * Math.PI) * 26, 3.2 * (1 - f) * on, 1, on * (1 - f)); }
    // 떨어지는 자리의 얕은 물 웅덩이 (반짝임)
    g.fillStyle = 'rgba(175,200,222,.35)'; g.beginPath(); g.ellipse(hx, hy, 26 * on, 9 * on, 0, 0, 7); g.fill();
  }
  // 흐름: 방울이 판 앞쪽 끝으로 미끄러져 떨어짐
  function flow(p, t) { return seg(p, 0.42, 0.7); }
  function wipeX(p) { return seg(p, 0.74, 0.92); }

  function draw(p, t) {
    g.setTransform(PR, 0, 0, PR, 0, 0); g.clearRect(0, 0, W, H);
    board();
    const f = flow(p, t), wx = wipeX(p), [lx] = at(0, 0.5), [rx] = at(1, 0.5), cutX = lx - 80 + (rx - lx + 200) * wx;
    // 판 위 물방울
    g.save(); clipTop();
    for (const d of DROPS) {
      const grow = seg(p, d.t0, d.t0 + 0.08); if (grow <= 0) continue;
      const slide = cl(f * d.sp * 1.35 - (1 - d.v) * 0.25), v = d.v + (1.06 - d.v) * slide * slide, u = d.u + Math.sin(d.ph + slide * 3) * 0.01 * slide;
      if (v > 1.0) continue;
      const [x, y] = at(u, v); if (x < cutX) continue;
      const wob = 1 + Math.sin(t * 2 + d.ph) * 0.03, r = d.r * grow * sc(v) * KS * wob;
      if (slide > 0.02) {      // 지나간 자리: 아주 옅은 물 자국 (금방 마름)
        const [x0, y0] = at(d.u, d.v); g.strokeStyle = `rgba(160,190,212,${0.16 * (1 - slide)})`; g.lineWidth = r * 0.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      }
      drop(x, y, r, 1 + slide * 0.25);
    }
    g.restore();
    // 앞 끝에서 떨어지는 방울 (판 밖)
    if (f > 0 && wx < 1) for (const d of DROPS) {
      const slide = cl(f * d.sp * 1.35 - (1 - d.v) * 0.25), v = d.v + (1.06 - d.v) * slide * slide; if (v <= 1.0) continue;
      const fall = (v - 1.0) / 0.06, [x, y0] = at(d.u, 1), y = y0 + B.thick + fall * fall * 260, r = d.r * KS * 0.8;
      if (y > H + 20 || x < cutX) continue; drop(x, y, r, 1.6, cl(1.3 - fall * 0.5));
    }
    pour(p, t);
    // 행주: 왼쪽에서 오른쪽으로 쓱
    if (wx > 0 && wx < 1) {
      const [, y0] = at(0.5, 0), [, y1] = at(0.5, 1), h = y1 - y0 + 30, w = Math.max(70, B.bw * 0.14);
      g.save(); g.translate(cutX, (y0 + y1) / 2); g.rotate(-0.08);
      g.fillStyle = 'rgba(40,30,20,.12)'; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 18); g.fill();
      const cg = g.createLinearGradient(-w / 2, 0, w / 2, 0); cg.addColorStop(0, '#cdbfa9'); cg.addColorStop(1, '#b9a98f');
      g.fillStyle = cg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-w / 2 + i * w / 6, -h / 2 + 8); g.lineTo(-w / 2 + i * w / 6, h / 2 - 8); g.stroke(); }
      g.restore();
    }
    // 닦은 뒤: 반짝
    const shine = seg(p, 0.9, 0.97) * (1 - seg(p, 0.99, 1.0) * 0);
    if (shine > 0) { g.save(); clipTop(); const [a0, b0] = at(-0.2 + shine * 1.2, 0), [a1, b1] = at(0.1 + shine * 1.2, 1);
      const sg = g.createLinearGradient(a0, b0, a1 + 120, b1); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.9)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.globalAlpha = 0.7 * (1 - Math.abs(shine - 0.5) * 2); g.fillRect(0, 0, W, H); g.restore(); }
    // 글: 장면마다 하나
    caps.forEach(c => { const a = +c.dataset.a, b = +c.dataset.b, k = Math.min(cl((p - a) / 0.04), b >= 1 ? 1 : cl((b - p) / 0.04)); c.style.opacity = k; c.style.transform = `translateY(${(1 - k) * 16}px)`; });
  }

  function progress() { const r = sec.getBoundingClientRect(); return cl(-r.top / (sec.offsetHeight - innerHeight)); }
  function loop(now) {
    if (!vis) return; requestAnimationFrame(loop);
    const dt = Math.min(0.1, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    P = RM ? 1 : progress(); SP += (P - SP) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(P - SP) < 1e-4) SP = P;
    draw(SP, now / 1000);
  }
  layout(); addEventListener('resize', () => { layout(); draw(SP, performance.now() / 1000); });
  new IntersectionObserver(es => es.forEach(e => { const was = vis; vis = e.isIntersecting; if (vis && !was) { lastT = performance.now(); SP = RM ? 1 : progress(); requestAnimationFrame(loop); } }), { rootMargin: '100px' }).observe(sec);
  draw(RM ? 1 : 0, 0);
})();
