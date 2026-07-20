/**
 * Shared Store — Index
 *
 * Exports the store factory and all Redux utilities so remotes can use them
 * without importing deep paths.
 */

export {
  configureAppStore,
  loadPersistedCart,
  default as configureStore,
} from './configureStore.js';

export {
  createErrorPayload,
  createLoadingState,
  persistMiddleware,
  restorePersistedState,
} from './reduxUtils.js';
