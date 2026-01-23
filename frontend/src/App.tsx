import { useState, useMemo } from "react"
import { Link } from "react-router-dom"
import { Search, ChevronRight } from "lucide-react"

import { analyzeRecipeStream, saveRecipe } from "@/api"
import { validateInstagramUrl } from "@/utils/validation"
import { ErrorState, ApiError } from "@/types/errors"
import { useDebounce } from "@/hooks/useDebounce"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { StatusAlert } from "@/components/status-alert"

type Status = "idle" | "scraping" | "analyzing" | "saving" | "success" | "error"

function App() {
  const [url, setUrl] = useState("")
  const [markdown, setMarkdown] = useState("")
  const [rawCaption, setRawCaption] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [savedFilename, setSavedFilename] = useState("")
  const [errorState, setErrorState] = useState<ErrorState | null>(null)
  const [captionOpen, setCaptionOpen] = useState(false)
  const debouncedUrl = useDebounce(url, 500)

  // Derive validation from debounced URL (no useEffect needed)
  const urlValidation = useMemo(() => {
    if (!debouncedUrl.trim()) {
      return { isValid: true }
    }
    return validateInstagramUrl(debouncedUrl)
  }, [debouncedUrl])

  const statusMessages: Record<Status, string> = {
    idle: "",
    scraping: "Fetching from Instagram...",
    analyzing: "AI is cooking up the recipe...",
    saving: "Saving to file...",
    success: "Recipe saved successfully!",
    error: errorMessage,
  }

  const handleAnalyze = async () => {
    if (!url.trim()) return

    // Client-side validation before API call
    const validation = validateInstagramUrl(url)
    if (!validation.isValid) {
      setErrorMessage(validation.error || "Invalid URL")
      setStatus("error")
      setErrorState({
        type: "validation",
        message: validation.error || "Invalid URL",
        recoveryAction: "check_url",
      })
      return
    }

    setStatus("scraping")
    setMarkdown("")
    setRawCaption("")
    setErrorMessage("")
    setErrorState(null)
    setSavedFilename("")

    try {
      await analyzeRecipeStream(url, {
        onCaption: (caption) => {
          setRawCaption(caption)
          setStatus("analyzing")
        },
        onChunk: (chunk) => {
          setMarkdown((prev) => prev + chunk)
        },
        onDone: () => {
          setStatus("idle")
        },
        onError: (error: ApiError) => {
          setErrorMessage(error.message)
          setStatus("error")

          // Map API error to error state
          let recoveryAction: ErrorState["recoveryAction"]
          if (error.errorType === "network") {
            recoveryAction = "check_backend"
          } else if (
            error.errorType === "validation" ||
            error.errorType === "not_found"
          ) {
            recoveryAction = "check_url"
          } else {
            recoveryAction = "retry"
          }

          setErrorState({
            type: error.errorType,
            message: error.message,
            recoveryAction,
          })
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred"
      setErrorMessage(message)
      setStatus("error")
      setErrorState({
        type: "unknown",
        message,
        recoveryAction: "retry",
      })
    }
  }

  const handleSave = async () => {
    if (!markdown) return

    setStatus("saving")
    setErrorMessage("")

    try {
      const result = await saveRecipe(markdown, undefined, url)
      setSavedFilename(result.filename)
      setStatus("success")

      // Reset success status after 3 seconds
      setTimeout(() => setStatus("idle"), 3000)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save")
      setStatus("error")
    }
  }

  const handleEditUrl = () => {
    setStatus("idle")
    setErrorState(null)
    setErrorMessage("")
  }

  const isLoading = ["scraping", "analyzing", "saving"].includes(status)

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
            My Saved Recipes
          </Link>
        </header>

        {/* Input Section */}
        <Card className="p-6 md:p-8 mb-8 fade-in">
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Instagram Reel URL..."
              className="flex-1"
              disabled={isLoading}
              error={!urlValidation.isValid && url.trim().length > 0}
            />
            <Button
              variant="gradient"
              onClick={handleAnalyze}
              disabled={isLoading || !url.trim() || !urlValidation.isValid}
              className="min-w-[160px] md:w-auto w-full"
            >
              {isLoading && status !== "saving" ? (
                <>
                  <Spinner size="sm" className="text-white" />
                  <span>Processing</span>
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  <span>Analyze</span>
                </>
              )}
            </Button>
          </div>

          {/* Inline validation error */}
          {!urlValidation.isValid && url.trim() && (
            <div className="mt-3 text-sm text-red-400">
              {urlValidation.error}
            </div>
          )}

          {/* Status Message */}
          <StatusAlert
            status={status}
            message={statusMessages[status]}
            errorState={errorState}
            savedFilename={savedFilename}
            onRetry={handleAnalyze}
            onEditUrl={handleEditUrl}
          />
        </Card>

        {/* Result Section */}
        {markdown && (
          <div className="mt-16 fade-in">
            <h2 className="text-xl font-semibold text-slate-200 mb-6">
              Extracted Recipe
            </h2>

            {/* Markdown Preview */}
            <MarkdownRenderer content={markdown} />

            {/* Save Button */}
            <div className="mt-8 flex justify-center">
              <Button
                variant="gradient"
                onClick={handleSave}
                disabled={isLoading}
              >
                Save as Markdown
              </Button>
            </div>

            {/* Raw Caption Toggle */}
            {rawCaption && (
              <Collapsible
                open={captionOpen}
                onOpenChange={setCaptionOpen}
                className="mt-6"
              >
                <CollapsibleTrigger>
                  <ChevronRight className="h-4 w-4 transition-transform" />
                  View original caption
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <pre className="mt-3 p-4 bg-slate-800/50 rounded-lg text-sm text-slate-400 whitespace-pre-wrap overflow-x-auto">
                    {rawCaption}
                  </pre>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        )}

        {/* Empty State */}
        {!markdown && status === "idle" && (
          <div className="text-center py-16 text-slate-500">
            <p>Paste an Instagram Reel URL above to extract the recipe</p>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 text-slate-600 text-sm">
          <p>Powered by Ollama (llama3) + yt-dlp + FastAPI</p>
        </footer>
      </div>
    </div>
  )
}

export default App
