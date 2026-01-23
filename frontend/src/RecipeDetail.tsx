import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ChevronLeft, Calendar, MapPin } from "lucide-react"

import { getRecipe, type RecipeDetail as RecipeDetailType } from "@/api"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { MarkdownRenderer } from "@/components/markdown-renderer"

export default function RecipeDetailPage() {
  const { filename } = useParams<{ filename: string }>()
  const [recipe, setRecipe] = useState<RecipeDetailType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!filename) return

    getRecipe(filename)
      .then(setRecipe)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [filename])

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
          <ChevronLeft className="h-5 w-5" />
          Back to Recipes
        </Link>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="py-8">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}

        {/* Recipe Content */}
        {recipe && (
          <div className="fade-in">
            <h1 className="text-2xl font-bold text-slate-200 mb-4">
              {recipe.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 mb-8 text-sm text-slate-500">
              {recipe.date && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(recipe.date).toLocaleDateString()}
                </span>
              )}
              {recipe.source_url && (
                <a
                  href={recipe.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300"
                >
                  <MapPin className="h-4 w-4" />
                  View on Instagram
                </a>
              )}
            </div>

            {/* Markdown Content */}
            <MarkdownRenderer content={recipe.markdown} />
          </div>
        )}
      </div>
    </div>
  )
}
