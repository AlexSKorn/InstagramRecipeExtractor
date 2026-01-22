"""
URL validation utilities.
"""
import re
from fastapi import HTTPException

# Regex pattern for validating Instagram URLs
# Matches: instagram.com/p/, /reel/, /reels/, /r/ with optional www and protocol
INSTAGRAM_URL_PATTERN = re.compile(
    r'^https?://(?:www\.)?instagram\.com/(?:p|reel|reels|r)/[\w-]+/?(?:\?.*)?$',
    re.IGNORECASE
)


def validate_instagram_url(url: str) -> None:
    """
    Validate that the URL is a valid Instagram post/reel URL.
    Raises HTTPException if invalid.
    """
    if not url or not url.strip():
        raise HTTPException(
            status_code=400,
            detail="URL is required"
        )
    
    if not INSTAGRAM_URL_PATTERN.match(url.strip()):
        raise HTTPException(
            status_code=400,
            detail="Invalid Instagram URL. Please provide a valid Instagram post or reel URL (e.g., https://www.instagram.com/p/ABC123/ or https://www.instagram.com/reel/ABC123/)"
        )
