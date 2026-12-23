# 타이틀 글씨 「수족관 타이쿤」 → title.svg. 쓰기: logo.py 글꼴 나갈파일.svg (글자 모양 = Jua 또는 Bagel Fat One, OFL)
import sys,math,random
from gl import *
from shapely import affinity
from shapely.geometry import box,Point,LineString
from shapely.ops import transform
import warnings; warnings.filterwarnings('ignore')
F=sys.argv[1]; FAT={'jua':{'수':27,'족':9,'관':15,'타':25,'이':31,'쿤':5}}.get(F,dict.fromkeys('수족관타이쿤',4))
W,H=1400,1090; NAVY='#0c2340'
random.seed(4)
def row(word,ws,x0,x1,yt,yb,at,ab,tilt,gap=10):
    """글자를 한 줄로 놓고 위 · 아래 곡선에 맞춰 휨. at·ab = 양 끝이 내려가는 양"""
    gs=[]
    for ch in word:
        g,_=glyph(F,ch); g=g.buffer(FAT[ch],quad_segs=12); a=g.bounds
        gs.append(affinity.translate(affinity.scale(g,1/(a[2]-a[0]),1/(a[3]-a[1]),origin=(0,0)),-a[0]/(a[2]-a[0]),-a[1]/(a[3]-a[1])))
    tot=sum(ws);sc=(x1-x0-gap*(len(ws)-1))/tot;x=x0;out=[]
    cx=(x0+x1)/2;hw=(x1-x0)/2
    for g,w,t in zip(gs,ws,tilt):
        X0=x;ww=w*sc
        def f(u,v,X0=X0,ww=ww):
            X=X0+np.asarray(u)*ww;q=((X-cx)/hw)**2;T=yt+at*q;B=yb+ab*q
            return X,T+(B-T)*np.asarray(v)
        k=affinity.rotate(transform(lambda a,b:f(a,b),g),t,origin='center');out.append(k);x+=ww+gap
    return out
top=row('수족관',[1.0,1.0,1.06],150,1250,232,600,58,34,[-3,1,3],2)
bot=row('타이쿤',[.98,.98,1.08],120,1280,622,1000,34,-26,[-2,0,2],2)
if F=='jua': pass
allg=unary_union(top+bot)
def P(g,fill,extra=''): return f'<path fill-rule="evenodd" d="{d(g)}" fill="{fill}" {extra}/>'
def T(g,x,y): return affinity.translate(g,x,y)
def wood(w):  # 간판 판
    pts=[];n=40
    cy=lambda x:46+((x-700)/420)**2*26
    up=[(x,cy(x)) for x in np.linspace(700-w,700+w,n)];dn=[(x,cy(x)+128) for x in np.linspace(700+w,700-w,n)]
    return Polygon(up+dn).buffer(-18).buffer(18,quad_segs=12)
s=[];o=s.append
sign=wood(430)
out=unary_union([allg.buffer(40,quad_segs=12)]).buffer(16).buffer(-16)
out=unary_union([Polygon(p.exterior) if True else p for p in getattr(out,'geoms',[out])])
band=unary_union([Polygon(p.exterior) for p in getattr(allg.buffer(27,quad_segs=12).buffer(12).buffer(-12),'geoms',[allg.buffer(27).buffer(12).buffer(-12)])])
ext=unary_union([T(out,0,k) for k in range(0,35,3)])
o(P(T(ext,0,16),'#04101f','opacity=".45" filter="url(#bl)"'))
# 밧줄
for x in(350,1050):
    o(f'<path d="M{x} 150V270" stroke="{NAVY}" stroke-width="26" stroke-linecap="round"/><path d="M{x} 150V270" stroke="#d9a45b" stroke-width="13"/><path d="M{x} 150V270" stroke="#8f5c26" stroke-width="13" stroke-dasharray="4 9"/>')
o(P(ext,'#071a30')); o(P(out,NAVY)); o(P(T(band,0,7),'#7fb7d6')); o(P(band,'url(#cream)'))
def letters(gs,kind):
    u=unary_union(gs); i='w' if kind=='water' else 'g'
    o(P(unary_union([T(u.buffer(11,quad_segs=10),0,k) for k in(0,4,8,11)]),NAVY if i=='w' else '#5a1c08'))
    o(f'<clipPath id="c{i}"><path clip-rule="evenodd" d="{d(u)}"/></clipPath><g clip-path="url(#c{i})">')
    a=u.bounds
    o(f'<rect x="{a[0]}" y="{a[1]}" width="{a[2]-a[0]}" height="{a[3]-a[1]}" fill="url(#{i}1)"/>')
    if i=='w':
        wy=lambda x,p,A:415+A*math.sin(x/62+p)+A*.5*math.sin(x/27+p*2)
        for p,A,dy,c in((.4,11,-16,'#43cfee'),(1.9,13,8,'url(#w2)')):
            l='L'.join(f'{x} {wy(x,p,A)+dy:.1f}' for x in range(100,1301,8)); o(f'<path d="M{l}V700H100Z" fill="{c}"/>')
            if dy>0:o(f'<path d="M{l}" fill="none" stroke="#fff" stroke-width="9" opacity=".95"/>')
        for _ in range(46):
            x,y,r=random.uniform(150,1250),random.uniform(455,640),random.choice([4,5,7,10,13]); o(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#fff" fill-opacity=".22" stroke="#e8fdff" stroke-width="2.5" stroke-opacity=".8"/><circle cx="{x-r*.35:.0f}" cy="{y-r*.35:.0f}" r="{r*.28:.1f}" fill="#fff"/>')
    else:
        # 금색 가로 반사 띠
        l='L'.join(f'{x} {815+14*math.sin(x/90):.1f}' for x in range(80,1321,10)); o(f'<path d="M{l}V1100H80Z" fill="url(#g2)"/><path d="M{l}" fill="none" stroke="#fff3b8" stroke-width="6" opacity=".75"/>')
    o(P(u.difference(T(u,-3,-15)),'#0a5fa8' if i=='w' else '#c2410c','opacity=".62"'))
    o(P(u.difference(T(u,2,9)),'#ffffff' if i=='w' else '#fffbd6','opacity=".95"'))
    o('</g>')
    # 만화식 하이라이트: 안쪽 왼쪽 위의 둥근 흰 줄
    for g in gs:
        e=g.buffer(-15); c=e.difference(T(e,10,13)); a=g.bounds
        c=c.intersection(box(a[0],a[1],a[2],a[1]+(a[3]-a[1])*.62)).buffer(-3.6).buffer(4.2,quad_segs=8)
        ps=[p for p in getattr(c,'geoms',[c]) if p.area>330]
        if ps:o(P(unary_union(ps),'#fff','opacity=".92"'))
letters(top,'water'); letters(bot,'gold')
# 나무 간판
o(P(T(sign.buffer(20),0,14),'#071a30')); o(P(sign.buffer(20,quad_segs=12),NAVY)); o(P(sign.buffer(9),'#6b3515')); o(P(sign,'url(#wd)'))
o(f'<clipPath id="cs"><path d="{d(sign)}"/></clipPath><g clip-path="url(#cs)">')
cy=lambda x:46+((x-700)/420)**2*26
for k,(v,c,w) in enumerate([(4,'#ffd79a',7),(44,'#8a4a1f',4),(47,'#f0b06a',3),(86,'#8a4a1f',4),(89,'#f0b06a',3),(124,'#7d3f18',9)]):
    o('<path d="M'+'L'.join(f'{x} {cy(x)+v:.1f}' for x in range(250,1151,20))+f'" fill="none" stroke="{c}" stroke-width="{w}"/>')
for _ in range(34):
    x=random.uniform(280,1080);v=random.choice([14,22,33,56,66,76,98,108,116])+random.uniform(-3,3);l=random.uniform(40,130)
    o('<path d="M'+'L'.join(f'{x+l*t:.0f} {cy(x+l*t)+v+3*math.sin(t*5):.1f}' for t in np.linspace(0,1,9))+'" fill="none" stroke="#a55f2b" stroke-width="3" stroke-linecap="round" opacity=".6"/>')
o('</g>')
for x in(305,1095): o(f'<circle cx="{x}" cy="{cy(x)+66}" r="13" fill="{NAVY}"/><circle cx="{x}" cy="{cy(x)+64}" r="9" fill="#ffd34d"/><circle cx="{x-3}" cy="{cy(x)+61}" r="3" fill="#fff"/>')
tx='아카인 쇼룸 미니게임';gs=[];x=0
for ch in tx:
    if ch==' ': x+=300;continue
    g,w=glyph('jua',ch); g=g.buffer(17); gs.append(T(g,x,0)); x+=w+18
k=690/x
res=[]
for g in gs:
    g=affinity.scale(g,k,k,origin=(0,0)); g=T(g,355,0); c=(g.bounds[0]+g.bounds[2])/2; ang=math.degrees(math.atan(2*(c-700)/420**2*26)); g=affinity.rotate(T(g,0,cy(c)+91),ang,origin=(c,cy(c)+64)); res.append(g)
u=unary_union(res); o(P(unary_union([T(u.buffer(8),0,j) for j in(0,3,6)]),'#4a1f0a')); o(P(u,'url(#ct)'))
# 흰동가리
def fish(x,y,z,r,flip=1):
    o(f'<g transform="translate({x} {y}) rotate({r}) scale({z*flip} {z})"><g stroke="{NAVY}" stroke-width="22" stroke-linejoin="round" fill="{NAVY}"><use href="#fb"/></g><g id="x"><path d="M-78 0C-112 -50 -142 -52 -146 -34C-136 -14 -136 14 -146 34C-142 52 -112 50 -78 0Z" fill="#ff8a1f" stroke="{NAVY}" stroke-width="7"/><path d="M-132 -34C-126 -12 -126 12 -132 34" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-46 -48C-30 -92 34 -92 48 -50Z" fill="#ff8a1f" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/><path d="M-34 48C-30 82 6 84 16 52Z" fill="#ff8a1f" stroke="{NAVY}" stroke-width="7" stroke-linejoin="round"/>'
      f'<clipPath id="fc"><path d="M-92 0C-62 -62 62 -84 104 0C62 84 -62 62 -92 0Z"/></clipPath><g clip-path="url(#fc)"><rect x="-100" y="-80" width="210" height="160" fill="url(#fo)"/><path d="M-100 34Q0 74 110 22V90H-100Z" fill="#d94a0a" opacity=".55"/><path d="M22 -80C50 -40 50 40 22 80H46C76 40 76 -40 46 -80Z" fill="#fff" stroke="{NAVY}" stroke-width="7"/><path d="M-42 -80C-18 -36 -18 36 -42 80H-14C8 36 8 -36 -14 -80Z" fill="#fff" stroke="{NAVY}" stroke-width="7"/><path d="M-60 -40Q0 -70 50 -48" stroke="#ffd9a0" stroke-width="10" stroke-linecap="round" fill="none" opacity=".9"/></g><path d="M-92 0C-62 -62 62 -84 104 0C62 84 -62 62 -92 0Z" fill="none" stroke="{NAVY}" stroke-width="7"/><path d="M4 12C-22 4 -36 20 -30 36C-14 42 2 34 4 12Z" fill="#ffa53d" stroke="{NAVY}" stroke-width="6"/><circle cx="77" cy="-12" r="13" fill="#fff" stroke="{NAVY}" stroke-width="5"/><circle cx="80" cy="-11" r="7.5" fill="{NAVY}"/><circle cx="83" cy="-15" r="3" fill="#fff"/><path d="M84 16Q92 20 97 12" stroke="{NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>')
def coin(x,y,r,rot):
    o(f'<g transform="translate({x} {y}) rotate({rot})"><ellipse cy="{r*.1}" rx="{r*1.22}" ry="{r*1.24}" fill="{NAVY}"/><ellipse cy="{r*.12}" rx="{r}" ry="{r}" fill="#b85a0c"/><ellipse rx="{r}" ry="{r}" fill="url(#co)"/><ellipse rx="{r*.76}" ry="{r*.76}" fill="#ffc22e" stroke="#c96f10" stroke-width="{r*.07}"/><g transform="scale({r/62})" fill="#c96f10"><path d="M-14 0C0 -26 30 -20 40 0C30 20 0 26 -14 0Z"/><path d="M-8 0L-36 -18V18Z"/><circle cx="24" cy="-4" r="4" fill="#fff1a8"/></g><path d="M{-r*.6} {-r*.52}A{r*.8} {r*.8} 0 0 1 {-r*.05} {-r*.8}" stroke="#fff" stroke-width="{r*.13}" stroke-linecap="round" fill="none"/></g>')
def bub(x,y,r): o(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#bff4ff" fill-opacity=".38" stroke="{NAVY}" stroke-width="{max(4,r*.2)}"/><circle cx="{x}" cy="{y}" r="{r*.86}" fill="none" stroke="#fff" stroke-width="{r*.1}" opacity=".7"/><ellipse cx="{x-r*.35}" cy="{y-r*.4}" rx="{r*.27}" ry="{r*.18}" transform="rotate(-35 {x-r*.35} {y-r*.4})" fill="#fff"/>')
fish(1236,214,.95,-12,-1)
coin(1290,985,56,14); coin(1210,1036,36,-12)
for b in((1330,330,15),(1362,296,8),(92,300,27),(62,236,15),(112,212,9),(70,960,20),(110,1010,12)): bub(*b)
def spark(x,y,r): o(f'<path transform="translate({x} {y})" d="M0 {-r}Q{r*.14} {-r*.14} {r} 0Q{r*.14} {r*.14} 0 {r}Q{-r*.14} {r*.14} {-r} 0Q{-r*.14} {-r*.14} 0 {-r}Z" fill="#fff"/>')
spark(196,690,30); spark(1190,700,24); spark(560,300,20); spark(880,985,20)
def lg(i,*st): return f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">'+''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a,c in st)+'</linearGradient>'
defs='<defs><filter id="bl" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="14"/></filter><path id="fb" d="M-92 0C-62 -62 62 -84 104 0C62 84 -62 62 -92 0ZM-78 0C-112 -50 -142 -52 -146 -34C-136 -14 -136 14 -146 34C-142 52 -112 50 -78 0ZM-46 -48C-30 -92 34 -92 48 -50ZM-34 48C-30 82 6 84 16 52Z"/>'+lg('cream',(0,'#ffffff'),(.6,'#f2fbff'),(1,'#cfeaf7'))+lg('w1',(0,'#d8fbff'),(.3,'#a6f1fb'),(1,'#6fdff2'))+lg('w2',(0,'#36d3f2'),(.22,'#16a9e6'),(.6,'#0b74cc'),(1,'#0b4fa3'))+lg('g1',(0,'#fff27a'),(.3,'#ffd52e'),(.6,'#ffb30f'),(1,'#ff8a00'))+lg('g2',(0,'#ffab12'),(.35,'#ff8a0c'),(.75,'#f2600a'),(1,'#e04b06'))+lg('wd',(0,'#e39a52'),(.5,'#cf8240'),(1,'#b3672c'))+lg('ct',(0,'#fffdf0'),(1,'#ffe3a0'))+lg('fo',(0,'#ffa52e'),(1,'#ff6a10'))+lg('co',(0,'#ffe777'),(1,'#f29a14'))+'</defs>'
open(sys.argv[2],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{defs}{"".join(s)}</svg>')
