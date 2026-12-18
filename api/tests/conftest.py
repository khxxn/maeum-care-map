import os

import pytest

# 테스트는 .env가 live여도 항상 mock으로 돈다(비용 0, 네트워크 없음). 환경 변수가 .env보다 우선한다.
os.environ["LLM_MODE"] = "mock"


@pytest.fixture(autouse=True)
def _tmp_store(tmp_path, monkeypatch):
    """테스트가 실제 시연 기록 파일을 건드리지 않게 한다."""
    from app import store

    monkeypatch.setattr(store, "PATH", tmp_path / "records.jsonl")
