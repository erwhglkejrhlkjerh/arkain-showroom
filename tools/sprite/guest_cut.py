import cv2,numpy as np,pickle
from scipy import ndimage as nd
def key(f):
    im=cv2.imread(f).astype(np.float32); m=np.minimum(im[...,0],im[...,2])-im[...,1]
    lb,n=nd.label(m>150); sz=nd.sum(m>150,lb,range(1,n+1)); bg=np.isin(lb,[i+1 for i,s in enumerate(sz) if s>30])
    near=nd.binary_dilation(bg,iterations=4); a=np.where(near,1-np.clip((m-20)/195,0,1),1.); a[bg]=0
    K=np.array([252,2,252],np.float32); c=np.clip((im-(1-a[...,None])*K)/np.maximum(a,.08)[...,None],0,255); a[a<.15]=0
    return c,a
if __name__=='__main__':
    P={}
    for s in range(1,7):
        c,a=key(f's{s}.png'); g,n=nd.label(a>.4); g2,n2=nd.label(nd.binary_dilation(a>.4,iterations=2))
        for i,q in enumerate(nd.find_objects(g2)):
            M=(g2[q]==i+1); A=a[q]*M
            if A.sum()<9000: continue
            cy,cx=(q[0].start+q[0].stop)/2,(q[1].start+q[1].stop)/2; r=min(2,int(cy/418)); k=min(4,int(cx/251)); ys,xs=np.where(A>0.1)
            P[(s-1)*5+k,r]=(np.dstack([c[q],A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1],q[1].start+xs.min()-k*251,q[0].start+ys.max())
    print(len(P)); pickle.dump(P,open('p.pkl','wb'))
    for r in range(3): print(r,[P[i,r][0].shape[:2] for i in range(30)])
    # 옆모습 눈금판
    for part in range(2):
        W=[]
        for i in range(part*15,part*15+15):
            p=P[i,1][0]; h,w=p.shape[:2]; o=np.full((400,260,3),(120,140,120),np.uint8); y0,x0=390-h,130-w//2; A=p[...,3:]/255; o[y0:y0+h,x0:x0+w]=p[...,:3]*A+o[y0:y0+h,x0:x0+w]*(1-A)
            for t in range(0,50,5):
                y=390-int(h*t/100); cv2.line(o,(0,y),(260,y),(255,255,0) if t%10 else (0,0,255),1); cv2.putText(o,str(t),(0,y-1),0,.4,(0,0,0),1)
            cv2.putText(o,str(i+1),(210,30),0,.9,(0,0,255),2); W.append(o[190:])
        cv2.imwrite(f'g{part}.png',np.vstack([np.hstack(W[k:k+5]) for k in (0,5,10)]))
