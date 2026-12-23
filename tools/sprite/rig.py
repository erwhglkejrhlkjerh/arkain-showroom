# 옆모습 12컷: 몸 · 팔 · 다리를 잘라 관절처럼 돌림 / 앞 · 뒤 12컷: RIFE 사이 컷
import cv2,numpy as np
s=np.load('cashier.npy').astype(np.float32); 
s=cv2.imread('bg/cashier.webp',-1).astype(np.float32)
cw,ch=180,310; F=[s[310:620,c*cw:c*cw+cw].copy() for c in range(3)]; N=12
pm=lambda p:np.dstack([p[...,:3]*p[...,3:]/255,p[...,3]]); un=lambda p:np.dstack([p[...,:3]*255/np.maximum(p[...,3:],1),p[...,3]])
def poly(p,pts):
    m=np.zeros((ch*4,cw*4),np.uint8); cv2.fillPoly(m,[(np.array(pts)*4).astype(np.int32)],255); m=cv2.resize(m,(cw,ch),interpolation=cv2.INTER_AREA); o=p.copy(); o[...,3]*=m/255.; return o
def over(b,t): a=t[...,3:]/255; return b*(1-a)+t          # 미리 곱한 색
def rot(p,piv,deg,to,k=1.):
    U=4; q=cv2.resize(p,None,fx=U,fy=U,interpolation=cv2.INTER_NEAREST); M=cv2.getRotationMatrix2D((piv[0]*U,piv[1]*U),deg,1); M[0,2]+=(to[0]-piv[0])*U; M[1,2]+=(to[1]-piv[1])*U
    q=cv2.warpAffine(q,M,(cw*U,ch*U),flags=cv2.INTER_LINEAR); q=cv2.resize(q,(cw,ch),interpolation=cv2.INTER_AREA); q[...,:3]*=k; return q
HIP=(104,212); SH=(96,132)
# 다리: 세로로 세운 뒤 윗단을 위로 늘려 치마 속까지 이어 둠
def leg(p,pts,hip,deg,top):
    q=rot(pm(poly(p,pts)),hip,deg,HIP); 
    r=q[top:top+1].copy(); q[HIP[1]-6:top]=r; return q
Lf=leg(F[0],[(111,243),(128,243),(141,238),(150,258),(180,255),(180,292),(142,306),(128,292)],(111,212),-31,250)
Lb=leg(F[0],[(62,243),(76,244),(96,249),(77,271),(84,296),(72,306),(36,284),(38,268)],(101,212),37,250)
Ls=leg(F[1],[(78,241),(116,241),(116,268),(136,280),(136,306),(76,306)],(97,212),0,244)
def legat(a,k=1.):  # a>0 앞
    if a>16: return rot(Lf,HIP,a-0,HIP,k) 
    if a<-17: return rot(Lb,HIP,a,HIP,k)
    return rot(Ls,HIP,a,HIP,k)
def ground(q,y):
    b=np.where(q[...,3].max(1)>90)[0][-1]; d=y-b; return np.roll(q,d,0) if d else q
# 팔
An=[(-25,poly(F[0],[(82,120),(97,119),(106,126),(109,140),(101,157),(96,164),(90,180),(84,190),(82,203),(68,210),(52,203),(50,186),(60,176),(71,158),(68,150),(76,136)]),(95,131)),
    (0,poly(F[1],[(79,119),(98,119),(111,130),(111,160),(107,163),(109,190),(114,198),(111,213),(96,215),(84,206),(86,186),(84,162),(78,158)]),(95,131)),
    (40,poly(F[2],[(85,119),(100,119),(113,125),(122,149),(120,153),(137,167),(152,166),(160,178),(153,195),(142,199),(128,190),(109,175),(100,163),(95,163),(84,142)]),(99,131))]
Af=[(40,poly(F[0],[(126,157),(131,156),(146,166),(160,166),(166,180),(157,197),(148,199),(136,190),(125,183)]),(104,131)),
    (-25,poly(F[2],[(77,146),(84,150),(84,168),(76,172),(77,182),(80,184),(76,203),(62,205),(52,196),(54,184),(63,178),(70,162),(72,150)]),(99,131)),(0,An[1][1],An[1][2])]
def armat(L,a,to,k=1.): b=min(L,key=lambda e:abs(e[0]-a)); return rot(pm(b[1]),b[2],a-b[0],to,k)
# 몸 (팔 · 다리 뺌): 오른쪽은 0번, 등 쪽은 2번 칸에서
body=pm(poly(F[0],[(0,0),(180,0),(180,120),(128,126),(131,145),(127,157),(126,183),(131,200),(142,231),(139,233),(131,235),(120,240),(110,244.5),(95,246.5),(84,245),(76,242.5),(62,236),(68,214),(80,200),(88,184),(94,170),(99,160),(107,146),(107,133),(104,124),(98,119),(84,119),(78,124),(0,124)]))
back=pm(poly(F[2],[(84,158),(98,160),(110,176),(120,186),(96,210),(66,212),(70,203),(78,186),(83,172)]))
fill=np.zeros((ch,cw,4),np.float32); m=np.zeros((ch,cw),np.uint8); cv2.fillPoly(m,[np.array([(83,118),(104,118),(110,135),(108,150),(104,162),(84,162)])],255); fill[m>0]=(236,240,246,255)
line=np.zeros((ch*4,cw*4),np.uint8); cv2.polylines(line,[np.array([(84,128),(83,140),(84,162)])*4],False,255,14); line=cv2.resize(line,(cw,ch),interpolation=cv2.INTER_AREA).astype(np.float32); ln=np.dstack([line*.05]*3+[line])
BODY=over(over(over(fill,ln),back),body)
row=[]
for i in range(N):
    t=i/N; tri=lambda u:(1-4*u if u<.5 else -1+4*(u-.5))         # 디딘 발은 일정하게 뒤로, 든 발은 앞으로
    def th(u):
        u%=1; return (31*(1-u/.5) + -37*(u/.5), 0) if u<.5 else (-37+68*(.5-.5*np.cos(np.pi*(u-.5)/.5)), 11*np.sin(np.pi*(u-.5)/.5))
    an,ln_=th(t); af,lf=th(t+.5); bob=-round(4*abs(np.sin(2*np.pi*t))); c=np.cos(2*np.pi*t)
    f=np.zeros((ch,cw,4),np.float32); sw=lambda c:(-25*c if c>0 else -40*c)   # 가까운 다리가 앞이면 가까운 팔은 뒤
    f=over(f,np.roll(armat(Af,sw(-c),(100,131),.9),bob,0)); f=over(f,ground(legat(af,.88),303-int(round(lf)))); f=over(f,ground(legat(an),303-int(round(ln_))))
    f=over(f,np.roll(BODY,bob,0)); f=over(f,np.roll(armat(An,sw(c),(96,131)),bob,0)); row.append(un(f))
side=np.hstack(row)
# 앞 · 뒤
from PIL import Image
from rife_ncnn_vulkan_python.rife_ncnn_vulkan import Rife
W,H=192,320; R=Rife(gpuid=-1,model='/tmp/rife_repo/models/rife-v4.6',num_threads=2,width=W,height=H)
def pad(p,bg): a=p[...,3:]/255; o=np.full((H,W,3),bg,np.float32); o[5:5+ch,6:6+cw]=p[...,:3]*a+bg*(1-a); return Image.fromarray(o[...,::-1].clip(0,255).astype(np.uint8))
def mid(a,b,t):
    w,k=[np.asarray(R.process(pad(a,v),pad(b,v),t)).astype(np.float32) for v in (255.,0.)]; al=(255-(w-k).mean(2)).clip(0,255); f=(k/np.maximum(al/255,.05)[...,None]).clip(0,255); al=np.clip((al-110)*2.2,0,255); return np.dstack([f[...,::-1],al])[5:5+ch,6:6+cw]
rows=[]
for r in (0,2):
    L=[]
    for c in range(4):
        a,b=[s[r*ch:r*ch+ch,k*cw:k*cw+cw] for k in (c,(c+1)%4)]; L+=[a,mid(a,b,.3),mid(a,b,.7)]
    rows.append(np.hstack(L))
o=np.vstack([rows[0],side,rows[1]]).clip(0,255).astype(np.uint8); cv2.imwrite('bg/cashier12.webp',o,[cv2.IMWRITE_WEBP_QUALITY,94]); np.save('c12.npy',o)
A=o[...,3:]/255.; v=(o[...,:3]*A+np.array([90,75,60])*(1-A)).astype(np.uint8); cv2.imwrite('/tmp/a.png',np.vstack([v[310:620,:1080],v[310:620,1080:],v[150:310,:1080],v[620+150:930,:1080]]))
