// use_figma 스크립트 틀 — 2026-12-10 퀀타로 팔레트(3445:418)를 만들 때 쓴 것.
// 바꿀 곳: PAGE_ID, REF_ID(형태를 따라 할 참고 프레임), P(gen_scale.py 결과), ANCHOR, COLLECTION, 제목·설명 문구, rows(참고 프레임에서 남길 줄의 y → 묶음 이름)
// 참고 프레임 구조 전제: 프레임 바로 아래 RECTANGLE 칸들 + 「Editable labels」 프레임 안에 TEXT(단계 번호, #HEX, 제목, 설명, 하단 메모)
const pg=await figma.getNodeByIdAsync('PAGE_ID'); await figma.setCurrentPageAsync(pg);
const ref=await figma.getNodeByIdAsync('REF_ID');
const P={primary:{/* 50:'#E8F1FE', 100:..., 1000:... */}, secondary:{}};
const ANCHOR={primary:800, secondary:300};
const COLLECTION='퀀타로 · palette';
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const steps=[50,100,200,300,400,500,600,700,800,900,1000];
// 1) 변수: 묶음/단계 + 묶음/main 별칭. scopes는 채우기·선만.
const col=figma.variables.createVariableCollection(COLLECTION); const mode=col.modes[0].modeId; col.renameMode(mode,'Value');
const V={};
for(const fam of Object.keys(P)) for(const s of steps){ const v=figma.variables.createVariable(fam+'/'+s,col,'COLOR'); v.setValueForMode(mode,rgb(P[fam][s])); v.scopes=['ALL_FILLS','STROKE_COLOR']; V[fam+'/'+s]=v; }
for(const fam of Object.keys(ANCHOR)){ const v=figma.variables.createVariable(fam+'/main',col,'COLOR'); v.setValueForMode(mode,{type:'VARIABLE_ALIAS',id:V[fam+'/'+ANCHOR[fam]].id}); v.scopes=['ALL_FILLS','STROKE_COLOR']; v.description='브랜드 기준색 = '+fam+'/'+ANCHOR[fam]; }
// 2) 참고 프레임 복제(원본은 건드리지 않음) → 아래 200 띄워 배치
const f=ref.clone(); f.name='02 Foundations / Full Color Palette · 퀀타로'; f.x=ref.x; f.y=ref.y+ref.height+200;
const L=f.findChild(c=>c.name.startsWith('Editable labels'));
for(const t of L.findAll(n=>n.type==='TEXT')) for(const sg of t.getStyledTextSegments(['fontName'])) await figma.loadFontAsync(sg.fontName);
const rows={210:'primary',470:'secondary'};          // 남길 줄
for(const r of f.children.filter(c=>c.type==='RECTANGLE')) if(!rows[Math.round(r.y)]) r.remove();
for(const t of L.children.filter(c=>c.type==='TEXT')) if(t.y>660&&t.y<2090) t.remove(); // 지운 줄의 글자(범위는 참고 프레임에 맞게)
// 3) 칸마다 변수 연결 + 이름 + HEX 글자
const rects=f.children.filter(c=>c.type==='RECTANGLE').sort((a,b)=>a.y-b.y||a.x-b.x);
for(const r of rects){ const fam=rows[Math.round(r.y)]; const xs=rects.filter(q=>q.y===r.y).map(q=>q.x).sort((a,b)=>a-b); const s=steps[xs.indexOf(r.x)];
  r.name=fam+'/'+s; r.fills=[figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:0,g:0,b:0}},'color',V[fam+'/'+s])];
  const ht=L.children.find(t=>t.type==='TEXT'&&t.characters.startsWith('#')&&Math.abs(t.x-r.x)<4&&t.y>r.y+r.height&&t.y<r.y+r.height+70); if(ht) ht.characters=P[fam][s];
  const st=L.children.find(t=>t.type==='TEXT'&&t.characters==='0'&&Math.abs(t.x-r.x)<4&&t.y>r.y+r.height&&t.y<r.y+r.height+70); if(st&&s===50) st.characters='50'; }
// 4) 제목·설명·하단 메모 문구 교체, 하단 메모를 위로 올리고 프레임 높이 줄이기, 배경은 primary/1000 변수
// (문구는 startsWith로 찾아 교체 — 실제 작업 기록은 SKILL.md 참고)
f.fills=[figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:0,g:0,b:0}},'color',V['primary/1000'])];
return {frame:f.id,col:col.id,rects:rects.length};
