/* 수족관 타이쿤 — 규칙(계산만, 화면 없음). 화면은 ui.js 가 S.fx 로 소식을 받아 그림 */
(function (R) {
  const D = R.AQD, S = {}, MON = 10, Q = 30, YEAR = 120;
  const sp = id => D.SPECIES.find(x => x.id === id), size = id => D.SIZES.find(x => x.id === id), cab = id => D.CABS.find(x => x.id === id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), has = (g, t) => g.tech.includes(t);
  const hs = (g, id) => g.hid[id] != null; S.hs = hs; S.regular = g => g.staff.filter(s => !s.guest).length; S.cabCost = (g, id) => Math.round(cab(id).cost * (hs(g, 29) ? .75 : 1) / 1000) * 1000;
  S.sp = sp; S.size = size; S.cab = cab; S.has = has; S.clamp = clamp;
  S.fx = () => {};
  const rnd = g => { let t = g.seed = (g.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (g, a, b) => a + Math.floor(rnd(g) * (b - a + 1)), pick = (g, a) => a[Math.floor(rnd(g) * a.length)];
  S.rnd = rnd; S.ri = ri;
  const newQ = () => ({ rev: 0, cost: 0, sold: 0, dead: 0, born: 0, bp: 0, b2b: 0, cs: 0, visit: 0 });

  S.create = (name, owner, seed) => {
    const g = { v: 1, name: name || '물결', owner: owner || 0, seed: seed || (Date.now() & 0x7fffffff), day: 0, t: 0, money: 1500000, loan: 0, rep: 8, fol: 12, sta: 100, csat: 60, karma: 0, rp: 0, shop: 0,
      tanks: Array(D.SHOPS[0].cap).fill(null), deco: [], wall: 'w0', floor: 'f0', walls: ['w0'], floors: ['f0'], staff: [], cand: [], tech: [], res: null, ads: [], offers: [], deals: [], inbox: [], news: null, mission: null, lastM: 0, quest: 0, awards: [], dex: [], rares: {}, sat: {}, seen: [],
      st: { sold: 0, rev: 0, clean: 0, ads: 0, born: 0, cs: 0, b2b: 0, rare: 0, dead: 0, mis: 0, visit: 0 }, q: newQ(), hist: [], rivals: D.RIVALS.map(r => ({ n: r.n, rev: 0 })), charmMax: 0, burn: 0, red: 0, rest: 0, plan: [], plan0: 0, end: null, free: false, buyout: 0, log: [], hid: {}, hidAsk: {}, hidQ: 0, share: null };
    g.tanks.length = D.SHOPS[0].cap; hire(g); plan(g); return g;
  };
  S.date = g => { const y = Math.floor(g.day / YEAR), q = Math.floor(g.day % YEAR / Q); return { y: y + 1, q, qi: Math.floor(g.day / Q), d: g.day % Q + 1, s: ['봄', '여름', '가을', '겨울'][q] }; };
  S.load = t => t && t.sp ? t.n * sp(t.sp).sp / size(t.size).cap : 0;
  S.room = t => t && t.sp ? Math.max(0, Math.floor((size(t.size).cap - t.n * sp(t.sp).sp) / sp(t.sp).sp + 1e-6)) : 0;
  S.unit = (g, s) => Math.round(s.cost * (1 + (g.news && D.NEWS[g.news.i].cost || 0)) / 100) * 100;
  S.priceOf = t => Math.round(sp(t.sp).price * t.pm / 100) * 100;
  S.open = (g, s) => !s.need || ((!s.need.rep || g.rep >= s.need.rep) && (!s.need.tech || has(g, s.need.tech)));
  S.charm = g => {
    let c = D.WALLS.find(w => w.id === g.wall).charm + D.FLOORS.find(w => w.id === g.floor).charm + (has(g, 'eco') ? 10 : 0) + (hs(g, 18) ? 8 : 0);
    g.deco.forEach(d => c += D.DECO.find(x => x.id === d).charm);
    const kinds = new Set();
    g.tanks.forEach(t => { if (!t) return; c += cab(t.cab).charm * .5; if (t.n) { kinds.add(t.sp); c += (t.water > 60 ? 1 : -1.5) * (.5 + size(t.size).cap / 40); } });
    c += kinds.size * 1.5 + Object.keys(g.rares).filter(k => g.rares[k] > 0).length * 2;
    c = Math.max(0, Math.round(c)); if (c > g.charmMax) g.charmMax = c; return c;
  };
  S.staffK = (g, role) => g.staff.filter(s => s.role === role).reduce((a, s) => a + (.7 + s.lv * .3) * D.TRAITS.find(t => t.id === s.trait).k, 0);
  S.wage = (s) => Math.round(D.ROLES.find(r => r.id === s.role).wage * (.85 + s.lv * .15) * (D.TRAITS.find(t => t.id === s.trait).w || 1) * (s.guest ? .67 : 1) / 1000) * 1000;
  S.elec = g => g.tanks.reduce((a, t) => a + (t ? size(t.size).cap * 900 + (t.t === 'm' ? 22000 : 0) : 0), 0) * (g.news && D.NEWS[g.news.i].elec ? 2 : 1);
  S.fixed = g => D.SHOPS[g.shop].rent + g.staff.reduce((a, s) => a + S.wage(s), 0) + S.elec(g) + Math.round(g.loan * .03);
  S.loanMax = g => 2000000 + g.shop * 7000000 + Math.round(g.rep) * 50000 + (hs(g, 25) ? 5000000 : 0);
  S.title = g => D.TITLES.filter(t => g.rep >= t[0]).pop()[1];

  const earn = (g, m) => { g.money += m; g.q.rev += m; g.st.rev += m; }, pay = (g, m) => { g.money -= m; g.q.cost += m; };
  S.pay = pay;
  S.apply = (g, e) => {
    if (e.m) e.m > 0 ? g.money += e.m : pay(g, -e.m);
    if (e.r) g.rep = clamp(g.rep + (e.r > 0 ? e.r * .62 * Math.pow(1.03 - g.rep / 100, .9) : e.r), 0, 100);
    if (e.s) g.sta = clamp(g.sta + e.s, 0, 100); if (e.f) g.fol += e.f; if (e.k) g.karma += e.k; if (e.c) g.csat = clamp(g.csat + e.c, 0, 100); if (e.rp) g.rp += e.rp; if (e.bp) g.q.bp += e.bp;
    if (e.water) g.tanks.forEach(t => t && (t.water = clamp(t.water + e.water, 0, 100))); if (e.hp) g.tanks.forEach(t => t && (t.hp = clamp(t.hp + e.hp, 0, 100)));
    if (e.fish) { const t = g.tanks.filter(t => t && t.n > 2).sort((a, b) => b.n - a.n)[0]; if (t) kill(g, t, Math.max(1, Math.round(t.n * e.fish))); }
  };
  const rep = (g, r) => S.apply(g, { r });
  function kill(g, t, n) { n = Math.min(n, t.n); if (!n) return; t.n -= n; g.st.dead += n; g.q.dead += n; g.karma -= n * .06; rep(g, -Math.min(1.2, n * .12)); S.fx('dead', { i: g.tanks.indexOf(t), n }); }
  const need = (g, m) => g.money >= m ? null : '돈이 모자라요';

  // ---- 사장이 하는 일 (안 되면 이유 글을 돌려줌)
  S.buyTank = (g, id) => { const z = size(id); if ((z.lv || 0) > g.shop) return '더 큰 매장에서 놓을 수 있어요'; const i = g.tanks.indexOf(null); if (i < 0) return '놓을 자리가 없어요'; const e = need(g, z.cost); if (e) return e; pay(g, z.cost); g.tanks[i] = { size: id, cab: g.tanks[i ^ 1] ? g.tanks[i ^ 1].cab : 'rack', col: g.tanks[i ^ 1] && g.tanks[i ^ 1].col || 0, sp: null, t: null, n: 0, water: 96, hp: 95, full: 90, pm: 1, br: 0, auto: false, sold: 0 }; S.fx('tank', { i }); return null; };
  S.sellTank = (g, i) => { const t = g.tanks[i]; if (t.n) return '물고기가 있는 수조는 치울 수 없어요'; g.money += Math.round((size(t.size).cost + cab(t.cab).cost) * .4); g.tanks[i] = null; };
  S.setCab = (g, i, id) => { const t = g.tanks[i], c = S.cabCost(g, id); if (t.cab === id) return '이미 쓰고 있어요'; const e = need(g, c); if (e) return e; pay(g, c); t.cab = id; t.col = 0; const m = g.tanks[i ^ 1]; if (m) { m.cab = id; m.col = 0; } S.fx('tank', { i }); };
  S.setCol = (g, i) => { const t = g.tanks[i], m = g.tanks[i ^ 1]; t.col = t.col ? 0 : 1; if (m) m.col = t.col; S.fx('tank', { i }); }; // 색 바꾸기 = 무료
  S.stock = (g, i, id, n, auto) => { const t = g.tanks[i], s = sp(id); if (!S.open(g, s)) return '아직 들일 수 없어요'; if (t.n && t.sp !== id) return '다른 물고기가 살고 있어요'; const fresh = t.sp !== id; t.sp = id; t.t = s.t; n = Math.min(n, S.room(t)); const c = Math.round(S.unit(g, s) * n * (auto ? 1.1 : 1)); if (n < 1) { return '자리가 가득 찼어요'; } if (g.money < c) { if (fresh && !t.n) t.sp = t.t = null; return '돈이 모자라요'; }
    pay(g, c); if (fresh || !t.n) { t.br = 0; t.hp = 92; t.full = 80; t.water = Math.max(t.water, 70); } else t.hp = (t.hp * t.n + 90 * n) / (t.n + n); t.n += n; if (!g.dex.includes(id)) { g.dex.push(id); S.fx('dex', { id }); } S.fx('stock', { i, n }); return null; };
  S.clean = (g, i, free) => { const t = g.tanks[i]; if (!free) { if (g.sta < 6) return '너무 지쳤어요. 조금 쉬어요'; g.sta -= 5; } t.water = Math.min(100, t.water + 55); g.st.clean++; S.fx('clean', { i, free }); return null; };
  S.cleanAll = g => { const l = g.tanks.map((t, i) => [t, i]).filter(x => x[0] && x[0].water < 80).sort((a, b) => a[0].water - b[0].water); if (!l.length) return '물이 모두 깨끗해요'; let e = null, c = 0; for (const [, i] of l) { e = S.clean(g, i); if (e) break; c++; } return c ? null : e; };
  S.feed = g => { const l = g.tanks.filter(t => t && t.n); if (!l.length) return '아직 물고기가 없어요'; if (l.every(t => t.full > 85)) return '다들 배가 불러요'; if (g.sta < 4) return '너무 지쳤어요. 조금 쉬어요'; g.sta -= 3; pay(g, S.feedCost(g)); l.forEach(t => { t.full = 100; }); S.fx('feed', {}); return null; };
  S.feedCost = g => Math.round(g.tanks.reduce((a, t) => a + (t && t.sp ? t.n * sp(t.sp).cost * .012 + 100 : 0), 0) * (has(g, 'feed') ? .7 : 1));
  S.doRest = g => { if (g.rest) return '이미 쉬는 중이에요'; g.rest = 1; S.fx('rest', {}); return null; };
  S.buyDeco = (g, id) => { const d = D.DECO.find(x => x.id === id); if (g.deco.includes(id)) return '이미 있어요'; if ((d.lv || 0) > g.shop) return '더 큰 매장에서 놓을 수 있어요'; const e = need(g, d.cost); if (e) return e; pay(g, d.cost); g.deco.push(id); S.fx('deco', { id }); };
  S.setWall = (g, id, floor) => { const own = floor ? g.floors : g.walls, d = (floor ? D.FLOORS : D.WALLS).find(x => x.id === id); if (!own.includes(id)) { const e = need(g, d.cost); if (e) return e; pay(g, d.cost); own.push(id); } g[floor ? 'floor' : 'wall'] = id; S.fx('deco', { id }); };
  S.move = g => { const n = D.SHOPS[g.shop + 1]; if (!n) return '가장 큰 매장이에요'; if (g.rep < n.rep) return '평판 ' + n.rep + ' 부터 옮길 수 있어요'; const e = need(g, n.cost); if (e) return e; pay(g, n.cost); g.shop++; while (g.tanks.length < n.cap) g.tanks.push(null); rep(g, 2); S.fx('move', {}); };
  function hire(g) { g.cand = Array.from({ length: 3 }, () => ({ n: pick(g, D.NAMES), role: pick(g, D.ROLES).id, trait: pick(g, D.TRAITS).id, lv: clamp(1 + (rnd(g) < .2 + g.shop * .1 ? 1 : 0) + (rnd(g) < g.shop * .1 ? 1 : 0), 1, 3), xp: 0, look: ri(g, 0, 999) })); }
  S.refresh = g => { const e = need(g, 20000); if (e) return e; pay(g, 20000); hire(g); };
  S.hire = (g, i) => { const c = g.cand[i]; if (S.regular(g) >= D.SHOPS[g.shop].staff) return '이 매장에는 ' + D.SHOPS[g.shop].staff + '명까지예요'; const e = need(g, S.wage(c)); if (e) return '첫 달 월급이 모자라요'; g.staff.push(c); g.cand.splice(i, 1); S.fx('hire', { s: c }); };
  S.fire = (g, i) => { const s = g.staff[i]; pay(g, S.wage(s)); g.staff.splice(i, 1); S.fx('fire', { s }); };
  S.train = (g, i) => { const s = g.staff[i]; if (s.lv >= 5) return '최고 레벨이에요'; const c = 150000 * s.lv, e = need(g, c); if (e) return e; pay(g, c); s.xp += 40; lvl(s); };
  const lvl = s => { while (s.lv < 5 && s.xp >= s.lv * 60) { s.xp -= s.lv * 60; s.lv++; S.fx('level', { s }); } };
  S.research = (g, id) => { const t = D.TECH.find(x => x.id === id); if (has(g, id)) return '이미 끝낸 연구예요'; if (t.need && !has(g, t.need)) return '먼저 「' + D.TECH.find(x => x.id === t.need).n + '」 연구가 필요해요'; if (g.rp < t.rp) return '연구점수가 모자라요'; g.rp -= t.rp; g.tech.push(id); S.fx('tech', { t }); };
  S.ad = (g, id) => { const a = D.ADS.find(x => x.id === id); if (a.need && g.rep < a.need) return '평판 ' + a.need + ' 부터 할 수 있어요'; if (g.ads.some(x => x.id === id)) return '지금 하고 있어요'; if (g.sta < a.st) return '너무 지쳤어요. 조금 쉬어요'; const e = need(g, a.cost); if (e) return e; pay(g, a.cost); g.sta -= a.st; g.st.ads++; g.ads.push({ id, left: a.days }); let f = 0; if (a.fol) { f = ri(g, a.fol[0], a.fol[1]); const big = rnd(g) < .08; if (big) f *= 6; f = Math.round(f * (1 + S.charm(g) / 80)); g.fol += f; S.fx('viral', { f, big }); } if (a.rep) rep(g, a.rep); S.fx('ad', { a }); return null; };
  S.borrow = (g, m) => { if (g.loan + m > S.loanMax(g)) return '더 빌릴 수 없어요'; g.loan += m; g.money += m; };
  S.repay = (g, m) => { m = Math.min(m, g.loan); if (!m) return '갚을 돈이 없어요'; if (g.money < m) return '돈이 모자라요'; g.loan -= m; g.money -= m; };
  S.answer = (g, i, k) => { const q = g.inbox[i], a = D.CS[q.i].a[k]; g.inbox.splice(i, 1); S.apply(g, a[2]); g.st.cs++; g.q.cs++; return a; };
  S.accept = (g, i, k) => { const o = g.offers.splice(i, 1)[0]; o.pay = Math.round(o.pay * k / 1000) * 1000; o.left = o.days; g.deals.push(o); S.fx('deal', { o }); };
  S.have = (g, id) => g.tanks.reduce((a, t) => a + (t && t.sp === id ? t.n : 0), 0);
  S.deliver = (g, i) => { const o = g.deals[i]; if (S.have(g, o.sp) < o.qty) return '물고기가 ' + (o.qty - S.have(g, o.sp)) + '마리 모자라요'; let n = o.qty; g.tanks.forEach(t => { if (t && t.sp === o.sp && n) { const k = Math.min(n, t.n); t.n -= k; n -= k; } }); g.deals.splice(i, 1); earn(g, o.pay); g.st.b2b++; g.q.b2b++; g.q.sold += o.qty; g.st.sold += o.qty; rep(g, 1.6); S.fx('deliver', { o }); return null; };
  S.sellRare = (g, id) => { if (!g.rares[id]) return '없어요'; g.rares[id]--; const m = sp(id).price * 10; earn(g, m); S.fx('sale', { m, i: -1 }); };

  // ---- 손님
  S.vis = g => { let v = 1; g.ads.forEach(a => v += D.ADS.find(x => x.id === a.id).vis); g.deco.forEach(d => v += D.DECO.find(x => x.id === d).vis || 0); if (g.news) v += D.NEWS[g.news.i].vis || 0; return Math.max(.3, v); };
  function plan(g) { const s = Math.floor(g.day % YEAR / Q); let n = (3 + g.rep * .11 + Math.sqrt(g.fol) * .022) * Math.pow(S.vis(g), .8) * [1, 1.25, 1.55, 1.9][g.shop] * [1.05, 1.1, 1, .88][s] * (.85 + rnd(g) * .3); if (g.day < 5) n = Math.max(n, 4); n = Math.min(44, Math.round(n)); if (g.rest) n = 0; g.plan = Array.from({ length: n }, () => .06 + rnd(g) * .82).sort((a, b) => a - b); }
  S.visit = g => {
    g.q.visit++; g.st.visit++;
    const rich = g.news && D.NEWS[g.news.i].rich, l = [];
    g.tanks.forEach((t, i) => { if (t && t.n >= 1) { const s = sp(t.sp); let w = s.dem * Math.pow(t.pm, -1.6) * (.4 + t.hp / 160) * (.5 + t.water / 200); if (s.price > 40000) w *= (.25 + g.rep / 110) * (rich ? 1.9 : 1); if (s.price > 300000) w *= .3; if (s.price >= 40000 && hs(g, 30)) w *= 1.25; w /= 1 + (g.sat[s.id] || 0); l.push([i, w]); } });
    if (!l.length) { g.csat = clamp(g.csat - .4, 0, 100); return { i: -1, mood: 'sad' }; }
    let r = rnd(g) * l.reduce((a, x) => a + x[1], 0), i = l[0][0]; for (const x of l) { r -= x[1]; if (r <= 0) { i = x[0]; break; } }
    const t = g.tanks[i], s = sp(t.sp), k = S.staffK(g, 'sell');
    let p = (.34 + g.rep * .0028 + Math.min(.16, S.charm(g) * .0016) + Math.min(.16, k * .035)) * Math.pow(t.pm, -1.5) * (.35 + .65 * Math.min(t.hp, t.water + 10) / 100); if (g.day < 6) p = Math.max(p, .7);
    if (s.price >= 40000 && hs(g, 30)) p *= 1.1; p /= 1 + (g.sat[s.id] || 0) * .22; if (rnd(g) > p) { if (t.water < 35) { rep(g, -.15); g.csat = clamp(g.csat - .5, 0, 100); return { i, mood: 'bad' }; } return { i, mood: 'look' }; }
    const n = Math.min(t.n, ri(g, s.qty[0], s.qty[1])); let m = S.priceOf(t) * n, ex = 0; t.n -= n; t.sold += n; g.sat[s.id] = (g.sat[s.id] || 0) + (s.price > 100000 ? 1.1 : s.price > 40000 ? .5 : .16) * 6 / s.dem;
    if (rnd(g) < .32 + k * .02) ex = ri(g, 3, 14) * 1000; const cb = cab(t.cab); let set = false; if (cb.cost && rnd(g) < (.035 + g.rep * .0004) * (hs(g, 29) ? 1.6 : 1)) { set = true; ex += Math.round((size(t.size).cost + cb.cost) * .32 / 1000) * 1000; }
    earn(g, m + ex); g.st.sold += n; g.q.sold += n; const good = t.hp > 75 && t.pm <= 1.2; rep(g, good ? .045 : -.03); g.csat = clamp(g.csat + (good ? .07 : -.12), 0, 100); if (rnd(g) < .1) g.fol += ri(g, 1, 4);
    if (!t.n && !t.auto) S.fx('empty', { i }); return { i, mood: 'buy', n, m: m + ex, set };
  };

  // ---- 하루 끝
  function endDay(g) {
    const N = g.news && D.NEWS[g.news.i], keep = S.staffK(g, 'keep'), brk = S.staffK(g, 'breed'), D0 = S.date(g);
    let kc = keep * 1.7 * 1; g.tanks.map((t, i) => [t, i]).filter(x => x[0] && x[0].water < 72).sort((a, b) => a[0].water - b[0].water).forEach(([, i]) => { if (kc >= 1 || (kc > 0 && rnd(g) < kc)) { S.clean(g, i, true); kc--; } });
    if (keep || has(g, 'feed')) { const l = g.tanks.filter(t => t && t.n && t.full < 60); if (l.length) { pay(g, S.feedCost(g)); g.tanks.forEach(t => t && (t.full = 100)); } }
    g.tanks.forEach((t, i) => {
      if (!t) return; const ld = S.load(t); if (!t.n) { t.water = Math.max(60, t.water - 1); if (t.auto && t.sp) auto(g, t, i); return; }
      const s = sp(t.sp); let dirt = (2.2 + ld * 6.5) * (.85 + s.hard * .08); if (has(g, 'filter')) dirt *= .75; if (has(g, 'eco')) dirt *= .75; if (!has(g, 'temp') && (D0.q === 1 || D0.q === 3)) dirt *= 1.15; if (hs(g, 15)) dirt *= .9; t.water = clamp(t.water - dirt, 0, 100); t.full = clamp(t.full - 17, 0, 100);
      let d = t.water > 65 ? 5 : t.water > 45 ? 0 : -(48 - t.water) * .3 * (.6 + s.hard * .15); if (t.full < 20) d -= 7; if (N && N.sick) d -= (t.water > 75 ? 2 : 9) * (has(g, 'lab') ? .3 : 1) * (hs(g, 5) ? .5 : 1); if (t.sp === 'betta' && t.n > 4) d -= 4; t.hp = clamp(t.hp + d, 0, 100);
      if (t.hp < 32 && rnd(g) < .75) kill(g, t, Math.max(1, Math.round(t.n * (.06 + (32 - t.hp) * .006))));
      if (s.br && t.n >= 2 && t.hp > 68 && t.water > 58 && S.room(t) > 0) { t.br += (1 / s.br) * (1 + (has(g, 'breed1') ? .3 : 0) + (hs(g, 20) ? .2 : 0) + Math.min(1.2, brk * .22)) * Math.min(1.6, .6 + t.n / 12); if (t.br >= 1) { t.br = 0; const n = Math.min(S.room(t), Math.max(1, Math.round((s.cost < 4000 ? ri(g, 2, 6) : ri(g, 1, 2)) * Math.min(1.5, .7 + t.n / 14)))); t.n += n; g.st.born += n; g.q.born += n; g.q.bp += Math.max(1, Math.round(s.hard * (s.cost < 4000 ? n * .35 : n * 1.4))); if (rnd(g) < .35) g.rp += 1; let rare = false; if (rnd(g) < (has(g, 'gene') ? .055 : .018) * (1 + brk * .12)) { rare = true; g.rares[t.sp] = (g.rares[t.sp] || 0) + 1; g.st.rare++; g.q.bp += 10; rep(g, 1.5); g.rp += 3; } S.fx('born', { i, n, rare, id: t.sp }); } }
      if (t.auto) auto(g, t, i);
    });
    g.staff.forEach(s => { const tr = D.TRAITS.find(t => t.id === s.trait); s.xp += tr.grow || 1; if (tr.rep) rep(g, tr.rep); lvl(s); });
    g.rp += .28 + brk * .22 + (hs(g, 5) ? .35 : 0); if (hs(g, 23)) g.fol += 6 + g.shop * 5; if (g.staff.some(s => s.role === 'mkt')) g.fol += Math.round(S.staffK(g, 'mkt') * (5 + g.rep * .35)); if (g.deco.includes('photo')) g.fol += 3 + g.shop * 4; if (g.deco.includes('cafe')) earn(g, Math.round(g.plan0 * 1400 + 4000));
    if (has(g, 'shop')) { const n = Math.min(12, Math.round(Math.sqrt(g.fol) * .035 * (.6 + rnd(g) * .8))); let m = 0; for (let k = 0; k < n; k++) { const l = g.tanks.filter(t => t && t.n > 1 && sp(t.sp).price < 100000); if (!l.length) break; const t = pick(g, l); t.n--; m += S.priceOf(t); g.st.sold++; g.q.sold++; } if (m) { earn(g, m); S.fx('online', { n, m }); } }
    const ck = S.staffK(g, 'cs'); if (ck) { let c = ck * .5; while (g.inbox.length && (c >= 1 || rnd(g) < c)) { c--; const q = g.inbox.shift(); S.apply(g, { r: .5, c: 1.6 }); g.st.cs++; g.q.cs++; S.fx('csauto', { q }); } }
    g.inbox = g.inbox.filter(q => { if (--q.left > 0) return true; rep(g, -.9); g.csat = clamp(g.csat - 3, 0, 100); S.fx('late', { q }); return false; });
    g.offers = g.offers.filter(o => --o.wait > 0); g.deals = g.deals.filter(o => { if (--o.left > 0) return true; rep(g, -2.5); g.csat = clamp(g.csat - 3, 0, 100); S.fx('broken', { o }); return false; });
    g.ads = g.ads.filter(a => --a.left > 0); if (g.news && --g.news.left <= 0) g.news = null;
    if (g.rest) { g.sta = clamp(g.sta + 48, 0, 100); g.rest--; } else g.sta = clamp(g.sta + 17, 0, 100);
    g.rep = clamp(g.rep - g.rep * .0035, 0, 100); g.csat += ((hs(g, 21) ? 63 : 58) - g.csat) * .03;
    for (const k in g.sat) { g.sat[k] *= .8; if (g.sat[k] < .02) delete g.sat[k]; }
    g.rivals.forEach((r, i) => { const b = D.RIVALS[i]; r.rev += b.b * Math.pow(b.g, Math.floor(g.day / Q)) / Q * (.9 + rnd(g) * .2); });
    mission(g);
    g.day++; if (g.day % MON === 0) { const f = S.fixed(g); pay(g, f); S.fx('bill', { f }); if (g.day % 20 === 0) hire(g); }
    if (g.money < 0) { g.red++; S.fx('red', { left: 14 - g.red }); if (g.red >= 14) return S.finish(g, 'broke'); } else g.red = 0;
    if (g.sta < 3) { g.burn++; g.rest = 2; S.fx('faint', { n: g.burn }); if (g.burn >= 3) return S.finish(g, 'burn'); }
    if (g.day % Q === 0) quarter(g);
    // 새 소식
    if (g.day > 2 && g.inbox.length < 5 && rnd(g) < .2 + g.rep * .002 && g.day > 2) { let i, k = 0; do i = ri(g, 0, D.CS.length - 1); while (g.seen.includes(i) && k++ < 30); g.seen.push(i); if (g.seen.length > D.CS.length - 4) g.seen.splice(0, 4); g.inbox.push({ i, who: pick(g, D.NAMES).slice(0, 1) + '**', left: 5, look: ri(g, 0, 999) }); S.fx('mail', {}); }
    const bk = S.staffK(g, 'biz'); if (g.day > 7 && g.offers.length < 3 && rnd(g) < .13 + bk * .07 + (hs(g, 9) ? .05 : 0)) { const l = D.SPECIES.filter(s => S.open(g, s) && s.sp < 10 && (g.dex.includes(s.id) || rnd(g) < .25)); if (l.length) { const s = pick(g, l), q = Math.max(2, Math.round((s.price < 6000 ? ri(g, 10, 22) : s.price < 30000 ? ri(g, 4, 10) : ri(g, 2, 5)) * (1 + g.shop * .25 + bk * .08))); g.offers.push({ who: pick(g, D.B2B), sp: s.id, qty: q, pay: Math.round(q * s.price * (1.15 + rnd(g) * .35 + bk * .04 + (hs(g, 9) ? .08 : 0)) / 1000) * 1000, days: ri(g, 7, 12), wait: 6 }); S.fx('offer', {}); } }
    if (!g.news && g.day > 14 && rnd(g) < .06) { const l = []; D.NEWS.forEach((n, i) => { for (let k = 0; k < n.w; k++) l.push(i); }); const i = pick(g, l); g.news = { i, left: D.NEWS[i].days }; S.fx('news', { n: D.NEWS[i] }); }
    if (!g.mission && !g.end && g.day > 11 && g.day % Q < 24 && g.day - g.lastM > 7 && rnd(g) < .1) { const l = D.MISSIONS.filter(m => m.id !== g.lastMid && !(m.goal === 'charm' && S.charm(g) > 170) && g.tanks.some(t => t && t.n)); if (l.length) { const m = pick(g, l); g.lastM = g.day; g.lastMid = m.id; S.fx('mission', { m }); } }
    if ([10, 14, 17].includes(g.day / Q) && g.rep >= 35 && g.buyout < g.day && !g.free) { g.buyout = g.day; S.fx('buyout', { m: Math.round((20000000 + g.st.rev * .35) / 1000000) * 1000000 }); }
    S.hidCheck(g); if (g.day >= YEAR * D.YEARS && !g.free) return S.finish(g, S.pickEnd(g));
    g.plan0 = 0; plan(g); g.plan0 = g.plan.length; S.quest(g);
  }
  function auto(g, t, i) { const cap = Math.floor(size(t.size).cap / sp(t.sp).sp); if (t.n <= cap * .4) { const r = S.stock(g, i, t.sp, Math.max(1, Math.round(cap * .8) - t.n), true); if (r) S.fx('autofail', { i, r }); } }
  S.goalStart = (g, m) => { g.mission = { id: m.id, left: m.days, base: m.goal === 'sold' ? g.st.sold : m.goal === 'rev' ? g.st.rev : m.goal === 'charm' ? S.charm(g) : 0, need: m.goal === 'rev' ? Math.max(200000, Math.round((g.q.rev / Math.max(1, g.day % Q || Q)) * m.days * m.v / 10000) * 10000) : m.goal === 'sold' ? Math.max(m.v, Math.round(g.q.sold / Math.max(1, g.day % Q || Q) * m.days * 1.35)) : m.v }; };
  S.goalNow = g => { const M = g.mission, m = D.MISSIONS.find(x => x.id === M.id); return m.goal === 'sold' ? g.st.sold - M.base : m.goal === 'rev' ? g.st.rev - M.base : m.goal === 'charm' ? S.charm(g) - M.base : Math.min(100, ...g.tanks.filter(t => t && t.n).map(t => Math.round(t.water))); };
  S.missionEnd = (g, m, ok) => { const e = ok ? m.win : m.lose; S.apply(g, e); if (ok) g.st.mis++; g.mission = null; S.fx('missionEnd', { m, ok, e }); };
  function mission(g) { const M = g.mission; if (!M) return; const m = D.MISSIONS.find(x => x.id === M.id), v = S.goalNow(g); M.left--; if (m.goal === 'clean') { if (v < M.need && M.left < m.days - 1) return S.missionEnd(g, m, false); if (M.left <= 0) S.missionEnd(g, m, true); } else if (v >= M.need) S.missionEnd(g, m, true); else if (M.left <= 0) S.missionEnd(g, m, false); }
  // ---- 히든 손님: 조건이 되면 하루에 한 명까지 찾아옴 → 화면이 만나는 장면을 보여 주고 S.meet
  S.hidCheck = g => { if (g.hidQ || g.day < 6 || g.day - Math.max(0, ...Object.values(g.hid)) < 5) return; const h = D.HIDDEN.find(h => !hs(g, h.id) && (g.hidAsk[h.id] || 0) <= g.day && h.ok(g, S)); if (h) { g.hidQ = h.id; S.fx('hidden', { h }); } };
  S.meet = (g, id, k) => { const h = D.HIDDEN.find(h => h.id === id), a = h.a[k], [w, v] = (a[3] || '').split(':'), e = { ...a[2] }; g.hidQ = 0; if (w === 'later') { g.hidAsk[id] = g.day + 15; return { a, e }; } g.hid[id] = g.day;
    if (w === 'alba') g.staff.push({ n: h.n, role: v, trait: 'new', lv: 1, xp: 0, look: 0, guest: id }); if (w === 'invest') { e.m = Math.max(3000000, Math.round((g.hist.length ? g.hist[g.hist.length - 1].rev : 0) * .45 / 100000) * 100000); g.share = { left: 4, r: .06 }; }
    S.apply(g, e); if (w === 'alba') S.fx('hire', {}); return { a, e }; };
  S.quest = g => { const q = D.QUESTS[g.quest]; if (q && q.ok(g)) { g.quest++; S.apply(g, q.win); S.fx('quest', { q }); return true; } return false; };
  S.bars = qi => ({ breed: 22 + qi * 17, charm: Math.round(30 + Math.min(200, qi * 14)), life: 90 + qi * 70, biz: 2 + Math.floor(qi / 4), cs: 86 });
  function quarter(g) {
    const qi = g.day / Q - 1, q = g.q, tax = Math.max(0, Math.round((q.rev - q.cost) * .1 / 1000) * 1000); g.money -= tax; let cut = 0; if (g.share && g.share.left > 0) { cut = Math.round(q.rev * g.share.r / 1000) * 1000; g.money -= cut; if (--g.share.left <= 0) g.share = null; }
    const board = [{ n: g.name + ' 수족관', rev: q.rev, me: true }, ...g.rivals.map(r => ({ n: r.n, rev: Math.round(r.rev) }))].sort((a, b) => b.rev - a.rev), won = [], charm = S.charm(g);
    const add = id => won.push(id);
    if (board[0].me) add('top'); const B = S.bars(qi); if (q.bp >= B.breed) add('breed'); if (g.csat >= B.cs && q.cs >= 3) add('cs'); if (charm >= B.charm) add('charm'); if (!q.dead && q.sold >= B.life) add('life'); if (q.b2b >= B.biz) add('biz'); if (qi === 3 && g.rep >= 28) add('rookie');
    const rank = board.findIndex(b => b.me) + 1;
    won.forEach(id => { const a = D.AWARDS.find(x => x.id === id); g.awards.push({ id, q: qi }); g.money += a.prize; rep(g, a.r); if (a.rp) g.rp += a.rp; if (id === 'life') g.karma += 2; });
    g.hist.push({ q: qi, rev: q.rev, cost: q.cost, rank, won: won.length }); const rec = { qi, board, won, tax, q: { ...q }, rank, charm, bar: B, cut };
    g.q = newQ(); g.rivals.forEach(r => r.rev = 0); S.fx('quarter', rec);
  }
  S.pickEnd = g => { const l = D.ENDINGS.filter(e => e.sc).map(e => [e.id, e.sc(g)]).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]); return l.length ? l[0][0] : 'plain'; };
  S.finish = (g, id) => { g.end = id; S.fx('ending', { e: D.ENDINGS.find(e => e.id === id) }); };
  // dt = 하루를 1 로 본 시간
  S.tick = (g, dt) => { if (g.end) return; g.t += dt; while (g.plan.length && g.plan[0] <= g.t) { g.plan.shift(); S.fx('visit', S.visit(g)); } if (g.t >= 1) { g.t = 0; endDay(g); S.fx('day', {}); } };
  R.AQS = S;
})(typeof window === 'undefined' ? globalThis : window);
