# AI 이미지 편집 프롬프트 틀

Figma 레이어로 안 되는 항목(소재 질감, 금속 반사, 실제 빛 맺힘, 구도 변경)에만 쓴다.
**어떤 AI 도구를 쓸지, 크레딧을 쓸지는 매번 사용자에게 확인한다.**

## 원칙
- AI로는 배경·오브젝트·조명·그림자만 만든다. **메인 타이포, 로고 형태, 자간은 Figma에서 합성**한다 (AI는 철자·커닝·한글을 자주 망가뜨림).
- 편집이면 "기존 구도·색감·내용 유지 + 아래 항목만 수정"을 맨 앞에 쓴다.
- 수치(비율, 각도, 두께, HEX)는 구체적으로 쓴다.

## 틀 (섹션 순서 고정)
```
1. 목표
   [브랜드]의 [무엇]을 전달하는 [용도] 이미지. 단순 목업이 아니라 [전달할 인상 3가지].
   스타일 키워드: Premium Corporate Branding, Minimal Editorial, Cinematic Product Photography, Photorealistic 3D

2. 구도
   비율 [예: 1.37:1 가로] / 좌 [60]% [타이포 영역 — 비워둠] / 우 [40]% [오브젝트]
   오브젝트 배치·각도 [예: 시계방향 15°] / 화면 밖으로 이어지는 요소 / 네거티브 스페이스 확보 / 불필요한 소품 배제

3. 배경·공간
   벽·바닥 재질과 색 / 받침대·테이블 재질 / 배경 채도와 디테일 절제

4. 조명·그림자
   좌상→우하 자연광, Window Portal Lighting, 창틀 사선 그림자가 벽·바닥을 가로지름
   타이포 쪽 밝고 균일 / 오브젝트 쪽 상대적으로 어둡게
   Ambient Occlusion, Realistic Contact Shadows, Subtle Rim Lighting (광원 쪽 모서리)
   과한 블룸·렌즈 플레어·인위적 발광 금지

5. 오브젝트 디테일
   본체: 색 / 재질 / 실제 두께(예: 0.76mm) / 모서리 / 베벨·엠보싱 제거
   로고: 기존 형태·비율 유지, 소재(예: 위 실버·아래 골드 메탈릭 포일)
   부속: 스트랩 직조 질감·인쇄, 버클 재질·각인

6. 컬러 팔레트
   HEX 5개 이하. 포인트 컬러를 어디에만 쓰는지 명시. 웜톤·세피아 배제 여부.

7. 렌더링
   Photorealistic, PBR, Global Illumination, Ray-traced Reflections, HDR, Sharp Focus, High Resolution

8. 제외 (Negative)
   thick object, exaggerated bevel, excessive embossing, distorted logo, misspelled text, illegible Korean text,
   excessive bloom, lens flare, artificial glow, overexposure, oversaturated accent color, orange color cast,
   cluttered background, harsh reflections, unrealistic shadows, cheap plastic texture, cartoon style, watermark
```

## 부분 편집용 짧은 형태
```
첨부 이미지를 수정해줘. [장면 한 줄 설명].
수정 사항
1. [빛] …
2. [그림자·하이라이트] …
3. [소재/두께] …
기존 구도와 색감, [오브젝트]의 내용과 구성은 유지하고 위 항목만 수정. 과도한 광택이나 강한 그림자는 피하고 실제 촬영한 듯 자연스럽게.
```

## 결과를 받은 뒤
- 로고 형태, 글자, 오브젝트 비율이 원본과 같은지 확대해서 비교한다. 바뀌었으면 사용자에게 알린다.
- Figma에 넣을 때는 새 이미지 레이어로 추가하고 원본 이미지는 숨김(삭제 안 함).

## 제품 키비주얼 재렌더 틀 (래스터 기본 경로, 2026-11-27 검증)
Higgsfield GPT Image 2.6에 원본을 image_references로 넣고 사용. 영어로 쓴다. `< >`만 바꾼다.
```
Re-render the attached image as a premium, high-end cinematic product key visual. Keep the <오브젝트>'s exact shape, proportions, <부품: button layout, scroll wheel position 등>, and its camera angle and placement <배치: on top of a circular podium>. Everything else is re-imagined at commercial advertising quality.

1. Space: <공간: a dark sci-fi showroom with depth. Background has soft out-of-focus purple and blue neon line accents, diagonal volumetric light rays coming from the upper left, faint atmospheric haze and tiny floating dust particles. A glossy dark reflective tiled floor beneath the podium reflects the podium and its lights.>
2. Podium/base: <받침대: a multi-tier brushed dark metallic circular pedestal with beveled panel seams, a thin crisp blue-violet neon ring inset on the top surface, small LED accent strips on the side. Precise, clean edges.>
3. Object: <재질·디테일: matte soft-touch purple-grey material with fine micro texture, crisp parting lines, detailed ribbed scroll wheel with subtle inner glow, smooth continuous gradients (no banding). Strong clean rim light tracing the top silhouette and the side curve.>
4. Lighting: <조명: key light from upper left, blue and violet colored rim lights, a magenta-pink glow from the sensor spilling softly onto the podium surface. Cinematic contrast, gentle bloom on neon only.>
5. Palette: <팔레트 HEX 4~5개와 포인트 컬러 사용처>
6. Rendering: photorealistic product render, PBR materials, ray-traced reflections, global illumination, sharp focus on the <오브젝트>, shallow depth of field on background, ultra detailed, 8k quality.
Negative: no text, no logo, no watermark, no extra <부품>, no distorted <오브젝트> shape, no cartoon style, no cluttered props, no posterization.
```
- 유지 범위가 "받침대도 유지"면 2번을 "keep the original podium shape, only upgrade its material and lighting"으로 바꾼다.
- 블룸 허용 여부는 브랜드 기준을 따른다 (금지 브랜드면 4번의 "gentle bloom" 삭제, Negative에 excessive bloom 추가).
