from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.predict import router as predict_router
from backend.app.core.config import settings

app = FastAPI(
    title="World Cup AI Tactical Predictor",
    description="AI-powered tactical predictions for World Cup matches",
    version="0.1.0",
)

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://localhost:5175",
]
extra_origins = [
    o.strip() for o in settings.allowed_origins.split(",") if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=default_origins + extra_origins,
    allow_origin_regex=r"https://.*\.netlify\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict_router)


@app.api_route("/", methods=["GET", "HEAD"])
async def root():
    return {"status": "online", "message": "World Cup Predictor API is running"}


@app.api_route("/health", methods=["GET", "HEAD"])
async def health_check():
    return {"status": "healthy"}
