import { configureStore } from '@reduxjs/toolkit';
import toastReducer from './toastSlice.js';

// ─────────────────────────────────────────────────────────────────────────────
// CART PERSISTENCE
//
// Only cart items are persisted to localStorage — other state (products list,
// checkout form) is always fresh from the server.
//
// Strategy: A custom middleware serializes state.cart.items after every action
// and writes them to localStorage. On startup, loadPersistedCart() reads them
// back as preloadedState. This is simpler and more controlled than redux-persist.
// ─────────────────────────────────────────────────────────────────────────────

const CART_STORAGE_KEY = 'cart_items';

/**
 * Read persisted cart items from localStorage.
 * Returns undefined (not []) so Redux uses the slice's own default if the key
 * is missing — important for first-ever visits.
 */
export const loadPersistedCart = () => {
  try {
    const serialized = localStorage.getItem(CART_STORAGE_KEY);
    if (serialized === null) return undefined;
    return { cart: { items: JSON.parse(serialized) } };
  } catch {
    return undefined;
  }
};

/**
 * Cart persistence middleware.
 *
 * Runs after every action. If the cart items array changed, serializes and
 * writes to localStorage. The check prevents unnecessary writes on unrelated
 * actions (e.g., products/fetchProducts/fulfilled).
 */
const cartPersistenceMiddleware = (storeAPI) => (next) => (action) => {
  const prevItems = storeAPI.getState().cart?.items;
  const result = next(action);
  const nextItems = storeAPI.getState().cart?.items;

  if (prevItems !== nextItems) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems ?? []));
    } catch (err) {
      console.warn('[Redux] Cart persistence failed:', err);
    }
  }

  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURE STORE
//
// Accepts an object of reducers so the shell app (and each remote in standalone
// mode) can register exactly the slices it needs.
//
// Usage (shell app):
//   import { configureAppStore } from '@shared/store/configureStore';
//   import { productsReducer } from '@products/store';
//   import { cartReducer }     from '@cart/store';
//   import { checkoutReducer } from '@checkout/store';
//
//   const store = configureAppStore({
//     products: productsReducer,
//     cart:     cartReducer,
//     checkout: checkoutReducer,
//   });
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create and return the Redux store.
 *
 * @param {object} additionalReducers  - Slice reducers keyed by state namespace
 * @returns Redux store instance
 */
export const configureAppStore = (additionalReducers = {}) => {
  const preloadedState = loadPersistedCart();

  return configureStore({
    reducer: {
      toast: toastReducer,
      // Additional reducers injected per module
      ...additionalReducers,
    },

    // ── Middleware ────────────────────────────────────────────────────────
    middleware: (getDefaultMiddleware) => {
      const middlewares = getDefaultMiddleware({
        // Disable the serializable check for async thunk meta (timestamps, etc.)
        serializableCheck: {
          ignoredActions: [
            'products/fetchProducts/pending',
            'products/fetchProductById/pending',
            'products/searchProducts/pending',
            'cart/syncWithServer/pending',
            'cart/applyCoupon/pending',
            'checkout/submitOrder/pending',
            'checkout/processPayment/pending',
          ],
        },
      });

      return middlewares.concat(cartPersistenceMiddleware);
    },

    // ── Redux DevTools ────────────────────────────────────────────────────
    // Automatically disabled in production.
    // In development, opens in browser at chrome://extensions → Redux DevTools.
    devTools: process.env.NODE_ENV !== 'production'
      ? {
          name: 'Shopping Cart MF',
          // Trace enabled for action source tracking
          trace: true,
          traceLimit: 25,
        }
      : false,

    // ── Preloaded State ───────────────────────────────────────────────────
    // Injects persisted cart items on first render so the cart is instantly
    // populated without waiting for any async operation.
    preloadedState,
  });
};

export default configureAppStore;
