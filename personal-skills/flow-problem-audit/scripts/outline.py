#!/usr/bin/env python3
"""Figma get_metadata 결과(저장 파일)에서 프레임·텍스트 개요를 뽑는다.

사용법:
  python3 outline.py <저장파일> [--depth N] [--all-frames]

저장 파일은 JSON 배열([{type, text}]) 또는 XML 텍스트 둘 다 받는다.
- 최상위(섹션 바로 아래) 요소는 모두 출력: 화면 순서·캡션·메모 파악용
- 그 아래는 text 노드와 얕은 frame만 출력 (--depth로 frame 깊이 조절)
- hidden="true" 노드는 [hidden] 표시
"""
import json
import re
import sys

NODE = re.compile(
    r'<([\w-]+) id="([^"]+)" name="([^"]*)" x="([-\d.]+)" y="([-\d.]+)" '
    r'width="([\d.]+)" height="([\d.]+)"([^>]*)>'
)


def load(path):
    raw = open(path, encoding="utf-8").read()
    try:
        data = json.loads(raw)
        if isinstance(data, list):
            return "\n".join(d.get("text", "") for d in data if isinstance(d, dict))
    except json.JSONDecodeError:
        pass
    return raw


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(1)
    path = args[0]
    depth = 3
    if "--depth" in args:
        depth = int(args[args.index("--depth") + 1])
    all_frames = "--all-frames" in args

    xml = load(path)
    lines = xml.split("\n")
    count = 0
    for line in lines:
        m = NODE.search(line)
        if not m:
            continue
        tag, nid, name, x, y, w, h, rest = m.groups()
        ind = (len(line) - len(line.lstrip())) // 2
        hidden = " [hidden]" if 'hidden="true"' in rest else ""
        size = f"{float(w):.0f}x{float(h):.0f}"
        if ind <= 1:
            print("  " * ind + f"[{tag}] {name}  ({nid}, {size}, y={float(y):.0f}){hidden}")
        elif tag == "text" or (tag == "frame" and (all_frames or ind <= depth)):
            print("  " * ind + f"[{tag[0]}] {name[:160]}{hidden}")
        count += 1
    print(f"\n# 노드 {count}개 처리, 전체 {len(lines)}줄 읽음", file=sys.stderr)


if __name__ == "__main__":
    main()
