import React, { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addItem, removeItem, updateQuantity } from '../../store/index.js';
import styles from './CartItem.module.css';

/**
 * CartItem
 *
 * Renders one cart line item with:
 *  - Product image + name + category
 *  - Unit price
 *  - Quantity stepper (− qty +)
 *  - Line total (price × qty)
 *  - Remove button
 *
 * All state changes are dispatched to Redux; the component stays pure.
 */
const CartItem = ({ item }) => {
  const dispatch = useDispatch();

  const decrement = useCallback(() => {
    if (item.quantity <= 1) {
      dispatch(removeItem(item.id));
    } else {
      dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }));
    }
  }, [dispatch, item]);

  const increment = useCallback(() => {
    dispatch(addItem({ ...item, quantity: 1 }));
  }, [dispatch, item]);

  const handleQtyInput = useCallback(
    (e) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val)) {
        dispatch(updateQuantity({ id: item.id, quantity: val }));
      }
    },
    [dispatch, item.id]
  );

  const handleRemove = useCallback(() => {
    dispatch(removeItem(item.id));
  }, [dispatch, item.id]);

  const lineTotal = (item.price * item.quantity).toFixed(2);

  return (
    <li className={styles.item}>
      {/* Thumbnail */}
      <div className={styles.imageWrap}>
        <img
          src={item.image}
          alt={item.name}
          className={styles.image}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://via.placeholder.com/80x80?text=Item';
          }}
        />
      </div>

      {/* Info */}
      <div className={styles.info}>
        <p className={styles.category}>{item.category}</p>
        <h3 className={styles.name}>{item.name}</h3>
        <p className={styles.unitPrice}>${Number(item.price).toFixed(2)} each</p>
      </div>

      {/* Quantity stepper */}
      <div className={styles.qty}>
        <button
          className={styles.qtyBtn}
          onClick={decrement}
          aria-label="Decrease quantity"
          type="button"
        >
          −
        </button>
        <input
          type="number"
          className={styles.qtyInput}
          value={item.quantity}
          min={1}
          max={99}
          onChange={handleQtyInput}
          aria-label={`Quantity for ${item.name}`}
        />
        <button
          className={styles.qtyBtn}
          onClick={increment}
          aria-label="Increase quantity"
          type="button"
        >
          +
        </button>
      </div>

      {/* Line total */}
      <p className={styles.lineTotal}>${lineTotal}</p>

      {/* Remove */}
      <button
        className={styles.removeBtn}
        onClick={handleRemove}
        aria-label={`Remove ${item.name} from cart`}
        type="button"
      >
        ✕
      </button>
    </li>
  );
};

export default React.memo(CartItem);
