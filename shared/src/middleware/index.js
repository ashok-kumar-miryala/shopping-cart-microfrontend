/**
 * Middleware for logging and error handling
 *
 * Benefits:
 * - Centralized logging
 * - Error tracking
 * - Request/Response logging
 * - Debug information
 *
 * Why shared?
 * - All modules need consistent logging
 * - Error tracking service integration
 * - Debugging across modules
 */

/**
 * Logger Middleware
 * Logs actions and state changes
 */
export const loggerMiddleware = (store) => (next) => (action) => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`[Redux] ${action.type}`);
    console.info('Action:', action);
    console.info('Previous State:', store.getState());
  }

  const result = next(action);

  if (process.env.NODE_ENV === 'development') {
    console.info('New State:', store.getState());
    console.groupEnd();
  }

  return result;
};

/**
 * Error Tracking Middleware
 * Tracks errors and sends to error service
 */
export const errorTrackingMiddleware = (store) => (next) => (action) => {
  try {
    return next(action);
  } catch (error) {
    console.error('Middleware Error:', error);

    // Track error to service (e.g., Sentry)
    // errorService.captureException(error);

    // Dispatch error action
    store.dispatch({
      type: 'ERROR_OCCURRED',
      payload: {
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
      },
    });

    throw error;
  }
};

/**
 * API Middleware
 * Handles API requests/responses
 */
export const apiMiddleware = (store) => (next) => (action) => {
  if (action.type?.includes('API_REQUEST')) {
    console.log('API Request:', action.payload);
    store.dispatch({
      type: 'SET_LOADING',
      payload: true,
    });
  }

  const result = next(action);

  if (action.type?.includes('API_SUCCESS')) {
    store.dispatch({
      type: 'SET_LOADING',
      payload: false,
    });
  }

  if (action.type?.includes('API_FAILURE')) {
    store.dispatch({
      type: 'SET_LOADING',
      payload: false,
    });
    console.error('API Error:', action.payload);
  }

  return result;
};

export default {
  loggerMiddleware,
  errorTrackingMiddleware,
  apiMiddleware,
};
