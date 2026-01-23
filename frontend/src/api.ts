/**
 * API wrapper for backend communication.
 */

import { ApiError, ErrorType } from "@/types/errors";

// In production (Docker), use /api which nginx proxies to backend
// In development, use localhost:8000 directly
const API_BASE = import.meta.env.DEV ? "http://localhost:8000" : "/api";

export interface AnalyzeResponse {
  markdown: string;
  raw_caption: string;
}

export interface SaveResponse {
  success: boolean;
  filename: string;
  path: string;
}

export interface RecipeSummary {
  filename: string;
  title: string;
  source_url: string | null;
  date: string | null;
}

export interface RecipeDetail extends RecipeSummary {
  markdown: string;
}

export interface StreamCallbacks {
  onCaption: (caption: string) => void;
  onChunk: (chunk: string) => void;
  onDone: () => void;
  onError: (error: ApiError) => void;
}

/**
 * Analyze an Instagram Reel URL and extract the recipe (non-streaming).
 */
export async function analyzeRecipe(url: string): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to analyze recipe");
  }

  return response.json();
}

/**
 * Analyze an Instagram Reel URL with streaming response.
 */
export async function analyzeRecipeStream(
  url: string,
  callbacks: StreamCallbacks
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}/analyze/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(120000), // 2 min timeout
    });
  } catch (err) {
    // Network errors
    if (err instanceof TypeError && err.message.includes("fetch")) {
      callbacks.onError(
        new ApiError(
          "Cannot connect to backend. Is the server running?",
          undefined,
          "network"
        )
      );
      return;
    }

    // Timeout errors
    if (err instanceof Error && err.name === "TimeoutError") {
      callbacks.onError(
        new ApiError("Request timed out. Please try again.", undefined, "timeout")
      );
      return;
    }

    callbacks.onError(new ApiError("An unexpected error occurred"));
    return;
  }

  // HTTP error classification
  if (!response.ok) {
    let errorType: ErrorType = "processing";
    let errorMessage = "Failed to analyze recipe";

    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;

      if (response.status === 400) {
        errorType = errorData.detail.includes("Invalid Instagram URL")
          ? "validation" : "not_found";
      } else if (response.status === 404) {
        errorType = "not_found";
      } else if (response.status >= 500) {
        errorType = "processing";
      }
    } catch {
      // If we can't parse error response, use defaults
    }

    callbacks.onError(new ApiError(errorMessage, response.status, errorType));
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError(new ApiError("No response body"));
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = JSON.parse(line.slice(6));

          if (data.type === "caption") {
            callbacks.onCaption(data.content);
          } else if (data.type === "chunk") {
            callbacks.onChunk(data.content);
          } else if (data.type === "done") {
            callbacks.onDone();
          }
        }
      }
    }
  } catch (err) {
    callbacks.onError(
      err instanceof ApiError ? err : new ApiError("Stream error", undefined, "processing")
    );
  }
}

/**
 * Save the extracted recipe to a Markdown file.
 */
export async function saveRecipe(
  markdown: string,
  title?: string,
  sourceUrl?: string
): Promise<SaveResponse> {
  const response = await fetch(`${API_BASE}/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ markdown, title, source_url: sourceUrl }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to save recipe");
  }

  return response.json();
}

/**
 * List all saved recipes.
 */
export async function listRecipes(): Promise<RecipeSummary[]> {
  const response = await fetch(`${API_BASE}/recipes`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch recipes");
  }
  
  const data = await response.json();
  return data.recipes;
}

/**
 * Get a single recipe by filename.
 */
export async function getRecipe(filename: string): Promise<RecipeDetail> {
  const response = await fetch(`${API_BASE}/recipes/${encodeURIComponent(filename)}`);
  
  if (!response.ok) {
    throw new Error("Recipe not found");
  }
  
  return response.json();
}
