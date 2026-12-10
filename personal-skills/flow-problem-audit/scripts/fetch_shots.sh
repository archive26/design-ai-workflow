#!/usr/bin/env bash
# Figma 스크린샷 URL 여러 개를 병렬로 내려받는다.
# 사용법: bash fetch_shots.sh <저장폴더> 이름1=URL1 이름2=URL2 ...
# 결과: <저장폴더>/<이름>.png
set -u
out="$1"; shift
mkdir -p "$out"
for pair in "$@"; do
  name="${pair%%=*}"
  url="${pair#*=}"
  curl -sfL -o "$out/$name.png" "$url" || echo "실패: $name" >&2 &
done
wait
ls -1 "$out"
