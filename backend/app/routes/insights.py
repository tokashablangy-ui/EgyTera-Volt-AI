from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from pathlib import Path

import pandas as pd
import numpy as np

from app.routes.forecast import run_recursive_forecast


router = APIRouter(
    prefix="/api/insights",
    tags=["Insights"]
)


# =========================================================
# Paths
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = (
    BASE_DIR
    / "data"
    / "pjme_eda_processed.csv"
)


# =========================================================
# Historical Data
# =========================================================

historical_df = pd.read_csv(DATA_PATH)

historical_df["Datetime"] = pd.to_datetime(
    historical_df["Datetime"]
)

historical_df = (
    historical_df
    .sort_values("Datetime")
    .drop_duplicates(subset=["Datetime"])
    .reset_index(drop=True)
)


historical_df["DayOfWeekNum"] = (
    historical_df["Datetime"]
    .dt.dayofweek
)


# =========================================================
# Request
# =========================================================

class InsightRequest(BaseModel):

    hours: int = Field(
        default=168,
        ge=1,
        le=8760,
        description=(
            "Forecast horizon in hours. "
            "168 = 7 days."
        )
    )


# =========================================================
# Historical Baseline
# =========================================================

def historical_baseline_for_timestamp(
    target_datetime
):

    month = target_datetime.month
    day = target_datetime.day
    hour = target_datetime.hour
    dow = target_datetime.dayofweek


    # -----------------------------------------------------
    # Level 1:
    # Same month + same day + same hour
    # across previous years.
    # -----------------------------------------------------

    exact = historical_df[
        (historical_df["Month"] == month)
        & (historical_df["Day"] == day)
        & (historical_df["Hour"] == hour)
        & (
            historical_df["Datetime"]
            < target_datetime
        )
    ]


    if len(exact) >= 3:

        return {
            "baseline_mw":
                float(
                    exact["PJME_MW"].mean()
                ),

            "baseline_method":
                "same_month_day_hour",

            "historical_samples":
                int(len(exact))
        }


    # -----------------------------------------------------
    # Level 2:
    # Same month + weekday + hour
    # -----------------------------------------------------

    weekday_match = historical_df[
        (historical_df["Month"] == month)
        & (
            historical_df[
                "DayOfWeekNum"
            ] == dow
        )
        & (historical_df["Hour"] == hour)
        & (
            historical_df["Datetime"]
            < target_datetime
        )
    ]


    if len(weekday_match) >= 3:

        return {
            "baseline_mw":
                float(
                    weekday_match[
                        "PJME_MW"
                    ].mean()
                ),

            "baseline_method":
                "same_month_weekday_hour",

            "historical_samples":
                int(
                    len(weekday_match)
                )
        }


    # -----------------------------------------------------
    # Level 3 fallback:
    # Same month + hour
    # -----------------------------------------------------

    fallback = historical_df[
        (historical_df["Month"] == month)
        & (historical_df["Hour"] == hour)
        & (
            historical_df["Datetime"]
            < target_datetime
        )
    ]


    if fallback.empty:

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to calculate "
                "historical baseline."
            )
        )


    return {
        "baseline_mw":
            float(
                fallback[
                    "PJME_MW"
                ].mean()
            ),

        "baseline_method":
            "same_month_hour",

        "historical_samples":
            int(len(fallback))
    }


# =========================================================
# Direction Helper
# =========================================================

def direction_from_difference(
    percentage
):

    if percentage > 1:
        return "increase"

    if percentage < -1:
        return "decrease"

    return "stable"


# =========================================================
# Human-Friendly Insight
# =========================================================

def build_comparison_text(
    forecast_value,
    historical_value,
    difference_percent
):

    if difference_percent > 0:

        return (
            f"Expected load is "
            f"{forecast_value:,.2f} MW, "
            f"which is "
            f"{abs(difference_percent):.2f}% "
            f"above the historical baseline "
            f"of {historical_value:,.2f} MW."
        )

    elif difference_percent < 0:

        return (
            f"Expected load is "
            f"{forecast_value:,.2f} MW, "
            f"which is "
            f"{abs(difference_percent):.2f}% "
            f"below the historical baseline "
            f"of {historical_value:,.2f} MW."
        )

    else:

        return (
            f"Expected load is "
            f"{forecast_value:,.2f} MW, "
            f"approximately equal to the "
            f"historical baseline of "
            f"{historical_value:,.2f} MW."
        )


# =========================================================
# Baseline Comparison Engine
# =========================================================

def calculate_baseline_comparison(
    forecast_df
):

    comparison_rows = []


    for _, row in forecast_df.iterrows():

        timestamp = row["datetime"]

        forecast_value = float(
            row["predicted_load_mw"]
        )


        baseline_info = (
            historical_baseline_for_timestamp(
                timestamp
            )
        )


        historical_value = (
            baseline_info[
                "baseline_mw"
            ]
        )


        difference_mw = (
            forecast_value
            - historical_value
        )


        if historical_value != 0:

            difference_percent = (
                difference_mw
                / historical_value
                * 100
            )

        else:

            difference_percent = 0.0


        comparison_rows.append(
            {
                "datetime":
                    timestamp,

                "forecast_load_mw":
                    forecast_value,

                "historical_baseline_mw":
                    historical_value,

                "difference_mw":
                    difference_mw,

                "difference_percent":
                    difference_percent,

                "direction":
                    direction_from_difference(
                        difference_percent
                    ),

                "baseline_method":
                    baseline_info[
                        "baseline_method"
                    ],

                "historical_samples":
                    baseline_info[
                        "historical_samples"
                    ]
            }
        )


    return pd.DataFrame(
        comparison_rows
    )


# =========================================================
# Main Endpoint
# =========================================================

@router.post("/historical-comparison")
def historical_comparison(
    request: InsightRequest
):

    # -----------------------------------------------------
    # Generate Future Forecast
    # -----------------------------------------------------

    forecast_df = (
        run_recursive_forecast(
            request.hours
        )
    )


    if forecast_df.empty:

        raise HTTPException(
            status_code=500,
            detail="No forecast data generated."
        )


    # -----------------------------------------------------
    # Historical Comparison
    # -----------------------------------------------------

    comparison_df = (
        calculate_baseline_comparison(
            forecast_df
        )
    )


    # =====================================================
    # Overall Average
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


    average_difference_mw = (
        forecast_average
        - historical_average
    )


    average_difference_percent = (
        average_difference_mw
        / historical_average
        * 100
    )


    # =====================================================
    # Forecast Peak
    # =====================================================

    peak_index = (
        comparison_df[
            "forecast_load_mw"
        ].idxmax()
    )


    peak = comparison_df.loc[
        peak_index
    ]


    # =====================================================
    # Forecast Minimum
    # =====================================================

    minimum_index = (
        comparison_df[
            "forecast_load_mw"
        ].idxmin()
    )


    minimum = comparison_df.loc[
        minimum_index
    ]


    # =====================================================
    # Overall Comparison
    # =====================================================

    overall = {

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

        "difference_mw":
            round(
                average_difference_mw,
                2
            ),

        "difference_percent":
            round(
                average_difference_percent,
                2
            ),

        "direction":
            direction_from_difference(
                average_difference_percent
            ),

        "insight":
            build_comparison_text(
                forecast_average,
                historical_average,
                average_difference_percent
            )
    }


    # =====================================================
    # Peak Comparison
    # =====================================================

    peak_comparison = {

        "datetime":
            peak[
                "datetime"
            ].isoformat(),

        "forecast_peak_mw":
            round(
                float(
                    peak[
                        "forecast_load_mw"
                    ]
                ),
                2
            ),

        "historical_baseline_mw":
            round(
                float(
                    peak[
                        "historical_baseline_mw"
                    ]
                ),
                2
            ),

        "difference_mw":
            round(
                float(
                    peak[
                        "difference_mw"
                    ]
                ),
                2
            ),

        "difference_percent":
            round(
                float(
                    peak[
                        "difference_percent"
                    ]
                ),
                2
            ),

        "direction":
            peak[
                "direction"
            ],

        "insight":
            build_comparison_text(
                float(
                    peak[
                        "forecast_load_mw"
                    ]
                ),

                float(
                    peak[
                        "historical_baseline_mw"
                    ]
                ),

                float(
                    peak[
                        "difference_percent"
                    ]
                )
            )
    }


    # =====================================================
    # Minimum Comparison
    # =====================================================

    minimum_comparison = {

        "datetime":
            minimum[
                "datetime"
            ].isoformat(),

        "forecast_minimum_mw":
            round(
                float(
                    minimum[
                        "forecast_load_mw"
                    ]
                ),
                2
            ),

        "historical_baseline_mw":
            round(
                float(
                    minimum[
                        "historical_baseline_mw"
                    ]
                ),
                2
            ),

        "difference_mw":
            round(
                float(
                    minimum[
                        "difference_mw"
                    ]
                ),
                2
            ),

        "difference_percent":
            round(
                float(
                    minimum[
                        "difference_percent"
                    ]
                ),
                2
            ),

        "direction":
            minimum[
                "direction"
            ],

        "insight":
            build_comparison_text(
                float(
                    minimum[
                        "forecast_load_mw"
                    ]
                ),

                float(
                    minimum[
                        "historical_baseline_mw"
                    ]
                ),

                float(
                    minimum[
                        "difference_percent"
                    ]
                )
            )
    }


    # =====================================================
    # Hour-by-Hour Comparison
    # =====================================================

    hourly_comparison = []


    for _, row in (
        comparison_df.iterrows()
    ):

        hourly_comparison.append(
            {

                "datetime":
                    row[
                        "datetime"
                    ].isoformat(),

                "forecast_load_mw":
                    round(
                        float(
                            row[
                                "forecast_load_mw"
                            ]
                        ),
                        2
                    ),

                "historical_baseline_mw":
                    round(
                        float(
                            row[
                                "historical_baseline_mw"
                            ]
                        ),
                        2
                    ),

                "difference_mw":
                    round(
                        float(
                            row[
                                "difference_mw"
                            ]
                        ),
                        2
                    ),

                "difference_percent":
                    round(
                        float(
                            row[
                                "difference_percent"
                            ]
                        ),
                        2
                    ),

                "direction":
                    row[
                        "direction"
                    ]
            }
        )


    # =====================================================
    # Response
    # =====================================================

    return {

        "status":
            "success",

        "forecast_hours":
            request.hours,

        "comparison_type":
            "forecast_vs_historical_baseline",

        "overall":
            overall,

        "peak":
            peak_comparison,

        "minimum":
            minimum_comparison,

        "hourly_comparison":
            hourly_comparison
    }
# =========================================================
# Business / Operational Insights Helpers
# =========================================================

def get_severity(difference_percent: float):

    value = abs(difference_percent)

    if value < 3:
        return "normal"

    if value < 5:
        return "low"

    if value < 10:
        return "medium"

    return "high"


def build_operational_text(
    label,
    forecast_value,
    historical_value,
    difference_percent,
    timestamp=None
):

    if difference_percent > 0:

        comparison_text = (
            f"{abs(difference_percent):.2f}% above "
            f"the historical baseline"
        )

    elif difference_percent < 0:

        comparison_text = (
            f"{abs(difference_percent):.2f}% below "
            f"the historical baseline"
        )

    else:

        comparison_text = (
            "approximately equal to "
            "the historical baseline"
        )


    time_text = ""

    if timestamp is not None:

        time_text = (
            f" at {timestamp.isoformat()}"
        )


    return (
        f"{label}: expected load is "
        f"{forecast_value:,.2f} MW"
        f"{time_text}, compared with "
        f"{historical_value:,.2f} MW historically, "
        f"which is {comparison_text}."
    )


# =========================================================
# Business / Operational Insights Endpoint
# =========================================================

@router.post("/business")
def business_insights(
    request: InsightRequest
):

    # -----------------------------------------------------
    # 1. Generate Forecast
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
    # 2. Compare Forecast vs Historical Baseline
    # -----------------------------------------------------

    comparison_df = (
        calculate_baseline_comparison(
            forecast_df
        )
    )


    # =====================================================
    # Overall Forecast vs Historical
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


    overall_difference_mw = (
        forecast_average
        - historical_average
    )


    overall_difference_percent = (
        overall_difference_mw
        / historical_average
        * 100
        if historical_average != 0
        else 0.0
    )


    # =====================================================
    # Trend Calculation
    # =====================================================

    forecast_values = (
        comparison_df[
            "forecast_load_mw"
        ]
        .astype(float)
        .values
    )


    x = np.arange(
        len(forecast_values)
    )


    if len(forecast_values) > 1:

        slope = float(
            np.polyfit(
                x,
                forecast_values,
                1
            )[0]
        )

    else:

        slope = 0.0


    trend_window = min(
        24,
        len(comparison_df)
    )


    first_period_average = float(
        comparison_df[
            "forecast_load_mw"
        ]
        .iloc[:trend_window]
        .mean()
    )


    last_period_average = float(
        comparison_df[
            "forecast_load_mw"
        ]
        .iloc[-trend_window:]
        .mean()
    )


    if first_period_average != 0:

        trend_change_percent = (
            (
                last_period_average
                - first_period_average
            )
            / first_period_average
            * 100
        )

    else:

        trend_change_percent = 0.0


    if trend_change_percent > 2:

        trend_direction = "increasing"

    elif trend_change_percent < -2:

        trend_direction = "decreasing"

    else:

        trend_direction = "stable"


    # =====================================================
    # Peak Forecast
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


    # =====================================================
    # Minimum Forecast
    # =====================================================

    minimum_index = (
        comparison_df[
            "forecast_load_mw"
        ].idxmin()
    )

    minimum_row = comparison_df.loc[
        minimum_index
    ]


    minimum_forecast = float(
        minimum_row[
            "forecast_load_mw"
        ]
    )

    minimum_historical = float(
        minimum_row[
            "historical_baseline_mw"
        ]
    )

    minimum_difference_percent = float(
        minimum_row[
            "difference_percent"
        ]
    )


    # =====================================================
    # Largest Positive Historical Deviation
    # =====================================================

    positive_index = (
        comparison_df[
            "difference_percent"
        ].idxmax()
    )

    positive_row = comparison_df.loc[
        positive_index
    ]


    # =====================================================
    # Largest Negative Historical Deviation
    # =====================================================

    negative_index = (
        comparison_df[
            "difference_percent"
        ].idxmin()
    )

    negative_row = comparison_df.loc[
        negative_index
    ]


    # =====================================================
    # Abnormal Pattern Detection
    # =====================================================

    comparison_df[
        "absolute_difference_percent"
    ] = (
        comparison_df[
            "difference_percent"
        ].abs()
    )


    abnormal_df = comparison_df[
        comparison_df[
            "absolute_difference_percent"
        ] >= 5
    ].copy()


    high_abnormal_df = comparison_df[
        comparison_df[
            "absolute_difference_percent"
        ] >= 10
    ].copy()


    abnormal_percentage = (
        len(abnormal_df)
        / len(comparison_df)
        * 100
    )


    # =====================================================
    # Highest Forecast Hours
    # =====================================================

    top_peak_rows = (
        comparison_df
        .sort_values(
            "forecast_load_mw",
            ascending=False
        )
        .head(5)
    )


    top_peak_hours = []


    for _, row in (
        top_peak_rows.iterrows()
    ):

        top_peak_hours.append(
            {
                "datetime":
                    row[
                        "datetime"
                    ].isoformat(),

                "forecast_load_mw":
                    round(
                        float(
                            row[
                                "forecast_load_mw"
                            ]
                        ),
                        2
                    ),

                "historical_baseline_mw":
                    round(
                        float(
                            row[
                                "historical_baseline_mw"
                            ]
                        ),
                        2
                    ),

                "difference_percent":
                    round(
                        float(
                            row[
                                "difference_percent"
                            ]
                        ),
                        2
                    ),

                "direction":
                    row[
                        "direction"
                    ],

                "severity":
                    get_severity(
                        float(
                            row[
                                "difference_percent"
                            ]
                        )
                    )
            }
        )


    # =====================================================
    # Largest Deviations
    # =====================================================

    deviation_rows = (
        comparison_df
        .sort_values(
            "absolute_difference_percent",
            ascending=False
        )
        .head(5)
    )


    largest_deviations = []


    for _, row in (
        deviation_rows.iterrows()
    ):

        largest_deviations.append(
            {
                "datetime":
                    row[
                        "datetime"
                    ].isoformat(),

                "forecast_load_mw":
                    round(
                        float(
                            row[
                                "forecast_load_mw"
                            ]
                        ),
                        2
                    ),

                "historical_baseline_mw":
                    round(
                        float(
                            row[
                                "historical_baseline_mw"
                            ]
                        ),
                        2
                    ),

                "difference_mw":
                    round(
                        float(
                            row[
                                "difference_mw"
                            ]
                        ),
                        2
                    ),

                "difference_percent":
                    round(
                        float(
                            row[
                                "difference_percent"
                            ]
                        ),
                        2
                    ),

                "direction":
                    row[
                        "direction"
                    ],

                "severity":
                    get_severity(
                        float(
                            row[
                                "difference_percent"
                            ]
                        )
                    )
            }
        )


    # =====================================================
    # Overall Operational Severity
    # =====================================================

    max_absolute_deviation = float(
        comparison_df[
            "absolute_difference_percent"
        ].max()
    )


    overall_severity = (
        get_severity(
            max_absolute_deviation
        )
    )


    # =====================================================
    # Structured Business Insights
    # =====================================================

    business_messages = []


    business_messages.append(
        build_operational_text(
            label="Forecast average",

            forecast_value=
                forecast_average,

            historical_value=
                historical_average,

            difference_percent=
                overall_difference_percent
        )
    )


    business_messages.append(
        build_operational_text(
            label="Forecast peak",

            forecast_value=
                peak_forecast,

            historical_value=
                peak_historical,

            difference_percent=
                peak_difference_percent,

            timestamp=
                peak_row[
                    "datetime"
                ]
        )
    )


    business_messages.append(
        build_operational_text(
            label="Forecast minimum",

            forecast_value=
                minimum_forecast,

            historical_value=
                minimum_historical,

            difference_percent=
                minimum_difference_percent,

            timestamp=
                minimum_row[
                    "datetime"
                ]
        )
    )


    # =====================================================
    # Response
    # =====================================================

    return {

        "status":
            "success",

        "forecast_hours":
            request.hours,

        "forecast_period": {

            "start":
                comparison_df[
                    "datetime"
                ]
                .iloc[0]
                .isoformat(),

            "end":
                comparison_df[
                    "datetime"
                ]
                .iloc[-1]
                .isoformat()
        },


        # -------------------------------------------------
        # Overall expected value + historical comparison
        # -------------------------------------------------

        "overall_load": {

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

            "difference_mw":
                round(
                    overall_difference_mw,
                    2
                ),

            "difference_percent":
                round(
                    overall_difference_percent,
                    2
                ),

            "direction":
                direction_from_difference(
                    overall_difference_percent
                ),

            "severity":
                get_severity(
                    overall_difference_percent
                )
        },


        # -------------------------------------------------
        # Trend
        # -------------------------------------------------

        "trend": {

            "direction":
                trend_direction,

            "first_period_average_mw":
                round(
                    first_period_average,
                    2
                ),

            "last_period_average_mw":
                round(
                    last_period_average,
                    2
                ),

            "change_percent":
                round(
                    trend_change_percent,
                    2
                ),

            "slope_mw_per_hour":
                round(
                    slope,
                    2
                )
        },


        # -------------------------------------------------
        # Peak
        # -------------------------------------------------

        "peak": {

            "datetime":
                peak_row[
                    "datetime"
                ].isoformat(),

            "forecast_load_mw":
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
                ),

            "direction":
                peak_row[
                    "direction"
                ],

            "severity":
                get_severity(
                    peak_difference_percent
                )
        },


        # -------------------------------------------------
        # Minimum
        # -------------------------------------------------

        "minimum": {

            "datetime":
                minimum_row[
                    "datetime"
                ].isoformat(),

            "forecast_load_mw":
                round(
                    minimum_forecast,
                    2
                ),

            "historical_baseline_mw":
                round(
                    minimum_historical,
                    2
                ),

            "difference_percent":
                round(
                    minimum_difference_percent,
                    2
                ),

            "direction":
                minimum_row[
                    "direction"
                ],

            "severity":
                get_severity(
                    minimum_difference_percent
                )
        },


        # -------------------------------------------------
        # Strongest Historical Deviations
        # -------------------------------------------------

        "largest_positive_deviation": {

            "datetime":
                positive_row[
                    "datetime"
                ].isoformat(),

            "forecast_load_mw":
                round(
                    float(
                        positive_row[
                            "forecast_load_mw"
                        ]
                    ),
                    2
                ),

            "historical_baseline_mw":
                round(
                    float(
                        positive_row[
                            "historical_baseline_mw"
                        ]
                    ),
                    2
                ),

            "difference_percent":
                round(
                    float(
                        positive_row[
                            "difference_percent"
                        ]
                    ),
                    2
                ),

            "severity":
                get_severity(
                    float(
                        positive_row[
                            "difference_percent"
                        ]
                    )
                )
        },


        "largest_negative_deviation": {

            "datetime":
                negative_row[
                    "datetime"
                ].isoformat(),

            "forecast_load_mw":
                round(
                    float(
                        negative_row[
                            "forecast_load_mw"
                        ]
                    ),
                    2
                ),

            "historical_baseline_mw":
                round(
                    float(
                        negative_row[
                            "historical_baseline_mw"
                        ]
                    ),
                    2
                ),

            "difference_percent":
                round(
                    float(
                        negative_row[
                            "difference_percent"
                        ]
                    ),
                    2
                ),

            "severity":
                get_severity(
                    float(
                        negative_row[
                            "difference_percent"
                        ]
                    )
                )
        },


        # -------------------------------------------------
        # Abnormal Patterns
        # -------------------------------------------------

        "abnormal_patterns": {

            "hours_above_5_percent_deviation":
                int(
                    len(abnormal_df)
                ),

            "hours_above_10_percent_deviation":
                int(
                    len(high_abnormal_df)
                ),

            "percentage_of_forecast_hours":
                round(
                    abnormal_percentage,
                    2
                ),

            "maximum_absolute_deviation_percent":
                round(
                    max_absolute_deviation,
                    2
                ),

            "overall_severity":
                overall_severity
        },


        # -------------------------------------------------
        # Frontend / charts
        # -------------------------------------------------

        "top_peak_hours":
            top_peak_hours,

        "largest_deviations":
            largest_deviations,


        # -------------------------------------------------
        # Human-readable calculated insights
        # -------------------------------------------------

        "calculated_insights":
            business_messages
    }