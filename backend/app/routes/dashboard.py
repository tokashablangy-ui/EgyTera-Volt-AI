from fastapi import APIRouter
import pandas as pd
from pathlib import Path
router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)
BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"


@router.get("/test")
def dashboard_test():
    return {
        "message": "Dashboard route is working"
    }
@router.get("/hourly")
def get_hourly_summary():
    df = pd.read_csv(DATA_DIR / "hourly_summary.csv")

    return {
        "period": "hourly",
        "data": df.to_dict(orient="records")
    }
@router.get("/daily")
def get_daily_summary():
    df = pd.read_csv(DATA_DIR / "daily_summary.csv")

    return {
        "period": "daily",
        "data": df.to_dict(orient="records")
    }
@router.get("/monthly")
def get_monthly_summary():
    df = pd.read_csv(DATA_DIR / "monthly_summary.csv")

    return {
        "period": "monthly",
        "data": df.to_dict(orient="records")
    }
@router.get("/seasonal")
def get_seasonal_summary():
    df = pd.read_csv(DATA_DIR / "seasonal_summary.csv")

    return {
        "period": "seasonal",
        "data": df.to_dict(orient="records")
    }
@router.get("/yearly")
def get_yearly_summary():
    df = pd.read_csv(DATA_DIR / "yearly_summary.csv")

    return {
        "period": "yearly",
        "data": df.to_dict(orient="records")
    }


@router.get("/eda")
def get_eda_data():
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    return {
        "rows": len(df),
        "columns": list(df.columns),
        "data": df.head(100).to_dict(orient="records")
    }
@router.get("/overview")
def get_overview():
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    df["Datetime"] = pd.to_datetime(df["Datetime"])

    return {
        "total_records": len(df),
        "average_load_mw": round(df["PJME_MW"].mean(), 2),
        "maximum_load_mw": round(df["PJME_MW"].max(), 2),
        "minimum_load_mw": round(df["PJME_MW"].min(), 2),
        "start_date": df["Datetime"].min().isoformat(),
        "end_date": df["Datetime"].max().isoformat()
    }
@router.get("/filters")
def get_filters():
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    month_order = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ]

    day_order = [
        "Saturday", "Sunday", "Monday",
        "Tuesday", "Wednesday", "Thursday", "Friday"
    ]

    season_order = [
        "Winter", "Spring", "Summer", "Autumn"
    ]

    return {
        "years": sorted(df["Year"].dropna().unique().tolist()),

        "months": [
            month for month in month_order
            if month in df["MonthName"].dropna().unique()
        ],

        "seasons": [
            season for season in season_order
            if season in df["Season"].dropna().unique()
        ],

        "days_of_week": [
            day for day in day_order
            if day in df["DayOfWeek"].dropna().unique()
        ]
    }
@router.get("/filtered-overview")
def get_filtered_overview(
    year: int = None,
    month: str = None,
    season: str = None,
    day_of_week: str = None
):
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    df["Datetime"] = pd.to_datetime(df["Datetime"])

    if year is not None:
        df = df[df["Year"] == year]

    if month is not None:
        df = df[df["MonthName"].str.lower() == month.lower()]

    if season is not None:
        df = df[df["Season"].str.lower() == season.lower()]

    if day_of_week is not None:
        df = df[df["DayOfWeek"].str.lower() == day_of_week.lower()]

    if df.empty:
        return {
            "message": "No data found for the selected filters"
        }

    return {
        "filters_applied": {
            "year": year,
            "month": month,
            "season": season,
            "day_of_week": day_of_week
        },
        "total_records": len(df),
        "average_load_mw": round(df["PJME_MW"].mean(), 2),
        "maximum_load_mw": round(df["PJME_MW"].max(), 2),
        "minimum_load_mw": round(df["PJME_MW"].min(), 2),
        "start_date": df["Datetime"].min().isoformat(),
        "end_date": df["Datetime"].max().isoformat()
    }
@router.get("/filtered-series")
def get_filtered_series(
    year: int = None,
    month: str = None,
    season: str = None,
    day_of_week: str = None
):
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    df["Datetime"] = pd.to_datetime(df["Datetime"])

    if year is not None:
        df = df[df["Year"] == year]

    if month is not None:
        df = df[df["MonthName"].str.lower() == month.lower()]

    if season is not None:
        df = df[df["Season"].str.lower() == season.lower()]

    if day_of_week is not None:
        df = df[df["DayOfWeek"].str.lower() == day_of_week.lower()]

    if df.empty:
        return {
            "message": "No data found for the selected filters"
        }

    daily_series = (
        df.groupby(df["Datetime"].dt.date)["PJME_MW"]
        .mean()
        .reset_index()
    )

    daily_series.columns = ["date", "average_load_mw"]

    daily_series["date"] = daily_series["date"].astype(str)

    return {
        "filters_applied": {
            "year": year,
            "month": month,
            "season": season,
            "day_of_week": day_of_week
        },
        "data": daily_series.to_dict(orient="records")
    }
@router.get("/peak-hours")
def get_peak_hours(
    year: int = None,
    month: str = None,
    season: str = None,
    day_of_week: str = None
):
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    if year is not None:
        df = df[df["Year"] == year]

    if month is not None:
        df = df[df["MonthName"].str.lower() == month.lower()]

    if season is not None:
        df = df[df["Season"].str.lower() == season.lower()]

    if day_of_week is not None:
        df = df[df["DayOfWeek"].str.lower() == day_of_week.lower()]

    if df.empty:
        return {
            "message": "No data found for the selected filters"
        }

    peak_hours = (
        df.groupby("Hour")["PJME_MW"]
        .mean()
        .reset_index()
        .sort_values(by="PJME_MW", ascending=False)
    )

    peak_hours.columns = ["hour", "average_load_mw"]

    return {
        "filters_applied": {
            "year": year,
            "month": month,
            "season": season,
            "day_of_week": day_of_week
        },
        "data": peak_hours.to_dict(orient="records")
    }
@router.get("/peak-days")
def get_peak_days(
    year: int = None,
    month: str = None,
    season: str = None
):
    df = pd.read_csv(DATA_DIR / "eda_df.csv")

    if year is not None:
        df = df[df["Year"] == year]

    if month is not None:
        df = df[df["MonthName"].str.lower() == month.lower()]

    if season is not None:
        df = df[df["Season"].str.lower() == season.lower()]

    if df.empty:
        return {
            "message": "No data found for the selected filters"
        }

    peak_days = (
        df.groupby("DayOfWeek")["PJME_MW"]
        .mean()
        .reset_index()
        .sort_values(by="PJME_MW", ascending=False)
    )

    peak_days.columns = ["day_of_week", "average_load_mw"]

    return {
        "filters_applied": {
            "year": year,
            "month": month,
            "season": season
        },
        "data": peak_days.to_dict(orient="records")
    }