---
description: 검사 통과 확인 후 커밋하고 develop 대상 PR 생성
---
현재 브랜치 작업으로 PR을 연다.
1. `make check` 를 실행한다. 실패하면 고치고, 3번 실패하면 멈추고 보고한다.
2. 브랜치 이름에서 이슈 번호를 읽고, 커밋 메시지는 `타입: 내용 (#번호)` (feat, fix, refactor, test, docs, chore, style).
3. `git push -u origin <현재 브랜치>` (main/develop 직접 push 금지)
4. `gh pr create --base develop --title "타입: 이슈 제목 (#번호)" --body "Closes #번호"` 와 변경 요약 3줄.
5. PR 링크만 알려 준다.
