import os

# 테스트는 .env가 live여도 항상 mock으로 돈다(비용 0, 네트워크 없음). 환경 변수가 .env보다 우선한다.
os.environ["LLM_MODE"] = "mock"
