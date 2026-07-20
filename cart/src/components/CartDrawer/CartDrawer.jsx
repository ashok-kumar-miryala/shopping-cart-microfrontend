import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CartItem from '../CartItem/CartItem.jsx';
import CartSummary from '../CartSummary/CartSummary.jsx';
import CartEmpty from '../CartEmpty/CartEmpty.jsx';
import {
  selectCartItems,
  selectCartItemCount,
  selectCartOpen,
  setCartOpen,
} from '../../store/index.js';
import styles from './CartDrawer.module.css';

/**
 * CartDrawer
 *
 * Slide-in panel from the right edge of the viewport.
 * Renders the full cart inside a <dialog>-like overlay.
 * Closes on:
 *  - clicking the ✕ button
 *  - pressing Escape
 *  - clicking the backdrop
 *
 * Props:
 *   onCheckout — forwarded to CartSummary's checkout button
 *   onContinue — forwarded to CartEmpty's "Browse Products" button
 */
const CartDrawer = ({ onCheckout, onContinue }) => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectCartOpen);
  const items = useSelector(selectCartItems);
  const itemCount = useSelector(selectCartItemCount);
  const drawerRef = useRef(null);

  const close = useCallback(() => dispatch(setCartOpen(false)), [dispatch]);

  // Keyboard close (Escape)
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [isOpen]);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Focus trap — move focus into drawer on open
  useEffect(() => {
    if (isOpen) drawerRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={styles.backdrop}
        onClick={close}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
      >
        {/* Header */}
        <header className={styles.header}>
          <h2 className={styles.title}>
            Cart
            {itemCount > 0 && (
              <span className={styles.countBadge}>{itemCount}</span>
            )}
          </h2>
          <button
            className={styles.closeBtn}
            onClick={close}
            aria-label="Close cart"
            type="button"
          >
            ✕
          </button>
        </header>

        {/* Body — scrollable */}
        <div className={styles.body}>
          {items.length === 0 ? (
            <CartEmpty onContinue={() => { close(); onContinue?.(); }} />
          ) : (
            <div className={styles.layout}>
              {/* Items */}
              <section>
                <ul className={styles.itemList}>
                  {items.map((item) => (
                    <CartItem key={item.id} item={item} />
                  ))}
                </ul>
              </section>

              {/* Summary */}
              <CartSummary
                onCheckout={() => { close(); onCheckout?.(); }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
