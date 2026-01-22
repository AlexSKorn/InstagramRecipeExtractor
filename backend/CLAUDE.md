# Backend - FastAPI

Python FastAPI server for recipe extraction.

## Structure

```
main.py        API endpoints, Ollama integration, recipe storage
scraper.py     yt-dlp wrapper for Instagram caption extraction
```

## Running

```bash
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

## Key Files

- **main.py**: All API routes, `SYSTEM_PROMPT` for recipe extraction, YAML frontmatter handling
- **scraper.py**: `get_description(url)` - extracts Instagram caption via yt-dlp subprocess

## Dependencies

- `ollama` - Local LLM (uses model `llama3.2`)
- `fastapi` + `uvicorn` - Web framework
- `yt-dlp` - Instagram scraping (must be in PATH)

## API Notes

- `/analyze/stream` uses Server-Sent Events (SSE) for real-time streaming
- Recipes saved to `../recipes/` with YAML frontmatter (source, date)
- CORS configured for `http://localhost:5173` (frontend dev server)
