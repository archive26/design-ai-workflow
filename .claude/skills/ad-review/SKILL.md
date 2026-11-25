---
name: ad-review
description: QRChat 구글 앱 캠페인 이미지 광고 시안을 메시지·정책·디자인 세 관점으로 검토한다. "광고 시안 검토해줘", "배너 리뷰", "/ad-review" 요청에 사용한다. 기준은 관점별 스킬에 있고, 이 스킬은 세 리뷰어를 실행하고 결과를 합치는 순서만 정한다.
---

# 광고 시안 검토 진행 (ad-review)

이 스킬에는 검토 기준이 없다. 기준은 아래 스킬에 나뉘어 있다.

| 스킬 | 내용 | 쓰는 에이전트 |
|---|---|---|
| `ad-review-common` | 전제 + 결과 형식 | 세 리뷰어 모두 |
| `ad-review-message` | A. 메시지 | ad-message-reviewer |
| `ad-review-policy` | B. 정책·지시서 규칙 | ad-policy-reviewer |
| `ad-review-design` | C. 디자인 | ad-design-reviewer |

기준을 고칠 때는 위 스킬 파일만 고친다. 에이전트 파일은 고치지 않는다.

## 진행 순서
1. 검토할 시안(피그마 링크 또는 이미지 경로)을 확인한다. 명확하지 않으면 사용자에게 묻는다.
2. `ad-message-reviewer`, `ad-policy-reviewer`, `ad-design-reviewer`를 동시에 실행한다. 각 에이전트에 같은 시안 정보를 넘긴다. 타깃이 정해져 있으면 함께 넘긴다.
3. 각 에이전트는 `reviews/<오늘 날짜 YYYY-MM-DD>/`에 `message.md`, `policy.md`, `design.md`를 저장한다.
4. 세 결과를 합쳐 `reviews/<오늘 날짜>/summary.md`에 시안별 판정과 우선 수정 사항을 정리한다. 세 관점이 서로 다른 의견을 내면 그대로 함께 적는다.
5. 사용자에게 시안별 판정 한 줄씩과 가장 중요한 수정 제안 3개를 보여준다. 최종 판단은 디자이너가 한다.

사용자가 한 관점만 요청하면 해당 에이전트 하나만 실행한다.
