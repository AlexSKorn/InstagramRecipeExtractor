"""
Recipe analysis endpoints.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from schemas import AnalyzeRequest
from validators import validate_instagram_url
from scraper import get_description
from llm import extract_recipe, extract_recipe_stream

router = APIRouter()


@router.post("/analyze")
async def analyze_recipe(request: AnalyzeRequest):
    """
    Analyze an Instagram Reel URL and extract the recipe (non-streaming).
    """
    validate_instagram_url(request.url)
    
    try:
        raw_text = get_description(request.url)
        
        if not raw_text:
            raise HTTPException(
                status_code=400,
                detail="Could not extract description from URL. Make sure it's a public Instagram Reel."
            )
        
        markdown = extract_recipe(raw_text)
        
        return {
            "markdown": markdown,
            "raw_caption": raw_text
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze/stream")
async def analyze_recipe_streaming(request: AnalyzeRequest):
    """
    Analyze an Instagram Reel URL and stream the recipe response.
    Uses Server-Sent Events (SSE) for real-time streaming.
    """
    validate_instagram_url(request.url)
    
    try:
        raw_text = get_description(request.url)
        
        if not raw_text:
            raise HTTPException(
                status_code=400,
                detail="Could not extract description from URL. Make sure it's a public Instagram Reel."
            )
        
        return StreamingResponse(
            extract_recipe_stream(raw_text),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
