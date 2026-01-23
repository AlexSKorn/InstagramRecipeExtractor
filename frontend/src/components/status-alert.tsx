import { CheckCircle, XCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { ErrorState } from "@/types/errors"

type Status = "idle" | "scraping" | "analyzing" | "saving" | "success" | "error"

interface StatusAlertProps {
  status: Status
  message: string
  errorState?: ErrorState | null
  savedFilename?: string
  onRetry?: () => void
  onEditUrl?: () => void
}

export function StatusAlert({
  status,
  message,
  errorState,
  savedFilename,
  onRetry,
  onEditUrl,
}: StatusAlertProps) {
  if (status === "idle") return null

  const isLoading = ["scraping", "analyzing", "saving"].includes(status)

  const variant =
    status === "error"
      ? "destructive"
      : status === "success"
        ? "success"
        : "default"

  return (
    <Alert variant={variant} className="mt-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {isLoading && <Spinner size="sm" />}
          {status === "success" && <CheckCircle className="h-5 w-5" />}
          {status === "error" && <XCircle className="h-5 w-5 flex-shrink-0" />}
          <span className="flex-1">{message}</span>
          {savedFilename && (
            <span className="text-sm opacity-70">({savedFilename})</span>
          )}
        </div>

        {/* Enhanced error details and recovery */}
        {status === "error" && errorState && (
          <AlertDescription className="text-sm space-y-2">
            {/* Error-specific suggestions */}
            {errorState.type === "network" && (
              <div className="pl-8 space-y-1">
                <p className="font-semibold">Troubleshooting steps:</p>
                <ul className="list-disc list-inside space-y-1 opacity-90">
                  <li>Check if the backend is running</li>
                  <li>
                    Try:{" "}
                    <code className="bg-red-500/20 px-1 rounded">
                      docker-compose up
                    </code>
                  </li>
                  <li>
                    Or:{" "}
                    <code className="bg-red-500/20 px-1 rounded">
                      cd backend && uvicorn main:app
                    </code>
                  </li>
                </ul>
              </div>
            )}
            {errorState.type === "not_found" && (
              <div className="pl-8 opacity-90">
                <p>
                  This post may be private, deleted, or the URL is incorrect.
                </p>
              </div>
            )}
            {errorState.type === "timeout" && (
              <div className="pl-8 opacity-90">
                <p>
                  The request took too long. The post might be too large or the
                  backend is overloaded.
                </p>
              </div>
            )}

            {/* Recovery actions */}
            <div className="flex gap-2 pl-8 pt-1">
              {errorState.recoveryAction === "retry" && onRetry && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRetry}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400"
                >
                  Try Again
                </Button>
              )}
              {errorState.recoveryAction === "check_url" && onEditUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onEditUrl}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400"
                >
                  Edit URL
                </Button>
              )}
            </div>
          </AlertDescription>
        )}
      </div>
    </Alert>
  )
}
