import cv2,numpy as np
from scipy import ndimage as nd
from PIL import Image
from rife_ncnn_vulkan_python.rife_ncnn_vulkan import Rife
im=cv2.imread('/mnt/user-data/uploads/dfdb2570-image.png').astype(np.float32); B,G,R_=im[...,0],im[...,1],im[...,2]
m=np.minimum(R_,B)-G; a=1-np.clip((m-28)/(215-28),0,1); f=np.clip((im-(1-a[...,None])*np.array([255,0,255],np.float32))/np.maximum(a,.05)[...,None],0,255); a[a<.12]=0
lb,n=nd.label(a>.4,np.ones((3,3))); sz=nd.sum(a>.4,lb,range(1,n+1)); big=[i+1 for i,s in enumerate(sz) if s>4000]; print('인물',len(big),'작은 조각',n-len(big)); a[~np.isin(nd.grey_dilation(lb,(5,5)),big)]=0
ob=nd.find_objects(lb); bx=sorted([ob[i-1] for i in big],key=lambda s:(int((s[0].start+s[0].stop)/2/(im.shape[0]/4)),s[1].start))
cw,ch=256,320; pm=np.dstack([f*a[...,None],a*255]); st=[]; hs=[]
ref=291/ (bx[0][0].stop-bx[0][0].start); print('배율',round(ref,3))
for s in bx:
    y1=s[0].stop; low=a[y1-40:y1,s[1].start:s[1].stop].sum(0); cx=s[1].start+(low*np.arange(len(low))).sum()/low.sum(); hs.append((s[0].stop-s[0].start,round(cx)))
    M=np.array([[ref,0,cw/2-cx*ref],[0,ref,ch-7-y1*ref]],np.float32); st.append(cv2.warpAffine(pm,M,(cw,ch),flags=cv2.INTER_AREA if ref<1 else cv2.INTER_CUBIC).clip(0,255))
print(hs)
un=lambda p:np.dstack([p[...,:3]*255/np.maximum(p[...,3:],1),p[...,3]]).clip(0,255)
rf=Rife(gpuid=-1,model='/tmp/rife_repo/models/rife-v4.6',num_threads=2,width=cw,height=ch)
def mid(p,q,t):
    P=lambda z,b:Image.fromarray((z[...,:3]+b*(1-z[...,3:]/255))[...,::-1].clip(0,255).astype(np.uint8))
    w,k=[np.asarray(rf.process(P(p,b),P(q,b),t)).astype(np.float32) for b in (255.,0.)]; al=(255-(w-k).mean(2)).clip(0,255); na=np.clip((al-120)*2.4,0,255); core=nd.binary_opening(na>120,np.ones((5,5))); l2,m2=nd.label(core); keep=np.isin(l2,[i+1 for i in range(m2) if (l2==i+1).sum()>300]); na=na*np.clip(nd.gaussian_filter(nd.binary_dilation(keep,np.ones((3,3)),2).astype(np.float32),.7)*1.4,0,1); c=k[...,::-1]*np.where(al>1,na/np.maximum(al,1),0)[...,None]; return np.dstack([c,na])
pairs=[[(0,1),(1,2),(0,3)],[],[(0,1),(1,2),(2,3)],[(1,2),(3,0)]]
rows=[]
for r in range(4):
    K=st[r*4:r*4+4]; L=[un(k) for k in K]
    for (i,j) in pairs[r]: L+=[un(mid(K[i],K[j],.35)),un(mid(K[i],K[j],.65))]
    while len(L)<10: L.append(np.zeros((ch,cw,4),np.float32))
    rows.append(np.hstack(L))
o=np.vstack(rows).astype(np.uint8); np.save('act.npy',o); cv2.imwrite('bg/act.webp',o,[cv2.IMWRITE_WEBP_QUALITY,93])
A=o[...,3:]/255.; v=(o[...,:3]*A+np.array([90,75,60])*(1-A)).astype(np.uint8); cv2.imwrite('/tmp/a.png',cv2.resize(v,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA)); print(o.shape)
