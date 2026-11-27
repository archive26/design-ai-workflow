# Higgsfield 재렌더 절차 (래스터 이미지 기본 경로)

2026-11-27 마우스 키비주얼에서 검증한 흐름. 결과: 마우스 형태 보존 + 레퍼런스 수준 공간·재질·조명.

## 0. 도구 불러오기 (ToolSearch 한 번에)
```
select:mcp__claude_ai_Higgsfield__balance,mcp__claude_ai_Higgsfield__estimate_image_cost,mcp__claude_ai_Higgsfield__get_preferences,mcp__claude_ai_Higgsfield__media_upload,mcp__claude_ai_Higgsfield__media_confirm,mcp__claude_ai_Higgsfield__generate_image,mcp__claude_ai_Higgsfield__jobs_wait
```

## 1. 비용 안내 (확인받기 단계에서)
- `balance` → 잔액.
- `estimate_image_cost` params: `{model:"gpt_image_2_6", quality:"high", resolution:"2k", aspect_ratio:"1:1", count:1}`
  - 2026-11 기준 high 2k = **장당 2크레딧**, medium 2k = 1.75.
- "N장 × 2크레딧 = 약 M크레딧, 현재 잔액 X"로 알리고 확인받는다.

## 2. 업로드
- 원본 파일은 스크래치패드의 별도 폴더(`src/`)로 복사해 쓴다 (다운로드 파일 원본 보존).
- `media_upload` (filename, content_type) → 반환된 `upload_url`로
  `curl -s -o /dev/null -w "%{http_code}" -X PUT -H "Content-Type: image/png" --data-binary @<파일> '<upload_url>'` → 200 확인
- `media_confirm` {type:"image", media_id}

## 3. 생성
- 생성 전 `get_preferences` 한 번 (auto_create_project false면 folder_id 생략).
- `generate_image` params:
```json
{
  "model": "gpt_image_2_6",
  "quality": "high",
  "resolution": "2k",
  "aspect_ratio": "<원본 비율>",
  "count": 2,
  "use_unlim": false,
  "medias": [{"role": "image_references", "value": "<media_id>"}],
  "prompt": "<ai-prompt-template.md의 재렌더 틀>"
}
```
- 모델 대안: 원본의 손대지 않을 부분을 거의 그대로 둬야 하는 **부분 편집**이면 `seedream_5_5`. 사용자가 모델을 지정하면 그것을 쓴다.

## 4. 대기·다운로드
- `jobs_wait` (timeout 15)를 완료까지 반복 (보통 30~60초).
- `result_url`을 curl로 받아 `outputs/<날짜>_<대상>/rerender_A.png`, `rerender_B.png`로 저장.

## 5. 검증 이미지 만들기 (Python, 스크래치패드 venv: pillow·numpy·opencv-python-headless)
- 원본 | A | B 가로 비교 (각 700px).
- 주 오브젝트 영역 확대 비교 (원본 좌표 × 생성 해상도/원본 해상도로 크롭 위치 환산).
- 형태 체크 항목은 SKILL.md 5단계.

## 6. 재생성할 때
- 같은 프롬프트로 count만 바꿔 다시 뽑거나, 진단에서 약했던 항목(예: "배경 네온 더 강하게")만 프롬프트에 강조 추가.
- 선택한 시안을 다음 생성의 `image_references`로 쓰면(job_id 그대로 value에 넣기) 그 시안 기반으로 다듬을 수 있다.
