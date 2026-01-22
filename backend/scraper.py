"""
Instagram caption scraper using yt-dlp.
"""
import subprocess
from typing import Optional


def get_description(url: str) -> Optional[str]:
    """
    Extract the description/caption from an Instagram Reel.
    
    Args:
        url: The Instagram Reel URL
        
    Returns:
        The raw description text, or None if extraction fails
    """
    try:
        result = subprocess.run(
            ["yt-dlp", "--get-description", url],
            capture_output=True,
            text=True,
            timeout=60
        )
        
        if result.returncode != 0:
            raise Exception(f"yt-dlp error: {result.stderr}")
            
        return result.stdout.strip()
        
    except subprocess.TimeoutExpired:
        raise Exception("Request timed out while fetching Instagram content")
    except FileNotFoundError:
        raise Exception("yt-dlp is not installed. Please install it with: pip install yt-dlp")
