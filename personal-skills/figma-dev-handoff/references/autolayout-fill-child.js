// Step 2b: convert rows whose last item is pushed right, using a fill child
// 2026-12 퀀타로 ver3 섹션(3226:8997) 정리 때 실제로 쓴 스크립트. 섹션 ID를 바꿔 쓴다.
const s=await figma.getNodeByIdAsync('3226:8997'); let p=s; while(p.type!=='PAGE') p=p.parent; await figma.setCurrentPageAsync(p);
const flows=p.flowStartingPoints.slice();
const skipName=/^(art|icon|Circle Flags|Logo|img|image|Mask group|poster|bg\/|scrim)/;
const inSkip=n=>{let q=n;while(q&&q!==s){ if(q.type==='INSTANCE'||skipName.test(q.name)) return true; q=q.parent;} return false;};
const depth=n=>{let d=0;while(n!==s){n=n.parent;d++;}return d;};
const fonts=new Set(); for(const t of s.findAll(n=>n.type==='TEXT')){ for(const seg of t.getStyledTextSegments(['fontName'])) fonts.add(JSON.stringify(seg.fontName)); }
for(const f of fonts) await figma.loadFontAsync(JSON.parse(f));
const cands=s.findAll(n=>n.type==='FRAME'&&n.layoutMode==='NONE'&&n.children.length>1&&!inSkip(n)).sort((a,b)=>depth(b)-depth(a));
const R=Math.round; let ok=0; const res=[];
for(const f of cands){
  const kids=f.children; const rc=kids.map(c=>({c,x:c.x,y:c.y,w:c.width,h:c.height}));
  for(const V of [false,true]){
    const sorted=[...rc].sort((a,b)=>V?a.y-b.y:a.x-b.x);
    const nonOv=sorted.every((r,i)=>i===0||(V?r.y>=sorted[i-1].y+sorted[i-1].h-0.5:r.x>=sorted[i-1].x+sorted[i-1].w-0.5));
    if(!nonOv) continue;
    const gaps=sorted.slice(1).map((r,i)=>V? r.y-(sorted[i].y+sorted[i].h) : r.x-(sorted[i].x+sorted[i].w));
    // choose a filler: the child before the largest gap (or after it)
    const big=gaps.indexOf(Math.max(...gaps)); const others=gaps.filter((g,i)=>i!==big);
    if(others.length&&Math.max(...others)-Math.min(...others)>1) continue;
    const gap=others.length?R(others[0]):0;
    const filler=sorted[big]; // grows to eat extra space
    // counter alignment: per child we allow MIN / CENTER; pick CENTER if all centers equal, else MIN if all starts equal
    const cs=sorted.map(r=>V?[r.x,r.x+r.w/2]:[r.y,r.y+r.h/2]);
    const eq=i=>Math.max(...cs.map(c=>c[i]))-Math.min(...cs.map(c=>c[i]))<0.6;
    let ca=eq(1)?'CENTER':eq(0)?'MIN':null; if(!ca) continue;
    const before=kids.map(c=>({c,ab:c.absoluteBoundingBox}));
    const first=sorted[0], last=sorted[sorted.length-1];
    const pad=V?[R(first.y),0,R(f.height-(last.y+last.h)),0]:[0,R(f.width-(last.x+last.w)),0,R(first.x)];
    if(ca==='MIN'){ if(V) pad[3]=R(Math.min(...sorted.map(r=>r.x))); else pad[0]=R(Math.min(...sorted.map(r=>r.y))); }
    else { const mid=V?cs[0][1]:cs[0][1]; const off=R(2*mid-(V?f.width:f.height)); if(V){ if(off>0)pad[3]=off; else pad[1]=-off;} else { if(off>0)pad[0]=off; else pad[2]=-off;} }
    if(pad.some(v=>v<0)) continue;
    const W=f.width,H=f.height;
    sorted.forEach((r,i)=>f.insertChild(i,r.c));
    f.layoutMode=V?'VERTICAL':'HORIZONTAL'; f.primaryAxisSizingMode='FIXED'; f.counterAxisSizingMode='FIXED';
    [f.paddingTop,f.paddingRight,f.paddingBottom,f.paddingLeft]=pad; f.itemSpacing=gap; f.counterAxisAlignItems=ca; f.primaryAxisAlignItems='MIN';
    if(gaps.length>1||gaps[big]!==gap){ try{ filler.c.layoutGrow=1; }catch(e){} }
    if(f.width!==W||f.height!==H) f.resize(W,H);
    const bad=before.some(({c,ab})=>{const n=c.absoluteBoundingBox; const posBad=Math.abs(n.x-ab.x)>1.01||Math.abs(n.y-ab.y)>1.01; const sizeBad=c!==filler.c&&(Math.abs(n.width-ab.width)>1.01||Math.abs(n.height-ab.height)>1.01); return posBad||sizeBad;});
    // filler visual check: if filler is a frame whose own children moved, also bad
    let fillerBad=false; if(!bad&&'children' in filler.c&&filler.c.layoutMode!=='NONE'&&filler.c.counterAxisAlignItems!=='MIN'&&!V) fillerBad=true;
    if(bad||fillerBad){ try{filler.c.layoutGrow=0;}catch(e){} f.layoutMode='NONE'; for(const r of rc){ r.c.x=r.x; r.c.y=r.y; try{ if(Math.abs(r.c.width-r.w)>0.5||Math.abs(r.c.height-r.h)>0.5) r.c.resize(r.w,r.h);}catch(e){} } continue; }
    ok++; res.push(f.name.slice(0,18)); break;
  }
}
const left=s.findAll(n=>n.type==='FRAME'&&n.layoutMode==='NONE'&&n.children.length>0&&!inSkip(n)).map(n=>n.name.slice(0,18)+'<'+n.parent.name.slice(0,10));
p.flowStartingPoints=flows;
return {ok,res,left};