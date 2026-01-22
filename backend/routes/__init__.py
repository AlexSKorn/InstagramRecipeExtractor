"""
Route modules for the FastAPI application.
"""
from routes.health import router as health_router
from routes.analyze import router as analyze_router
from routes.recipes import router as recipes_router

__all__ = ["health_router", "analyze_router", "recipes_router"]
