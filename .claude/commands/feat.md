---
description: 작업 이름을 받아 develop에서 브랜치를 따고 계획 → 테스트 → 구현까지 진행
argument-hint: <작업 이름, 예: 아이 앱 라우팅과 코드 로그인>
---
작업: $ARGUMENTS
1. `git switch develop && git pull` 후 작업 이름을 짧은 영문으로 바꿔 `git switch -c feat/<짧은-이름>` (버그면 `fix/`). 이미 feat/·fix/ 브랜치에 있으면 그대로 쓴다. 커밋·push는 하지 않는다.
2. 수정할 파일과 테스트 계획을 5줄 이내로 말하고 내 승인을 기다린다.
3. 규칙이 있는 로직은 테스트 먼저 → 구현 → `make check` 통과.
4. 바꾼 파일·검사 결과·남은 일만 3줄로 보고한다. PR은 내가 `/pr` 로 연다.
