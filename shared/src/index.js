/**
 * Shared Library - Main Export
 *
 * This is the entry point for all shared utilities.
 * Each micro-frontend imports from this shared library.
 *
 * Architecture Benefits:
 * - Single source of truth
 * - Version controlled together
 * - No duplication across modules
 * - Consistent patterns
 */

// API & Services
export { default as apiClient, ApiClient } from './api/client.js';
export { default as apiEndpoints } from './api/endpoints.js';
export {
  productService,
  cartService,
  orderService,
  authService,
  paymentService,
} from './api/services.js';

// Redux Store & Utilities
export { configureStore, default as store } from './store/configureStore.js';
export { addToast, removeToast, selectToasts } from './store/toastSlice.js';
export {
  createErrorPayload,
  createLoadingState,
  persistMiddleware,
  rehydrateState,
} from './store/reduxUtils.js';

// Constants
export * from './constants/index.js';

// Hooks
export {
  useFetch,
  useCart,
  useAuth,
  useLocalStorage,
  useDebounce,
  usePrevious,
} from './hooks/index.js';

// Components
export { ErrorBoundary, Loader, SkeletonLoader, ToastContainer } from './components/index.js';

// Utilities
export {
  formatCurrency,
  parseError,
  isValidEmail,
  isValidPassword,
  debounce,
  throttle,
  sortBy,
  filterBy,
  groupBy,
  flattenObject,
  deepClone,
  formatDate,
  formatTime,
  truncate,
  capitalize,
  parseQueryString,
  objectToQueryString,
} from './utils/index.js';

// Middleware
export {
  loggerMiddleware,
  errorTrackingMiddleware,
  apiMiddleware,
} from './middleware/index.js';

/**
 * Shared Library Usage Examples
 *
 * ============================================
 * In Products Module:
 * ============================================
 * import {
 *   apiClient,
 *   productService,
 *   useFetch,
 *   ErrorBoundary,
 *   ROUTES,
 * } from '@shared';
 *
 * ============================================
 * In Cart Module:
 * ============================================
 * import {
 *   store,
 *   cartService,
 *   useCart,
 *   Loader,
 *   formatCurrency,
 * } from '@shared';
 *
 * ============================================
 * In Shell (Host):
 * ============================================
 * import {
 *   ErrorBoundary,
 *   configureStore,
 *   STORAGE_KEYS,
 * } from '@shared';
 *
 * ============================================
 * Why Each Utility Belongs in Shared:
 * ============================================
 *
 * API Layer (api/):
 *   - Axios instance with centralized auth & error handling
 *   - All modules need same base URL, interceptors, token management
 *   - Services encapsulate business logic (easier testing)
 *   - Prevents code duplication across cart/products/checkout
 *
 * Redux Store (store/):
 *   - Single store instance shared by all modules
 *   - Prevents state fragmentation & sync issues
 *   - Middleware setup consistent across all remotes
 *   - Utilities support dynamic reducer injection
 *
 * Constants (constants/):
 *   - Routes, status codes, error messages = no magic strings
 *   - Single source of truth for API endpoints, storage keys
 *   - Easier to maintain (change once, applies everywhere)
 *   - Prevents inconsistencies between modules
 *
 * Custom Hooks (hooks/):
 *   - Reduce component boilerplate (useFetch replaces useState+useEffect)
 *   - Consistent patterns: all modules use same hooks
 *   - Encapsulates complex logic (useCart hides cart operations)
 *   - Easier testing via hook mocking
 *
 * Components (components/):
 *   - ErrorBoundary catches crashes in all remotes
 *   - Loader/SkeletonLoader provide consistent loading UI
 *   - Prevents each module implementing own versions
 *   - Reduces bundle size (shared dependency)
 *
 * Utilities (utils/):
 *   - Common operations: formatting, validation, array/object manipulation
 *   - DRY principle: write once, use everywhere
 *   - Consistent implementations (all modules validate same way)
 *   - Single place to fix bugs
 *
 * Middleware (middleware/):
 *   - Centralized logging for all Redux actions
 *   - Unified error tracking (integrates with Sentry, etc.)
 *   - Consistent debugging experience across modules
 *   - All modules use same logger setup
 *
 * ============================================
 * Architecture Pattern:
 * ============================================
 *
 * User Interaction:
 *   ↓
 * Component calls custom hook (useCart, useFetch)
 *   ↓
 * Hook calls service (cartService, productService)
 *   ↓
 * Service calls apiClient (with auth interceptor)
 *   ↓
 * Axios makes HTTP request to backend
 *   ↓
 * Response interceptor handles errors/auth
 *   ↓
 * Service processes response
 *   ↓
 * Hook updates component state
 *   ↓
 * Component re-renders with new data
 *
 * ============================================
 * Module Federation with Shared Library:
 * ============================================
 *
 * Shell (Host) loads:
 *   - Shared library (singleton)
 *   - Products remote (uses shared)
 *   - Cart remote (uses shared)
 *   - Checkout remote (uses shared)
 *
 * All remotes access:
 *   - Same Redux store instance
 *   - Same apiClient with same auth
 *   - Same constants (no duplication)
 *   - Same hooks (no re-implementation)
 *
 * Benefits:
 *   - Smaller bundle (shared code not duplicated)
 *   - Consistent state across modules
 *   - Single API configuration
 *   - Unified error handling
 */
