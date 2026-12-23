# 꾸미기 소품 시트(자홍 바탕, 4×2) → props.webp. 나온 좌표(PR)는 ui.js 에 적음. 쓰기: props.py 시트.png 나갈파일.webp
import sys, cv2, numpy as np
from scipy import ndimage as nd
ORDER = 'plant bench photo cafe jelly sign rug tunnel'.split()
im = cv2.imread(sys.argv[1]).astype(np.float32); B, G, R = im[..., 0], im[..., 1], im[..., 2]; H, W = R.shape
bg = (R > 200) & (G < 70) & (B > 200); k = np.clip((np.minimum(R, B) - G) / 250, 0, 1); part, _ = nd.label(nd.binary_dilation(~bg, iterations=3))
box = {}
for i, s in enumerate(nd.find_objects(part)):
    if (part[s] == i + 1).sum() < 5000: continue
    y, x = [(q.start + q.stop) / 2 for q in s]; box[ORDER[int(y / (H / 2)) * 4 + int(x / (W / 4))]] = s
# 네온은 빛이 자홍에 섞여 있어 나무 기둥(왼쪽 40px)만 빼고 안쪽까지 자홍을 풀어 줌
soft = nd.binary_dilation(bg, iterations=4); s = box['sign']; neon = np.zeros_like(bg); neon[s[0].start + 55:s[0].stop, s[1].start + 43:s[1].stop] = True; soft |= neon & (k > .12)
a = np.where(soft, 1 - k, 1.); a[bg] = 0
f = np.clip((im - (1 - a[..., None]) * np.array([252, 3, 252], np.float32)) / np.maximum(a, .05)[..., None], 0, 255); a[a < .06] = 0
out = np.zeros((1400, 1300, 4), np.uint8); X = Y = row = 0; pr = {}
for n in ORDER:
    s = box[n]; A = a[s]; ys, xs = np.where(A > .1); q = np.dstack([f[s], A * 255])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = q.shape[:2]
    if X + w > 1300: X, Y, row = 0, Y + row + 4, 0
    out[Y:Y + h, X:X + w] = q; pr[n] = [X, Y, w, h]; X += w + 4; row = max(row, h)
cv2.imwrite(sys.argv[2], out[:Y + row, :max(p[0] + p[2] for p in pr.values())], [cv2.IMWRITE_WEBP_QUALITY, 92]); print(pr)
