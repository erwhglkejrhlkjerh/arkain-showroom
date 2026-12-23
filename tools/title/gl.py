# 글꼴 준비: npm pack @fontsource/jua → 안의 files/*.woff2 를 fonts/jua/ 에 두기 (Jua, OFL)
import glob,os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
def fonts(n): return [TTFont(f) for f in glob.glob(f'fonts/{n}/*400-normal.woff2')]
_c={}
def glyph(n,ch,st=14):
    if n not in _c: _c[n]=[(f,f.getBestCmap()) for f in fonts(n)]
    for f,m in _c[n]:
        if ord(ch) in m: break
    else: raise KeyError(ch)
    gs=f.getGlyphSet();p=DecomposingRecordingPen(gs);gs[m[ord(ch)]].draw(p);up=f['head'].unitsPerEm
    cs=[];c=[]
    def seg(ps):
        a=np.array([c[-1]]+list(ps),float);n_=len(a)-1
        for t in np.linspace(0,1,st+1)[1:]:
            q=a.copy()
            for _ in range(n_): q=q[:-1]*(1-t)+q[1:]*t
            c.append(tuple(q[0]))
    for op,a in p.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': seg(a)
        elif op=='curveTo': seg(a)
        elif op=='qCurveTo':
            a=list(a)
            for i in range(len(a)-1):
                e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2); seg([a[i],e])
        elif op in('closePath','endPath'):
            if len(c)>2:
                s=c[0]; 
                if s!=c[-1]: seg([s])
                cs.append(c)
    # 감는 방향(nonzero): 면적 부호로 구멍 구분
    A=lambda c:sum(x0*y1-x1*y0 for (x0,y0),(x1,y1) in zip(c,c[1:]+c[:1]))
    big=max(cs,key=lambda c:abs(A(c)));sg=np.sign(A(big))
    pos=unary_union([Polygon(c).buffer(0) for c in cs if np.sign(A(c))==sg]);neg=[Polygon(c).buffer(0) for c in cs if np.sign(A(c))!=sg]
    if neg: pos=pos.difference(unary_union(neg))
    from shapely import affinity
    return affinity.scale(pos,1000/up,-1000/up,origin=(0,0)),gs[m[ord(ch)]].width*1000/up
def d(g):
    o=''
    for p in getattr(g,'geoms',[g]):
        if p.geom_type!='Polygon':continue
        for r in [p.exterior,*p.interiors]: o+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in r.coords[:-1])+'Z'
    return o
