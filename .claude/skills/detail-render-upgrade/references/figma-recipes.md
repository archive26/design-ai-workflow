# Figma 레이어 레시피

모두 `use_figma`(Plugin API) 기준. 색은 0~1 범위. 쓰기 전에 `figma-use` 스킬을 불러온다.

## 레이어 순서 (아래 → 위)
```
배경 이미지
GRADE / 색 보정            ← 채도·온도 보정 오버레이
LIGHT / 전체 빛 방향        ← 대각선 그라데이션
LIGHT / 창문 빛 패턴        ← 창틀 모양
(타이포 프레임)
오브젝트 이미지  + 그림자 effects
CARD / 두께 최소화
CARD / 표면 빛
CARD / 가장자리 하이라이트
```

## 공통: 좌상 → 우하 대각선 그라데이션
```js
const diag = [[0.5,0.5,0],[-0.5,0.5,0.5]];
const stop = (pos, c, a) => ({ position: pos, color: { ...c, a } });
```

## 1. LIGHT / 전체 빛 방향
프레임 크기 사각형. 시작점은 밝게, 끝은 살짝 어둡게.
```js
fills = [{ type:'GRADIENT_LINEAR', gradientTransform: diag,
  gradientStops: [stop(0, WARM, 0.20), stop(0.5, WARM, 0), stop(1, DARK, 0.13)] }]
```
- 중립 톤 브랜드면 WARM 대신 거의 흰색 `{1,1,1}`, DARK는 중립 그레이를 쓴다.

## 2. LIGHT / 창문 빛 패턴
- 프레임(clip 끔) 안에 창 2×2(또는 3×2) 사각형. 창 사이 간격 = 창틀 그림자.
- 기본: 창 300×165, 간격 24, 프레임 불투명도 0.3~0.35, LAYER_BLUR 18~22.
- 빛 방향으로 회전(시계방향 30~40°). 회전은 relativeTransform으로 중심 기준 배치:
```js
const th = -35*Math.PI/180, c = Math.cos(th), s = Math.sin(th);
const hw = win.width/2, hh = win.height/2;
win.relativeTransform = [[c, s, cx-(c*hw+s*hh)], [-s, c, cy-(-s*hw+c*hh)]];
```
- **오브젝트 밑으로 걸치지 않게** 둔다 (오브젝트에 빛이 안 맺히면 어색함). 걸치게 하려면 오브젝트 위에도 같은 모양의 빛을 마스크로 넣어야 한다.
- 기준 수준의 선명한 창틀 그림자가 필요하면 블러를 10 안팎으로 낮추고, 창틀 대신 어두운 사선 띠(MULTIPLY, 불투명도 0.1~0.15)를 쓰는 방법도 있다.

## 3. 오브젝트 그림자 (투명 PNG에 effects)
투명 배경 이미지에 DROP_SHADOW를 넣으면 이미지 알파 모양을 따라간다.
```js
const INK = { r:0.1, g:0.085, b:0.07 };
obj.effects = [
  { type:'DROP_SHADOW', color:{...INK,a:0.5},  offset:{x:1.5,y:2.5}, radius:3,  spread:0, visible:true, blendMode:'MULTIPLY' }, // 접촉
  { type:'DROP_SHADOW', color:{...INK,a:0.18}, offset:{x:4,y:7},     radius:10, spread:0, visible:true, blendMode:'MULTIPLY' }, // 근거리
  { type:'DROP_SHADOW', color:{...INK,a:0.14}, offset:{x:14,y:22},   radius:32, spread:0, visible:true, blendMode:'MULTIPLY' }, // 확산
];
```
- 첫 시도 값(0.42 / 0.16)은 화면에서 거의 안 보였다. 위 값이 1080px 기준 최소선.
- 매달린 오브젝트는 바닥에 별도 타원 그림자(블러 큼, 오브젝트와 떨어지게)를 둔다.

## 4. 가장자리 측정 (림 라이트·두께 보정 전에 필수)
1. `get_screenshot`(contentsOnly)으로 오브젝트 이미지를 내려받는다.
2. Python(Pillow, numpy)으로 알파 128 경계를 행·열별로 샘플링 → 네 변을 직선 피팅.
   - 위 변은 스트랩·구멍 영역을 빼고 샘플링. 잔차가 1px 안팎이면 신뢰.
3. 결과: 왼쪽 위 모서리 좌표, 폭·높이, 회전각, 모서리 반경(대각선 안쪽 거리 ÷ (√2−1), 알파 경계라 1~2px 크게 나옴 → 조금 줄여 씀).
4. 오브젝트 이미지 노드 좌표 + 측정값 = 프레임 좌표. 시계방향 θ 회전 사각형:
```js
rect.relativeTransform = [[cos, -sin, X], [sin, cos, Y]];
```
- 2026-11 사원증 측정 예: 이미지 기준 (189, 166.6), 247.6×379.6, 15.62°, 반경 약 17.

## 5. CARD / 가장자리 하이라이트 (림 라이트)
측정한 모양의 사각형, 채우기 없음, 1px INSIDE 선, 그라데이션으로 광원 쪽만 보이게.
```js
strokes = [{ type:'GRADIENT_LINEAR', gradientTransform: diag,
  gradientStops: [stop(0, WHITE, 0.55), stop(0.45, WHITE, 0.12), stop(0.6, WHITE, 0)] }]
```
- 기준 이미지 수준의 "광채"가 필요하면 같은 선을 하나 더 복제해 LAYER_BLUR 3~4, 불투명도 0.6.

## 6. CARD / 두께 최소화
래스터 가장자리의 밝은 테두리(두께감)를 오브젝트 본체 색 선으로 덮는다.
- 본체 색은 가장자리 안쪽 픽셀을 샘플링해서 정한다.
- 광원 반대쪽 변만: `strokeRightWeight`/`strokeBottomWeight` 2~2.5, 나머지 0, INSIDE.

## 7. CARD / 표면 빛
측정한 모양 사각형에 아주 옅은 대각선 그라데이션 (흰 0.07 → 0 → 어두운 0.08).
로고·글자 위에도 덮이므로 0.1을 넘기지 않는다.

## 8. TYPE / 메인 타이포 정리
- 기존 텍스트 레이어의 폰트를 `getStyledTextSegments(['fontName'])`로 읽고 로드한 뒤 수정.
- 크기 → 목표 폭(화면 폭 × 비율)에 맞을 때까지 조정, 자간은 % 단위 음수.
- 보조 문구 왼쪽 세로선: 폭 3~4, 높이 = 보조 문구 줄 높이, 포인트 컬러.

## 9. GRADE / 색 보정
- 웜톤 배경을 중립으로: 이미지 fill의 `filters`에서 `temperature` −0.1~−0.2, `saturation` −0.2~−0.3 (복제본에서만).
- 배경 한쪽을 어둡게: 대각선 그라데이션 어두운 색, MULTIPLY, 0.1~0.2.
