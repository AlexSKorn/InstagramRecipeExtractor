"""
Pydantic request/response schemas.
"""
from pydantic import BaseModel


class AnalyzeRequest(BaseModel):
    """Request body for analyze endpoints."""
    url: str


class SaveRequest(BaseModel):
    """Request body for save endpoint."""
    markdown: str
    title: str | None = None
    short_description: str | None = None
    source_url: str | None = None
