import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listRecipes, type RecipeSummary } from "./api";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-10 w-full flex flex-col items-center">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <header className="text-center mb-12 fade-in">
          <Link to="/" className="text-4xl md:text-5xl font-bold mb-3 block">
            <span className="gradient-text">Insta-Recipe</span>
            <span className="text-cyan-400">.md</span>
          </Link>
          <p className="text-slate-400 text-lg">Your saved recipes</p>
        </header>

        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Analyzer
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

        {/* Empty State */}
        {!loading && !error && recipes.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>No saved recipes yet</p>
            <Link to="/" className="text-violet-400 hover:text-violet-300 mt-2 inline-block">
              Extract your first recipe →
            </Link>
          </div>
        )}

        {/* Recipe Grid */}
        {!loading && recipes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Link
                key={recipe.filename}
                to={`/recipes/${encodeURIComponent(recipe.filename)}`}
                className="glass-card p-6 hover:border-violet-500/50 transition-all hover:scale-[1.02]"
              >
                <h3 className="font-semibold text-lg text-slate-200 mb-2 line-clamp-2">
                  {recipe.title}
                </h3>
                {recipe.date && (
                  <p className="text-sm text-slate-500">
                    {new Date(recipe.date).toLocaleDateString()}
                  </p>
                )}
                {recipe.source_url && (
                  <p className="text-xs text-violet-400 mt-2 truncate">
                    📍 Instagram
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
