import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CartItem from './CartItem/CartItem.jsx';
import CartSummary from './CartSummary/CartSummary.jsx';
import CartEmpty from './CartEmpty/CartEmpty.jsx';
import {
  selectCartItems,
  selectCartItemCount,
  clearCart,
} from '../store/index.js';
import styles from './CartView.module.css';

/**
 * CartView — full-page cart layout.
 *
 * Layout:
 *   ┌──────────────────────────────────┬──────────────────┐
 *   │ Cart (N items)  [Clear all]      │                  │
 *   │ ─────────────────────────────── │  Order Summary   │
 *   │ CartItem                         │  (sticky)        │
 *   │ CartItem                         │                  │
 *   │ ...                              │                  │
 *   │ ← Continue Shopping              │                  │
 *   └──────────────────────────────────┴──────────────────┘
 *
 * Props:
 *   onCheckout  — navigate to the checkout page
 *   onContinue  — navigate back to the products page
 */
const CartView = ({ onCheckout, onContinue }) => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const itemCount = useSelector(selectCartItemCount);

  // Listen for the cart:add DOM event fired by the products MFE.
  // This allows products to add items without directly importing from
  // the cart slice — decoupled via a custom DOM event.
  useEffect(() => {
    const handleCartAdd = (e) => {
      const { product, quantity = 1 } = e.detail ?? {};
      if (product) {
        import('../store/index.js').then(({ addItem }) => {
          dispatch(addItem({ ...product, quantity }));
        });
      }
    };
    window.addEventListener('cart:add', handleCartAdd);
    return () => window.removeEventListener('cart:add', handleCartAdd);
  }, [dispatch]);

  return (
    <main className={styles.page}>
      {/* Page header */}
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>
          Shopping Cart
          {itemCount > 0 && (
            <span className={styles.itemCount}>
              {itemCount} item{itemCount !== 1 ? 's' : ''}
            </span>
          )}
        </h1>

        {items.length > 0 && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => dispatch(clearCart())}
          >
            Clear all
          </button>
        )}
      </header>

      {items.length === 0 ? (
        <CartEmpty onContinue={onContinue} />
      ) : (
        <div className={styles.layout}>
          {/* Left: Cart items */}
          <section className={styles.itemsSection}>
            <ul className={styles.itemList}>
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </ul>

            <div className={styles.continueRow}>
              <button
                type="button"
                className={styles.continueBtn}
                onClick={onContinue}
              >
                ← Continue Shopping
              </button>
            </div>
          </section>

          {/* Right: Summary */}
          <div className={styles.summaryColumn}>
            <CartSummary onCheckout={onCheckout} />
          </div>
        </div>
      )}
    </main>
  );
};

export { CartView };
export default CartView;

