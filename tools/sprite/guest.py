# 손님: 한 사람 = 앞 · 옆(걷는 중) · 뒤 그림 3장 → 걷기 12컷 × 3줄. 쓰기: guest.py p.pkl(cutp 결과) 나갈폴더
# 옆 = 옷자락 아래를 두 다리로 나눠 (돌리기 + 기울이기)로 엇갈리게, 팔은 다리가 모일 때 몸 쪽으로 / 앞 · 뒤 = 두 발을 번갈아 들기
import cv2, numpy as np, pickle, sys
HEM = [25,20,26,18,24, 17,28,12,26,23, 27,28,30,30,28, 20,29,19,27,9, 22,25,28,28,26, 25,28,24,29,16]; SK = {2:20,4:16,6:15,8:12,16:16,18:21,20:8,30:18}
N, CW, CH = 12, 150, 246; W, H = 252, 413   # 칸(축소 뒤) · 작업 칸
over = lambda b, t: b * (1 - t[..., 3:] / 255) + t
def place(p, cx):
    o = np.zeros((H, W, 4), np.float32); h, w = p.shape[:2]; x = int(round(W / 2 - cx)); y = H - 8 - h; q = p.astype(np.float32).copy(); q[..., :3] *= q[..., 3:] / 255
    x0, x1 = max(0, x), min(W, x + w); o[y:y + h, x0:x1] = q[:, x0 - x:x1 - x]; return o, y, h
def headx(p): a = p[:int(p.shape[0] * .45), :, 3]; return (a.sum(0) * np.arange(a.shape[1])).sum() / a.sum()
def aff(p, M): return cv2.warpAffine(p, M.astype(np.float32), (W, H), flags=cv2.INTER_LINEAR)
def bot(p): return np.where(p[..., 3].max(1) > 110)[0][-1]
def side(p, i):
    a = p[..., 3]; h0 = p.shape[0]; o, y0, h = place(p, headx(p)); G = H - 9; hem = int(G - HEM[i] / 100 * h); al = o[..., 3] > 100
    # 두 발 사이가 처음 벌어지는 곳
    ap = None; gx = None
    for y in range(G - 14, hem + 3, -1):   # 발 쪽에서 위로 올라가며 두 다리 사이 틈을 따라감
        z = np.where(al[y])[0]
        if len(z) < 4: break
        d = np.diff(z); c = [((z[j] + z[j + 1]) / 2, d[j]) for j in np.where(d > 3)[0]]; c = [q for q in c if (abs(q[0] - gx) < 9 if gx is not None else .25 < (q[0] - z[0]) / (z[-1] - z[0]) < .75)]
        if not c:
            if gx is None: continue
            break
        gx = max(c, key=lambda q: q[1])[0]; ap = (y, gx)
    if not ap: xs = np.where(al[G - 12])[0]; ap = (G - 12, xs.mean())
    ya, xa = ap; xs = np.where(al[hem - 2])[0]; bl = o.copy(); bl[:hem] = 0; X = np.arange(W)[None, :, None]; L, R_ = bl * (X < xa), bl * (X >= xa); body = o.copy(); body[hem:] = 0
    if i + 1 in SK: z = np.where(al[hem - 22])[0]; body[hem - 10:hem, :max(0, z[0] - 3)] = 0; body[hem - 10:hem, z[-1] + 4:] = 0
    if i + 1 in (1, 21, 26): body[hem - 6:hem] *= np.linspace(1, 0, 6)[:, None, None]
    px = np.where(al[min(hem + 3, G)])[0].mean(); fx = lambda q: (lambda b: b.mean())(np.where(q[G - 16:G, :, 3].max(0) > 110)[0]); fl, fr = fx(L) - px, fx(R_) - px; D = (fr - fl) / 2 * .92; top = hem - 2; bz = np.where(al[hem - 3])[0]; bx0, bx1 = bz[0], bz[-1]; bz = np.where(al[hem + 2])[0]; bx0, bx1 = max(bx0, bz[0] - 2), min(bx1, bz[-1] + 2); fr_ = []
    def leg(q, f0, tilt, u):   # u: 1 앞 ~ -1 뒤
        want = 16 * u if u > 0 else 26 * u; ph = np.radians(want - tilt) * .8; c, s = np.cos(ph), np.sin(ph)      # 발끝 들기(앞) · 뒤꿈치 들기(뒤)
        ln = G - 8 - top; F = np.array([px + f0, G - 8]); Rm = np.array([[c, s], [-s, c]]); tr = np.where(q[top + 3, :, 3] > 100)[0]; tp = Rm @ (np.array([tr.mean() if len(tr) else px, top + 3]) - F) + F; dx = D * u - f0
        lim = .3 if HEM[i] < 21 else .75; sh = np.clip((px + 3 * u - tp[0] - dx) / max(8, G - 8 - tp[1]), -lim, lim); A = np.array([[1, -sh], [0, 1]]) @ Rm; t = F + np.array([dx, 0]) - A @ F; r = aff(q, np.c_[A, t])
        return r
    def clip(r):   # 옷자락 밖으로 삐져나온 허벅지 자르기
        y1 = top + int(.32 * (G - 8 - top)) + 1; X1 = np.arange(W)
        for y in range(top, y1): e = (y - top) / (y1 - top); r[y] *= ((X1 >= bx0 + 3 - 22 * e * e) & (X1 <= bx1 - 3 + 22 * e * e))[:, None]
    for k in range(N):
        t = k / N
        def pos(u): u %= 1; return (1 - 4 * u, 0) if u < .5 else (-np.cos((u - .5) * 2 * np.pi), np.sin((u - .5) * 2 * np.pi))
        ur, lr = pos(t); ul, ll = pos(t + .5); f = np.zeros_like(o); c = abs(np.cos(2 * np.pi * t)); bob = int(round(.013 * h * (1 - c))); out = []
        for u, l, sh in ((ul, ll, .86), (ur, lr, 1.)):   # 앞에 있을 땐 앞다리 그림, 뒤로 가면 뒷다리 그림 (다리가 겹칠 때 바뀜)
            q, f0, ti = (R_, fr, 16) if u > 0 or (u == 0 and sh == 1) else (L, fl, -26); g = leg(q, f0, ti, u); g = np.roll(g, G - bot(g) - int(round(l * .035 * h)), 0); g[:top] = 0; clip(g); g[..., :3] *= sh; out.append(g)
        f = over(over(f, out[0]), out[1])
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cx = W / 2; e = np.abs(xx - cx); w = np.clip((e - .10 * h) / (.10 * h), 0, 1) * np.clip((yy - (G - .56 * h)) / (.1 * h), 0, 1); sq = .30 * (1 - c); b = cv2.remap(body, (cx + (xx - cx) * (1 + sq * w * .5)).astype(np.float32), yy, cv2.INTER_LINEAR)
        f = over(f, np.roll(b, -bob, 0)); fr_.append(f)
    return fr_
def fb(p, i):
    o, y0, h = place(p, p.shape[1] / 2 if 0 else headx(p)); G = H - 9; cut = int(G - min(14, SK.get(i + 1, 14)) / 100 * h); al = o[..., 3] > 100; xs = np.where(al[G - 6])[0]; mid = (xs[0] + xs[-1]) / 2; X = np.arange(W)[None, :, None]; leg = o.copy(); leg[:cut - 3] = 0; body = o.copy(); body[cut:] = 0; out = []
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); arm = np.clip((yy - (G - .5 * h)) / (.1 * h), 0, 1) * np.clip((np.abs(xx - mid) - .1 * h) / (.05 * h), 0, 1)
    for k in range(N):
        s = np.sin(2 * np.pi * k / N); f = np.zeros_like(o)
        for sd, v in ((X < mid, s), (X >= mid, -s)): q = leg * sd; f = over(f, np.roll(q, -int(round(max(0, v) * .045 * h)), 0) if v > 0 else q)
        bob = .012 * h * (1 - abs(s)) * -1 + .012 * h * 0; dy = np.where(xx < mid, -s, s) * .016 * h * arm; b = cv2.remap(body, (xx - s * .006 * h * np.clip((G - yy) / h, 0, 1)).astype(np.float32), (yy - dy).astype(np.float32), cv2.INTER_LINEAR); f = over(f, np.roll(b, -int(round(.012 * h * abs(s))), 0)); out.append(f)
    return out
def small(f): q = cv2.resize(f, (CW, CH), interpolation=cv2.INTER_AREA); q[..., :3] = q[..., :3] * 255 / np.maximum(q[..., 3:], 1); return q.clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    P = pickle.load(open(sys.argv[1], 'rb')); face = np.zeros((5 * 132, 6 * 156, 4), np.uint8)
    for i in range(30):
        S = np.vstack([np.hstack([small(f) for f in r]) for r in (fb(P[i, 0][0], i), side(P[i, 1][0], i), fb(P[i, 2][0], i))]); cv2.imwrite(f'{sys.argv[2]}/g{i + 1}.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 78])
        p = P[i, 0][0]; o, y0, h = place(p, headx(p)); c = o[max(0, y0 - 6):max(0, y0 - 6) + 200, W // 2 - 118:W // 2 + 118]; q = cv2.resize(c, (156, 132), interpolation=cv2.INTER_AREA); q[..., :3] = q[..., :3] * 255 / np.maximum(q[..., 3:], 1); r, k = divmod(i, 6); face[r * 132:r * 132 + 132, k * 156:k * 156 + 156] = q.clip(0, 255)
    cv2.imwrite(f'{sys.argv[2]}/face.webp', face, [cv2.IMWRITE_WEBP_QUALITY, 88])
