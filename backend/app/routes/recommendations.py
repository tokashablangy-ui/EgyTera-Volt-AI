from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

import pandas as pd

from app.routes.forecast import run_recursive_forecast
from app.routes.insights import (
    calculate_baseline_comparison,
    get_severity,
)


router = APIRouter(
    prefix="/api/recommendations",
    tags=["Recommendations"]
)


# =========================================================
# Request Model
# =========================================================

class RecommendationRequest(BaseModel):

    hours: int = Field(
        default=168,
        ge=1,
        le=8760,
        description="Forecast horizon in hours"
    )


# =========================================================
# Priority Helper
# =========================================================

def priority_from_severity(severity: str):

    mapping = {
        "normal": "low",
        "low": "low",
        "medium": "medium",
        "high": "high"
    }

    return mapping.get(
        severity,
        "medium"
    )


# =========================================================
# Recommendation Builder
# =========================================================

def make_recommendation(
    title,
    action,
    reason,
    evidence,
    severity,
    category
):

    return {
        "title": title,
        "category": category,
        "priority": priority_from_severity(
            severity
        ),
        "severity": severity,
        "action": action,
        "reason": reason,
        "evidence": evidence
    }


# =========================================================
# Main Recommendation Endpoint
# =========================================================

@router.post("/generate")
def generate_recommendations(
    request: RecommendationRequest
):

    # -----------------------------------------------------
    # 1. Generate forecast
    # -----------------------------------------------------

    forecast_df = run_recursive_forecast(
        request.hours
    )


    if forecast_df.empty:

        raise HTTPException(
            status_code=500,
            detail="No forecast data generated."
        )


    # -----------------------------------------------------
    # 2. Historical comparison
    # -----------------------------------------------------

    comparison_df = (
        calculate_baseline_comparison(
            forecast_df
        )
    )


    # =====================================================
    # Overall
    # =====================================================

    forecast_average = float(
        comparison_df[
            "forecast_load_mw"
        ].mean()
    )

    historical_average = float(
        comparison_df[
            "historical_baseline_mw"
        ].mean()
    )


    difference_mw = (
        forecast_average
        - historical_average
    )


    difference_percent = (
        (
            difference_mw
            / historical_average
        )
        * 100
        if historical_average != 0
        else 0.0
    )


    overall_severity = get_severity(
        difference_percent
    )


    # =====================================================
    # Peak
    # =====================================================

    peak_index = (
        comparison_df[
            "forecast_load_mw"
        ].idxmax()
    )

    peak_row = comparison_df.loc[
        peak_index
    ]


    peak_forecast = float(
        peak_row[
            "forecast_load_mw"
        ]
    )

    peak_historical = float(
        peak_row[
            "historical_baseline_mw"
        ]
    )

    peak_difference_percent = float(
        peak_row[
            "difference_percent"
        ]
    )

    peak_severity = get_severity(
        peak_difference_percent
    )


    # =====================================================
    # Minimum
    # =====================================================

    min_index = (
        comparison_df[
            "forecast_load_mw"
        ].idxmin()
    )

    min_row = comparison_df.loc[
        min_index
    ]


    min_forecast = float(
        min_row[
            "forecast_load_mw"
        ]
    )

    min_historical = float(
        min_row[
            "historical_baseline_mw"
        ]
    )

    min_difference_percent = float(
        min_row[
            "difference_percent"
        ]
    )

    min_severity = get_severity(
        min_difference_percent
    )


    # =====================================================
    # Trend
    # =====================================================

    window = min(
        24,
        len(comparison_df)
    )


    first_avg = float(
        comparison_df[
            "forecast_load_mw"
        ]
        .iloc[:window]
        .mean()
    )


    last_avg = float(
        comparison_df[
            "forecast_load_mw"
        ]
        .iloc[-window:]
        .mean()
    )


    trend_percent = (
        (
            last_avg
            - first_avg
        )
        / first_avg
        * 100
        if first_avg != 0
        else 0.0
    )


    if trend_percent > 2:
        trend_direction = "increasing"

    elif trend_percent < -2:
        trend_direction = "decreasing"

    else:
        trend_direction = "stable"


    # =====================================================
    # Abnormal Hours
    # =====================================================

    comparison_df[
        "absolute_difference_percent"
    ] = (
        comparison_df[
            "difference_percent"
        ].abs()
    )


    abnormal_5 = comparison_df[
        comparison_df[
            "absolute_difference_percent"
        ] >= 5
    ]


    abnormal_10 = comparison_df[
        comparison_df[
            "absolute_difference_percent"
        ] >= 10
    ]


    abnormal_share = (
        len(abnormal_5)
        / len(comparison_df)
        * 100
    )


    # =====================================================
    # Recommendation Rules
    # =====================================================

    recommendations = []


    # -----------------------------------------------------
    # Overall Load Recommendation
    # -----------------------------------------------------

    if difference_percent >= 5:

        recommendations.append(
            make_recommendation(
                title=(
                    "Prepare for elevated "
                    "electricity demand"
                ),

                action=(
                    "Review available generation "
                    "and reserve capacity and ensure "
                    "sufficient operational margin "
                    "for the forecast period."
                ),

                reason=(
                    "Average forecast load is "
                    "materially above the historical "
                    "baseline."
                ),

                evidence={
                    "forecast_average_mw":
                        round(
                            forecast_average,
                            2
                        ),

                    "historical_average_mw":
                        round(
                            historical_average,
                            2
                        ),

                    "difference_percent":
                        round(
                            difference_percent,
                            2
                        )
                },

                severity=
                    overall_severity,

                category=
                    "capacity_planning"
            )
        )


    elif difference_percent <= -5:

        recommendations.append(
            make_recommendation(
                title=(
                    "Review operating levels "
                    "for lower demand"
                ),

                action=(
                    "Consider reducing unnecessary "
                    "operating reserve or rescheduling "
                    "flexible activities where "
                    "operationally appropriate."
                ),

                reason=(
                    "Average forecast demand is "
                    "materially below its historical "
                    "baseline."
                ),

                evidence={
                    "forecast_average_mw":
                        round(
                            forecast_average,
                            2
                        ),

                    "historical_average_mw":
                        round(
                            historical_average,
                            2
                        ),

                    "difference_percent":
                        round(
                            difference_percent,
                            2
                        )
                },

                severity=
                    overall_severity,

                category=
                    "operations"
            )
        )


    else:

        recommendations.append(
            make_recommendation(
                title=(
                    "Maintain normal operating plan"
                ),

                action=(
                    "Continue standard monitoring "
                    "because average demand remains "
                    "close to the historical range."
                ),

                reason=(
                    "Overall expected demand does "
                    "not show a material deviation "
                    "from historical conditions."
                ),

                evidence={
                    "forecast_average_mw":
                        round(
                            forecast_average,
                            2
                        ),

                    "historical_average_mw":
                        round(
                            historical_average,
                            2
                        ),

                    "difference_percent":
                        round(
                            difference_percent,
                            2
                        )
                },

                severity=
                    "normal",

                category=
                    "monitoring"
            )
        )


    # -----------------------------------------------------
    # Peak Recommendation
    # -----------------------------------------------------

    if peak_difference_percent >= 5:

        recommendations.append(
            make_recommendation(
                title=(
                    "Prepare for above-normal peak"
                ),

                action=(
                    "Increase operational readiness "
                    "around the predicted peak window "
                    "and verify reserve capacity."
                ),

                reason=(
                    "The predicted peak is above "
                    "the historical baseline for "
                    "the same period."
                ),

                evidence={
                    "datetime":
                        peak_row[
                            "datetime"
                        ].isoformat(),

                    "forecast_peak_mw":
                        round(
                            peak_forecast,
                            2
                        ),

                    "historical_baseline_mw":
                        round(
                            peak_historical,
                            2
                        ),

                    "difference_percent":
                        round(
                            peak_difference_percent,
                            2
                        )
                },

                severity=
                    peak_severity,

                category=
                    "peak_management"
            )
        )


    else:

        recommendations.append(
            make_recommendation(
                title=(
                    "Monitor the predicted peak window"
                ),

                action=(
                    "Maintain normal peak-period "
                    "monitoring and operational "
                    "readiness."
                ),

                reason=(
                    "The forecast peak is close to "
                    "the historical peak baseline."
                ),

                evidence={
                    "datetime":
                        peak_row[
                            "datetime"
                        ].isoformat(),

                    "forecast_peak_mw":
                        round(
                            peak_forecast,
                            2
                        ),

                    "historical_baseline_mw":
                        round(
                            peak_historical,
                            2
                        ),

                    "difference_percent":
                        round(
                            peak_difference_percent,
                            2
                        )
                },

                severity=
                    peak_severity,

                category=
                    "peak_management"
            )
        )


    # -----------------------------------------------------
    # Minimum Recommendation
    # -----------------------------------------------------

    if min_difference_percent <= -5:

        recommendations.append(
            make_recommendation(
                title=(
                    "Prepare for unusually low demand"
                ),

                action=(
                    "Review minimum generation "
                    "requirements and consider "
                    "scheduling flexible maintenance "
                    "or low-priority operational work "
                    "during the low-demand window."
                ),

                reason=(
                    "The predicted minimum is "
                    "significantly below the "
                    "historical baseline."
                ),

                evidence={
                    "datetime":
                        min_row[
                            "datetime"
                        ].isoformat(),

                    "forecast_minimum_mw":
                        round(
                            min_forecast,
                            2
                        ),

                    "historical_baseline_mw":
                        round(
                            min_historical,
                            2
                        ),

                    "difference_percent":
                        round(
                            min_difference_percent,
                            2
                        )
                },

                severity=
                    min_severity,

                category=
                    "low_demand_management"
            )
        )


    # -----------------------------------------------------
    # Trend Recommendation
    # -----------------------------------------------------

    if trend_direction == "increasing":

        recommendations.append(
            make_recommendation(
                title=(
                    "Plan for rising demand"
                ),

                action=(
                    "Monitor the upward trajectory "
                    "and progressively increase "
                    "operational readiness if the "
                    "trend continues."
                ),

                reason=(
                    "The forecast indicates an "
                    "increasing demand trend."
                ),

                evidence={
                    "first_period_average_mw":
                        round(
                            first_avg,
                            2
                        ),

                    "last_period_average_mw":
                        round(
                            last_avg,
                            2
                        ),

                    "change_percent":
                        round(
                            trend_percent,
                            2
                        )
                },

                severity=
                    get_severity(
                        trend_percent
                    ),

                category=
                    "trend_management"
            )
        )


    elif trend_direction == "decreasing":

        recommendations.append(
            make_recommendation(
                title=(
                    "Adjust planning for "
                    "declining demand"
                ),

                action=(
                    "Review resource allocation "
                    "and avoid unnecessary excess "
                    "operating capacity during the "
                    "forecast decline."
                ),

                reason=(
                    "The forecast shows a "
                    "decreasing demand trend."
                ),

                evidence={
                    "first_period_average_mw":
                        round(
                            first_avg,
                            2
                        ),

                    "last_period_average_mw":
                        round(
                            last_avg,
                            2
                        ),

                    "change_percent":
                        round(
                            trend_percent,
                            2
                        )
                },

                severity=
                    get_severity(
                        trend_percent
                    ),

                category=
                    "trend_management"
            )
        )


    # -----------------------------------------------------
    # Abnormal Pattern Recommendation
    # -----------------------------------------------------

    if len(abnormal_10) > 0:

        recommendations.append(
            make_recommendation(
                title=(
                    "Investigate major demand "
                    "deviations"
                ),

                action=(
                    "Review the hours with deviations "
                    "above 10% and verify whether they "
                    "reflect expected operational "
                    "conditions or require additional "
                    "attention."
                ),

                reason=(
                    "One or more forecast hours "
                    "show strong deviation from "
                    "historical behavior."
                ),

                evidence={
                    "hours_above_5_percent":
                        int(
                            len(abnormal_5)
                        ),

                    "hours_above_10_percent":
                        int(
                            len(abnormal_10)
                        ),

                    "share_of_forecast_hours_percent":
                        round(
                            abnormal_share,
                            2
                        ),

                    "maximum_deviation_percent":
                        round(
                            float(
                                comparison_df[
                                    "absolute_difference_percent"
                                ].max()
                            ),
                            2
                        )
                },

                severity=
                    "high",

                category=
                    "anomaly_monitoring"
            )
        )


    elif len(abnormal_5) > 0:

        recommendations.append(
            make_recommendation(
                title=(
                    "Monitor moderate demand "
                    "deviations"
                ),

                action=(
                    "Track the identified abnormal "
                    "hours more closely and compare "
                    "them with real-time demand when "
                    "the period begins."
                ),

                reason=(
                    "Several hours differ from "
                    "historical behavior by at "
                    "least 5%."
                ),

                evidence={
                    "hours_above_5_percent":
                        int(
                            len(abnormal_5)
                        ),

                    "hours_above_10_percent":
                        int(
                            len(abnormal_10)
                        ),

                    "share_of_forecast_hours_percent":
                        round(
                            abnormal_share,
                            2
                        )
                },

                severity=
                    "medium",

                category=
                    "anomaly_monitoring"
            )
        )


    # =====================================================
    # Sort recommendations by priority
    # =====================================================

    priority_order = {
        "high": 3,
        "medium": 2,
        "low": 1
    }


    recommendations = sorted(
        recommendations,
        key=lambda item:
            priority_order.get(
                item["priority"],
                0
            ),
        reverse=True
    )


    # =====================================================
    # Response
    # =====================================================

    return {

        "status":
            "success",

        "forecast_hours":
            request.hours,

        "summary": {

            "forecast_average_mw":
                round(
                    forecast_average,
                    2
                ),

            "historical_average_mw":
                round(
                    historical_average,
                    2
                ),

            "difference_percent":
                round(
                    difference_percent,
                    2
                ),

            "trend":
                trend_direction,

            "peak_datetime":
                peak_row[
                    "datetime"
                ].isoformat(),

            "peak_forecast_mw":
                round(
                    peak_forecast,
                    2
                ),

            "minimum_datetime":
                min_row[
                    "datetime"
                ].isoformat(),

            "minimum_forecast_mw":
                round(
                    min_forecast,
                    2
                )
        },

        "recommendation_count":
            len(
                recommendations
            ),

        "recommendations":
            recommendations,

        "note": (
            "Recommendations are generated "
            "from forecast and historical "
            "comparison rules. They are "
            "decision-support outputs, not "
            "automatic control commands."
        )
    }