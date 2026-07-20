import React from 'react';
import styles from './CartEmpty.module.css';

/**
 * CartEmpty
 *
 * Shown when the cart has no items.
 * Props:
 *   onContinue — callback to navigate back to the product catalogue
 */
const CartEmpty = ({ onContinue }) => (
  <div className={styles.wrapper}>
    <div className={styles.icon} aria-hidden="true">🛒</div>
    <h2 className={styles.title}>Your cart is empty</h2>
    <p className={styles.hint}>
      Looks like you haven't added anything yet.
    </p>
    <button
      type="button"
      className={styles.btn}
      onClick={onContinue}
    >
      Browse Products
    </button>
  </div>
);

export default CartEmpty;
