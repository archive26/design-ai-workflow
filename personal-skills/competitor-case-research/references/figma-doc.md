# Figma 정리: 문제별 경쟁사 방식 카드

## 배치
- 문제점 목차(`문제점 목차 (MM/DD) — <구간>`) 또는 보드(`문제점 정리 (MM/DD) — <구간>`)가 있는 섹션의 빈 자리, 그 오른쪽 또는 아래. 섹션 자식들의 x/y/w/h를 읽어 겹치지 않는 곳을 고른다. 넘치면 `section.resizeWithoutConstraints`로 섹션만 늘린다.
- 프레임 이름: `경쟁사 사례 조사 (MM/DD) — <구간>`. 갱신할 때 이 이름으로 찾는다 (사용자가 옮기면 노드 ID가 바뀐다).

## 레이아웃 (폭 약 2,360 = 문제점 보드와 같게)
```
[제목] 경쟁사 사례 조사 (MM/DD) — <구간>
[한 줄] 조사한 문제 번호 · 경쟁사 수 · 확인 수준 범례(직접 확인 / 간접 / 확인 필요)
┌ 요약 카드 ─ 문제별 한 줄 결론 ───────────────────────┐
┌ 문제 카드 (2열 그리드) ─────────────┐
│ [UX1 · UX4 알약] 문제 요지 (Bold)        │
│ 조사 질문 (남색)                         │
│ 표: 서비스 | 방식 | 근거(링크) | 확인 수준 알약 │
│ 방식 유형: 「A형」 장점 / 대가              │
│ 시사점: 맞는 유형 · 전제 조건 · 결정할 지점 (연한 남색 박스) │
└────────────────────────────┘
┌ 확인 필요 ┐ ┌ 출처 ┐
```
레이어 이름: 문제 카드 `case/<번호들>`, 표 `compare`, 행 `row/<서비스>`, 근거 링크 `link/<서비스>`, 확인 수준 `level/<수준>`.

## 스타일
- 문제점 보드와 같은 글꼴·카드 스타일을 읽어 맞춘다. 퀀타로 파일은 텍스트 스타일 `Quantaro/*`(Noto Sans KR)와 `color` 변수 컬렉션(`text/primary`, `text/body`, `text/muted`, `accent/default`, `accent/gold`, `line/border`, `line/divider`, `bg/page`)을 쓴다.
- 확인 수준 알약: 직접 확인 `#E6F4EA`/`#1A7333`, 간접 `#F7F1E1`/`accent/gold`, 확인 필요 `#F0F0F0`/`text/muted`. 이모지는 쓰지 않는다.
- 번호 알약은 문제점 보드 태그와 구분되게 남색 연면 `#E8EEF8` + `accent/default`.

## 링크
근거 텍스트 전체에 하이퍼링크를 건다.
```js
t.setRangeHyperlink(0, t.characters.length, {type:"URL", value:url});
t.setRangeTextDecoration(0, t.characters.length, "UNDERLINE");
```
- 웹은 해당 상품·단계 페이지 URL, 앱은 유아이볼 ui_url.
- 안내: 편집 모드에선 텍스트에 마우스를 올려 링크 말풍선 클릭, 보기 모드에선 바로 클릭.

## 구현
- 모든 컨테이너 `figma.createAutoLayout`. 텍스트는 부모에 붙인 뒤 FILL + `textAutoResize="HEIGHT"`. 표 셀은 `resize` 후 FIXED, 행 높이는 셀 `layoutSizingVertical="FILL"`.
- 한 번의 호출로 전체를 만들어도 된다. 구성이 크게 바뀌면 같은 프레임의 자식을 지우고 다시 짓는다 (위치·이름 유지).
- 기존 텍스트를 고칠 때는 `getStyledTextSegments(['fontName'])`로 폰트를 로드한 뒤 바꾼다.
- 작성 후 스크린샷 한 장(`maxDimension` 2000 이상)으로 확인.
