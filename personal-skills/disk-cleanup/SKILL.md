---
name: disk-cleanup
description: 맥 용량을 정리한다. 바탕화면·다운로드·~/Library/Caches·~/Library/Application Support를 크기순으로 살펴보고, 지워도 앱이 다시 만드는 캐시와 삭제된 앱이 남긴 데이터만 후보로 추린다. 후보를 크기와 영향을 붙여 보여주고, 사용자가 고른 것만 지운다. 앱이 켜져 있으면 그 앱 캐시는 지우지 않고 종료를 부탁한다. "용량 정리해줘", "디스크 정리해줘", "데스크탑 용량 정리", "맥 용량 확보해줘", "캐시 지워줘", "/disk-cleanup" 같은 요청에 사용한다.
---

# 맥 용량 정리 (disk-cleanup)

2026-12-10에 처음 정리할 때의 순서를 스킬로 남겼다. 그때 캐시를 지워서 디스크 남은 공간이 130GB에서 136GB로 늘었다.

## 지킬 것
- **사용자가 고른 것만 지운다.** 먼저 살펴보고 후보를 AskUserQuestion(multiSelect)으로 보여준 뒤 지운다. "지울까요?"에 답하기 전에 아무것도 지우지 않는다.
- **로그인·설정·문서·DB는 건드리지 않는다.** 예: `Local Storage`, `IndexedDB`, `Cookies`, `notion.db`, `Preferences`, 크롬 `Default`·`Profile N`의 캐시가 아닌 부분.
- 사용자가 만든 파일(바탕화면·문서·다운로드 안의 zip, png 등)은 후보로 보여줄 수 있다. 이때 "압축 푼 사본이 없으면 지울 때 원본도 사라진다"처럼 영향을 꼭 적는다. 지울 때는 `rm`이 아니라 휴지통으로 옮긴다: `osascript -e 'tell app "Finder" to delete POSIX file "<경로>"'`.
- 캐시는 휴지통을 거치지 않고 바로 지운다(휴지통에 넣으면 비울 때까지 공간이 그대로라서). 이 점을 보고할 때 밝힌다.
- **앱이 켜져 있으면 그 앱의 캐시는 지우지 않는다.** `pgrep -lx <앱이름>`으로 확인하고, 켜져 있으면 ⌘Q로 완전히 종료해 달라고 부탁한다. 종료했다고 하면 다시 확인한 뒤 지운다.
- `Operation not permitted`가 나는 애플 시스템 폴더는 무시한다. `Permission denied`로 안 지워지면 `chmod -R u+w`로 쓰기 권한을 준 뒤 다시 지운다.
- 답변은 한국어 "-요"체로 한다.

## 순서

### 1. 전체 상황 보기
```bash
df -h /System/Volumes/Data | tail -1          # 실제 사용량·남은 공간 (/ 는 시스템 볼륨이라 작게 나옴)
cd ~ && du -sh Desktop Downloads Documents Library/Caches "Library/Application Support" .Trash Movies Pictures 2>/dev/null
```

### 2. 큰 곳 쪼개 보기
```bash
du -sh ~/Library/Caches/* 2>/dev/null | sort -rh | head -15
cd ~/Library/Application\ Support && du -sh * 2>/dev/null | sort -rh | head -20
du -sh "<앱폴더>"/* "<앱폴더>"/*/* 2>/dev/null | sort -rh | head -8   # 큰 앱마다 한 단계 더
```
바탕화면·다운로드는 큰 파일, 압축 파일, 중복 파일도 본다:
```bash
find ~/Desktop -type f -size +2M -exec du -h {} + | sort -rh | head -30
find ~/Desktop -type f \( -iname '*.zip' -o -iname '*.dmg' -o -iname '*.pkg' \) -exec du -h {} +
find ~/Desktop -type f -size +500k -print0 | xargs -0 md5 -r | sort   # 해시가 같으면 중복
```
`/Applications`에 없는 앱의 Application Support 폴더는 "삭제된 앱이 남긴 데이터" 후보다(`ls /Applications ~/Applications`로 확인).

### 3. 후보 추리기 — 지워도 되는 것으로 확인된 것
| 위치 | 지울 것 | 참고 |
|---|---|---|
| `~/Library/Caches/` | `Google/*`, `*-updater/*`(orca·notion 등), `pip`, `Naver` 등 앱 캐시 | 앱이 다시 만든다 |
| 크롬 `Application Support/Google/Chrome/` | `OptGuideOnDeviceModel`(약 4GB, 크롬 기기 내 AI 모델) | 크롬이 다시 내려받을 수 있다. 막으려면 chrome://settings/system에서 끈다. 크롬 종료 필요 |
| 노션 `Application Support/Notion/Partitions/notion/` | `Service Worker`, `Cache`, `Code Cache` | 노션 종료 필요. 로그인 유지 |
| 피그마 `Application Support/Figma/DesktopProfile/v*/` | `Cache`, `Code Cache`, `GraphiteDawnCache`, `DawnWebGPUCache` | 피그마 종료 필요. 파일은 클라우드에 있다 |
| Electron 앱 공통(discord·orca·Claude 등) | `Cache`, `Code Cache`, `GPUCache`, `Shared Dictionary/cache` | 그 앱 종료 필요 |
| 설치돼 있지 않은 앱의 폴더 | 폴더 전체 | 예: 2026-12-10에 Codex(354MB) 삭제 |

후보마다 **크기, 무엇인지, 지우면 생기는 일, 앱 종료가 필요한지**를 적어 AskUserQuestion(multiSelect, 선택지 최대 4개)으로 묻는다. 큰 것부터 보여준다. 남은 공간이 넉넉하면 그것도 함께 알린다.

### 4. 지우기
- 고른 항목의 앱이 켜져 있는지 `pgrep -lx`로 확인한다. 켜진 앱은 빼고 나머지만 지운 뒤, 그 앱은 종료를 부탁한다.
- 지운 뒤 `du -sh`로 해당 폴더 크기를, `df -h /System/Volumes/Data`로 남은 공간을 다시 잰다.

### 5. 보고
지우기 전·후 크기를 표로 보여주고, 디스크 남은 공간 변화, 지우지 못한 것과 이유(앱이 켜져 있음 등), 다음에 볼 만한 큰 폴더를 한두 줄로 알린다.
