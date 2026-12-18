from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import diary, guardian

app = FastAPI(title="마음일기 AI 돌봄맵 API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(diary.router)
app.include_router(guardian.router)


@app.get("/health")
def health() -> dict:
    return {"ok": True}
