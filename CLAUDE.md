# Insta-Recipe.md

Extract recipes from Instagram Reels and save them as Markdown files.

## What

A local-first web app with React frontend (Vite/TypeScript) and FastAPI backend.

**Flow**: Instagram URL → yt-dlp scrapes caption → Ollama (llama3.2) extracts recipe → streams to frontend → saves as Markdown

```
backend/           FastAPI server (port 8000) - see backend/CLAUDE.md
frontend/          React + Vite app (port 5173) - see frontend/CLAUDE.md
recipes/           Saved markdown files (auto-created)
```

## Why

Users save Instagram recipe videos but the recipes are buried in captions. This app extracts and structures them into readable, searchable Markdown with ingredient checklists.

## How

### Running with Docker (Recommended)

Everything runs in containers - no local installation needed except Docker!

```bash
# Start all services (Ollama, backend, frontend)
docker-compose up --build

# Or use Makefile
make docker-build
```

**First run**: Ollama will automatically pull the `llama3.2` model (takes a few minutes). Subsequent starts are instant.

**Access**: Frontend at http://localhost:3000, Backend at http://localhost:8000

**Switch models**: Set the `LLM_MODEL` environment variable:
```bash
# Use a different model
LLM_MODEL=mistral docker-compose up --build

# Or create a .env file
echo "LLM_MODEL=llama3.1" > .env
docker-compose up --build
```

See [Ollama model library](https://ollama.com/library) for available models.

**GPU acceleration** (optional): If you have an NVIDIA GPU with nvidia-docker:
```bash
docker-compose -f docker-compose.yml -f docker-compose.gpu.yml up --build
```

### Running Locally (Development)

```bash
# Backend (requires Ollama running with llama3.2)
cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000

# Frontend
cd frontend && npm run dev
```

### Prerequisites

**Docker Setup** (Recommended):
- **Docker** and **Docker Compose**
- Works on CPU by default
- Optional: NVIDIA GPU + nvidia-docker for faster inference

**Local Setup**:
- **Ollama**: Running locally with `llama3.2` model (`ollama pull llama3.2`)
- **yt-dlp**: In PATH (`pip install yt-dlp`)
- **Node.js**: v18+
- **Python**: 3.10+

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /analyze/stream` | Stream recipe extraction (SSE) |
| `POST /save` | Save recipe to Markdown |
| `GET /recipes` | List saved recipes |
| `GET /recipes/{filename}` | Get recipe content |

### Recipe Format

Extracted recipes use:
- `## Ingredients` with checkboxes (`- [ ] item`)
- `## Instructions` with numbered steps
- YAML frontmatter with source URL and date
