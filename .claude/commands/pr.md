---
description: 검사 통과 확인 후 커밋 메시지·PR 문구를 제안 (커밋·push·PR 생성은 사람이 직접)
---
현재 브랜치 작업을 PR 낼 준비만 한다. git commit·push·PR 생성은 하지 않는다.
1. `make check` 를 실행한다. 실패하면 고치고, 3번 실패하면 멈추고 보고한다.
2. `git status --short` 와 `git diff --stat` 으로 바뀐 파일을 확인한다.
3. 제안 커밋 메시지 `타입: 내용` (feat, fix, refactor, test, docs, chore, style)과 PR 본문(변경 요약 3줄)을 만든다.
4. 사람이 직접 실행할 명령만 보여 준다: `git add <파일들>`, `git commit -m "..."`, `git push -u origin <현재 브랜치>`, 그리고 GitHub 비교 링크 `https://github.com/khxxn/maeum-care-map/compare/develop...<현재 브랜치>?expand=1`
