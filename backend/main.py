"""
FastAPI backend for Instagram Recipe Extractor.

This is the main application entry point that sets up the FastAPI app,
configures middleware, and registers route handlers.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import health_router, analyze_router, recipes_router


app = FastAPI(
    title="Insta-Recipe-MD",
    description="Extract recipes from Instagram Reels using AI",
    version="1.0.0"
)

# CORS for frontend (local dev on 5173, Docker on 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:3000",  # Docker/nginx
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(health_router)
app.include_router(analyze_router)
app.include_router(recipes_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
