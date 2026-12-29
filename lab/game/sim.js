/* 수족관 타이쿤 — 규칙(계산만, 화면 없음). 화면은 ui.js 가 S.fx 로 소식을 받아 그림 */
(function (R) {
  const D = R.AQD, S = {}, MON = 15, Q = 30, YEAR = 120;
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
      st: { sold: 0, rev: 0, clean: 0, ads: 0, born: 0, cs: 0, b2b: 0, rare: 0, dead: 0, mis: 0, visit: 0, days: 0, goods: 0, dm: 0, ask: 0, duo: 0, want: 0, nego: 0, perf: 0 }, q: newQ(), hist: [], rivals: D.RIVALS.map(r => ({ n: r.n, rev: 0 })), charmMax: 0, burn: 0, red: 0, rest: 0, plan: [], plan0: 0, end: null, free: false, buyout: 0, log: [], hid: {}, hidAsk: {}, hidQ: 0, share: null, phase: 'prep', eco: 0, mk: null, sup: {}, hot: null, shelf: [null, null, null], sl: 0, td: null, sale: 0, mq: null, stars: 0, boxN: 0, unl: ['goods'], nets: [], th: 'beg', nx: '', want: [], pick: -1, askN: 0, askSeen: [], dm: null, ach: {}, av: { rev: 0, sold: 0, goods: 0 }, tut: 0 };
    g.tanks.length = D.SHOPS[0].cap; hire(g); S.market(g); g.td = newTd(); g.nx = rollTh(g); S.daily(g); return g;
  };
  S.date = g => { const y = Math.floor(g.day / YEAR), q = Math.floor(g.day % YEAR / Q); return { y: y + 1, q, qi: Math.floor(g.day / Q), d: Math.floor(g.day % Q / 3) + 1, s: ['봄', '여름', '가을', '겨울'][q] }; };
  S.load = t => t && t.sp ? t.n * sp(t.sp).sp / size(t.size).cap : 0;
  S.room = t => t && t.sp ? Math.max(0, Math.floor((size(t.size).cap - t.n * sp(t.sp).sp) / sp(t.sp).sp + 1e-6)) : 0;
  // ---- 시세: tr 도매 흐름(어종마다) · of 오늘 들어온 물건 [배율, 건강, 남은 수] · neg 오늘 흥정한 할인. 영업일 하루 = 안쪽 날짜 3
  const newTd = () => ({ rev: 0, fish: {}, goods: {}, buy: 0, visit: 0, miss: 0, sold: 0, set: 0, etc: 0, ask: 0, askOk: 0, askMiss: 0, duo: 0, want: 0, clean: 0, feed: 0, ads: 0, shelf: 0, buzz: 0, dmM: 0 }), r2 = v => v < 3000 ? Math.round(v / 10) * 10 : v < 100000 ? Math.round(v / 100) * 100 : Math.round(v / 1000) * 1000;
  S.newTd = newTd; S.supOpen = (g, s) => !s.rep || g.rep >= s.rep; S.good = id => D.GOODS.find(x => x.id === id); S.goodOpen = (g, x) => (!x.rep || g.rep >= x.rep) && (!x.tech || has(g, x.tech));
  S.loy = (g, id) => { const v = g.sup[id] || 0; return D.LOY.filter(l => v >= l[0]).pop(); };
  S.ecoName = g => D.ECO.find(e => g.eco < e[0])[1];
  S.market = g => {
    const m = g.mk || { tr: {}, hist: {} }, op = D.SPECIES.filter(s => S.open(g, s)); g.eco = clamp(g.eco * .93 + (rnd(g) - .5) * .42, -1, 1);
    D.SPECIES.forEach(s => { const v = m.tr[s.id] == null ? .85 + rnd(g) * .3 : clamp(m.tr[s.id] + (1 - m.tr[s.id]) * .16 + (rnd(g) - .5) * .3, .62, 1.55); m.tr[s.id] = Math.round(v * 100) / 100; const h = m.hist[s.id] || (m.hist[s.id] = []); h.push(m.tr[s.id]); if (h.length > 7) h.shift(); });
    m.of = {}; m.neg = {}; m.sp = null; D.SUP.forEach(u => { const o = m.of[u.id] = {}; D.SPECIES.forEach(s => { if (!u.only(s) || rnd(g) > u.pick) return; o[s.id] = [Math.round(u.k * (1 + (rnd(g) - .5) * 2 * u.v) * 100) / 100, ri(g, u.hp[0], u.hp[1]), Math.max(1, Math.round(ri(g, u.q[0], u.q[1]) * (s.cost > 60000 ? .2 : s.cost > 9000 ? .5 : 1) * (1 + g.shop * .35)))]; }); });
    if (g.day > 2 && rnd(g) < .55) { const u = pick(g, D.SUP.filter(u => S.supOpen(g, u))), l = op.filter(s => m.of[u.id][s.id]); if (l.length) { const s = pick(g, l); m.of[u.id][s.id][0] = Math.round(m.of[u.id][s.id][0] * 65) / 100; m.of[u.id][s.id][2] = Math.min(m.of[u.id][s.id][2], 14); m.sp = [u.id, s.id]; } }
    m.gd = {}; D.GOODS.forEach(x => { m.gd[x.id] = Math.round((.82 + rnd(g) * .34) * 100) / 100; });
    if (g.hot && --g.hot.left <= 0) g.hot = null; if (!g.hot && op.length > 2 && rnd(g) < .5) g.hot = { sp: pick(g, op).id, left: ri(g, 2, 3) };
    g.mk = m; };
  S.quote = (g, u, id) => { const U = D.SUP.find(x => x.id === u), o = g.mk.of[u] && g.mk.of[u][id], s = sp(id); if (!o || !S.supOpen(g, U)) return null; const sale = !!(g.mk.sp && g.mk.sp[0] === u && g.mk.sp[1] === id); return { u, n: U.n, pr: r2(s.cost * g.mk.tr[id] * o[0] * (1 + (g.news && D.NEWS[g.news.i].cost || 0)) * (1 - S.loy(g, u)[1]) * (1 - (g.mk.neg[u] || 0))), hp: o[1], left: o[2], sale }; };
  S.quotes = (g, id) => D.SUP.map(u => S.quote(g, u.id, id)).filter(q => q && q.left > 0).sort((a, b) => a.pr - b.pr);
  S.ref = (g, s) => r2(s.price * (1 + (g.mk.tr[s.id] - 1) * .7) * (g.hot && g.hot.sp === s.id ? 1.22 : 1) * (1 + g.eco * .07)); // 손님이 생각하는 값
  S.priceOf = (g, t) => r2(S.ref(g, sp(t.sp)) * t.pm * (g.sale ? .8 : 1));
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
  S.wage = (s) => Math.round(D.ROLES.find(r => r.id === s.role).wage * (.85 + s.lv * .15) * (D.TRAITS.find(t => t.id === s.trait).w || 1) * (s.guest ? .67 : 1) * 1.5 / 1000) * 1000;
  S.rent = g => D.SHOPS[g.shop].rent * 1.5;
  S.elec = g => 1.5 * g.tanks.reduce((a, t) => a + (t ? size(t.size).cap * 900 + (t.t === 'm' ? 22000 : 0) : 0), 0) * (g.news && D.NEWS[g.news.i].elec ? 2 : 1);
  S.fixed = g => S.rent(g) + g.staff.reduce((a, s) => a + S.wage(s), 0) + S.elec(g) + Math.round(g.loan * .045);
  S.loanMax = g => 2000000 + g.shop * 7000000 + Math.round(g.rep) * 50000 + (hs(g, 25) ? 5000000 : 0);
  S.title = g => D.TITLES.filter(t => g.rep >= t[0]).pop()[1];

  const earn = (g, m) => { g.money += m; g.td.rev += m; g.q.rev += m; g.st.rev += m; }, pay = (g, m) => { g.money -= m; g.q.cost += m; };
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
  const OPEN = '영업 중이에요. 저녁 정산 뒤 아침에 할 수 있어요';
  S.buyTank = (g, id) => { const z = size(id); if ((z.lv || 0) > g.shop) return '더 큰 매장에서 놓을 수 있어요'; const i = g.tanks.indexOf(null); if (i < 0) return '놓을 자리가 없어요'; const e = need(g, z.cost); if (e) return e; pay(g, z.cost); g.tanks[i] = { size: id, cab: g.tanks[i ^ 1] ? g.tanks[i ^ 1].cab : 'rack', col: g.tanks[i ^ 1] && g.tanks[i ^ 1].col || 0, sp: null, t: null, n: 0, water: 96, hp: 95, full: 90, pm: 1, br: 0, auto: false, sold: 0 }; S.fx('tank', { i }); return null; };
  S.sellTank = (g, i) => { const t = g.tanks[i]; if (t.n) return '물고기가 있는 수조는 치울 수 없어요'; g.money += Math.round((size(t.size).cost + cab(t.cab).cost) * .4); g.tanks[i] = null; if (g.pick === i) g.pick = -1; };
  S.setCab = (g, i, id) => { const t = g.tanks[i], c = S.cabCost(g, id); if (t.cab === id) return '이미 쓰고 있어요'; const e = need(g, c); if (e) return e; pay(g, c); t.cab = id; t.col = 0; const m = g.tanks[i ^ 1]; if (m) { m.cab = id; m.col = 0; } S.fx('tank', { i }); };
  S.setCol = (g, i) => { const t = g.tanks[i], m = g.tanks[i ^ 1]; t.col = t.col ? 0 : 1; if (m) m.col = t.col; S.fx('tank', { i }); }; // 색 바꾸기 = 무료
  // 물고기 들이기: 아침 준비 때만. u = 도매처 (없으면 가장 싼 곳부터 차례로)
  S.stock = (g, i, id, n, u, fee) => { if (g.phase !== 'prep') return OPEN; const t = g.tanks[i], s = sp(id); if (!S.open(g, s)) return '아직 들일 수 없어요'; if (t.n && t.sp !== id) return '다른 물고기가 살고 있어요'; const old = [t.sp, t.t]; if (t.sp !== id) { t.sp = id; t.t = s.t; t.uc = 0; t.pm = 1; } n = Math.min(n, S.room(t)); const back = m => { if (!t.n) [t.sp, t.t] = old; return m; }; if (n < 1) return back('자리가 가득 찼어요');
    const l = u ? [S.quote(g, u, id)].filter(Boolean) : S.quotes(g, id); if (!l.length || !l[0].left) return back('오늘은 들어온 물건이 없어요'); let got = 0; const fresh = !t.n;
    for (const q of l) { const p = Math.round(q.pr * (fee || 1)), k = Math.min(n - got, q.left, Math.floor(g.money / p)); if (k < 1) continue; pay(g, p * k); g.td.buy += p * k; g.sup[q.u] = (g.sup[q.u] || 0) + p * k; g.mk.of[q.u][id][2] -= k; t.uc = ((t.uc || 0) * t.n + p * k) / (t.n + k); t.hp = fresh && !got ? q.hp : (t.hp * t.n + q.hp * k) / (t.n + k); t.n += k; got += k; const U = D.SUP.find(x => x.id === q.u); if (U.rare && rnd(g) < U.rare * k) { g.rares[id] = (g.rares[id] || 0) + 1; g.st.rare++; S.fx('born', { i, n: 1, rare: true, id }); } if (got >= n || u) break; }
    if (!got) return back('돈이 모자라요'); if (fresh) { t.br = 0; t.full = 80; t.water = Math.max(t.water, 70); } if (!g.dex.includes(id)) { g.dex.push(id); S.fx('dex', { id }); } S.fx('stock', { i, n: got }); return null; };
  // 모두 채우기: 물고기 종류가 정해진 수조를 가장 싼 곳에서 가득. dry = 얼마인지만
  S.fillAll = (g, dry, only) => { let n = 0, c = 0; if (dry) { const L = {}; g.tanks.forEach(t => { if (!t || !t.sp || only && !only(t)) return; let k = S.room(t); for (const q of S.quotes(g, t.sp)) { const key = q.u + t.sp, left = L[key] == null ? q.left : L[key], m = Math.min(k, left); L[key] = left - m; n += m; c += m * q.pr; k -= m; } }); return { n, c }; } if (g.phase !== 'prep') return OPEN; const b = g.money, f = g.tanks.reduce((a, t) => a + (t ? t.n : 0), 0); let e = null; g.tanks.forEach((t, i) => { if (t && t.sp && S.room(t) && (!only || only(t))) e = S.stock(g, i, t.sp, 99, null, only ? 1.05 : 1) || e; }); n = g.tanks.reduce((a, t) => a + (t ? t.n : 0), 0) - f; return n ? null : e || '채울 곳이 없어요'; };
  S.nego = (g, u, k) => { g.mk.neg[u] = Math.round(k * 12) / 100; if (k > .8) g.st.nego++; S.fx('nego', { u, k: g.mk.neg[u] }); };
  // 용품: 진열장 한 칸 = 한 가지, 12개까지
  S.goodCost = (g, id) => r2(S.good(id).cost * g.mk.gd[id]); S.goodPrice = (g, q) => r2(S.good(q.id).price * q.pm * (g.sale ? .8 : 1));
  S.putGood = (g, k, id) => { if (g.phase !== 'prep') return OPEN; const x = S.good(id), o = g.shelf[k]; if (!S.goodOpen(g, x)) return '아직 들일 수 없어요'; if (o && o.id !== id && o.n) return '이 칸에 다른 용품이 남아 있어요'; const have = o && o.id === id ? o.n : 0, p = S.goodCost(g, id), n = Math.min(D.SLOT - have, Math.floor(g.money / p)); if (D.SLOT <= have) return '이 칸은 가득 찼어요'; if (n < 1) return '돈이 모자라요'; pay(g, p * n); g.td.buy += p * n; g.shelf[k] = { id, n: have + n, pm: o && o.id === id ? o.pm : 1, uc: ((o && o.id === id ? o.uc * have : 0) + p * n) / (have + n) }; S.fx('good', { k }); return null; };
  S.fillGoods = (g, dry) => { let c = 0, n = 0; g.shelf.forEach((o, k) => { if (!o || o.n >= D.SLOT) return; const p = S.goodCost(g, o.id); if (dry) { n += D.SLOT - o.n; c += p * (D.SLOT - o.n); } else if (!S.putGood(g, k, o.id)) n++; }); return dry ? { n, c } : n ? null : '채울 용품이 없어요'; };
  S.moreShelf = g => { const z = D.SHELF[g.sl + 1]; if (!z) return '가장 넓은 진열장이에요'; if (z[2] > g.shop) return '더 큰 매장에서 넓힐 수 있어요'; const e = need(g, z[1]); if (e) return e; pay(g, z[1]); g.sl++; while (g.shelf.length < z[0]) g.shelf.push(null); S.fx('good', {}); return null; };
  S.clean = (g, i, free) => { const t = g.tanks[i]; if (!free) { if (g.sta < 6) return '너무 지쳤어요. 조금 쉬어요'; g.sta -= 5; } t.water = Math.min(100, t.water + 55); g.st.clean++; if (!free) g.td.clean++; S.fx('clean', { i, free }); return null; };
  S.cleanAll = g => { const l = g.tanks.map((t, i) => [t, i]).filter(x => x[0] && x[0].water < 80).sort((a, b) => a[0].water - b[0].water); if (!l.length) return '물이 모두 깨끗해요'; let e = null, c = 0; for (const [, i] of l) { e = S.clean(g, i); if (e) break; c++; } return c ? null : e; };
  S.feed = g => { const l = g.tanks.filter(t => t && t.n); if (!l.length) return '아직 물고기가 없어요'; if (l.every(t => t.full > 85)) return '다들 배가 불러요'; if (g.sta < 4) return '너무 지쳤어요. 조금 쉬어요'; g.sta -= 3; g.td.feed++; pay(g, S.feedCost(g)); l.forEach(t => { t.full = 100; }); S.fx('feed', {}); return null; };
  S.feedCost = g => Math.round(g.tanks.reduce((a, t) => a + (t && t.sp ? t.n * sp(t.sp).cost * .012 + 100 : 0), 0) * (has(g, 'feed') ? .7 : 1));
  S.doRest = g => { if (g.phase !== 'prep') return '영업 중에는 쉴 수 없어요'; g.rest = 3; g.plan0 = 0; S.fx('rest', {}); S.next(g); return null; };
  S.startSale = g => { if (g.phase !== 'open') return '영업 중에만 할 수 있어요'; if (g.sale) return '이미 하고 있어요'; if (g.t < .6) return '오후 4시부터 할 수 있어요'; g.sale = 1; const n = Math.round(g.plan0 * .25) + 1; for (let i = 0; i < n; i++) g.plan.push(g.t + .02 + rnd(g) * Math.max(.02, .84 - g.t)); g.plan.sort((a, b) => a - b); S.fx('sale0', {}); return null; };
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
  S.ad = (g, id) => { const a = D.ADS.find(x => x.id === id); if (a.need && g.rep < a.need) return '평판 ' + a.need + ' 부터 할 수 있어요'; if (g.ads.some(x => x.id === id)) return '지금 하고 있어요'; if (g.sta < a.st) return '너무 지쳤어요. 조금 쉬어요'; const e = need(g, a.cost); if (e) return e; pay(g, a.cost); g.sta -= a.st; g.st.ads++; g.td.ads++; g.ads.push({ id, left: a.days }); let f = 0; if (a.fol) { f = ri(g, a.fol[0], a.fol[1]); const big = rnd(g) < .08; if (big) f *= 6; f = Math.round(f * (1 + S.charm(g) / 80)); g.fol += f; S.fx('viral', { f, big }); } if (a.rep) rep(g, a.rep); S.fx('ad', { a }); return null; };
  S.borrow = (g, m) => { if (g.loan + m > S.loanMax(g)) return '더 빌릴 수 없어요'; g.loan += m; g.money += m; };
  S.repay = (g, m) => { m = Math.min(m, g.loan); if (!m) return '갚을 돈이 없어요'; if (g.money < m) return '돈이 모자라요'; g.loan -= m; g.money -= m; };
  S.answer = (g, i, k) => { const q = g.inbox[i], a = D.CS[q.i].a[k]; g.inbox.splice(i, 1); S.apply(g, a[2]); g.st.cs++; g.q.cs++; return a; };
  S.accept = (g, i, k) => { const o = g.offers.splice(i, 1)[0]; o.pay = Math.round(o.pay * k / 1000) * 1000; o.left = o.days; g.deals.push(o); S.fx('deal', { o }); };
  S.have = (g, id) => g.tanks.reduce((a, t) => a + (t && t.sp === id ? t.n : 0), 0);
  S.deliver = (g, i) => { const o = g.deals[i]; if (S.have(g, o.sp) < o.qty) return '물고기가 ' + (o.qty - S.have(g, o.sp)) + '마리 모자라요'; let n = o.qty; g.tanks.forEach(t => { if (t && t.sp === o.sp && n) { const k = Math.min(n, t.n); t.n -= k; n -= k; } }); g.deals.splice(i, 1); earn(g, o.pay); g.st.b2b++; g.q.b2b++; g.q.sold += o.qty; g.st.sold += o.qty; rep(g, 1.6); S.fx('deliver', { o }); return null; };
  S.sellRare = (g, id) => { if (!g.rares[id]) return '없어요'; g.rares[id]--; const m = sp(id).price * 10; earn(g, m); S.fx('sale', { m, i: -1 }); };

  // ---- 손님
  S.vis = g => { let v = 1; g.ads.forEach(a => v += D.ADS.find(x => x.id === a.id).vis); g.deco.forEach(d => v += D.DECO.find(x => x.id === d).vis || 0); if (g.news) v += D.NEWS[g.news.i].vis || 0; return Math.max(.3, v); };
  function plan(g) { const s = Math.floor(g.day % YEAR / Q); const ad = g.ads.reduce((a, x) => a + D.ADS.find(q => q.id === x.id).vis, 0), k0 = [1, 1.25, 1.55, 1.9][g.shop]; let n = S.base(g) * k0 * Math.pow(S.vis(g), .8) * [1.05, 1.1, 1, .88][s] * (.85 + rnd(g) * .3); n = Math.min(44, n + ad * S.ADK); n = Math.round(n * 2.25 * (1 + g.eco * .12) * (g.tired ? .5 : 1)); g.tired = 0; g.plan = Array.from({ length: n }, () => .02 + (rnd(g) + rnd(g)) / 2 * .74).sort((a, b) => a - b); if (g.plan[0] > .1) g.plan[0] = .04 + rnd(g) * .05; g.plan0 = n / 3; g.td.guess = n; }
  // 손님 = 입소문(평판 · 팔로워) + 홍보. 처음엔 이름을 아는 사람이 거의 없어서 홍보가 손님을 만든다
  S.ADK = 8; S.base = g => Math.max(1.3, .5 + g.rep * .141 + Math.sqrt(g.fol) * .022);
  S.adN = (g, a) => { const v = S.vis(g), on = g.ads.some(x => x.id === a.id), w = on ? v - a.vis : v; return Math.max(1, Math.round(2.25 * (S.base(g) * [1, 1.25, 1.55, 1.9][g.shop] * (Math.pow(w + a.vis, .8) - Math.pow(w, .8)) + a.vis * S.ADK))); };
  S.guess = g => Math.round(2.25 * Math.min(44, S.base(g) * [1, 1.25, 1.55, 1.9][g.shop] * Math.pow(S.vis(g), .8) + g.ads.reduce((a, x) => a + D.ADS.find(q => q.id === x.id).vis, 0) * S.ADK) * (1 + g.eco * .12) * (g.tired ? .5 : 1));
  const sell = (g, m, k, id, n, c) => { earn(g, m); if (k === 'set') { g.td.set += m; return; } const o = g.td[k][id] || (g.td[k][id] = [0, 0, 0]); o[0] += n; o[1] += m; o[2] += c; };
  // 용품: 물고기를 산 손님이 더 잘 삼
  function goods(g, t, buy) { const l = []; g.shelf.forEach((o, k) => { if (!o || !o.n) return; const x = S.good(o.id); let w = x.dem * Math.pow(o.pm * (g.sale ? .8 : 1), -1.8) * (x.season ? x.season[S.date(g).q] : 1) * (thG(g, o.id) ? 1.8 : 1); if (x.rel) w *= t && x.rel.includes(t) ? 1.6 : .5; l.push([k, w]); }); if (!l.length) return null; const sum = l.reduce((a, x) => a + x[1], 0); if (rnd(g) > Math.min(.8, sum * (buy ? .021 : .011) * (1 + S.staffK(g, 'sell') * .03))) return null; let r = rnd(g) * sum, k = l[0][0]; for (const x of l) { r -= x[1]; if (r <= 0) { k = x[0]; break; } } const o = g.shelf[k], n = S.good(o.id).price < 10000 && rnd(g) < .3 ? 2 : 1; return sellGood(g, k, n); }
  S.visit = g => {
    g.q.visit++; g.st.visit++; g.td.visit++;
    const rich = g.news && D.NEWS[g.news.i].rich, l = [], off = g.sale ? .8 : 1;
    g.tanks.forEach((t, i) => { if (t && t.n >= 1 && !t.hold) { const s = sp(t.sp), x = t.pm * off; let w = s.dem * (g.hot && g.hot.sp === s.id ? 2.2 : 1) * (thF(g, s) ? 1.7 : 1) * (g.pick === i ? 1.9 : 1) * Math.pow(x, -1.6) * (.4 + t.hp / 160) * (.5 + t.water / 200); if (s.price > 40000) w *= (.25 + g.rep / 110) * (rich ? 1.9 : 1); if (s.price > 300000) w *= .3; if (s.price >= 40000 && hs(g, 30)) w *= 1.25; w /= 1 + (g.sat[s.id] || 0); l.push([i, w]); } });
    if (!l.length) { g.csat = clamp(g.csat - .15, 0, 100); g.td.miss++; return { i: -1, mood: 'sad', good: goods(g, null, false) }; }
    let r = rnd(g) * l.reduce((a, x) => a + x[1], 0), i = l[0][0]; for (const x of l) { r -= x[1]; if (r <= 0) { i = x[0]; break; } }
    const t = g.tanks[i], s = sp(t.sp), k = S.staffK(g, 'sell'), x = t.pm * off;
    let p = (.36 + g.rep * .0028 + Math.min(.16, S.charm(g) * .0016) + Math.min(.16, k * .035) + g.eco * .03) * Math.pow(x, -1.7) * (.35 + .65 * Math.min(t.hp, t.water + 10) / 100); if (g.day < 9) p = Math.max(p, .7 * Math.pow(x, -1.7));
    if (s.price >= 40000 && hs(g, 30)) p *= 1.1; p *= S.pull(g, i, s); p /= 1 + (g.sat[s.id] || 0) * .2; if (rnd(g) > p) { const gd = goods(g, t.t, false); if (t.water < 35) { rep(g, -.1); g.csat = clamp(g.csat - .3, 0, 100); return { i, mood: 'bad', good: gd }; } return { i, mood: 'look', good: gd }; }
    return { ...sellFish(g, i, ri(g, s.qty[0], s.qty[1])), good: goods(g, t.t, true) };
  };
  // 수조 i 에서 n 마리 팔기 (손님이 스스로 · 상담 · 예약 모두 여기)
  function sellFish(g, i, n, mul) {
    const t = g.tanks[i], s = sp(t.sp); n = Math.min(t.n, n); const m = r2(S.priceOf(g, t) * (mul || 1)) * n; let ex = 0; t.n -= n; t.sold += n; g.sat[s.id] = (g.sat[s.id] || 0) + (s.price > 100000 ? 1.1 : s.price > 40000 ? .5 : .16) * 4.6 / s.dem;
    const cb = cab(t.cab); let set = false; if (cb.cost && rnd(g) < (.02 + g.rep * .0003) * (hs(g, 29) ? 1.6 : 1)) { set = true; ex = Math.round((size(t.size).cost + cb.cost) * .32 / 1000) * 1000; sell(g, ex, 'set'); }
    sell(g, m, 'fish', s.id, n, (t.uc || s.cost) * n); g.st.sold += n; g.q.sold += n; g.td.sold += n; const good = t.hp > 75 && t.pm <= 1.2; rep(g, good ? .042 : -.02); g.csat = clamp(g.csat + (good ? .035 : t.pm > 1.35 ? -.12 : -.05), 0, 100); if (rnd(g) < .06) g.fol += ri(g, 1, 4);
    if (!t.n) S.fx('empty', { i }); return { i, mood: 'buy', n, m: m + ex, set };
  }
  function sellGood(g, k, n) { const o = g.shelf[k]; n = Math.min(o.n, n); const m = S.goodPrice(g, o) * n; o.n -= n; g.st.goods += n; sell(g, m, 'goods', o.id, n, o.uc * n); return { k, id: o.id, n, m }; }

  // ---- 오늘의 손님(테마) · 추천 팻말 · 입소문 (v11)
  const theme = id => D.THEME.find(x => x.id === id), thF = (g, s) => { const t = theme(g.th); return !!(t && t.fish(s)); }, thG = (g, id) => { const t = theme(g.th); return !!(t && t.goods.includes(id)); };
  S.theme = theme; S.thF = thF; S.thG = thG;
  function rollTh(g) { if (rnd(g) < .15) return ''; const l = D.THEME.filter(t => t.id !== g.th && (!t.rep || g.rep >= t.rep) && (!t.tech || has(g, t.tech))); return pick(g, l).id; }
  S.pull = (g, i, s) => (thF(g, s) ? 1.16 : 1) * (g.pick === i ? thF(g, s) || g.hot && g.hot.sp === s.id ? 1.22 : 1.06 : 1) * (1 + .04 * g.td.buzz);
  S.setPick = (g, i) => { g.pick = g.pick === i ? -1 : i; S.fx('tank', { i }); return null; };
  // 도매시장 · 용품에 붙는 표시 [글, 색]. 앞의 것이 더 중요
  S.tags = (g, id) => { const s = sp(id), l = [], w = g.want.filter(w => w.k === 'fish' && w.id === id), tr = g.mk.tr[id], q = S.quotes(g, id)[0]; if (w.length) l.push(['예약 ' + w.reduce((a, x) => a + x.n, 0) + '마리', 'p']); if (q && q.sale) l.push(['특가', 'r']); if (thF(g, s)) l.push(['오늘 찾아요', 'g']); if (g.hot && g.hot.sp === id) l.push(['인기', 'y']); if ((g.sat[id] || 0) > .9) l.push(['많이 팔림', '']); else if (tr <= .84) l.push(['쌀 때', 'b']); else if (tr >= 1.24) l.push(['비쌀 때', '']); if (!l.length && !g.dex.includes(id)) l.push(['처음 봐요', '']); return l.slice(0, 2); };
  S.gtags = (g, id) => { const x = S.good(id), l = []; if (g.want.some(w => w.k === 'goods' && w.id === id)) l.push(['예약', 'p']); if (thG(g, id)) l.push(['오늘 찾아요', 'g']); if (x.season && x.season[S.date(g).q] > 1.1) l.push(['제철', 'y']); if (g.mk.gd[id] <= .88) l.push(['쌀 때', 'b']); return l.slice(0, 2); };
  // 이 물고기 · 용품이 정답인 손님들 (들일 때 보여 주는 힌트)
  S.whoFor = (g, k, id) => D.ASK.filter(a => k === 'fish' ? a.fish && a.fish(sp(id)) : a.good && a.good.includes(id)).map(a => a.w);

  // ---- 손님 상담: 금색 말풍선 손님을 누르면 부탁을 듣고 가게에 있는 것 중에서 권함
  const inStock = g => [...new Set(g.tanks.filter(t => t && t.n && !t.hold).map(t => t.sp))].map(id => ({ k: 'fish', id })).concat(g.shelf.filter(o => o && o.n).map(o => ({ k: 'goods', id: o.id })).filter((o, i, a) => a.findIndex(x => x.id === o.id) === i));
  const fits = (a, o) => o.k === 'fish' ? !!a.fish && a.fish(sp(o.id)) : !!a.good && a.good.includes(o.id);
  const shuf = (g, l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const canGet = (g, a) => a.fish ? D.SPECIES.filter(s => S.open(g, s) && a.fish(s) && g.tanks.some(t => t && s.sp <= size(t.size).cap)) : D.GOODS.filter(x => a.good.includes(x.id) && S.goodOpen(g, x));
  S.askMake = g => { const st = inStock(g), l = D.ASK.filter(a => canGet(g, a).length && !g.askSeen.includes(a.id)), yes = l.filter(a => st.some(o => fits(a, o))), no = l.filter(a => !yes.includes(a)), full = g.want.length >= 3; let from = yes.length && (full || !no.length || rnd(g) < .76) ? yes : full ? [] : no; if (!from.length) return null;
    // 오늘의 손님과 어울리는 부탁이 조금 더 자주
    const th = theme(g.th), w = from.map(a => th && (a.fish ? D.SPECIES.some(s => S.open(g, s) && a.fish(s) && th.fish(s)) : a.good.some(x => th.goods.includes(x))) ? 1.6 : 1); let z = rnd(g) * w.reduce((a, b) => a + b, 0), a = from[0]; for (let i = 0; i < from.length; i++) { z -= w[i]; if (z <= 0) { a = from[i]; break; } }
    g.askSeen.push(a.id); if (g.askSeen.length > 7) g.askSeen.shift(); const right = st.filter(o => fits(a, o)), rt = right.length ? [pick(g, right)] : [], opts = shuf(g, rt.concat(shuf(g, st.filter(o => !fits(a, o))).slice(0, 3 - rt.length))); g.td.ask++; return { id: a.id, opts, right: rt }; };
  // 기다리는 사이 팔렸을 수 있으니, 누를 때 재고를 다시 봄
  S.askFresh = (g, q) => { const a = D.ASK.find(x => x.id === q.id), st = inStock(g), on = o => st.some(x => x.k === o.k && x.id === o.id); q.opts = q.opts.filter(on); q.right = q.right.filter(on); if (!q.right.length) { const o = st.find(o => fits(a, o)); if (o) { q.right = [o]; if (!q.opts.some(x => x.id === o.id)) q.opts = shuf(g, [o, ...q.opts].slice(0, 3)); } } return q; };
  const met = g => { g.q.visit++; g.st.visit++; g.td.visit++; };
  // o = 권한 것 {k, id} · null = 「들여놓을게요」 예약. 돌려줌 { ok, r 판매, want, t 글, next 함께 권할 부탁 }
  S.askDo = (g, q, o) => { const a = D.ASK.find(x => x.id === q.id); met(g); const right = o && fits(a, o);
    if (!o) { if (q.right.length) { g.csat = clamp(g.csat - .2, 0, 100); return { ok: false, t: '“저기 있는 것 같은데… 다음에 올게요.”', why: '가게에 있던 것 · ' + nameOf(q.right[0]) }; }
      const l = canGet(g, a).sort((x, y) => x.cost - y.cost), x = a.fish ? l[Math.floor(rnd(g) * Math.min(3, l.length))] : l[0], w = { k: a.fish ? 'fish' : 'goods', id: x.id, n: a.fish ? Math.max(1, x.qty[1]) : 1, left: 3, who: pick(g, D.GUESTS) }; g.want.push(w); g.td.askOk++; g.st.ask++; rep(g, .08); return { ok: true, want: w, t: `“${x.n}, 들어오면 꼭 사러 올게요!”` }; }
    if (!right) { g.csat = clamp(g.csat - .3, 0, 100); return { ok: false, t: '“음… 조금 더 생각해 볼게요.”', why: a.why }; }
    g.td.askOk++; g.st.ask++; g.td.buzz = Math.min(5, g.td.buzz + 1); rep(g, .16); g.csat = clamp(g.csat + .5, 0, 100); let r;
    if (o.k === 'fish') { const i = g.tanks.map((t, i) => [t, i]).filter(([t]) => t && t.sp === o.id && t.n && !t.hold).sort((x, y) => y[0].n - x[0].n)[0]; if (!i) return { ok: false, t: '“앗, 방금 다 팔렸네요.”' }; const s = sp(o.id); r = sellFish(g, i[1], s.qty[1] + (s.qty[1] > 2 ? 1 : 0)); }
    else { const k = g.shelf.findIndex(x => x && x.id === o.id && x.n); if (k < 0) return { ok: false, t: '“앗, 방금 다 팔렸네요.”' }; r = { i: -1, mood: 'look', m: 0, good: sellGood(g, k, S.good(o.id).price < 7000 ? 2 : 1) }; }
    // 함께 권하기: 진열장에 맞는 용품이 있을 때만 한 번 더 물어봄
    let next = null; const sl = g.shelf.filter(x => x && x.n && x.id !== o.id), nx = shuf(g, D.ASK.filter(x => x.x && x.id !== a.id && sl.some(z => x.good.includes(z.id)) && (o.k === 'fish' || true))); if (sl.length > 1 && nx.length) { const n = nx[0], rg = pick(g, sl.filter(z => n.good.includes(z.id))); next = { q: n.id, id: rg.id, opts: shuf(g, [rg].concat(shuf(g, sl.filter(z => !n.good.includes(z.id))).slice(0, 2))).map(z => z.id) }; }
    return { ok: true, r, t: a.ok, next }; };
  S.askNext = (g, n, id) => { const a = D.ASK.find(x => x.id === n.q); if (!id) return { ok: false, t: '“네, 그럼 안녕히 계세요!”' }; if (!a.good.includes(id)) return { ok: false, t: '“음, 그건 괜찮아요.”', why: a.why }; const k = g.shelf.findIndex(x => x && x.id === id && x.n); if (k < 0) return { ok: false, t: '“앗, 다 팔렸네요.”' }; const r = sellGood(g, k, 1); g.td.duo++; g.st.duo++; rep(g, .05); return { ok: true, good: r, t: a.ok }; };
  const nameOf = o => o.k === 'fish' ? sp(o.id).n : S.good(o.id).n; S.nameOf = nameOf;
  // 기다리다 만 손님: 판매원이 있으면 대신 상담, 없으면 보통 손님처럼 구경
  S.askSkip = (g, q) => { S.askFresh(g, q); const k = S.staffK(g, 'sell'); if (k && q.right.length && rnd(g) < Math.min(.9, .45 + k * .12)) { const r = S.askDo(g, q, q.right[0]); if (r.ok) return { ...r.r, staff: true }; } g.td.askMiss++; return S.visit(g); };
  // 예약 손님: 물건이 들어온 날 와서 15% 더 내고 사 감
  function wantCome(g) { const i = g.want.findIndex(w => w.k === 'fish' ? g.tanks.some(t => t && t.sp === w.id && t.n) : g.shelf.some(o => o && o.id === w.id && o.n)); if (i < 0) return; const w = g.want.splice(i, 1)[0]; met(g); g.td.want++; g.st.want++; rep(g, .3); g.csat = clamp(g.csat + .8, 0, 100); let r; if (w.k === 'fish') r = sellFish(g, g.tanks.map((t, i) => [t, i]).filter(([t]) => t && t.sp === w.id && t.n).sort((a, b) => b[0].n - a[0].n)[0][1], w.n, 1.15); else { const k = g.shelf.findIndex(o => o && o.id === w.id && o.n); r = { i: -1, mood: 'look', good: sellGood(g, k, w.n) }; } S.fx('visit', { ...r, want: w }); }

  // ---- 데일리 미션 · 도전과제
  S.dmPay = (g, k) => { const R0 = g.av.rev, v = (7000 + Math.min(R0, 1e6) * .02 + Math.max(0, R0 - 1e6) * .006) * k, u = v < 1e5 ? 1000 : 10000; return Math.round(v / u) * u; };
  S.daily = g => { const l = [], first = g.st.days < 1 && g.day < 3, add = d => l.push({ id: d.id, need: d.need(g), m: S.dmPay(g, d.k), got: 0 }); if (first) ['shelf', 'sell', 'ask'].forEach(id => add(D.DAILY.find(d => d.id === id))); else ['a', 'b', 'c'].forEach(k => { const c = D.DAILY.filter(d => d.g === k && d.can(g)), o = c.filter(d => !(g.dm && g.dm.l.some(x => x.id === d.id))), f = o.length ? o : c; if (f.length) add(k === 'c' && f.some(d => d.id === 'want') && rnd(g) < .6 ? f.find(d => d.id === 'want') : pick(g, f)); }); g.dm = { l, all: 0, th: g.th }; };
  S.dmDef = m => D.DAILY.find(d => d.id === m.id); S.dmNow = (g, m) => Math.min(m.need, S.dmDef(m).now(g)); S.dmOk = (g, m) => S.dmNow(g, m) >= m.need; S.dmReady = g => g.dm ? g.dm.l.filter(m => !m.got && S.dmOk(g, m)).length : 0;
  S.dmClaim = (g, i) => { const m = g.dm && g.dm.l[i]; if (!m || m.got || !S.dmOk(g, m)) return null; m.got = 1; g.money += m.m; g.td.dmM += m.m; g.st.dm++; let all = false; if (!g.dm.all && g.dm.l.every(x => x.got)) { g.dm.all = 1; all = true; g.stars++; } return { m: m.m, all }; };
  S.dmEnd = g => { let m = 0, n = 0, all = false; (g.dm ? g.dm.l : []).forEach((_, i) => { const r = S.dmClaim(g, i); if (r) { m += r.m; n++; all = all || r.all; } }); return { m, n, all }; };
  S.achList = () => D.ACH; S.achT = (g, id) => g.ach[id] || 0; S.achOk = (g, id) => { const a = D.ACH.find(x => x.id === id), t = S.achT(g, id); return t < a.lv.length && a.v(g) >= a.lv[t]; }; S.achN = g => D.ACH.filter(a => S.achOk(g, a.id)).length;
  S.achGet = (g, id) => { if (!S.achOk(g, id)) return null; const t = S.achT(g, id), e = D.ACHWIN[t]; g.ach[id] = t + 1; S.apply(g, e); return e; };

  // ---- 하루 끝
  function endDay(g) {
    const N = g.news && D.NEWS[g.news.i], keep = S.staffK(g, 'keep'), brk = S.staffK(g, 'breed'), D0 = S.date(g);
    let kc = keep * 1.7 * 1; g.tanks.map((t, i) => [t, i]).filter(x => x[0] && x[0].water < 72).sort((a, b) => a[0].water - b[0].water).forEach(([, i]) => { if (kc >= 1 || (kc > 0 && rnd(g) < kc)) { S.clean(g, i, true); kc--; } });
    if (keep || has(g, 'feed')) { const l = g.tanks.filter(t => t && t.n && t.full < 60); if (l.length) { pay(g, S.feedCost(g)); g.tanks.forEach(t => t && (t.full = 100)); } }
    g.tanks.forEach((t, i) => {
      if (!t) return; const ld = S.load(t); if (!t.n) { t.water = Math.max(60, t.water - 1); return; }
      const s = sp(t.sp); let dirt = (2.2 + ld * 6.5) * (.85 + s.hard * .08); if (has(g, 'filter')) dirt *= .75; if (has(g, 'eco')) dirt *= .75; if (!has(g, 'temp') && (D0.q === 1 || D0.q === 3)) dirt *= 1.15; if (hs(g, 15)) dirt *= .9; t.water = clamp(t.water - dirt, 0, 100); t.full = clamp(t.full - 17, 0, 100);
      let d = t.water > 65 ? 5 : t.water > 45 ? 0 : -(48 - t.water) * .3 * (.6 + s.hard * .15); if (t.full < 20) d -= 7; if (N && N.sick) d -= (t.water > 75 ? 2 : 9) * (has(g, 'lab') ? .3 : 1) * (hs(g, 5) ? .5 : 1); if (t.sp === 'betta' && t.n > 4) d -= 4; t.hp = clamp(t.hp + d, 0, 100);
      if (t.hp < 32 && rnd(g) < .75) kill(g, t, Math.max(1, Math.round(t.n * (.06 + (32 - t.hp) * .006))));
      if (s.br && t.n >= 2 && t.hp > 68 && t.water > 58 && S.room(t) > 0) { t.br += (1 / s.br) * (1 + (has(g, 'breed1') ? .3 : 0) + (hs(g, 20) ? .2 : 0) + Math.min(1.2, brk * .22)) * Math.min(1.6, .6 + t.n / 12); if (t.br >= 1) { t.br = 0; const n = Math.min(S.room(t), Math.max(1, Math.round((s.cost < 4000 ? ri(g, 2, 6) : ri(g, 1, 2)) * Math.min(1.5, .7 + t.n / 14)))); t.n += n; g.st.born += n; g.q.born += n; g.q.bp += Math.max(1, Math.round(s.hard * (s.cost < 4000 ? n * .35 : n * 1.4))); if (rnd(g) < .35) g.rp += 1; let rare = false; if (rnd(g) < (has(g, 'gene') ? .055 : .018) * (1 + brk * .12)) { rare = true; g.rares[t.sp] = (g.rares[t.sp] || 0) + 1; g.st.rare++; g.q.bp += 10; rep(g, 1.5); g.rp += 3; } S.fx('born', { i, n, rare, id: t.sp }); } }
    });
    g.staff.forEach(s => { const tr = D.TRAITS.find(t => t.id === s.trait); s.xp += tr.grow || 1; if (tr.rep) rep(g, tr.rep); lvl(s); });
    g.rp += .28 + brk * .22 + (hs(g, 5) ? .35 : 0); if (hs(g, 23)) g.fol += 6 + g.shop * 5; if (g.staff.some(s => s.role === 'mkt')) g.fol += Math.round(S.staffK(g, 'mkt') * (5 + g.rep * .35)); if (g.deco.includes('photo')) g.fol += 3 + g.shop * 4; if (g.deco.includes('cafe')) earn(g, Math.round(g.plan0 * 1400 + 4000));
    if (has(g, 'shop')) { const n = Math.min(12, Math.round(Math.sqrt(g.fol) * .035 * (.6 + rnd(g) * .8))); let m = 0; for (let k = 0; k < n; k++) { const l = g.tanks.filter(t => t && t.n > 1 && sp(t.sp).price < 100000); if (!l.length) break; const t = pick(g, l); t.n--; m += S.priceOf(g, t); g.st.sold++; g.q.sold++; } if (m) { earn(g, m); S.fx('online', { n, m }); } }
    const ck = S.staffK(g, 'cs'); if (ck) { let c = ck * .5; while (g.inbox.length && (c >= 1 || rnd(g) < c)) { c--; const q = g.inbox.shift(); S.apply(g, { r: .5, c: 1.6 }); g.st.cs++; g.q.cs++; S.fx('csauto', { q }); } }
    g.inbox = g.inbox.filter(q => { if (--q.left > 0) return true; rep(g, -.9); g.csat = clamp(g.csat - 3, 0, 100); S.fx('late', { q }); return false; });
    g.offers = g.offers.filter(o => --o.wait > 0); g.deals = g.deals.filter(o => { if (--o.left > 0) return true; rep(g, -2.5); g.csat = clamp(g.csat - 3, 0, 100); S.fx('broken', { o }); return false; });
    g.ads = g.ads.filter(a => --a.left > 0); if (g.news && --g.news.left <= 0) g.news = null;
    if (g.rest) { g.sta = clamp(g.sta + 34, 0, 100); g.rest--; } else g.sta = clamp(g.sta + 17, 0, 100);
    g.rep = clamp(g.rep - g.rep * .0035, 0, 100); g.csat += ((hs(g, 21) ? 63 : 58) - g.csat) * .03;
    for (const k in g.sat) { g.sat[k] *= .8; if (g.sat[k] < .02) delete g.sat[k]; }
    g.rivals.forEach((r, i) => { const b = D.RIVALS[i]; r.rev += b.b * Math.pow(b.g, Math.floor(g.day / Q)) / Q * (.9 + rnd(g) * .2); });
    mission(g);
    g.day++; if (g.day % MON === 0) { const f = g.day <= MON ? 0 : S.fixed(g); pay(g, f); S.fx('bill', { f }); if (g.day % 30 === 0) hire(g); }
    if (g.money < 0) { g.red++; S.fx('red', { left: 15 - g.red }); if (g.red >= 15) return S.finish(g, 'broke'); } else g.red = 0;
    if (g.sta < 3 && !g.rest) { g.burn++; g.tired = 1; g.sta = 40; S.fx('faint', { n: g.burn }); if (g.burn >= 3) return S.finish(g, 'burn'); }
    if (g.day % Q === 0) quarter(g);
    // 새 소식
    if (g.day > 2 && g.inbox.length < 5 && rnd(g) < .2 + g.rep * .002 && g.day > 2) { let i, k = 0; do i = ri(g, 0, D.CS.length - 1); while (g.seen.includes(i) && k++ < 30); g.seen.push(i); if (g.seen.length > D.CS.length - 4) g.seen.splice(0, 4); g.inbox.push({ i, who: pick(g, D.NAMES).slice(0, 1) + '**', left: 9, look: ri(g, 0, 999) }); S.fx('mail', {}); }
    const bk = S.staffK(g, 'biz'); if (g.day > 7 && g.offers.length < 3 && rnd(g) < .13 + bk * .07 + (hs(g, 9) ? .05 : 0)) { const l = D.SPECIES.filter(s => S.open(g, s) && s.sp < 10 && (g.dex.includes(s.id) || rnd(g) < .25)); if (l.length) { const s = pick(g, l), q = Math.max(2, Math.round((s.price < 6000 ? ri(g, 10, 22) : s.price < 30000 ? ri(g, 4, 10) : ri(g, 2, 5)) * (1 + g.shop * .25 + bk * .08))); g.offers.push({ who: pick(g, D.B2B), sp: s.id, qty: q, pay: Math.round(q * s.price * (1.15 + rnd(g) * .35 + bk * .04 + (hs(g, 9) ? .08 : 0)) / 1000) * 1000, days: ri(g, 3, 5) * 3, wait: 6 }); S.fx('offer', {}); } }
    if (!g.news && g.day > 14 && rnd(g) < .06) { const l = []; D.NEWS.forEach((n, i) => { for (let k = 0; k < n.w; k++) l.push(i); }); const i = pick(g, l); g.news = { i, left: D.NEWS[i].days }; S.fx('news', { n: D.NEWS[i] }); }
    if (!g.mission && !g.mq && !g.end && g.day > 11 && g.day % Q < 22 && g.day - g.lastM > 7 && rnd(g) < .1) { const l = D.MISSIONS.filter(m => m.id !== g.lastMid && !(m.goal === 'charm' && S.charm(g) > 170) && g.tanks.some(t => t && t.n)); if (l.length) { const m = pick(g, l); g.lastM = g.day; g.lastMid = m.id; if (m.kind === 'goal') S.fx('mission', { m }); else g.mq = m.id; } }
    if ([10, 14, 17].includes(g.day / Q) && g.rep >= 35 && g.buyout < g.day && !g.free) { g.buyout = g.day; S.fx('buyout', { m: Math.round((20000000 + g.st.rev * .35) / 1000000) * 1000000 }); }
    S.hidCheck(g); if (g.day >= YEAR * D.YEARS && !g.free) return S.finish(g, S.pickEnd(g));
    S.quest(g);
  }
  S.goalStart = (g, m) => { g.mission = { id: m.id, left: m.days, base: m.goal === 'sold' ? g.st.sold : m.goal === 'rev' ? g.st.rev : m.goal === 'charm' ? S.charm(g) : 0, need: m.goal === 'rev' ? Math.max(200000, Math.round((g.q.rev / Math.max(1, g.day % Q || Q)) * m.days * m.v / 10000) * 10000) : m.goal === 'sold' ? Math.max(m.v, Math.round(g.q.sold / Math.max(1, g.day % Q || Q) * m.days * 1.35)) : m.v }; };
  S.goalNow = g => { const M = g.mission, m = D.MISSIONS.find(x => x.id === M.id); return m.goal === 'sold' ? g.st.sold - M.base : m.goal === 'rev' ? g.st.rev - M.base : m.goal === 'charm' ? S.charm(g) - M.base : Math.min(100, ...g.tanks.filter(t => t && t.n).map(t => Math.round(t.water))); };
  S.missionEnd = (g, m, ok) => { const e = ok ? m.win : m.lose; S.apply(g, e); if (ok) g.st.mis++; g.mission = null; S.fx('missionEnd', { m, ok, e }); };
  function mission(g) { const M = g.mission; if (!M) return; const m = D.MISSIONS.find(x => x.id === M.id), v = S.goalNow(g); M.left--; if (m.goal === 'clean') { if (v < M.need && M.left < m.days - 1) return S.missionEnd(g, m, false); if (M.left <= 0) S.missionEnd(g, m, true); } else if (v >= M.need) S.missionEnd(g, m, true); else if (M.left <= 0) S.missionEnd(g, m, false); }
  // ---- 히든 손님: 조건이 되면 하루에 한 명까지 찾아옴 → 화면이 만나는 장면을 보여 주고 S.meet
  S.hidCheck = g => { if (g.hidQ || g.day < 6 || g.day - Math.max(0, ...Object.values(g.hid)) < 5) return; const h = D.HIDDEN.find(h => !hs(g, h.id) && (g.hidAsk[h.id] || 0) <= g.day && h.ok(g, S)); if (h) { g.hidQ = h.id; S.fx('hidden', { h }); } };
  S.meet = (g, id, k) => { const h = D.HIDDEN.find(h => h.id === id), a = h.a[k], [w, v] = (a[3] || '').split(':'), e = { ...a[2] }; g.hidQ = 0; if (w === 'later') { g.hidAsk[id] = g.day + 15; return { a, e }; } g.hid[id] = g.day;
    if (w === 'alba') g.staff.push({ n: h.n, role: v, trait: 'new', lv: 1, xp: 0, look: 0, guest: id }); if (w === 'invest') { e.m = Math.max(3000000, Math.round((g.hist.length ? g.hist[g.hist.length - 1].rev : 0) * .45 / 100000) * 100000); g.share = { left: 4, r: .06 }; }
    S.apply(g, e); if (w === 'alba') S.fx('hire', {}); return { a, e }; };
  // 목표: 해내면 화면에 「보상 받기」가 켜지고, 누르면 S.claim 으로 받음 (S.quest 는 예전 호출을 위해 남겨 둠)
  S.quest = () => false; S.questOk = g => { const q = D.QUESTS[g.quest]; return !!(q && q.ok(g)); };
  // 하루 별점 3칸: 흑자 · 놓친 손님 · 깨끗한 물. 별 10개마다 선물 상자
  // 오늘 목표 금액 = 지난 사흘 평균 순이익 (첫날은 0 = 흑자면 됨)
  S.wonK = m => (m >= 1e5 ? Math.floor(m / 1e4).toLocaleString() + '만' : m.toLocaleString()) + '원'; S.target = g => { const l = g.nets.slice(-3); if (!l.length) return 0; const a = Math.max(0, l.reduce((p, q) => p + q, 0) / l.length), u = a >= 1e6 ? 1e5 : a >= 1e5 ? 1e4 : 1e3; return Math.floor(a / u) * u; };
  S.BOX = 10; S.rate = (g, r) => [[r.net > 0 && r.net >= S.target(g), S.target(g) ? S.wonK(S.target(g)) + ' 벌기' : '돈 벌기'], [r.sold > 0 && r.miss <= 2, '손님 놓치지 않기'], [g.tanks.some(t => t && t.sp) && g.tanks.every(t => !t || !t.sp || t.water >= 60 && t.hp >= 60), '깨끗한 물']];
  S.box = g => { const k = 1 + g.shop * 1.6, l = [{ m: Math.round(60000 * k / 10000) * 10000 }, { m: Math.round(120000 * k / 10000) * 10000 }, { rp: 5 }, { s: 45 }, { f: Math.round(60 * k) }, { r: 1 }], e = l[ri(g, 0, l.length - 1)]; g.boxN++; S.apply(g, e); return e; };
  // 메뉴는 처음부터 다 보이지 않고 하나씩 열림 (목표 번호 또는 날짜 g.day, 3 = 영업일 하루)
  S.UNL = { biz: g => g.quest >= 3 || g.day >= 6 || g.money < 0, goods: () => true, people: g => g.inbox.length > 0 || g.quest >= 9 || g.day >= 12 || g.staff.length > 0, deco: g => g.quest >= 5 || g.day >= 12, move: g => g.quest >= 6 || g.day >= 12, lab: g => g.quest >= 8 || g.day >= 18 };
  S.unlock = g => Object.keys(S.UNL).filter(k => !g.unl.includes(k) && S.UNL[k](g)).map(k => (g.unl.push(k), k));
  S.claim = g => { const q = D.QUESTS[g.quest]; if (q && q.ok(g)) { g.quest++; S.apply(g, q.win); S.fx('quest', { q }); return true; } return false; };
  S.bars = qi => ({ breed: 20 + qi * 22, charm: Math.round(30 + Math.min(200, qi * 14)), life: 90 + qi * 52, biz: 2 + Math.floor(qi / 4), cs: 86 });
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
  // 하루: prep(아침 준비 · 들이기) → openShop → open(영업, t 0~1 = 10시~20시) → close(정산 기다림) → next → 다음 날 prep
  S.openShop = g => { if (g.phase !== 'prep') return '이미 열었어요'; g.phase = 'open'; g.t = 0; g.sale = 0; plan(g); { const n = g.plan.length; g.askN = n ? Math.min(n, 5, Math.max(2, Math.round(n * .3))) : 0; } S.fx('open', {}); return null; };
  S.tick = (g, dt) => { if (g.end || g.phase !== 'open') return; g.t += dt; while (g.plan.length && g.plan[0] <= g.t) { const left = g.plan.length; g.plan.shift(); let q = null; if (g.askN > 0 && rnd(g) < g.askN / left) { g.askN--; q = S.askMake(g); } if (q) S.fx('ask', { q }); else S.fx('visit', S.visit(g)); } if (g.want.length && g.t > .1 + g.td.want * .09 && g.t < .8) wantCome(g); if (g.mq && g.t > .35 && g.t < .85) { const m = D.MISSIONS.find(m => m.id === g.mq); g.mq = null; if (m && g.tanks.some(t => t && t.n)) S.fx('mission', { m }); } if (g.t >= 1) { g.t = 1; g.phase = 'close'; g.st.days++; S.fx('closed', {}); } };
  S.report = g => { const d = g.td, f = Object.entries(d.fish), k = Object.entries(d.goods), sum = (l, i) => l.reduce((a, x) => a + x[1][i], 0), cogs = Math.round(sum(f, 2) + sum(k, 2)), fix = g.day < MON ? 0 : Math.round(S.fixed(g) / 5); return { fish: f.sort((a, b) => b[1][1] - a[1][1]), goods: k.sort((a, b) => b[1][1] - a[1][1]), fm: sum(f, 1), gm: sum(k, 1), set: d.set, etc: d.rev - sum(f, 1) - sum(k, 1) - d.set, rev: d.rev, cogs, fix, net: d.rev - cogs - fix, visit: d.visit, miss: d.miss, sold: d.sold, buy: d.buy }; };
  S.next = g => { const R0 = S.report(g); g.nets = [...g.nets, R0.net].slice(-3); if (!g.rest) { const k = g.st.days < 2 ? 1 : .4, a = g.av, gd = Object.values(g.td.goods).reduce((p, v) => p + v[0], 0); a.rev += (R0.rev - a.rev) * k; a.sold += (R0.sold - a.sold) * k; a.goods += (gd - a.goods) * k; } g.t = 0; g.sale = 0; g.plan = []; g.mq = null; const r0 = g.td.rev; for (let i = 0; i < 3 && !g.end; i++) endDay(g); const etc = g.td.rev - r0; g.rest = 0; g.phase = 'prep'; g.td = newTd(); g.td.rev = etc; g.th = g.nx; S.market(g); g.nx = rollTh(g); g.want = g.want.filter(w => { if (--w.left > 0) return true; g.csat = clamp(g.csat - 1, 0, 100); S.fx('wantLate', { w }); return false; }); S.daily(g); if (g.tanks.some(t => t && t.auto && t.sp && S.room(t))) { const e = S.fillAll(g, false, t => t.auto); if (e) S.fx('autofail', { r: e }); } if (!g.end) S.fx('morning', {}); };
  R.AQS = S;
})(typeof window === 'undefined' ? globalThis : window);
