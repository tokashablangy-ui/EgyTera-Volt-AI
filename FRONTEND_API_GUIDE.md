# 🎨 Frontend API Guide

This document explains how the frontend should connect to the EgyTera Volt AI FastAPI backend.

---

## 🔗 Base URL

For local development:

http://127.0.0.1:8000

Swagger documentation:

http://127.0.0.1:8000/docs

OpenAPI schema:

http://127.0.0.1:8000/openapi.json

---

# 📊 Dashboard APIs

## ✅ Backend Test

### Endpoint

GET /api/dashboard/test

Used to confirm that the dashboard API is running.

---

## 🕐 Hourly Data

### Endpoint

GET /api/dashboard/hourly

Returns hourly electricity demand summary data.

Recommended frontend use:

- Hourly line charts
- Load behavior by hour
- Peak-hour visualization

---

## 📅 Daily Data

### Endpoint

GET /api/dashboard/daily

Returns daily electricity demand summary data.

Recommended frontend use:

- Daily trend charts
- Daily demand comparisons
- Historical demand monitoring

---

## 🗓️ Monthly Data

### Endpoint

GET /api/dashboard/monthly

Returns monthly electricity demand summary data.

Recommended frontend use:

- Monthly trend charts
- Long-term demand analysis
- Month-to-month comparison

---

## 🌦️ Seasonal Data

### Endpoint

GET /api/dashboard/seasonal

Returns electricity demand grouped by season.

Recommended frontend use:

- Seasonal comparison charts
- Demand behavior by season
- Seasonal KPI cards

---

## 📆 Yearly Data

### Endpoint

GET /api/dashboard/yearly

Returns yearly electricity demand summaries.

Recommended frontend use:

- Year-over-year charts
- Long-term electricity demand trends

---

## 🔎 EDA Data

### Endpoint

GET /api/dashboard/eda

Returns processed exploratory data used by the dashboard.

---

## 📌 Dashboard Overview

### Endpoint

GET /api/dashboard/overview

Returns high-level electricity demand metrics.

Recommended frontend use:

- KPI cards
- Executive dashboard summary
- Total and average load metrics

---

## 🎛️ Available Filters

### Endpoint

GET /api/dashboard/filters

Returns available dashboard filter values.

Recommended frontend use:

- Year filters
- Season filters
- Dashboard dropdowns

---

## 📊 Filtered Overview

### Endpoint

GET /api/dashboard/filtered-overview

Returns dashboard KPIs after applying filters.

Possible filters include:

- Year
- Season

Recommended frontend use:

Update KPI cards when the user changes dashboard filters.

---

## 📈 Filtered Time Series

### Endpoint

GET /api/dashboard/filtered-series

Returns time-series data after applying dashboard filters.

Recommended frontend use:

Update charts dynamically when filters change.

---

## ⚡ Peak Hours

### Endpoint

GET /api/dashboard/peak-hours

Returns the highest-demand hours.

Recommended frontend use:

- Peak-hours table
- Peak-demand chart
- Operational monitoring

---

## 📅 Peak Days

### Endpoint

GET /api/dashboard/peak-days

Returns the highest-demand days.

Recommended frontend use:

- Peak-day rankings
- Demand monitoring charts

---

# 🎯 Prediction APIs

## 🤖 Model Information

### Endpoint

GET /api/prediction/model-info

Returns information about the production Machine Learning model.

The current production model is:

XGBoost Electricity Load Forecast

Recommended frontend use:

- Model information page
- AI/ML model status card

---

## 🎯 Single Load Prediction

### Endpoint

POST /api/prediction/predict

### Request Body

Example:

{
  "datetime": "2018-08-01 18:00:00"
}

### Example Response

{
  "predicted_load_mw": 48888.91,
  "actual_load_mw": 49308,
  "absolute_error_mw": 419.09,
  "absolute_error_percent": 0.85
}

Recommended frontend use:

- Single-date prediction tool
- Prediction result card
- Actual vs predicted comparison

---

# 🔮 Forecast APIs

## ℹ️ Forecast Information

### Endpoint

GET /api/forecast/info

Returns information about the forecast engine.

Important information:

- Model: XGBoost
- Forecast mode: Recursive
- Recommended validated horizon: 168 hours
- Maximum accepted horizon: 8760 hours

---

## 🔮 Generate Forecast

### Endpoint

POST /api/forecast/generate

### Request Body

Example:

{
  "hours": 168
}

Recommended standard forecast:

168 hours = 7 days

The endpoint returns future electricity load predictions.

Recommended frontend use:

- Forecast line chart
- Future demand visualization
- Peak forecast cards
- Minimum forecast cards
- Average forecast KPI

---

# 📊 Insights APIs

## 📉 Historical Comparison

### Endpoint

POST /api/insights/historical-comparison

### Request Body

Example:

{
  "hours": 168
}

The endpoint compares future forecast demand against historical baseline demand.

Typical results include:

- Forecast average
- Historical average
- Difference in MW
- Difference percentage
- Increase or decrease direction
- Forecast peak
- Historical peak baseline
- Forecast minimum
- Historical minimum baseline

Example:

Forecast Average: 36,469.44 MW  
Historical Average: 37,429.64 MW  
Difference: -960.21 MW  
Difference: -2.57%  
Direction: Decrease

Recommended frontend use:

- Historical vs forecast comparison cards
- Percentage difference indicators
- Trend badges
- Comparison charts

---

## 💡 Business Insights

### Endpoint

POST /api/insights/business

### Request Body

Example:

{
  "hours": 168
}

Returns management-oriented electricity demand insights.

Possible analysis includes:

- Increasing demand
- Decreasing demand
- Stable demand
- Abnormal deviations
- Peak periods
- Low-demand periods

Recommended frontend use:

- Business insights section
- Executive dashboard
- Alert cards

---

# 🧭 Recommendation API

## Generate Recommendations

### Endpoint

POST /api/recommendations/generate

### Request Body

Example:

{
  "hours": 168
}

The response includes a summary such as:

{
  "forecast_average_mw": 36469.44,
  "historical_average_mw": 37429.64,
  "difference_percent": -2.57,
  "trend": "decreasing",
  "peak_forecast_mw": 47240.48,
  "minimum_forecast_mw": 26099.98
}

Recommendation categories can include:

- Peak management
- Low demand management
- Trend management
- Anomaly monitoring
- Operational monitoring

Recommended frontend use:

- Recommendation cards
- Priority indicators
- Management action panel
- Risk and monitoring section

Important:

Recommendations are decision-support outputs.

They are NOT automatic electricity-grid control commands.

---

# 🧠 Gemini AI API

## Executive AI Analysis

### Endpoint

GET /api/ai/executive-analysis?hours=168

The endpoint returns Gemini-generated management explanations based on backend-calculated results.

The response contains:

{
  "status": "success",
  "forecast_hours": 168,
  "executive_analysis": {
    "executive_summary": "...",
    "historical_comparison": "...",
    "trend_analysis": "...",
    "peak_analysis": "...",
    "minimum_load_analysis": "...",
    "key_risks": [
      "...",
      "..."
    ],
    "recommended_actions": [
      "...",
      "...",
      "..."
    ]
  }
}

Recommended frontend use:

- Executive summary panel
- AI insights section
- Key risks
- Recommended actions
- Management report

Important:

Gemini AI does NOT calculate forecast values.

Gemini only explains structured values already calculated by the backend.

---

# 🖥️ Recommended Frontend Dashboard Sections

## 1️⃣ Executive Overview

Display:

- Forecast average
- Historical average
- Difference percentage
- Trend
- Peak load
- Minimum load

---

## 2️⃣ Historical Analytics

Use:

- /api/dashboard/hourly
- /api/dashboard/daily
- /api/dashboard/monthly
- /api/dashboard/seasonal
- /api/dashboard/yearly

---

## 3️⃣ Forecast Dashboard

Use:

- /api/forecast/info
- /api/forecast/generate

Display:

- Forecast line chart
- Average forecast
- Peak forecast
- Minimum forecast
- Forecast period

---

## 4️⃣ Forecast vs Historical

Use:

- /api/insights/historical-comparison

Display:

- Forecast average
- Historical average
- Difference MW
- Difference %
- Increase/decrease indicator

---

## 5️⃣ Business Insights

Use:

- /api/insights/business

Display:

- Trends
- Abnormal conditions
- Demand behavior
- Important observations

---

## 6️⃣ Recommendations

Use:

- /api/recommendations/generate

Display recommendation cards with:

- Category
- Severity
- Message
- Suggested management action

---

## 7️⃣ AI Executive Assistant

Use:

- /api/ai/executive-analysis?hours=168

Display:

- Executive summary
- Historical comparison explanation
- Trend analysis
- Peak analysis
- Minimum load analysis
- Key risks
- Recommended actions

---

# 🎛️ Suggested Main Filter

The main forecasting filter should allow the user to select forecast horizon.

Recommended default:

168 Hours

Equivalent to:

7 Days

The frontend can send the selected value to the forecast, insights, recommendations, and AI endpoints.

---

# 🔄 Recommended Frontend Data Flow

User selects forecast period  
↓  
Frontend sends request to Forecast API  
↓  
Forecast data is returned  
↓  
Frontend requests Historical Comparison  
↓  
Frontend requests Business Insights  
↓  
Frontend requests Recommendations  
↓  
Frontend requests Gemini Executive Analysis  
↓  
Dashboard displays all results

---

# ⚠️ Frontend Important Notes

- Use the backend API values directly.
- Do not recalculate prediction or forecast values in the frontend.
- Do not recreate Machine Learning logic in JavaScript.
- Do not calculate recommendation logic in the frontend.
- The backend is the source of truth for analytical results.
- Frontend responsibility is visualization and user interaction.
- Use loading indicators while waiting for forecast or Gemini responses.
- Handle API errors gracefully.
- Keep forecast horizon consistent across related API calls.

---

# 🌐 CORS

CORS is already enabled in the FastAPI backend for development.

The frontend can call:

http://127.0.0.1:8000

during local development.

---

# 📚 Swagger

Frontend developers can inspect and test all API endpoints directly using:

http://127.0.0.1:8000/docs

Swagger should be used as the technical reference when testing request parameters and API responses.

---

# ✅ Frontend Handoff Summary

The frontend developer mainly needs to:

1. Build the dashboard UI.
2. Connect dashboard charts to historical APIs.
3. Connect forecasting controls to the Forecast API.
4. Display historical comparison results.
5. Display business insights.
6. Display recommendation cards.
7. Display Gemini executive analysis.
8. Add loading and error states.
9. Keep all analytical calculations inside the backend.

The Machine Learning model and business logic should not be modified by the frontend.

---

# ⚡ EgyTera Volt AI

Frontend Integration Guide for the Electricity Demand Forecasting & Intelligent Decision Support System.
