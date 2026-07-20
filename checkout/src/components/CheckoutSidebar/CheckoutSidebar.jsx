import React from 'react';
import { useSelector } from 'react-redux';
import {
  selectCartItems,
  selectCartSubtotal,
  selectDiscountAmount,
  selectShippingCost,
  selectTaxAmount,
  selectGrandTotal,
  selectCoupon,
} from '../../../../../cart/src/store/index.js';
import styles from './CheckoutSidebar.module.css';

/**
 * CheckoutSidebar
 *
 * Compact order summary panel displayed on the right side of every
 * checkout step.  Read-only — cart editing is done on the cart page.
 */
const CheckoutSidebar = () => {
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectDiscountAmount);
  const shipping = useSelector(selectShippingCost);
  const tax = useSelector(selectTaxAmount);
  const grandTotal = useSelector(selectGrandTotal);
  const coupon = useSelector(selectCoupon);

  return (
    <aside className={styles.sidebar}>
      <h3 className={styles.title}>Order Summary</h3>

      {/* Item list */}
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <div className={styles.imgWrap}>
              <img
                src={item.image}
                alt={item.name}
                className={styles.img}
                onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/48?text=?'; }}
              />
              <span className={styles.qtyBadge}>{item.quantity}</span>
            </div>
            <div className={styles.itemInfo}>
              <p className={styles.itemName}>{item.name}</p>
              <p className={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.divider} />

      {/* Totals */}
      <dl className={styles.totals}>
        <dt>Subtotal</dt>
        <dd>${subtotal.toFixed(2)}</dd>

        {discount > 0 && (
          <>
            <dt className={styles.discount}>
              Discount {coupon ? `(${coupon.code})` : ''}
            </dt>
            <dd className={styles.discount}>−${discount.toFixed(2)}</dd>
          </>
        )}

        <dt>Shipping</dt>
        <dd className={shipping === 0 ? styles.free : ''}>
          {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
        </dd>

        <dt>Tax (8.5%)</dt>
        <dd>${tax.toFixed(2)}</dd>
      </dl>

      <div className={styles.divider} />

      <div className={styles.grandTotal}>
        <span>Total</span>
        <span>${grandTotal.toFixed(2)}</span>
      </div>
    </aside>
  );
};

export default CheckoutSidebar;
