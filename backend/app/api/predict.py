from fastapi import APIRouter, HTTPException
from backend.app.services.data_service import get_all_matches, get_match_by_id, get_all_teams, get_all_venues
from backend.app.services.ai_service import get_match_prediction
import redis
import json
from backend.app.core.config import settings

router = APIRouter(prefix="/api/v1", tags=["predictions"])

redis_client = redis.Redis.from_url(
    settings.redis_url,
    decode_responses=True,
    socket_connect_timeout=1,
    socket_timeout=1,
)

# In-process fallback cache when Redis is not running locally
_MEMORY_CACHE: dict[int, dict] = {}


@router.get("/matches")
def get_matches():
    matches = get_all_matches()
    return {"matches": matches}


@router.get("/match/{match_id}")
def get_match_detail(match_id: int):
    match = get_match_by_id(match_id)
    if not match:
        raise HTTPException(status_code=404, detail=f"Match with ID {match_id} not found")
    return match


@router.get("/teams")
def get_teams():
    """Returns the list of all teams and their stats"""
    return {"teams": get_all_teams()}


@router.get("/venues")
def get_venues():
    """Returns the list of all venues and their climate/altitude"""
    return {"venues": get_all_venues()}


@router.get("/predict")
def predict_match(match_id: int):
    """Predicts a match using Gemini AI (with Tavily+Groq fallback) and caches results."""
    if not get_match_by_id(match_id):
        raise HTTPException(status_code=404, detail=f"Match with ID {match_id} not found")

    cache_key = f"prediction:match:{match_id}"

    try:
        cached_result = redis_client.get(cache_key)
        if cached_result:
            print(f"Cache HIT! Loading match {match_id} from Redis.")
            return json.loads(cached_result)
    except redis.exceptions.RedisError:
        if match_id in _MEMORY_CACHE:
            print(f"Memory Cache HIT! Loading match {match_id}.")
            return _MEMORY_CACHE[match_id]

    print(f"Cache MISS! Generating match {match_id} prediction...")
    prediction = get_match_prediction(match_id)

    if not prediction:
        raise HTTPException(
            status_code=503,
            detail="AI prediction engines are currently unavailable or rate-limited. Please try again shortly.",
        )

    _MEMORY_CACHE[match_id] = prediction
    try:
        redis_client.setex(name=cache_key, time=86400, value=json.dumps(prediction))
        print(f"Saved match {match_id} to Redis cache.")
    except redis.exceptions.RedisError:
        pass

    return prediction
