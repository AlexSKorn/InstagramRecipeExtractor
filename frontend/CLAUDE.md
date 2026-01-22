# Frontend - React + Vite

TypeScript React app with Vite.

## Structure

```
src/
├── App.tsx           Main page - URL input, streaming recipe display
├── RecipesPage.tsx   Gallery of saved recipes
├── RecipeDetail.tsx  Single recipe view with markdown rendering
├── api.ts            API client with SSE streaming support
├── main.tsx          React Router setup
└── index.css         Dark theme, glassmorphism styling
```

## Running

```bash
npm run dev    # Development server on port 5173
npm run build  # Production build
```

## Key Patterns

- **SSE Streaming**: `api.ts` handles Server-Sent Events for real-time recipe extraction
- **Markdown Rendering**: Custom `MarkdownRenderer` component in `App.tsx` (no external lib)
- **State Machine**: Status type `"idle" | "scraping" | "analyzing" | "saving" | "success" | "error"`

## API Client

All backend calls go through `api.ts`:
- `analyzeRecipeStream(url, callbacks)` - SSE streaming with `onChunk`, `onCaption`, `onDone`, `onError`
- `saveRecipe(markdown, title?, sourceUrl?)` - Save to backend
- `listRecipes()` / `getRecipe(filename)` - Fetch saved recipes
