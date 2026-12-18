---
description: 이슈 번호를 받아 브랜치 → 계획 → 테스트 → 구현까지 진행
argument-hint: <이슈 번호>
---
GitHub 이슈 #$ARGUMENTS 를 처리한다.
1. `gh issue view $ARGUMENTS` 로 내용을 읽는다. (gh가 없으면 내게 이슈 내용을 물어본다)
2. `git switch develop && git pull` 후 `git switch -c feat/#$ARGUMENTS-<짧은-영문-이름>` (버그면 `fix/`)
3. 수정할 파일과 테스트 계획을 5줄 이내로 말하고 내 승인을 기다린다.
4. 규칙이 있는 로직은 테스트 먼저 → 구현 → `make check` 통과.
5. 바꾼 파일·검사 결과·남은 일만 3줄로 보고한다. PR은 내가 `/pr` 로 연다.
