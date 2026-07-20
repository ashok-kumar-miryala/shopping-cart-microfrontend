/**
 * ApiError
 *
 * A normalized error class that wraps every failure that comes through the
 * Axios layer — network errors, HTTP 4xx/5xx, timeouts, and cancellations.
 *
 * Why a dedicated class instead of plain Error?
 *   • Components receive a consistent shape regardless of failure source.
 *   • Reducers can store structured error payloads in Redux state.
 *   • The `retryable` flag lets the retry middleware decide automatically.
 *   • `code` constants are imported and compared without magic strings.
 */

// ─────────────────────────────────────────────────────────────────────────────
// ERROR CODES
// ─────────────────────────────────────────────────────────────────────────────

export const ERROR_CODES = {
  // Network
  NETWORK_ERROR: 'NETWORK_ERROR',       // No response received (offline, DNS, etc.)
  TIMEOUT: 'TIMEOUT',                   // Request exceeded configured timeout
  CANCELLED: 'CANCELLED',              // Request was cancelled via AbortController

  // HTTP 4xx — client errors (not retryable)
  BAD_REQUEST: 'BAD_REQUEST',           // 400
  UNAUTHORIZED: 'UNAUTHORIZED',         // 401
  FORBIDDEN: 'FORBIDDEN',              // 403
  NOT_FOUND: 'NOT_FOUND',              // 404
  CONFLICT: 'CONFLICT',                // 409
  UNPROCESSABLE: 'UNPROCESSABLE',      // 422
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS', // 429

  // HTTP 5xx — server errors (retryable)
  SERVER_ERROR: 'SERVER_ERROR',         // 500
  BAD_GATEWAY: 'BAD_GATEWAY',          // 502
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // 503
  GATEWAY_TIMEOUT: 'GATEWAY_TIMEOUT',  // 504

  // Catch-all
  UNKNOWN: 'UNKNOWN',
};

// Maps HTTP status codes to error codes
const STATUS_TO_CODE = {
  400: ERROR_CODES.BAD_REQUEST,
  401: ERROR_CODES.UNAUTHORIZED,
  403: ERROR_CODES.FORBIDDEN,
  404: ERROR_CODES.NOT_FOUND,
  409: ERROR_CODES.CONFLICT,
  422: ERROR_CODES.UNPROCESSABLE,
  429: ERROR_CODES.TOO_MANY_REQUESTS,
  500: ERROR_CODES.SERVER_ERROR,
  502: ERROR_CODES.BAD_GATEWAY,
  503: ERROR_CODES.SERVICE_UNAVAILABLE,
  504: ERROR_CODES.GATEWAY_TIMEOUT,
};

// Codes that make sense to retry automatically
const RETRYABLE_CODES = new Set([
  ERROR_CODES.NETWORK_ERROR,
  ERROR_CODES.TIMEOUT,
  ERROR_CODES.SERVER_ERROR,
  ERROR_CODES.BAD_GATEWAY,
  ERROR_CODES.SERVICE_UNAVAILABLE,
  ERROR_CODES.GATEWAY_TIMEOUT,
]);

// ─────────────────────────────────────────────────────────────────────────────
// ApiError CLASS
// ─────────────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  /**
   * @param {object} params
   * @param {string} params.message   - Human-readable message (shown in UI)
   * @param {string} params.code      - ERROR_CODES constant
   * @param {number|null} params.status - HTTP status code (null for network errors)
   * @param {any} params.data         - Response body from the server (if any)
   * @param {string} params.url       - Request URL (for logging)
   * @param {string} params.method    - HTTP method (for logging)
   * @param {Error} params.originalError - Raw Axios error (kept for debugging)
   */
  constructor({ message, code, status = null, data = null, url = '', method = '', originalError = null }) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.data = data;
    this.url = url;
    this.method = method;
    this.originalError = originalError;
    this.retryable = RETRYABLE_CODES.has(code);
    this.timestamp = new Date().toISOString();

    // Maintain proper stack trace in V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }

  /** Serialize to a plain object safe for Redux state (no class instance). */
  toPlainObject() {
    return {
      message: this.message,
      code: this.code,
      status: this.status,
      data: this.data,
      url: this.url,
      method: this.method,
      retryable: this.retryable,
      timestamp: this.timestamp,
    };
  }

  toString() {
    return `ApiError [${this.code}] ${this.status ? `(${this.status}) ` : ''}${this.message}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// FACTORY — build ApiError from an Axios error
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convert a raw Axios error into a structured ApiError.
 *
 * Axios error shapes:
 *   error.response   → server responded with 4xx/5xx
 *   error.request    → request was made but no response received (network)
 *   error.code       → 'ECONNABORTED' (timeout) | 'ERR_CANCELED' (cancelled)
 *   else             → something else went wrong before the request was sent
 */
export const fromAxiosError = (error) => {
  // Cancellation (AbortController or axios.CancelToken)
  if (error.code === 'ERR_CANCELED' || error.name === 'CanceledError') {
    return new ApiError({
      message: 'Request was cancelled',
      code: ERROR_CODES.CANCELLED,
      url: error.config?.url,
      method: error.config?.method,
      originalError: error,
    });
  }

  // Timeout
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError({
      message: 'Request timed out. Please try again.',
      code: ERROR_CODES.TIMEOUT,
      url: error.config?.url,
      method: error.config?.method,
      originalError: error,
    });
  }

  // HTTP error response received
  if (error.response) {
    const { status, data, config } = error.response;
    const code = STATUS_TO_CODE[status] ?? ERROR_CODES.UNKNOWN;
    const message =
      data?.message ||
      data?.error ||
      (typeof data === 'string' ? data : null) ||
      defaultMessageForStatus(status);

    return new ApiError({
      message,
      code,
      status,
      data,
      url: config?.url,
      method: config?.method,
      originalError: error,
    });
  }

  // Network error (no response — server unreachable, CORS preflight blocked, etc.)
  if (error.request) {
    return new ApiError({
      message: 'Network error. Please check your connection.',
      code: ERROR_CODES.NETWORK_ERROR,
      url: error.config?.url,
      method: error.config?.method,
      originalError: error,
    });
  }

  // Something else
  return new ApiError({
    message: error.message || 'An unexpected error occurred',
    code: ERROR_CODES.UNKNOWN,
    url: error.config?.url,
    method: error.config?.method,
    originalError: error,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function defaultMessageForStatus(status) {
  const messages = {
    400: 'Invalid request. Please check your input.',
    401: 'You need to log in to continue.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource was not found.',
    409: 'A conflict occurred. Please refresh and try again.',
    422: 'Validation failed. Please check your input.',
    429: 'Too many requests. Please slow down.',
    500: 'Server error. Please try again later.',
    502: 'Bad gateway. Please try again.',
    503: 'Service temporarily unavailable. Please try again.',
    504: 'Gateway timeout. Please try again.',
  };
  return messages[status] || `Request failed with status ${status}`;
}

export default ApiError;
