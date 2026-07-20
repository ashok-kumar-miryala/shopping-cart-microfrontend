/**
 * Shell App — Root Redux Store
 *
 * This is the ONE store instance for the entire application.
 * It combines reducers from all three remote modules and applies shared
 * middleware (cart persistence, DevTools).
 *
 * ─── Why the store lives in the shell ───────────────────────────────────────
 *
 * In a Micro Frontend architecture the shell (host) is the only app that
 * runs at all times. Remotes are loaded lazily.  The store must therefore
 * be created by the shell and passed down — or exported as a singleton that
 * every module shares via Module Federation.
 *
 * Webpack Module Federation is configured so that `react-redux` and
 * `@reduxjs/toolkit` are singletons (eager: true).  This guarantees:
 *   • Only ONE copy of React and Redux exists in the browser.
 *   • Every `useSelector` / `useDispatch` in remotes accesses this store.
 *   • There is no state duplication between products/cart/checkout.
 *
 * ─── Data flow ───────────────────────────────────────────────────────────────
 *
 *   User interacts with ProductsList (Remote)
 *         ↓
 *   dispatch(addItem(product))   ← cartSlice action
 *         ↓
 *   Root Store (Shell)           ← single source of truth
 *         ↓
 *   state.cart.items updated
 *         ↓
 *   CartBadge (Shell) re-renders ← reads same store
 *   CartView (Remote) re-renders ← reads same store
 */

import { configureAppStore } from '../../../shared/src/store/configureStore.js';
import { productsReducer } from '../../../products/src/store/index.js';
import { cartReducer } from '../../../cart/src/store/index.js';
import { checkoutReducer } from '../../../checkout/src/store/index.js';

// ─────────────────────────────────────────────────────────────────────────────
// CREATE STORE
//
// Register all module reducers under their state namespace:
//   state.products  → productsSlice
//   state.cart      → cartSlice (+ localStorage persistence)
//   state.checkout  → checkoutSlice
// ─────────────────────────────────────────────────────────────────────────────

const store = configureAppStore({
  products: productsReducer,
  cart: cartReducer,
  checkout: checkoutReducer,
});

// ─────────────────────────────────────────────────────────────────────────────
// HOT MODULE REPLACEMENT
//
// In development, when a slice file changes, replace its reducer without
// losing the rest of the state tree.
// ─────────────────────────────────────────────────────────────────────────────

if (process.env.NODE_ENV === 'development' && module.hot) {
  module.hot.accept(
    [
      '../../../products/src/store/features/productsSlice.js',
      '../../../cart/src/store/features/cartSlice.js',
      '../../../checkout/src/store/features/checkoutSlice.js',
    ],
    () => {
      const { productsReducer: newProducts } = require('../../../products/src/store/index.js');
      const { cartReducer: newCart } = require('../../../cart/src/store/index.js');
      const { checkoutReducer: newCheckout } = require('../../../checkout/src/store/index.js');

      store.replaceReducer({
        products: newProducts,
        cart: newCart,
        checkout: newCheckout,
      });
    }
  );
}

export default store;
