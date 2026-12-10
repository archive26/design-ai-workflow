// Step 4: rename generic box layers by role
// 2026-12 퀀타로 ver3 섹션(3226:8997) 정리 때 실제로 쓴 스크립트. 섹션 ID를 바꿔 쓴다.
const s=await figma.getNodeByIdAsync('3226:8997'); let p=s; while(p.type!=='PAGE') p=p.parent; await figma.setCurrentPageAsync(p);
const inInst=n=>{let q=n.parent;while(q&&q!==s){if(q.type==='INSTANCE')return true;q=q.parent;}return false;};
const short=t=>t.replace(/\s+/g,' ').trim().slice(0,14);
const boxes=s.findAll(n=>n.type==='FRAME'&&/^(box|Frame( \d+)?|Group( \d+)?)$/.test(n.name)&&!inInst(n)&&!/^(Circle Flags|icon|art)/.test(n.parent.name));
const isScreen=n=>n.parent===s;
const tally={}; const sample=[];
// deepest first so parents can see renamed kids
boxes.sort((a,b)=>{const d=n=>{let k=0;while(n!==s){n=n.parent;k++;}return k;};return d(b)-d(a);});
for(const b of boxes){
  const kids=b.children; const texts=kids.filter(c=>c.type==='TEXT'); const others=kids.filter(c=>c.type!=='TEXT');
  let name;
  const hasFill=b.fills&&b.fills.some(f=>f.visible!==false&&f.type==='SOLID'&&f.opacity!==0);
  if(texts.some(t=>t.characters.includes('[가격]'))) name='price';
  else if(texts.length===1&&others.length===0){
    const t=texts[0]; const fs=typeof t.fontSize==='number'?t.fontSize:16;
    if(hasFill&&b.cornerRadius) name='tag/'+short(t.characters);
    else if(isScreen(b.parent)||fs>=18) name='section-head/'+short(t.characters);
    else if(fs>=15) name='title/'+short(t.characters);
    else name='label/'+short(t.characters);
  }
  else if(texts.length>=2&&others.length===0) name='text-group';
  else if(others.length>0&&others.every(o=>/^tag\//.test(o.name))) name='tags';
  else if(b.layoutMode==='HORIZONTAL') name='row';
  else if(b.layoutMode==='VERTICAL') name='stack';
  else name='group';
  b.name=name; const k=name.split('/')[0]; tally[k]=(tally[k]||0)+1; if(sample.length<14) sample.push(b.parent.name.slice(0,12)+' > '+name);
}
const remaining=s.findAll(n=>(n.type==='FRAME'||n.type==='GROUP')&&/^(box|Frame( \d+)?|Group( \d+)?)$/.test(n.name)&&!inInst(n)).map(n=>n.parent.name.slice(0,14)).reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{});
return {renamed:boxes.length,tally,sample,remaining};