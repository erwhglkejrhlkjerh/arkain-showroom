import cv2,numpy as np
s=np.load('cashier.npy'); cw,ch=180,310
cell=lambda r,c:s[r*ch:r*ch+ch,c*cw:c*cw+cw]
mir=lambda p,c:np.stack([p[:,2*c-x] if 0<=2*c-x<cw else np.zeros((ch,4),np.uint8) for x in range(cw)],1)
def cen(p,y): x=np.where(p[y,:,3]>128)[0]; return int(round((x[0]+x[-1])/2))
f=cell(0,2).copy(); cut=ch-6-88; c=cen(f,cut); n=f.copy(); n[cut:]=mir(f,c)[cut:]; print('이음',np.where(f[cut-1,:,3]>128)[0][[0,-1]],np.where(n[cut,:,3]>128)[0][[0,-1]])
s[:ch,2*cw:3*cw]=n
b=cell(2,0).copy(); st=cell(2,1); s[2*ch:3*ch,2*cw:3*cw]=mir(b,int(round((st[-60:,:,3].astype(float).sum(0)*np.arange(cw)).sum()/st[-60:,:,3].astype(float).sum())))
cv2.imwrite('bg/cashier.webp',s,[cv2.IMWRITE_WEBP_QUALITY,95])
A=s[:ch,2*cw:3*cw,3:]/255.; cv2.imwrite('/tmp/f.png',cv2.resize((s[:ch,2*cw:3*cw,:3]*A+70*(1-A)).astype(np.uint8),None,fx=2,fy=2,interpolation=0))
