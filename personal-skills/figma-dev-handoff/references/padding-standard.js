// Step 3: standardize button/chip/badge padding
// 2026-12 퀀타로 ver3 섹션(3226:8997) 정리 때 실제로 쓴 스크립트. 섹션 ID를 바꿔 쓴다.
const s=await figma.getNodeByIdAsync('3226:8997'); let p=s; while(p.type!=='PAGE') p=p.parent; await figma.setCurrentPageAsync(p);
const inInst=n=>{let q=n.parent;while(q&&q!==s){if(q.type==='INSTANCE')return true;q=q.parent;}return false;};
const fonts=new Set(); for(const t of s.findAll(n=>n.type==='TEXT')){ for(const seg of t.getStyledTextSegments(['fontName'])) fonts.add(JSON.stringify(seg.fontName)); }
for(const f of fonts) await figma.loadFontAsync(JSON.parse(f));
const log={};
const inc=k=>log[k]=(log[k]||0)+1;
for(const b of s.findAll(n=>n.type==='FRAME'&&/^go\/typing/.test(n.name)&&!inInst(n))){
  const hasX=!!b.findChild(c=>c.name==='지우기');
  b.layoutMode='HORIZONTAL'; b.counterAxisAlignItems='CENTER'; b.primaryAxisAlignItems='MIN';
  b.paddingTop=b.paddingBottom=0; b.paddingLeft=14; b.paddingRight=hasX?8:14; b.itemSpacing=hasX?4:0;
  b.primaryAxisSizingMode='AUTO'; b.counterAxisSizingMode='FIXED'; b.resize(b.width,36); b.primaryAxisSizingMode='AUTO';
  inc(hasX?'recent chip':'chip'); }
for(const b of s.findAll(n=>n.type==='FRAME'&&n.name==='badge'&&n.paddingLeft===0&&!inInst(n))){
  b.layoutMode='HORIZONTAL'; b.paddingLeft=b.paddingRight=6; b.counterAxisAlignItems='CENTER'; b.primaryAxisAlignItems='CENTER'; b.primaryAxisSizingMode='AUTO'; inc('badge'); }
for(const b of s.findAll(n=>n.type==='FRAME'&&/^button\/(이전|다음) 화$/.test(n.name))){
  b.paddingLeft=b.paddingRight=20; b.primaryAxisAlignItems='CENTER'; b.counterAxisAlignItems='CENTER'; inc('prev/next'); }
return log;