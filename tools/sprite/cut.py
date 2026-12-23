# 자홍색 시트 → 투명 스프라이트 (발 높이 · 몸 가운데 맞춤). 쓰기: cut.py 입력 이름 칸 줄
import sys,cv2,numpy as np
from scipy import ndimage as nd
src,name,C,Rw=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
im=cv2.imread(src).astype(np.float32); B,G,Rr=im[...,0],im[...,1],im[...,2]
m=np.minimum(Rr,B)-G; a=1-np.clip((m-28)/(215-28),0,1); M=np.array([255,0,255],np.float32)
f=np.clip((im-(1-a[...,None])*M)/np.maximum(a,.05)[...,None],0,255); a[a<.12]=0
lb,n=nd.label(a>.4,np.ones((3,3))); sz=nd.sum(a>.4,lb,range(1,n+1)); big=[i+1 for i,s in enumerate(sz) if s>4000]; a[~np.isin(nd.grey_dilation(lb,(5,5)),big)]=0
print('인물',len(big)); out=np.dstack([f,a*255]).astype(np.uint8)
ob=nd.find_objects(lb); bx=[ob[i-1] for i in big]; H,W=a.shape
bx.sort(key=lambda s:(int((s[0].start+s[0].stop)/2/(H/Rw)),s[1].start))
cw,ch=180,310; sh=np.zeros((ch*Rw,cw*C,4),np.uint8)
for i,s in enumerate(bx):
    r,c=divmod(i,C); y0,y1,x0,x1=s[0].start-2,s[0].stop+2,s[1].start-2,s[1].stop+2
    base=max(b[0].stop for b in bx[r*C:r*C+C]); hs=a[y0:y0+110,x0:x1].sum(0); cx=x0+(hs*np.arange(x1-x0)).sum()/hs.sum()   # 머리 가운데
    X=int(round(c*cw+cw/2-(cx-x0))); Y=r*ch+ch-6-(base-y0); p=out[y0:y1,x0:x1]; 
    print(r,c,'높이',y1-y0-4,'발',s[0].stop,'머리x',round(cx)); sh[Y:Y+p.shape[0],X:X+p.shape[1]]=np.where(p[...,3:]>0,p,sh[Y:Y+p.shape[0],X:X+p.shape[1]])
np.save(name+'.npy',sh); cv2.imwrite(name+'.png',sh)
