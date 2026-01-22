import { useState, ReactElement } from "react";
import { Link } from "react-router-dom";
import { analyzeRecipeStream, saveRecipe } from "./api";

type Status = "idle" | "scraping" | "analyzing" | "saving" | "success" | "error";

function App() {
  const [url, setUrl] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [rawCaption, setRawCaption] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [savedFilename, setSavedFilename] = useState("");

  const statusMessages: Record<Status, string> = {
    idle: "",
    scraping: "Fetching from Instagram...",
    analyzing: "AI is cooking up the recipe...",
    saving: "Saving to file...",
    success: "Recipe saved successfully!",
    error: errorMessage,
  };

  const handleAnalyze = async () => {
    if (!url.trim()) return;

    setStatus("scraping");
    setMarkdown("");
    setRawCaption("");
    setErrorMessage("");
    setSavedFilename("");

    try {
      await analyzeRecipeStream(url, {
        onCaption: (caption) => {
          setRawCaption(caption);
          setStatus("analyzing");
        },
        onChunk: (chunk) => {
          setMarkdown((prev) => prev + chunk);
        },
        onDone: () => {
          setStatus("idle");
        },
        onError: (error) => {
          setErrorMessage(error.message);
          setStatus("error");
        },
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "An error occurred");
      setStatus("error");
    }
  };

  const handleSave = async () => {
    if (!markdown) return;

    setStatus("saving");
    setErrorMessage("");

    try {
      const result = await saveRecipe(markdown, undefined, url);
      setSavedFilename(result.filename);
      setStatus("success");

      // Reset success status after 3 seconds
      setTimeout(() => setStatus("idle"), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save");
      setStatus("error");
    }
  };

  const isLoading = ["scraping", "analyzing", "saving"].includes(status);

  return (
    <div className="min-h-screen p-6 md:p-10 w-full flex flex-col items-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <header className="text-center mb-12 fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="gradient-text">Insta-Recipe</span>
            <span className="text-cyan-400">.md</span>
          </h1>
          <p className="text-slate-400 text-lg mb-4">
            Extract recipes from Instagram Reels using local AI
          </p>
          <Link
            to="/recipes"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
            My Saved Recipes
          </Link>
        </header>

        {/* Input Section */}
        <div className="glass-card p-6 md:p-8 mb-8 fade-in">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Instagram Reel URL..."
              className="input-field flex-1"
              disabled={isLoading}
            />
            <button
              onClick={handleAnalyze}
              disabled={isLoading || !url.trim()}
              className="btn-primary flex items-center justify-center gap-2 min-w-[140px]"
            >
              {isLoading && status !== "saving" ? (
                <>
                  <div className="spinner" />
                  <span>Processing</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Analyze</span>
                </>
              )}
            </button>
          </div>

          {/* Status Message */}
          {status !== "idle" && (
            <div
              className={`mt-4 flex items-center gap-3 p-4 rounded-xl ${status === "error"
                ? "bg-red-500/10 border border-red-500/30 text-red-400"
                : status === "success"
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                  : "bg-violet-500/10 border border-violet-500/30 text-violet-300"
                }`}
            >
              {isLoading && <div className="spinner" />}
              {status === "success" && (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {status === "error" && (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <span>{statusMessages[status]}</span>
              {savedFilename && <span className="text-sm opacity-70">({savedFilename})</span>}
            </div>
          )}
        </div>

        {/* Result Section */}
        {markdown && (
          <div className="mt-16 fade-in">
            <h2 className="text-xl font-semibold text-slate-200 mb-6">Extracted Recipe</h2>

            {/* Markdown Preview */}
            <div className="markdown-preview">
              <MarkdownRenderer content={markdown} />
            </div>

            {/* Save Button */}
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="btn-primary flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                <span>Save as Markdown</span>
              </button>
            </div>

            {/* Raw Caption Toggle */}
            {rawCaption && (
              <details className="mt-6">
                <summary className="cursor-pointer text-slate-400 hover:text-slate-300 transition-colors">
                  View original caption
                </summary>
                <pre className="mt-3 p-4 bg-slate-800/50 rounded-lg text-sm text-slate-400 whitespace-pre-wrap overflow-x-auto">
                  {rawCaption}
                </pre>
              </details>
            )}
          </div>
        )}

        {/* Empty State */}
        {!markdown && status === "idle" && (
          <div className="text-center py-16 text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            <p>Paste an Instagram Reel URL above to extract the recipe</p>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 text-slate-600 text-sm">
          <p>Powered by Ollama (llama3) • yt-dlp • FastAPI</p>
        </footer>
      </div>
    </div>
  );
}

/**
 * Simple Markdown renderer for recipe display.
 */
function MarkdownRenderer({ content }: { content: string }) {
  // Simple markdown parsing
  const lines = content.split("\n");
  const elements: ReactElement[] = [];
  let inList = false;
  let listItems: string[] = [];
  let listType: "ul" | "ol" = "ul";
  let key = 0;

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === "ul") {
        elements.push(
          <ul key={key++}>
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
      } else {
        elements.push(
          <ol key={key++}>
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        );
      }
      listItems = [];
      inList = false;
    }
  };

  for (const line of lines) {
    // Headers
    if (line.startsWith("## ")) {
      flushList();
      elements.push(<h2 key={key++}>{line.slice(3)}</h2>);
      continue;
    }

    // Checkbox list items
    if (line.match(/^-\s*\[.\]\s*/)) {
      if (!inList || listType !== "ul") {
        flushList();
        inList = true;
        listType = "ul";
      }
      listItems.push(line.replace(/^-\s*\[.\]\s*/, ""));
      continue;
    }

    // Regular bullet list
    if (line.match(/^[-*]\s+/)) {
      if (!inList || listType !== "ul") {
        flushList();
        inList = true;
        listType = "ul";
      }
      listItems.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }

    // Numbered list
    if (line.match(/^\d+\.\s+/)) {
      if (!inList || listType !== "ol") {
        flushList();
        inList = true;
        listType = "ol";
      }
      listItems.push(line.replace(/^\d+\.\s+/, ""));
      continue;
    }

    // Empty line or other content
    flushList();
    if (line.trim()) {
      elements.push(<p key={key++} className="my-2">{line}</p>);
    }
  }

  flushList();

  return <>{elements}</>;
}

export default App;
