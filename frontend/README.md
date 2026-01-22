# Insta-Recipe.md Frontend

React frontend for extracting and saving Instagram recipes.

## Quick Start

```bash
npm install
npm run dev     # http://localhost:5173
```

> **Note**: Requires backend running on port 8000 and Ollama with llama3.2.

## Features

- **Recipe Extraction** - Paste Instagram Reel URL, get formatted recipe with real-time streaming
- **Recipe Gallery** - Browse and view all saved recipes
- **Markdown Preview** - Live rendering of extracted recipes with ingredient checklists

## Tech Stack

- React 18 + TypeScript
- Vite (dev server & build)
- React Router (navigation)
- Custom CSS (dark theme, glassmorphism)

## Project Structure

```
src/
├── App.tsx           URL input page, streaming recipe display
├── RecipesPage.tsx   Saved recipes gallery
├── RecipeDetail.tsx  Single recipe view
├── api.ts            Backend API client with SSE streaming
├── main.tsx          Router setup
└── index.css         Global styles
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## API Integration

All backend calls go through `src/api.ts`:

```typescript
// Streaming recipe extraction
analyzeRecipeStream(url, { onChunk, onCaption, onDone, onError })

// Save recipe
saveRecipe(markdown, title?, sourceUrl?)

// List/get saved recipes
listRecipes()
getRecipe(filename)
```

Backend runs on `http://localhost:8000` - see `../backend/` for setup.
