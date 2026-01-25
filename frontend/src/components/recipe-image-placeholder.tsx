import { UtensilsCrossed } from "lucide-react"
import { cn } from "@/lib/utils"

interface RecipeImagePlaceholderProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

const sizeClasses = {
  sm: "h-32",
  md: "h-48",
  lg: "h-64",
}

const iconSizes = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
}

export function RecipeImagePlaceholder({
  size = "sm",
  className,
}: RecipeImagePlaceholderProps) {
  return (
    <div
      className={cn(
        "w-full bg-gradient-to-br from-violet-500/30 to-cyan-400/30 flex items-center justify-center",
        sizeClasses[size],
        className
      )}
    >
      <UtensilsCrossed className={cn("text-slate-400/60", iconSizes[size])} />
    </div>
  )
}
