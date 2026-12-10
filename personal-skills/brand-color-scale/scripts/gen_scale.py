"""브랜드 색 1개 → 50~1000 11단계(0=흰색은 두지 않음) 색 스케일.
사용: python3 -I gen_scale.py NAME=#HEX@STEP [NAME=#HEX@STEP ...] [--hue-dark NAME=-18] [--hue-light NAME=4] [--ref ref.json] [--out pal.json]
예:   python3 -I gen_scale.py primary=#1B3B6F@800 secondary=#E2C074@300 --hue-dark secondary=-18 --hue-light secondary=4
STEP을 auto로 주면 기준 밝기 표에서 가장 가까운 단계에 놓는다.
"""
import math,json,sys,argparse
def lin(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def delin(c): return 12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055
def hex2oklch(h):
  r,g,b=[lin(int(h[i:i+2],16)/255) for i in (1,3,5)]
  l=0.4122214708*r+0.5363325363*g+0.0514459929*b; m=0.2119034982*r+0.6806995451*g+0.1073969566*b; s=0.0883024619*r+0.2817188376*g+0.6299787005*b
  l,m,s=[x**(1/3) for x in (l,m,s)]
  L=0.2104542553*l+0.7936177850*m-0.0040720468*s; a=1.9779984951*l-2.4285922050*m+0.4505937099*s; bb=0.0259040371*l+0.7827717662*m-0.8086757660*s
  return L,math.hypot(a,bb),math.degrees(math.atan2(bb,a))%360
def oklch2rgb(L,C,H):
  a=C*math.cos(math.radians(H)); b=C*math.sin(math.radians(H))
  l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
  return 4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076127010*s
def tohex(L,C,H):
  c=C
  while True:  # sRGB 밖이면 채도만 줄인다(밝기·색상 유지)
    rgb=oklch2rgb(L,c,H)
    if all(-0.0005<=v<=1.0005 for v in rgb) or c<=0: break
    c-=0.002
  return '#'+''.join('%02X'%round(max(0,min(1,delin(max(0,min(1,v)))))*255) for v in rgb)
# 기준 밝기 표(OKLCH L). 2026-12 퀀타로 작업 때 참고 팔레트(Solang SEED purple)에서 잰 값.
REF={50:.955,100:.895,200:.854,300:.779,400:.678,500:.59,600:.502,700:.411,800:.331,900:.245,1000:.13}
STEPS=[50,100,200,300,400,500,600,700,800,900,1000]
def remap(anchor,L0):
  """기준 단계에 원래 밝기 L0를 두고, 위·아래 구간을 기준 표 간격 비율대로 늘이거나 줄인다."""
  a=REF[anchor]; out={}
  for s in STEPS:
    x=REF[s]
    if s==anchor: out[s]=L0
    elif s==50: out[s]=REF[50]  # 50은 고정 밝기(가장 연한 배경용)
    elif s<anchor: out[s]=REF[100]+(x-REF[100])*(L0-REF[100])/(a-REF[100]) if anchor!=100 else L0
    else: out[s]=L0+(x-a)*(REF[1000]-L0)/(REF[1000]-a)
  return out
def scale(hexb,anchor,hd=0,hl=0):
  L0,C0,H0=hex2oklch(hexb); Ls=remap(anchor,L0); res={}
  for s in STEPS:
    L=Ls[s]
    if s==anchor: res[s]=hexb.upper(); continue
    if L>L0: t=(1-L)/(1-L0); C=C0*(0.35+0.65*t); H=H0+hl*(1-t)   # 밝은 쪽: 채도 35%까지 줄임
    else: t=(L-0.08)/(L0-0.08); C=C0*(0.45+0.55*t); H=H0+hd*(1-t) # 어두운 쪽: 채도 45%까지 줄임
    res[s]=tohex(L,C,H)
  return res
def rl(h): r,g,b=[lin(int(h[i:i+2],16)/255) for i in (1,3,5)]; return 0.2126*r+0.7152*g+0.0722*b
def cr(a,b): x,y=sorted([rl(a),rl(b)]); return (y+0.05)/(x+0.05)
if __name__=='__main__':
  ap=argparse.ArgumentParser(); ap.add_argument('colors',nargs='+'); ap.add_argument('--hue-dark',action='append',default=[]); ap.add_argument('--hue-light',action='append',default=[]); ap.add_argument('--ref'); ap.add_argument('--out')
  a=ap.parse_args()
  if a.ref: REF.update({int(k):v for k,v in json.load(open(a.ref)).items()})
  hd={k:float(v) for k,v in (x.split('=') for x in a.hue_dark)}; hl={k:float(v) for k,v in (x.split('=') for x in a.hue_light)}
  out={}
  for spec in a.colors:
    name,rest=spec.split('='); h,st=rest.split('@')
    L0=hex2oklch(h)[0]
    st=min(STEPS,key=lambda s:abs(REF[s]-L0)) if st=='auto' else int(st)
    out[name]=scale(h,st,hd.get(name,0),hl.get(name,0))
    print(f'{name} {h} L={L0:.3f} → 기준 단계 {st}')
    for k in STEPS: v=out[name][k]; print(f'  {k:>4} {v}  흰글자 {cr(v,"#FFFFFF"):.2f}  검은글자 {cr(v,"#000000"):.2f}')
  if a.out: json.dump(out,open(a.out,'w'),ensure_ascii=False,indent=1)
