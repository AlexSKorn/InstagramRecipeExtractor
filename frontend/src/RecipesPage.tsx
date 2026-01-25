import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { FileText } from "lucide-react"

import { listRecipes, type RecipeSummary } from "@/api"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { RecipeCard } from "@/components/recipe-card"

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
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            <span className="gradient-text">Saved Recipes</span>
          </h1>
          <p className="text-slate-400 text-lg">Your collection of extracted recipes</p>
        </header>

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
              <RecipeCard key={recipe.filename} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
