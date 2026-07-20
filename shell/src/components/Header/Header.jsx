import React, { memo, Suspense, lazy, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CartBadge from '../CartBadge/CartBadge.jsx';
import { setCartOpen } from '../../../../cart/src/store/index.js';
import styles from './Header.module.css';

// ─────────────────────────────────────────────────────────────────────────────
// Lazy-load CartDrawer from the cart remote.
//
// Why lazy?
//   - The drawer HTML/CSS is only needed after the user clicks the badge.
//   - Module Federation loads the cart remote bundle on first import.
//   - Using React.lazy + Suspense means the main bundle stays lean.
//
// Why import from the cart remote path (not a relative path)?
//   - In production the cart MFE is a separate deployed bundle.
//   - In local dev, webpack resolves `cart/CartDrawer` via remoteEntry.js.
//   - Relative imports would bundle the cart code into the shell chunk.
// ─────────────────────────────────────────────────────────────────────────────
let CartDrawer;
try {
  // Attempt to load from the Module Federation remote
  CartDrawer = lazy(() => import('cart/CartDrawer'));
} catch {
  // Fallback for standalone shell dev (cart remote not running)
  CartDrawer = lazy(() =>
    import('../../../../cart/src/components/CartDrawer/CartDrawer.jsx')
  );
}

/**
 * NavLink — lightweight navigation link (no router yet).
 * Memoized so it doesn't re-render on parent Header re-renders.
 */
const NavLink = memo(function NavLink({ href, children, active }) {
  return (
    <a
      href={href}
      className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
    >
      {children}
    </a>
  );
});

/**
 * Header
 *
 * Shell application header.  Responsibilities:
 *   - Brand identity (logo + app name)
 *   - Primary navigation links
 *   - CartBadge (real-time item count from Redux)
 *   - CartDrawer (lazy-loaded, rendered at root level to avoid z-index issues)
 *
 * Memoized with React.memo — the header has no frequently-changing props
 * so it should almost never re-render.  CartBadge handles its own
 * subscriptions internally.
 *
 * Props:
 *   activePage — string key for the current nav link ("products" | "cart" | etc.)
 *   onNavigate — (page: string) => void  — notifies App to switch views
 */
const Header = memo(function Header({ activePage = 'products', onNavigate }) {
  const dispatch = useDispatch();
  const [drawerMounted, setDrawerMounted] = useState(false);

  // Mount the drawer lazily — only after first click.
  // This avoids loading the cart remote bundle until the user actually wants it.
  const openCart = useCallback(() => {
    setDrawerMounted(true);
    dispatch(setCartOpen(true));
  }, [dispatch]);

  return (
    <>
      <header className={styles.header} role="banner">
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon} aria-hidden="true">🛒</span>
          <span className={styles.brandName}>ShopMF</span>
        </div>

        {/* Nav */}
        <nav className={styles.nav} aria-label="Main navigation">
          <NavLink
            href="#products"
            active={activePage === 'products'}
            onClick={() => onNavigate?.('products')}
          >
            Products
          </NavLink>
          <NavLink
            href="#cart"
            active={activePage === 'cart'}
            onClick={() => onNavigate?.('cart')}
          >
            My Cart
          </NavLink>
          <NavLink
            href="#checkout"
            active={activePage === 'checkout'}
            onClick={() => onNavigate?.('checkout')}
          >
            Checkout
          </NavLink>
        </nav>

        {/* Cart badge — real-time, memoized */}
        <div className={styles.actions}>
          <CartBadge onClick={openCart} label="Open cart" />
        </div>
      </header>

      {/* CartDrawer rendered at root — only after first click to avoid
          loading the cart remote bundle on initial page load */}
      {drawerMounted && (
        <Suspense fallback={null}>
          <CartDrawer
            onCheckout={() => onNavigate?.('checkout')}
            onContinue={() => onNavigate?.('products')}
          />
        </Suspense>
      )}
    </>
  );
});

export default Header;
