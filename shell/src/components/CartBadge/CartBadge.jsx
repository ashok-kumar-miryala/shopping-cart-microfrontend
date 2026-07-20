import React, { memo } from 'react';
import { useSelector } from 'react-redux';

// ─────────────────────────────────────────────────────────────────────────────
// Selector
//
// selectCartItemCount is already a `createSelector` memoized selector defined
// in cartSlice.  It derives from `state.cart.items` and recomputes only when
// the items array reference changes — never on unrelated state updates.
//
// We import it from the cartSlice source directly (not from the cart remote)
// because the shell owns the store.  The cart remote shares the same singleton
// store via Module Federation, so both sides see the same state.
// ─────────────────────────────────────────────────────────────────────────────
import { selectCartItemCount } from '../../../cart/src/store/index.js';

/**
 * CartBadgeCount
 *
 * Internal: renders just the numeric pill.
 * Wrapped with React.memo — only re-renders when `count` changes.
 *
 * Performance notes:
 *   1. useSelector with a memoized selector → subscribes to the minimal
 *      slice of state needed.  No re-render unless items array changes.
 *   2. React.memo on the outer component → prevents re-render when the
 *      parent (Header) re-renders for unrelated reasons.
 *   3. The "pop" animation re-mounts via `key={count}` so CSS animation
 *      fires on each new add without needing JS timing.
 */
const CartBadgeCount = memo(function CartBadgeCount({ count }) {
  if (count <= 0) return null;
  return (
    <span
      key={count}               /* triggers animation on every count change */
      style={styles.badge}
      aria-label={`${count} item${count !== 1 ? 's' : ''} in cart`}
      aria-live="polite"
      aria-atomic="true"
    >
      {count > 99 ? '99+' : count}
    </span>
  );
});

/**
 * CartBadge
 *
 * Drop-in cart button for the shell header.
 * Clicking it calls `onClick` (typically opens CartDrawer).
 *
 * Props:
 *   onClick  — called when the button is pressed
 *   label    — accessible button label (default: "Open cart")
 */
const CartBadge = memo(function CartBadge({ onClick, label = 'Open cart' }) {
  const count = useSelector(selectCartItemCount);

  return (
    <button
      type="button"
      onClick={onClick}
      style={styles.btn}
      aria-label={`${label}, ${count} item${count !== 1 ? 's' : ''}`}
    >
      <span style={styles.icon} aria-hidden="true">🛒</span>
      <CartBadgeCount count={count} />
    </button>
  );
});

// ── Inline styles ─────────────────────────────────────────────────────────────
// Using plain objects avoids an additional CSS Module file in the shell.
// These are stable object references (module-level) so they don't cause
// React to think styles changed on every render.

const styles = {
  btn: {
    position: 'relative',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px 10px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    transition: 'background 0.15s',
  },
  icon: {
    fontSize: '24px',
    lineHeight: 1,
  },
  badge: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    minWidth: '18px',
    height: '18px',
    padding: '0 4px',
    background: '#ef4444',
    color: '#fff',
    borderRadius: '9px',
    fontSize: '10px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: '1',
    border: '2px solid #1a1a2e',   /* matches header bg for "cutout" effect */
    animation: 'cartBadgePop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    boxSizing: 'border-box',
  },
};

export default CartBadge;
