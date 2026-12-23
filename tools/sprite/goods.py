# 용품 시트(자홍 바탕, 5×2) → goods.webp (윗줄 160칸 메뉴용 · 아랫줄 64칸 진열장용). 쓰기: goods.py 시트.png 나갈파일.webp
import sys, cv2, numpy as np
from scipy import ndimage as nd
ORDER = 'feed cond net sand weed wood heat filt lamp salt'.split(); C, c = 160, 64
im = cv2.imread(sys.argv[1]).astype(np.float32); m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]; H, W = m.shape
# 바깥 자홍과 조명 아래 분홍 빛은 이어져 있어 같이 지워짐, 외곽선 안의 닫힌 구멍도 진한 자홍이면 지움
lb, n = nd.label(m > 60); sz = nd.sum(m > 150, lb, range(1, n + 1)); bg = np.isin(lb, [i + 1 for i, s in enumerate(sz) if s > 60])
near = nd.binary_dilation(bg, iterations=4); a = np.where(near, 1 - np.clip((m - 20) / 175, 0, 1), 1.); a[bg] = 0
f = np.clip((im - (1 - a[..., None]) * np.array([252, 2, 252], np.float32)) / np.maximum(a, .08)[..., None], 0, 255); a[a < .15] = 0
cap = f[..., 1] + 14; e = near & (np.minimum(f[..., 0], f[..., 2]) > cap)
for k in (0, 2): f[..., k] = np.where(e, np.minimum(f[..., k], cap), f[..., k])
g, n = nd.label(nd.binary_dilation(a > .4, iterations=5)); sp = {}
for i, s in enumerate(nd.find_objects(g)):
    A = a[s] * (g[s] == i + 1)
    if A.sum() < 4000: continue
    y, x = [(q.start + q.stop) / 2 for q in s]; ys, xs = np.where(A > 0); sp[ORDER[int(y / (H / 2)) * 5 + int(x / (W / 5))]] = np.dstack([f[s], A * 255])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
print({k: v.shape[:2] for k, v in sp.items()}, len(sp)); out = np.zeros((C + c, C * 10, 4), np.uint8)
for i, k in enumerate(ORDER):
    p = sp[k].copy(); p[..., :3] *= p[..., 3:] / 255; h, w = p.shape[:2]
    for Z, X0, Y0 in ((C, i * C, 0), (c, i * c, C)):
        z = (Z - 4) / max(h, w); q = cv2.resize(p, (round(w * z), round(h * z)), interpolation=cv2.INTER_AREA); q[..., :3] /= np.maximum(q[..., 3:] / 255, .004)
        Y = Y0 + (Z - q.shape[0]) // 2 if Z == C else Y0 + Z - 2 - q.shape[0]; X = X0 + (Z - q.shape[1]) // 2; out[Y:Y + q.shape[0], X:X + q.shape[1]] = np.clip(q, 0, 255)
cv2.imwrite(sys.argv[2], out, [cv2.IMWRITE_WEBP_QUALITY, 92])
