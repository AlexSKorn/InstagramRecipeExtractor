/**
 * Error type definitions for API error handling.
 */

export type ErrorType =
  | "validation"   // Invalid Instagram URL format
  | "network"      // Backend unreachable
  | "not_found"    // Post private/deleted
  | "processing"   // Backend processing failed
  | "timeout"      // Request timeout
  | "unknown";     // Unexpected error

export interface ErrorState {
  type: ErrorType;
  message: string;
  recoveryAction?: "retry" | "check_url" | "check_backend";
}

/**
 * Custom error class for API errors with error type classification.
 */
export class ApiError extends Error {
  statusCode?: number;
  errorType: ErrorType;

  constructor(
    message: string,
    statusCode?: number,
    errorType: ErrorType = "unknown"
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errorType = errorType;
  }
}
