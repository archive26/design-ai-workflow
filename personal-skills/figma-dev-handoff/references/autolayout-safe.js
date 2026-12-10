// Step 2: convert non-auto-layout frames to auto layout where it preserves positions exactly
// 2026-12 퀀타로 ver3 섹션(3226:8997) 정리 때 실제로 쓴 스크립트. 섹션 ID를 바꿔 쓴다.
const s=await figma.getNodeByIdAsync('3226:8997'); let p=s; while(p.type!=='PAGE') p=p.parent; await figma.setCurrentPageAsync(p);
const flows=p.flowStartingPoints.slice();
const skipName=/^(art|icon|Circle Flags|Logo|img|image|Mask group|poster|bg\/|scrim)/;
const inSkip=n=>{let q=n;while(q&&q!==s){ if(q.type==='INSTANCE'||skipName.test(q.name)) return true; q=q.parent;} return false;};
const depth=n=>{let d=0;while(n!==s){n=n.parent;d++;}return d;};
// load all fonts once
const fonts=new Set(); for(const t of s.findAll(n=>n.type==='TEXT')){ for(const seg of t.getStyledTextSegments(['fontName'])) fonts.add(JSON.stringify(seg.fontName)); }
for(const f of fonts) await figma.loadFontAsync(JSON.parse(f));
const cands=s.findAll(n=>n.type==='FRAME'&&n.layoutMode==='NONE'&&n.children.length>0&&!inSkip(n)).sort((a,b)=>depth(b)-depth(a));
const R=v=>Math.round(v);
let ok=0, skipped=0, reverted=0; const okNames=[], skipNames=[];
for(const f of cands){
  if(f.parent===s && f.children.length>1){ /* top-level screen: allowed */ }
  const kids=f.children.filter(c=>c.visible!==false);
  if(kids.length!==f.children.length||kids.some(c=>c.layoutPositioning==='ABSOLUTE')){skipped++;continue;}
  const rc=kids.map(c=>({c,x:c.x,y:c.y,w:c.width,h:c.height}));
  let dir=null, sorted;
  const byY=[...rc].sort((a,b)=>a.y-b.y), byX=[...rc].sort((a,b)=>a.x-b.x);
  const nonOv=(arr,k,s2)=>arr.every((r,i)=>i===0||r[k]>=arr[i-1][k]+arr[i-1][s2]-0.5);
  if(kids.length===1){dir='S';sorted=rc;}
  else if(nonOv(byY,'y','h')){dir='V';sorted=byY;}
  else if(nonOv(byX,'x','w')){dir='H';sorted=byX;}
  else {skipped++;skipNames.push(f.name.slice(0,18));continue;}
  const before=kids.map(c=>({c,ab:c.absoluteBoundingBox}));
  let mode, pad, gap=0, ca, pa='MIN';
  if(dir==='S'){ const r=rc[0]; const cx=Math.abs((r.x+r.w/2)-f.width/2)<0.6, cy=Math.abs((r.y+r.h/2)-f.height/2)<0.6;
    mode='HORIZONTAL'; if(cx&&cy){pad=[0,0,0,0];pa='CENTER';ca='CENTER';} else {pad=[R(r.y),0,0,R(r.x)];ca='MIN';} }
  else { const V=dir==='V'; mode=V?'VERTICAL':'HORIZONTAL';
    const gaps=sorted.slice(1).map((r,i)=>V? r.y-(sorted[i].y+sorted[i].h) : r.x-(sorted[i].x+sorted[i].w));
    if(Math.max(...gaps)-Math.min(...gaps)>1){skipped++;skipNames.push(f.name.slice(0,18)+'(gap)');continue;}
    gap=R(gaps[0]);
    const cs=sorted.map(r=>V?[r.x,r.x+r.w/2,r.x+r.w]:[r.y,r.y+r.h/2,r.y+r.h]);
    const eq=i=>Math.max(...cs.map(c=>c[i]))-Math.min(...cs.map(c=>c[i]))<0.6;
    if(eq(0)) ca='MIN'; else if(eq(1)) ca='CENTER'; else if(eq(2)) ca='MAX'; else {skipped++;skipNames.push(f.name.slice(0,18)+'(align)');continue;}
    const first=sorted[0], last=sorted[sorted.length-1];
    const minC=Math.min(...sorted.map(r=>V?r.x:r.y)), maxC=Math.max(...sorted.map(r=>V?r.x+r.w:r.y+r.h));
    if(V) pad=[R(first.y),0,0,ca==='MIN'?R(minC):0]; else pad=[ca==='MIN'?R(minC):0,0,0,R(first.x)];
    if(ca==='MAX'){ if(V) pad[1]=R(f.width-maxC); else pad[2]=R(f.height-maxC); }
    if(ca==='CENTER'){ const mid=V?(sorted[0].x+sorted[0].w/2):(sorted[0].y+sorted[0].h/2); const off=R(2*mid-(V?f.width:f.height)); if(off>0){ if(V) pad[3]=off; else pad[0]=off;} else if(off<0){ if(V) pad[1]=-off; else pad[2]=-off;} }
  }
  if(pad.some(v=>v<0)){skipped++;continue;}
  const W=f.width,H=f.height;
  sorted.forEach((r,i)=>f.insertChild(i,r.c));
  f.layoutMode=mode; f.primaryAxisSizingMode='FIXED'; f.counterAxisSizingMode='FIXED';
  [f.paddingTop,f.paddingRight,f.paddingBottom,f.paddingLeft]=pad; f.itemSpacing=gap; f.counterAxisAlignItems=ca; f.primaryAxisAlignItems=pa;
  if(f.width!==W||f.height!==H) f.resize(W,H);
  const bad=before.some(({c,ab})=>{const n=c.absoluteBoundingBox; return Math.abs(n.x-ab.x)>1.01||Math.abs(n.y-ab.y)>1.01||Math.abs(n.width-ab.width)>1.01||Math.abs(n.height-ab.height)>1.01;});
  if(bad){ f.layoutMode='NONE'; for(const r of rc){ r.c.x=r.x; r.c.y=r.y; if(Math.abs(r.c.width-r.w)>0.5||Math.abs(r.c.height-r.h)>0.5) try{r.c.resize(r.w,r.h);}catch(e){} } reverted++; skipNames.push(f.name.slice(0,18)+'(rev)'); continue; }
  ok++; okNames.push(f.name.slice(0,16));
}
p.flowStartingPoints=flows;
return {cands:cands.length,ok,skipped,reverted,skipNames:skipNames.slice(0,40),okSample:okNames.slice(0,40)};