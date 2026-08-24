import os
import json

from dotenv import load_dotenv
from google import genai
from fastapi import APIRouter, HTTPException

from app.routes.recommendations import (
    generate_recommendations,
    RecommendationRequest
)

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Assistant"]
)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY was not found in .env")

client = genai.Client(api_key=GEMINI_API_KEY)


def get_recommendation_data(hours: int = 168):
    request = RecommendationRequest(hours=hours)
    return generate_recommendations(request)


def generate_executive_analysis(hours: int = 168):
    data = get_recommendation_data(hours)

    prompt = f"""
You are an executive energy analyst.

Use ONLY the provided data.
Do not recalculate, modify, or invent any values.

Return ONLY valid JSON with exactly this structure:

{{
  "executive_summary": "short management summary",
  "historical_comparison": "forecast compared with historical baseline",
  "trend_analysis": "clear trend explanation",
  "peak_analysis": "peak timing and meaning",
  "minimum_load_analysis": "minimum load timing and meaning",
  "key_risks": [
    "risk 1",
    "risk 2"
  ],
  "recommended_actions": [
    "action 1",
    "action 2",
    "action 3"
  ]
}}

Do not use Markdown.
Do not add text before or after the JSON.

Data:
{data}
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        analysis_json = json.loads(response.text)

        return analysis_json

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Gemini returned an invalid JSON response."
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI analysis failed: {str(e)}"
        )


@router.get("/executive-analysis")
def executive_analysis(hours: int = 168):

    if hours < 1 or hours > 8760:
        raise HTTPException(
            status_code=400,
            detail="hours must be between 1 and 8760."
        )

    analysis = generate_executive_analysis(hours)

    return {
        "status": "success",
        "forecast_hours": hours,
        "executive_analysis": analysis
    }