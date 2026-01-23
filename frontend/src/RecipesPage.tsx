import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, FileText, MapPin } from "lucide-react"

import { listRecipes, type RecipeSummary } from "@/api"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    listRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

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
          <ChevronLeft className="h-5 w-5" />
          Back to Analyzer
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

        {/* Empty State */}
        {!loading && !error && recipes.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No saved recipes yet</p>
            <Link
              to="/"
              className="text-violet-400 hover:text-violet-300 mt-2 inline-block"
            >
              Extract your first recipe &rarr;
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
              >
                <Card className="p-6 h-full hover:border-violet-500/50 transition-all hover:scale-[1.02]">
                  <h3 className="font-semibold text-lg text-slate-200 mb-2 line-clamp-2">
                    {recipe.title}
                  </h3>
                  {recipe.date && (
                    <p className="text-sm text-slate-500">
                      {new Date(recipe.date).toLocaleDateString()}
                    </p>
                  )}
                  {recipe.source_url && (
                    <Badge className="mt-3">
                      <MapPin className="h-3 w-3 mr-1" />
                      Instagram
                    </Badge>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
