import { Link } from "react-router-dom"
import { MapPin } from "lucide-react"

import { type RecipeSummary } from "@/api"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RecipeImagePlaceholder } from "@/components/recipe-image-placeholder"

interface RecipeCardProps {
  recipe: RecipeSummary
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <Link to={`/recipes/${encodeURIComponent(recipe.filename)}`}>
      <Card className="h-full overflow-hidden hover:border-violet-500/50 transition-all hover:scale-[1.02]">
        <RecipeImagePlaceholder size="sm" className="rounded-t-2xl" />
        <CardContent className="p-4 pt-4">
          <h3 className="font-semibold text-lg text-slate-200 mb-2 line-clamp-2">
            {recipe.title}
          </h3>
          <p className="text-sm text-slate-400 mb-3 line-clamp-2">
            A delicious recipe from Instagram
          </p>
          <div className="flex items-center justify-between">
            {recipe.date && (
              <p className="text-sm text-slate-500">
                {new Date(recipe.date).toLocaleDateString()}
              </p>
            )}
            {recipe.source_url && (
              <Badge>
                <MapPin className="h-3 w-3 mr-1" />
                Instagram
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
