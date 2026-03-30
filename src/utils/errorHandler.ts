/**
 * Error Handler Utility
 * Extracts real error messages from API errors for display in UI
 */

export interface ApiError extends Error {
  status?: number;
  statusText?: string;
  data?: any;
  url?: string;
  info?: any;
}

/**
 * Extract the most specific error message from an API error
 * @param error - The error object from API call
 * @returns User-friendly error message
 */
export function getErrorMessage(error: any): string {
  // If it's already a string, return it
  if (typeof error === 'string') {
    return error;
  }

  // If it's not an error object, return generic message
  if (!error) {
    return 'An unknown error occurred';
  }

  // Try to extract error message from various sources
  const message = 
    error.message ||
    error.error ||
    error.data?.error ||
    error.data?.message ||
    error.data?.details ||
    error.info?.error ||
    error.info?.message ||
    error.statusText ||
    'An error occurred';

  // Log full error for debugging
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error('🔍 ERROR HANDLER - Extracting message from error:');
  console.error('📝 Extracted Message:', message);
  console.error('📋 Full Error Object:', error);
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  return message;
}

/**
 * Get detailed error information for debugging
 * @param error - The error object from API call
 * @returns Detailed error information
 */
export function getErrorDetails(error: any): {
  message: string;
  status?: number;
  statusText?: string;
  url?: string;
  data?: any;
} {
  return {
    message: getErrorMessage(error),
    status: error.status,
    statusText: error.statusText,
    url: error.url,
    data: error.data || error.info,
  };
}

/**
 * Format error for display in toast/alert
 * @param error - The error object from API call
 * @param fallbackMessage - Optional fallback message
 * @returns Formatted error message
 */
export function formatErrorForDisplay(error: any, fallbackMessage?: string): string {
  const message = getErrorMessage(error);
  
  // If we have a status code, include it
  if (error.status) {
    return `Error ${error.status}: ${message}`;
  }
  
  return message || fallbackMessage || 'An error occurred';
}

/**
 * Check if error is a specific type
 * @param error - The error object
 * @param status - HTTP status code to check
 * @returns True if error matches status
 */
export function isErrorStatus(error: any, status: number): boolean {
  return error?.status === status;
}

/**
 * Check if error is authentication related
 * @param error - The error object
 * @returns True if 401 or 403
 */
export function isAuthError(error: any): boolean {
  return isErrorStatus(error, 401) || isErrorStatus(error, 403);
}

/**
 * Check if error is validation related
 * @param error - The error object
 * @returns True if 400 or 422
 */
export function isValidationError(error: any): boolean {
  return isErrorStatus(error, 400) || isErrorStatus(error, 422);
}

/**
 * Check if error is server error
 * @param error - The error object
 * @returns True if 500+
 */
export function isServerError(error: any): boolean {
  return error?.status >= 500;
}

/**
 * Log error with full details (for debugging)
 * @param context - Context where error occurred
 * @param error - The error object
 */
export function logError(context: string, error: any): void {
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error(`❌ ERROR in ${context}:`);
  console.error('📝 Message:', getErrorMessage(error));
  console.error('📊 Status:', error.status);
  console.error('📍 URL:', error.url);
  console.error('📋 Data:', error.data || error.info);
  console.error('🔍 Full Error:', error);
  console.error('📚 Stack:', error.stack);
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}
