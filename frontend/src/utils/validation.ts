/**
 * URL validation utilities for Instagram URLs.
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates an Instagram URL for reels or posts.
 *
 * Matches patterns like:
 * - https://www.instagram.com/reel/ABC123/
 * - https://instagram.com/p/XYZ789/
 * - http://www.instagram.com/reels/DEF456/?utm_source=...
 */
export function validateInstagramUrl(url: string): ValidationResult {
  if (!url || !url.trim()) {
    return { isValid: false, error: "Please enter a URL" };
  }

  const instagramPattern = /^https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|reels|r)\/[\w-]+\/?(?:\?.*)?$/i;

  if (!instagramPattern.test(url.trim())) {
    return {
      isValid: false,
      error: "Please enter a valid Instagram Reel or Post URL"
    };
  }

  return { isValid: true };
}
