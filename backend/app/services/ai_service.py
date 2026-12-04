import json
import time
import httpx
from google import genai
from google.genai import types
from backend.app.core.config import settings
from backend.app.services.data_service import get_match_by_id, get_all_teams, get_all_venues
from backend.app.models.prediction import PredictionResponse


def build_match_context(match_id: int):
    match = get_match_by_id(match_id)
    if not match:
        return None

    home_team = match["home_team"]
    away_team = match["away_team"]
    venue_name = match["venue"]

    all_teams = get_all_teams()
    home_stats = next((t for t in all_teams if t["team_name"] == home_team), {}) or {}
    away_stats = next((t for t in all_teams if t["team_name"] == away_team), {}) or {}

    all_venues = get_all_venues()
    venue_data = next((v for v in all_venues if v["name"] == venue_name), {}) or {}

    return {
        "match": match,
        "home_stats": home_stats,
        "away_stats": away_stats,
        "venue_data": venue_data,
    }


def _is_non_retryable_quota_or_model_error(exc: Exception) -> bool:
    msg = str(exc)
    return (
        "429" in msg
        or "RESOURCE_EXHAUSTED" in msg
        or "404" in msg
        or "NOT_FOUND" in msg
    )


def generate_with_retry(client, model, contents, config, max_retries=2):
    """Wraps the Gemini API call with backoff for transient errors only."""
    base_delay = 2

    for attempt in range(max_retries + 1):
        try:
            return client.models.generate_content(
                model=model,
                contents=contents,
                config=config,
            )
        except Exception as e:
            if _is_non_retryable_quota_or_model_error(e) or attempt == max_retries:
                raise e

            delay = base_delay ** (attempt + 1)
            print(f"Gemini API transient error. Retrying in {delay}s... (Attempt {attempt + 1})")
            time.sleep(delay)


def _build_research_prompt(context: dict) -> str:
    match = context["match"]
    venue = context["venue_data"]
    home_stats = context["home_stats"]
    away_stats = context["away_stats"]

    return f"""
You are an elite football tactical analyst with access to current squad news.
Search for the latest information on both teams before analysing.

MATCH:
{match['home_team']} vs {match['away_team']}
Group: {match['group']}
Date: {match['date']}

VENUE:
Stadium: {venue.get('name', match['venue'])}
Altitude: {venue.get('altitude_meters', 0)}m above sea level
Climate: {venue.get('summer_climate', 'Unknown')}

{match['home_team']}:
FIFA Rank: {home_stats.get('fifa_ranking', 'N/A')}
Base camp: {home_stats.get('base_camp_location', 'TBD')}

{match['away_team']}:
FIFA Rank: {away_stats.get('fifa_ranking', 'N/A')}
Base camp: {away_stats.get('base_camp_location', 'TBD')}

ANALYSIS INSTRUCTIONS:
Search for and use current information on:
- Confirmed injuries and suspensions for both squads
- Expected starting XI based on recent selections
- Last 5 match results and form for each team
- Head-to-head record

Then analyse:
- Venue impact: altitude difference from base camps, climate effect on stamina
- Tactical matchup: formations, pressing style, defensive shape
- Goal threat and defensive vulnerability of each team
- Key individual battles that will decide the match
- Motivation, pressure, tournament context

STRICT RULES:
- key_players must ONLY include fit, available, expected starters
- Do NOT include any player who is injured, suspended, or out of form
- injuries list must include every known fitness concern, even doubts
- predicted_score must be your single most likely scoreline
- confidence must reflect genuine uncertainty — rarely above 0.80
"""


def _predict_with_gemini(context: dict) -> dict | None:
    if not settings.gemini_api_key:
        return None

    client = genai.Client(api_key=settings.gemini_api_key)
    research_prompt = _build_research_prompt(context)

    for model_name in ("gemini-2.5-flash", "gemini-3-flash-preview"):
        try:
            research_response = generate_with_retry(
                client=client,
                model=model_name,
                contents=research_prompt,
                config=types.GenerateContentConfig(
                    tools=[types.Tool(google_search=types.GoogleSearch())],
                    temperature=0.7,
                ),
            )
            research_text = research_response.text

            structure_prompt = f"""
Convert the following football match analysis into the required JSON format.
Do not add new opinions or invent information.
Only structure what is already present in the analysis below.

ANALYSIS:
{research_text}
"""
            final_response = generate_with_retry(
                client=client,
                model=model_name,
                contents=structure_prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=PredictionResponse,
                    temperature=0.2,
                ),
            )
            return json.loads(final_response.text)
        except Exception as e:
            print(f"Gemini model {model_name} unavailable: {e}")
            continue

    return None


def _search_tavily(query: str) -> str:
    if not settings.tavily_api_key:
        return ""
    try:
        resp = httpx.post(
            "https://api.tavily.com/search",
            json={
                "api_key": settings.tavily_api_key,
                "query": query,
                "search_depth": "basic",
                "max_results": 4,
            },
            timeout=12,
        )
        if resp.status_code != 200:
            return ""
        results = resp.json().get("results", [])
        return "\n".join(
            f"- {item.get('title', '')}: {item.get('content', '')[:350]}"
            for item in results
        )
    except Exception as e:
        print(f"Tavily search error: {e}")
        return ""


def _predict_with_groq_tavily(context: dict) -> dict | None:
    if not settings.groq_api_key:
        return None

    match = context["match"]
    home = match["home_team"]
    away = match["away_team"]

    home_news = _search_tavily(f"{home} national football team recent form injuries starting XI")
    away_news = _search_tavily(f"{away} national football team recent form injuries starting XI")

    schema_json = json.dumps(PredictionResponse.model_json_schema(), indent=2)
    base_prompt = _build_research_prompt(context)

    user_prompt = f"""{base_prompt}

LIVE WEB RESEARCH CONTEXT:
### {home} Recent News & Squad:
{home_news or 'No live search snippets available; use known international squad profile.'}

### {away} Recent News & Squad:
{away_news or 'No live search snippets available; use known international squad profile.'}

Return ONLY a single valid JSON object matching this exact JSON schema (no markdown fences, no extra text):
{schema_json}
"""

    for model_name in ("openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"):
        try:
            resp = httpx.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                json={
                    "model": model_name,
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are an elite football tactical analyst. Output only valid JSON matching the requested schema.",
                        },
                        {"role": "user", "content": user_prompt},
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.3,
                    "max_tokens": 4096,
                },
                timeout=35,
            )
            if resp.status_code != 200:
                print(f"Groq {model_name} HTTP {resp.status_code}: {resp.text[:200]}")
                continue

            raw_content = resp.json()["choices"][0]["message"]["content"]
            parsed = PredictionResponse.model_validate_json(raw_content)
            return parsed.model_dump()
        except Exception as e:
            print(f"Groq model {model_name} failed: {e}")
            continue

    return None


def get_match_prediction(match_id: int):
    context = build_match_context(match_id)
    if not context:
        return None

    prediction_dict = _predict_with_gemini(context)
    if not prediction_dict:
        print("Falling back to Tavily + Groq tactical engine...")
        prediction_dict = _predict_with_groq_tavily(context)

    if not prediction_dict:
        return None

    prediction_dict["match_id"] = match_id
    return prediction_dict
