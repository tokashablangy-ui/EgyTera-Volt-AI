# ⚡ EgyTera Volt AI

AI-powered electricity demand forecasting and decision-support system using XGBoost, FastAPI, historical analytics, recommendations, Gemini AI, and an interactive frontend dashboard.

## 📌  Project Overview

EgyTera Volt AI is designed to forecast future electricity demand and support operational and management decisions using historical electricity load data.

The system combines Machine Learning forecasting, historical comparison, business insights, recommendation generation, and AI-powered executive explanations.


## 🚀  Main Features

- Electricity demand forecasting
- XGBoost Machine Learning model
- Historical demand analysis
- Forecast vs historical baseline comparison
- Trend detection
- Peak demand detection
- Minimum load detection
- Business insights
- Recommendation engine
- Gemini AI executive analysis
- FastAPI REST API
- Interactive frontend dashboard integration

  

##  🗂️ Project Structure

```text
EgyTera-Volt-AI/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── dashboard.py
│   │   │   ├── prediction.py
│   │   │   ├── forecast.py
│   │   │   ├── insights.py
│   │   │   ├── recommendations.py
│   │   │   └── ai_assistant.py
│   │   └── main.py
│   ├── data/
│   ├── ml/
│   ├── models/
│   └── requirements.txt
├── frontend/
├── docs/
├── FRONTEND_API_GUIDE.md
└── README.md

```

## 🖥️ Backend

The backend is built using **FastAPI**.

The backend is responsible for:

- Loading historical electricity demand data
- Running the trained Machine Learning model
- Generating future load forecasts
- Comparing forecasts with historical baselines
- Detecting trends and abnormal demand patterns
- Identifying peak and minimum demand periods
- Generating management recommendations
- Sending structured results to Gemini AI
- Providing REST API endpoints for the frontend




## 🤖 Machine Learning Model

The final production model is:

**XGBoost Electricity Load Forecast**

The model was selected after comparing multiple forecasting approaches.

Main time-series features include:

- Year
- Month
- Day
- Hour
- Quarter
- Week of Year
- Lag 1
- Lag 24
- Lag 168
- 24-hour rolling mean
- 168-hour rolling mean
- 24-hour rolling standard deviation
- Hour cyclical features
- Month cyclical features
- Day-of-week cyclical features

--



## 🔮 Forecasting

The backend supports recursive electricity load forecasting.

The validated recursive forecasting horizon is:

**168 hours (7 days)**

The API can also accept other forecast horizons when required.

Longer recursive forecasts may have higher uncertainty.

---



## 📊 Historical Comparison

Forecast results are compared with historical demand baselines.

This allows the system to explain not only the predicted electricity demand, but also whether the forecast is:

- Higher than historical demand
- Lower than historical demand
- Close to historical expectations

Example:


Expected load: 36,469 MW
Historical baseline: 37,430 MW
Difference: -2.57%



## 💡 Business Insights

The system automatically analyzes:

- Overall demand trend
- Forecast average load
- Historical average load
- Peak demand
- Minimum demand
- Demand deviations
- Significant abnormal periods
- Changes between forecast periods

These outputs are designed to support operational and management decisions.

---



## 🧭 Recommendation Engine

The recommendation engine uses deterministic backend rules based on forecast results and historical comparisons.

Example recommendation categories include:

- Peak management
- Low demand management
- Trend management
- Anomaly monitoring
- Operational monitoring

Recommendations are decision-support outputs and are not automatic control commands.

---



## 🧠 Gemini AI Assistant

Gemini AI is integrated to convert structured backend outputs into clear executive explanations.

Gemini AI does **not** calculate the forecast.

Gemini AI does **not** modify model predictions.

Gemini AI does **not** invent business metrics.

The processing flow is:


Historical Data
      ↓
Feature Engineering
      ↓
XGBoost Forecast
      ↓
Historical Comparison
      ↓
Business Insights
      ↓
Recommendations
      ↓
Gemini AI Executive Analysis
      ↓
Frontend Dashboard



## 🔌 API Architecture

The backend exposes several API groups:



### 📊 Dashboard

Historical electricity demand information and dashboard aggregations.



### 🎯 Prediction

Single-point electricity load prediction and model information.



### 🔮 Forecast

Recursive future electricity demand forecasting.



### 💡 Insights

Historical comparison and business analysis.



### 🧭 Recommendations

Decision-support recommendations based on forecast and historical behavior.



### 🧠 AI Assistant

Gemini-powered executive analysis based on calculated backend outputs.

---


## 📚 API Documentation

After running the backend, Swagger documentation is available at:


http://127.0.0.1:8000/docs

The FastAPI OpenAPI specification is available at:

http://127.0.0.1:8000/openapi.json

---



## ▶️ Run Backend

Open a terminal inside the project and run:

cd backend

Create a virtual environment:

python -m venv venv

Activate it on Windows:

venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Run the API:

uvicorn app.main:app --reload

The backend will run locally at:

http://127.0.0.1:8000

---



## 🔐 Environment Variables

Create the following file:

backend/.env

Add:

GEMINI_API_KEY=YOUR_GEMINI_API_KEY

The real Gemini API key must never be committed to GitHub.

The `.env` file is excluded using `.gitignore`.

---



## 🎨 Frontend Integration

The frontend communicates with the FastAPI backend using REST APIs.

Local development base URL:

http://127.0.0.1:8000

Frontend developers should use:

FRONTEND_API_GUIDE.md

for endpoint details, request parameters, example responses, and integration guidance.

---



## 🌐 CORS

CORS middleware is enabled in the FastAPI backend to allow frontend integration during development.

---



## 🛠️ Main Technologies

- Python
- FastAPI
- XGBoost
- Pandas
- NumPy
- Scikit-learn
- Joblib
- Gemini AI
- REST API
- Swagger / OpenAPI

---



## 🗃️ Data

The project contains processed electricity demand datasets and summary datasets used for:

- Exploratory analysis
- Historical dashboards
- Model training
- Forecast generation
- Historical comparison

---



## 🛡️ Security

Sensitive credentials are not stored in the repository.

Excluded files include:

- .env
- venv/
- __pycache__/
- *.pyc

Large experimental model files are also excluded.

The final XGBoost model required by the backend is included in the project.

---



## ✅ Current Project Status

Backend components completed:

- Historical dashboard APIs
- XGBoost prediction model
- Prediction API
- Recursive forecast API
- Historical comparison
- Business insights
- Recommendation engine
- Gemini AI integration
- Executive AI analysis API
- Swagger API documentation
- GitHub repository setup

Frontend development can now integrate directly with the backend APIs.

---



## 🤝 Frontend Handoff

The frontend developer should mainly work with the API endpoints and does not need to modify the Machine Learning code.

Required frontend integration information will be maintained in:

FRONTEND_API_GUIDE.md

---



## 🏷️ Project Name

**EgyTera Volt AI**

⚡ Electricity Demand Forecasting & Intelligent Decision Support System

```

## 👥 Team

| Name | GitHub |
|------|--------|
| Aya Shaaban Gameel | [ayashaaban049-crypto](https://github.com/ayashaaban049-crypto) |
| Toka Mohamed | [tokashablangy-ui](https://github.com/tokashablangy-ui) |
| Manar Harby | [manarharbyabdelmoneam-cmd](https://github.com/manarharbyabdelmoneam-cmd) |
| Ganna Emad | [Gannaemad387](https://github.com/Gannaemad387) |
| Aya Samir | — |
...


