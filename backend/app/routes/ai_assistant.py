import os
import json

from dotenv import load_dotenv
from google import genai
from fastapi import APIRouter, HTTPException

from app.routes.recommendations import (
    generate_recommendations,
    RecommendationRequest,
)

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Assistant"],
)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY was not found in .env")

client = genai.Client(api_key=GEMINI_API_KEY)


def get_recommendation_data(hours: int = 168):
    request = RecommendationRequest(hours=hours)
    return generate_recommendations(request)


def build_fallback_analysis(data):
    summary = data["summary"]
    recommendations = data["recommendations"]

    high_risk_recommendations = [
        item
        for item in recommendations
        if item.get("severity") == "high"
    ]

    key_risks = []

    for item in high_risk_recommendations:
        key_risks.append(item["reason"])

    medium_risks = [
        item
        for item in recommendations
        if item.get("severity") == "medium"
    ]

    for item in medium_risks:
        if len(key_risks) >= 2:
            break

        key_risks.append(item["reason"])

    if not key_risks:
        key_risks = [
            "No major operational risk was identified from the current forecast."
        ]

    recommended_actions = [
        item["action"]
        for item in recommendations[:3]
    ]

    forecast_average = summary["forecast_average_mw"]
    historical_average = summary["historical_average_mw"]
    difference_percent = summary["difference_percent"]
    trend = summary["trend"]
    peak_datetime = summary["peak_datetime"]
    peak_forecast = summary["peak_forecast_mw"]
    minimum_datetime = summary["minimum_datetime"]
    minimum_forecast = summary["minimum_forecast_mw"]

    executive_summary = (
        f"Across the {data['forecast_hours']} forecast hours, "
        f"average demand is projected at {forecast_average:.2f} MW "
        f"with a {trend} trend. "
        f"The forecast average differs from the historical average "
        f"by {difference_percent:.2f}%. "
        f"Operational attention should focus on the highest-priority "
        f"recommendations identified by the analytical engine."
    )

    historical_comparison = (
        f"The forecast average demand of {forecast_average:.2f} MW "
        f"represents a {difference_percent:.2f}% difference compared "
        f"with the historical average of {historical_average:.2f} MW."
    )

    trend_analysis = (
        f"The forecast indicates a {trend} demand trend across "
        f"the selected {data['forecast_hours']}-hour horizon."
    )

    peak_analysis = (
        f"Peak demand is forecast at {peak_forecast:.2f} MW "
        f"on {peak_datetime}. Operational readiness should be "
        f"maintained around this peak window."
    )

    minimum_load_analysis = (
        f"Minimum demand is forecast at {minimum_forecast:.2f} MW "
        f"on {minimum_datetime}. This period should be reviewed "
        f"for low-demand operational opportunities or constraints."
    )

    return {
        "executive_summary": executive_summary,
        "historical_comparison": historical_comparison,
        "trend_analysis": trend_analysis,
        "peak_analysis": peak_analysis,
        "minimum_load_analysis": minimum_load_analysis,
        "key_risks": key_risks,
        "recommended_actions": recommended_actions,
    }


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
            contents=prompt,
        )

        analysis_json = json.loads(response.text)

        return {
            "source": "gemini",
            "analysis": analysis_json,
        }

    except json.JSONDecodeError:
        fallback = build_fallback_analysis(data)

        return {
            "source": "fallback",
            "warning": (
                "Gemini returned an invalid response. "
                "Showing deterministic executive analysis instead."
            ),
            "analysis": fallback,
        }

    except Exception as e:
        error_text = str(e)

        fallback = build_fallback_analysis(data)

        if (
            "429" in error_text
            or "RESOURCE_EXHAUSTED" in error_text
            or "quota" in error_text.lower()
        ):
            return {
                "source": "fallback",
                "warning": (
                    "AI quota temporarily exceeded. "
                    "Showing deterministic executive analysis instead."
                ),
                "analysis": fallback,
            }

        return {
            "source": "fallback",
            "warning": (
                "AI service is temporarily unavailable. "
                "Showing deterministic executive analysis instead."
            ),
            "analysis": fallback,
        }


@router.get("/executive-analysis")
def executive_analysis(hours: int = 168):
    if hours < 1 or hours > 8760:
        raise HTTPException(
            status_code=400,
            detail="hours must be between 1 and 8760.",
        )

    result = generate_executive_analysis(hours)

    return {
        "status": "success",
        "forecast_hours": hours,
        "ai_source": result["source"],
        "warning": result.get("warning"),
        "executive_analysis": result["analysis"],
    }