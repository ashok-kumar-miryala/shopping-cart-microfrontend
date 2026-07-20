import axios from 'axios';
import { fromAxiosError } from './ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────

export const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

const DEFAULT_TIMEOUT = 15_000;

const RETRY_CONFIG = {
  maxRetries: 3,
  baseDelayMs: 300,
  backoffFactor: 2,
  retryableStatuses: new Set([500, 502, 503, 504]),
};

// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL LOADING STATE
//
// Tracks in-flight request count. Modules subscribe to know when to show
// a top-level progress indicator (NProgress, spinner overlay, etc.)
//
// Usage:
//   const unsub = loadingState.subscribe(isLoading => setShowBar(isLoading));
//   return () => unsub(); // cleanup in useEffect
// ─────────────────────────────────────────────────────────────────────────────

let _activeRequests = 0;
const _subscribers = new Set();

export const loadingState = {
  get isLoading() { return _activeRequests > 0; },
  get count() { return _activeRequests; },

  subscribe(fn) {
    _subscribers.add(fn);
    return () => _subscribers.delete(fn);
  },
};

function inc() {
  _activeRequests++;
  if (_activeRequests === 1) _subscribers.forEach((fn) => fn(true));
}

function dec() {
  _activeRequests = Math.max(0, _activeRequests - 1);
  if (_activeRequests === 0) _subscribers.forEach((fn) => fn(false));
}

// ─────────────────────────────────────────────────────────────────────────────
// RETRY HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function shouldRetry(error) {
  // Never retry cancellations
  if (error.code === 'ERR_CANCELED' || axios.isCancel(error)) return false;
  // Retry when there is no response (network / timeout)
  if (!error.response) return true;
  return RETRY_CONFIG.retryableStatuses.has(error.response.status);
}

// ─────────────────────────────────────────────────────────────────────────────
// AXIOS INSTANCE
// ─────────────────────────────────────────────────────────────────────────────

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// REQUEST INTERCEPTORS
//
// Runs before every request leaves the browser:
//   1. Attach Authorization header if auth token is present.
//   2. Attach a unique X-Request-ID for log correlation on the server.
//   3. Increment global loading counter (unless marked _silent).
//   4. Record start timestamp for response timing.
//   5. Initialise retry counter on first attempt.
// ─────────────────────────────────────────────────────────────────────────────

apiClient.interceptors.request.use(
  (config) => {
    // 1. Auth token
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 2. Request ID (pass to backend for distributed tracing)
    config.headers['X-Request-ID'] =
      `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    // 3. Loading counter — skip for background/silent requests
    if (!config._silent) inc();

    // 4. Timing
    config._startTime = Date.now();

    // 5. Retry state
    config._retryCount = config._retryCount ?? 0;

    return config;
  },
  (error) => {
    dec();
    return Promise.reject(fromAxiosError(error));
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSE INTERCEPTORS
//
// Runs on every response (success and error):
//
// SUCCESS path:
//   1. Decrement loading counter.
//   2. Log request timing in development.
//
// ERROR path:
//   1. Decrement loading counter.
//   2. Handle 401 — clear token, dispatch DOM event so the shell can redirect.
//   3. Retry with exponential back-off for retryable errors (up to maxRetries).
//   4. Convert raw Axios error to ApiError before re-throwing.
// ─────────────────────────────────────────────────────────────────────────────

apiClient.interceptors.response.use(
  // ── Success ────────────────────────────────────────────────────────────────
  (response) => {
    if (!response.config._silent) dec();

    if (process.env.NODE_ENV === 'development') {
      const ms = Date.now() - (response.config._startTime ?? 0);
      console.debug(
        `[API] ✓ ${response.config.method?.toUpperCase()} ${response.config.url} ${response.status} (${ms}ms)`
      );
    }

    return response;
  },

  // ── Error ──────────────────────────────────────────────────────────────────
  async (error) => {
    const config = error.config;

    if (!config?._silent) dec();

    // 401 → session expired
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      // Fire a DOM event — shell listens and redirects without tight coupling
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('api:unauthorized'));
      }
      return Promise.reject(fromAxiosError(error));
    }

    // Retry with exponential back-off
    if (config && shouldRetry(error) && config._retryCount < RETRY_CONFIG.maxRetries) {
      config._retryCount++;

      const delay =
        RETRY_CONFIG.baseDelayMs *
        Math.pow(RETRY_CONFIG.backoffFactor, config._retryCount - 1);

      if (process.env.NODE_ENV === 'development') {
        console.warn(
          `[API] ↻ retry ${config._retryCount}/${RETRY_CONFIG.maxRetries} → ${config.url} (${delay}ms)`
        );
      }

      await sleep(delay);
      if (!config._silent) inc();
      return apiClient(config);
    }

    if (process.env.NODE_ENV === 'development') {
      const ms = Date.now() - (config?._startTime ?? 0);
      console.error(
        `[API] ✗ ${config?.method?.toUpperCase()} ${config?.url} → ${error.response?.status ?? 'ERR'} (${ms}ms)`
      );
    }

    return Promise.reject(fromAxiosError(error));
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// CANCELLATION HELPER
//
// Creates a cancel token backed by AbortController.
// Use in React useEffect to cancel in-flight requests on unmount:
//
//   useEffect(() => {
//     const { signal, cancel } = createCancelToken();
//     productService.getAll({}, signal);
//     return cancel; // cleanup
//   }, []);
// ─────────────────────────────────────────────────────────────────────────────

export const createCancelToken = () => {
  const controller = new AbortController();
  return {
    signal: controller.signal,
    cancel: (reason = 'Component unmounted') => controller.abort(reason),
  };
};

export default apiClient;
