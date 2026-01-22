import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getRecipe, type RecipeDetail as RecipeDetailType } from "./api";

export default function RecipeDetailPage() {
  const { filename } = useParams<{ filename: string }>();
  const [recipe, setRecipe] = useState<RecipeDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!filename) return;

    getRecipe(filename)
      .then(setRecipe)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filename]);

  return (
    <div className="min-h-screen p-6 md:p-10 w-full flex flex-col items-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <header className="text-center mb-8 fade-in">
          <Link to="/" className="text-3xl md:text-4xl font-bold mb-3 block">
            <span className="gradient-text">Insta-Recipe</span>
            <span className="text-cyan-400">.md</span>
          </Link>
        </header>

        {/* Back Link */}
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Recipes
        </Link>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <div className="spinner" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-16 text-red-400">
            <p>{error}</p>
          </div>
        )}

        {/* Recipe Content */}
        {recipe && (
          <div className="fade-in">
            <h1 className="text-2xl font-bold text-slate-200 mb-4">{recipe.title}</h1>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 mb-8 text-sm text-slate-500">
              {recipe.date && (
                <span>📅 {new Date(recipe.date).toLocaleDateString()}</span>
              )}
              {recipe.source_url && (
                <a
                  href={recipe.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 hover:text-violet-300"
                >
                  📍 View on Instagram
                </a>
              )}
            </div>

            {/* Markdown Content */}
            <div className="markdown-preview">
              <MarkdownRenderer content={recipe.markdown} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Simple Markdown renderer for recipe display.
 */
function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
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
    }
  };

  for (const line of lines) {
    if (line.startsWith("## ")) {
      flushList();
      elements.push(<h2 key={key++}>{line.slice(3)}</h2>);
      continue;
    }

    if (line.match(/^-\s*\[.\]\s*/)) {
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(line.replace(/^-\s*\[.\]\s*/, ""));
      continue;
    }

    if (line.match(/^[-*]\s+/)) {
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }

    if (line.match(/^\d+\.\s+/)) {
      if (listType !== "ol") {
        flushList();
        listType = "ol";
      }
      listItems.push(line.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushList();
    if (line.trim()) {
      elements.push(<p key={key++} className="my-2">{line}</p>);
    }
  }

  flushList();

  return <>{elements}</>;
}
