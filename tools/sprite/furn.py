# 가구 시트 3장(2×2) → 한 장 그림판 + 자리표. 쓰기: furn.py 하부장 선반 크래프트 나갈폴더
import sys, cv2, numpy as np, json
from scipy import ndimage as nd
names = [['mono0', 'mono1', 'pure0', 'pure1'], ['light0', 'light1', 'plain0', 'plain1'], ['craft0', 'rack0', 'tank_s', 'tank_l']]; Z = .5; cells = []
for f, nn in zip(sys.argv[1:4], names):
    im = cv2.imread(f).astype(np.float32); m = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]; K = np.array([252, 2, 252], np.float32); bg = m > 215; near = nd.binary_dilation(bg, iterations=4); a = np.where(near, 1 - np.clip((m - 20) / 200, 0, 1), 1.); a[bg] = 0
    for j, n in enumerate(nn):
        r, c = divmod(j, 2); T0 = 645 if nn[0] == 'craft0' else 627; s = np.s_[r * T0:(r * 628 + T0), c * 627:c * 627 + 627]; I, A = im[s], a[s].copy(); M = m[s]
        if n.startswith('tank'): A = 1 - np.clip((M - 8) / 235, 0, 1); A[A < .16] = 0
        C = np.clip((I - (1 - A[..., None]) * K) / np.maximum(A, .1)[..., None], 0, 255)
        if n.startswith('tank'): g = C.mean(2, keepdims=True); C = np.where((M > 10)[..., None], g * .5 + np.array([250, 240, 215]) * .5, C)
        lb, k = nd.label(nd.binary_dilation(A > .3, iterations=3)); q = nd.find_objects(lb)[np.argmax(nd.sum(A, lb, range(1, k + 1)))]; ys, xs = np.where(A[q] > .3); x0, x1, y0, y1 = q[1].start + xs.min(), q[1].start + xs.max() + 1, q[0].start + ys.min(), q[0].start + ys.max() + 1
        p = np.dstack([C * A[..., None], A * 255])[y0:y1, x0:x1]; w, h = round((x1 - x0) * Z), round((y1 - y0) * Z); p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); p[..., :3] = p[..., :3] * 255 / np.maximum(p[..., 3:], 1); cells.append((n, p.clip(0, 255).astype(np.uint8))); print(n, x0 + c * 627, y0 + r * T0, x1 - x0, y1 - y0)
W = 4 * 270; out = np.zeros((3 * 290, W, 4), np.uint8); J = {}
for i, (n, p) in enumerate(cells): r, c = divmod(i, 4); h, w = p.shape[:2]; out[r * 290 + 2:r * 290 + 2 + h, c * 270 + 2:c * 270 + 2 + w] = p; J[n] = [c * 270 + 2, r * 290 + 2, w, h]
cv2.imwrite(sys.argv[4] + '/furn.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(json.dumps(J)); A = out[..., 3:] / 255.; cv2.imwrite('/tmp/furn.png', (out[..., :3] * A + np.array([80, 100, 60]) * (1 - A)).astype(np.uint8))
