# Windows: Git Bash에서 make가 없으면 `uv run --no-project python scripts/check.py` 로 대신 실행
.PHONY: setup dev api web check eval demo-seed

setup:
	cd api && uv sync
	cd web && pnpm install

api:
	cd api && uv run uvicorn app.main:app --reload --port 8000

web:
	cd web && pnpm dev

dev:
	$(MAKE) -j2 api web

check:
	uv run --no-project python scripts/check.py

eval:
	cd api && uv run python ../scripts/eval.py

demo-seed:
	cd api && uv run python ../scripts/seed_demo.py
