import React, { Suspense, lazy, useState, useCallback } from 'react';
import { Provider } from 'react-redux';
import store from './store/index.js';
import Header from './components/Header/Header.jsx';
import { injectGlobalStyles } from './utils/injectGlobalStyles.js';
import { ToastContainer } from '../../shared/src/index.js';

// Inject reset + keyframes before first render
injectGlobalStyles();

// ─────────────────────────────────────────────────────────────────────────────
// Lazy remote views
//
// Each import() resolves via Webpack Module Federation → remoteEntry.js.
// The fallback import is used when running the shell in isolation (e.g. tests).
// ─────────────────────────────────────────────────────────────────────────────

const remoteImport = (remotePath, fallbackPath) =>
  lazy(() =>
    import(/* webpackIgnore: true */ remotePath).catch(() =>
      import(fallbackPath)
    )
  );

const ProductsList = remoteImport(
  'products/ProductsList',
  '../../products/src/components/ProductsList.jsx'
);

const CartView = remoteImport(
  'cart/CartView',
  '../../cart/src/components/CartView.jsx'
);

const CheckoutView = remoteImport(
  'checkout/CheckoutView',
  '../../checkout/src/components/CheckoutView.jsx'
);

// ─────────────────────────────────────────────────────────────────────────────
// Page components (thin wrappers so Suspense boundary is per-page)
// ─────────────────────────────────────────────────────────────────────────────

const PAGES = {
  products: ProductsList,
  cart: CartView,
  checkout: CheckoutView,
};

const PageFallback = () => (
  <div style={loadingStyle}>
    <span style={spinnerStyle} />
  </div>
);

/**
 * App — Shell Root
 *
 * Owns:
 *   - Redux Provider (single store shared across all MFEs via MF singleton)
 *   - Navigation state (activePage)
 *   - <Header> with CartBadge and lazy CartDrawer
 *   - Lazy page rendering via Module Federation
 */
export default function App() {
  const [activePage, setActivePage] = useState('products');

  const navigate = useCallback((page) => {
    if (PAGES[page]) setActivePage(page);
  }, []);

  const ActivePage = PAGES[activePage] ?? ProductsList;

  return (
    <Provider store={store}>
      <Header activePage={activePage} onNavigate={navigate} />
      <ToastContainer />

      <main style={{ minHeight: 'calc(100vh - 60px)' }}>
        <Suspense fallback={<PageFallback />}>
          <ActivePage
            /* Pass navigation callbacks down so remotes can redirect */
            onNavigate={navigate}
            onCheckout={() => navigate('checkout')}
            onContinue={() => navigate('products')}
          />
        </Suspense>
      </main>
    </Provider>
  );
}

// ── Styles (stable module-level objects) ─────────────────────────────────────

const loadingStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '80px 0',
};

const spinnerStyle = {
  display: 'block',
  width: '40px',
  height: '40px',
  border: '3px solid #e2e8f0',
  borderTopColor: '#4f46e5',
  borderRadius: '50%',
  animation: 'spin 0.65s linear infinite',
};

