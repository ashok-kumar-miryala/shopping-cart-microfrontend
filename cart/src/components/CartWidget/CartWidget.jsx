import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectCartItemCount,
  selectLastAddedItem,
  setCartOpen,
} from '../../store/index.js';
import styles from './CartWidget.module.css';

/**
 * CartWidget
 *
 * Header cart icon with item count badge.
 * Clicking it opens the CartDrawer.
 *
 * Animates the badge briefly when a new item is added (pulse on lastAddedItem).
 */
const CartWidget = () => {
  const dispatch = useDispatch();
  const count = useSelector(selectCartItemCount);
  const lastAdded = useSelector(selectLastAddedItem);

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={() => dispatch(setCartOpen(true))}
      aria-label={`Open cart, ${count} item${count !== 1 ? 's' : ''}`}
    >
      <span className={styles.icon} aria-hidden="true">🛒</span>
      {count > 0 && (
        <span
          key={lastAdded}           /* re-mounts on new add to trigger animation */
          className={styles.badge}
          aria-live="polite"
          aria-atomic="true"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
};

export default CartWidget;
