# 물고기 시트 2장(자홍 · 초록 바탕, 3×3) → 헤엄 12장 그림판. 쓰기: fish.py 자홍.png 초록.png 나갈폴더
import sys, cv2, numpy as np
from scipy import ndimage as nd
MG = 'guppy neon shrimp cory gold betta pleco angel ram'.split(); GR = 'axo discus clown coral tang horse ray aro crab'.split()
ORDER = 'guppy neon shrimp cory gold betta pleco angel ram axo discus clown coral tang horse ray aro crab'.split(); N = 12
# 둘째 묶음 (v9.1): 초록 = 다, 자홍 = 라
G2 = 'zebra platy molly cardinal rummy sumatra gourami oto crs'.split(); M2 = 'puffer killi cichlid flower poly ytang fgoby mandarin cleaner'.split()
def cut(f, green, names=None):
    im = cv2.imread(f).astype(np.float32); B, G, R = im[..., 0], im[..., 1], im[..., 2]
    m = G - np.maximum(R, B) if green else np.minimum(R, B) - G; key = np.array([0, 250, 0] if green else [252, 2, 252], np.float32); top = 240.
    lb, n = nd.label(m > 150); sz = nd.sum(m > 150, lb, range(1, n + 1)); bg = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 60])
    near = nd.binary_dilation(bg, iterations=4); a = np.where(near, 1 - np.clip((m - 20) / (top - 45), 0, 1), 1.); a[bg] = 0
    f = np.clip((im - (1 - a[..., None]) * key) / np.maximum(a, .08)[..., None], 0, 255); a[a < .15] = 0
    if green: f[..., 1] = np.where(near, np.minimum(f[..., 1], np.maximum(f[..., 0], f[..., 2]) + 12), f[..., 1])
    g, n = nd.label(nd.binary_dilation(a > .4, iterations=7)); H, W = a.shape; out = {}
    for i, s in enumerate(nd.find_objects(g)):
        if (a[s] * (g[s] == i + 1)).sum() < 4000: continue
        cy, cx = [(q.start + q.stop) / 2 for q in s]; k = int(cy / (H / 3)) * 3 + int(cx / (W / 3)); A = a[s] * (g[s] == i + 1); ys, xs = np.where(A > 0)
        out[(names or (GR if green else MG))[k]] = np.dstack([f[s], A * 255])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return out
def warp(im, id, p):
    h, w = im.shape[:2]; P = int(max(w, h) * .09); big = np.zeros((h + 2 * P, w + 2 * P, 4), np.float32); big[P:-P, P:-P] = im; al = big[..., 3:] / 255; big[..., :3] *= al
    y, x = np.mgrid[0:h + 2 * P, 0:w + 2 * P].astype(np.float32); u, v = (x - P) / w, (y - P) / h; dx = np.zeros_like(x); dy = np.zeros_like(x); S = np.sin; c = lambda q: np.clip(q, 0, 1)
    if id == 'coral': dx = .03 * w * c(1.02 - v) ** 1.4 * S(p + v * 2 + u * 2)
    elif id in ('shrimp', 'crs', 'cleaner'): dx = .018 * w * c((v - .55) / .3) * S(p + u * 26) * (u < .82); dy = .03 * h * c((u - .8) / .2) * S(p + v * 3) + .05 * h * c((.35 - u) / .35) * S(p)
    elif id == 'horse': t = c((v - .55) / .45) ** 1.6; dx = .07 * w * t * S(p) + .035 * w * c((.3 - u) / .3) * ((v > .4) & (v < .64)) * S(2 * p + v * 40)
    elif id == 'ray': k = c((u - .24) / .2); dy = k * (v - .5) * h * .13 * S(p + u * 5) + .10 * h * c((.42 - u) / .42) ** 1.2 * S(p + 1 + u * 4)
    elif id == 'axo': dy = .10 * h * c((.5 - u) / .5) ** 1.4 * S(p + u * 6); dx = .018 * w * c((v - .7) / .3) * S(p + u * 11) + .014 * w * c((.42 - v) / .42) * (u > .42) * S(p + v * 7)
    elif id == 'crab': k = c((v - .55) / .45); dx = .022 * w * k * (u > .3) * S(p + u * 15); dy = -.018 * h * S(2 * p) * c((1 - v) / .3) + .02 * h * k * (u > .3) * S(p + u * 15 + 1.5)
    else:
        uh, A, fl = {'betta': (.62, .20, .020), 'gold': (.55, .20, .016), 'angel': (.6, .12, .016), 'discus': (.3, .26, .006), 'tang': (.36, .30, .006), 'aro': (.75, .14, .008), 'pleco': (.5, .16, .008), 'cory': (.45, .24, .008), 'guppy': (.5, .28, .014), 'poly': (.6, .16, .006), 'ytang': (.3, .30, .006), 'puffer': (.32, .30, .006), 'flower': (.4, .18, .010), 'gourami': (.36, .24, .010), 'sumatra': (.36, .28, .006), 'mandarin': (.4, .22, .012), 'killi': (.42, .26, .012), 'fgoby': (.5, .22, .008)}.get(id, (.42, .28, .008))
        a = c((uh - u) / uh) ** 1.3; s = (1 + S(p)) / 2; xp = P + uh * w; dx = np.where(x < xp, (xp - x) * (1 / (1 - A * a * s) - 1), 0) + fl * w * np.abs(v - .5) * 2 * c((.85 - u) / .5) * S(p + v * 7)
        dy = (.055 if id == 'aro' else .04) * h * c((uh + .1 - u) / (uh + .1)) ** 1.3 * S(p - 1.2 - (uh - u) * 4)
        dx = -dx if 0 else dx
        big = cv2.remap(big, (x - dx).astype(np.float32), (y - dy).astype(np.float32), cv2.INTER_LINEAR); return big
    return cv2.remap(big, (x - dx).astype(np.float32), (y - dy).astype(np.float32), cv2.INTER_LINEAR)
def sheet(sp, C, ORDER=ORDER):
    out = np.zeros((C * len(ORDER), C * N, 4), np.uint8)
    for r, id in enumerate(ORDER):
        for k in range(N):
            f = warp(sp[id], id, 2 * np.pi * k / N); h, w = f.shape[:2]; z = (C - 2) / max(h, w); W, H = max(1, round(w * z)), max(1, round(h * z)); q = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA)
            q[..., :3] = q[..., :3] / np.maximum(q[..., 3:] / 255, .004); X, Y = k * C + (C - W) // 2, r * C + (C - H) // 2; out[Y:Y + H, X:X + W] = np.clip(q, 0, 255).astype(np.uint8)
    return out
if __name__ == '__main__':
    # 첫 묶음: fish.py 자홍 초록 폴더 · 둘째 묶음: fish.py 자홍 초록 폴더 2 → fish2 · fish2_s
    two = len(sys.argv) > 4; O = G2 + M2 if two else ORDER
    sp = {**cut(sys.argv[1], 0, M2 if two else None), **cut(sys.argv[2], 1, G2 if two else None)}; print({k: v.shape[:2] for k, v in sp.items()}, len(sp))
    for C, n in ((168, 'fish2' if two else 'fish'), (60, 'fish2_s' if two else 'fish_s')): im = sheet(sp, C, O); cv2.imwrite(f'{sys.argv[3]}/{n}.png', im); cv2.imwrite(f'{sys.argv[3]}/{n}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
