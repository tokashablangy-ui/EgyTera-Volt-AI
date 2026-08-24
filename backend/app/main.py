from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import dashboard
from app.routes import prediction_router
from app.routes import forecast_router
from app.routes import insights_router
from app.routes import recommendations_router
from app.routes.ai_assistant import router as ai_assistant_router
app = FastAPI(
    title="EgyTera Volt AI API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(dashboard.router)
app.include_router(prediction_router)
app.include_router(forecast_router)
app.include_router(insights_router)
app.include_router(recommendations_router)
app.include_router(ai_assistant_router)

@app.get("/")
def root():
    return {
        "project": "EgyTera Volt AI",
        "status": "running",
        "message": "Backend API is working successfully"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy"
    }