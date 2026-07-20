/**
 * Redux Utilities
 *
 * Common Redux patterns and utilities used across modules.
 * Benefits:
 * - Consistent Redux usage
 * - Reduced boilerplate
 * - Reusable patterns
 */

/**
 * Create async thunk error handler
 *
 * Standardizes error handling for all async operations
 */
export const createErrorPayload = (error) => ({
  message: error?.message || 'An error occurred',
  status: error?.response?.status,
  data: error?.response?.data,
});

/**
 * Create loading state
 *
 * Standardizes loading states for components
 */
export const createLoadingState = () => ({
  loading: false,
  error: null,
  data: null,
});

/**
 * Combine multiple slices
 *
 * Helper to merge multiple reducer slices into store
 */
export const combineReducers = (reducers) => reducers;

/**
 * Persist state to localStorage
 *
 * Middleware to automatically persist Redux state
 */
export const persistMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  try {
    localStorage.setItem('reduxState', JSON.stringify(state));
  } catch (error) {
    console.error('Failed to persist state:', error);
  }

  return result;
};

/**
 * Restore state from localStorage
 *
 * Load persisted state on app startup
 */
export const restorePersistedState = () => {
  try {
    const persisted = localStorage.getItem('reduxState');
    return persisted ? JSON.parse(persisted) : undefined;
  } catch (error) {
    console.error('Failed to restore state:', error);
    return undefined;
  }
};
