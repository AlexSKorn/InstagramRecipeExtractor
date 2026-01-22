"""
LLM service for recipe extraction using Ollama.
"""
import json
from typing import Generator

from ollama import Client

from config import LLM_MODEL, SYSTEM_PROMPT, OLLAMA_HOST

# Initialize Ollama client with configured host
ollama_client = Client(host=OLLAMA_HOST)


def extract_recipe(caption: str) -> str:
    """
    Extract a recipe from an Instagram caption using the LLM.
    
    Args:
        caption: The raw Instagram caption text
        
    Returns:
        The extracted recipe in Markdown format
    """
    response = ollama_client.chat(
        model=LLM_MODEL,
        messages=[
            {'role': 'system', 'content': SYSTEM_PROMPT},
            {'role': 'user', 'content': f"Extract the recipe from this Instagram caption:\n\n{caption}"}
        ]
    )
    return response['message']['content']


def extract_recipe_stream(caption: str) -> Generator[str, None, None]:
    """
    Extract a recipe from an Instagram caption with streaming.
    
    Yields SSE-formatted events:
    - {"type": "caption", "content": "..."} - The raw caption
    - {"type": "chunk", "content": "..."} - Each LLM response chunk
    - {"type": "done"} - Completion signal
    
    Args:
        caption: The raw Instagram caption text
        
    Yields:
        SSE-formatted event strings
    """
    # Send the raw caption first
    yield f"data: {json.dumps({'type': 'caption', 'content': caption})}\n\n"
    
    # Stream LLM response
    stream = ollama_client.chat(
        model=LLM_MODEL,
        messages=[
            {'role': 'system', 'content': SYSTEM_PROMPT},
            {'role': 'user', 'content': f"Extract the recipe from this Instagram caption:\n\n{caption}"}
        ],
        stream=True
    )
    
    for chunk in stream:
        content = chunk['message']['content']
        if content:
            yield f"data: {json.dumps({'type': 'chunk', 'content': content})}\n\n"
    
    # Signal completion
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
