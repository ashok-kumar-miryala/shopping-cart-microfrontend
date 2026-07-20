import React from 'react';
import { useSelector } from 'react-redux';
import CouponInput from '../CouponInput/CouponInput.jsx';
import {
  selectCartSubtotal,
  selectDiscountAmount,
  selectShippingCost,
  selectTaxAmount,
  selectGrandTotal,
  selectCoupon,
  selectShippingInfo,
} from '../../store/index.js';
import styles from './CartSummary.module.css';

/**
 * CartSummary
 *
 * Financial breakdown panel:
 *   Subtotal
 *   Discount (if coupon applied)
 *   Shipping (free / flat rate)
 *   Tax (8.5%)
 *   ─────────
 *   Grand Total
 *
 * Also renders the CouponInput widget.
 *
 * Props:
 *   onCheckout — callback for the "Proceed to Checkout" button
 */
const CartSummary = ({ onCheckout }) => {
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectDiscountAmount);
  const shipping = useSelector(selectShippingCost);
  const tax = useSelector(selectTaxAmount);
  const grandTotal = useSelector(selectGrandTotal);
  const coupon = useSelector(selectCoupon);
  const shippingInfo = useSelector(selectShippingInfo);

  return (
    <aside className={styles.summary}>
      <h2 className={styles.title}>Order Summary</h2>

      {/* Free shipping progress banner */}
      {!shippingInfo.isFree && subtotal > 0 && (
        <div className={styles.shippingBanner}>
          <span>🚚</span>
          <span>
            Add <strong>${shippingInfo.remaining}</strong> more for FREE shipping!
          </span>
        </div>
      )}
      {shippingInfo.isFree && subtotal > 0 && (
        <div className={`${styles.shippingBanner} ${styles.shippingBannerFree}`}>
          <span>🎉</span>
          <span>You qualify for <strong>FREE shipping!</strong></span>
        </div>
      )}

      {/* Breakdown table */}
      <dl className={styles.rows}>
        <Row label="Subtotal" value={fmt(subtotal)} />

        {discount > 0 && (
          <Row
            label={`Discount ${coupon ? `(${coupon.code})` : ''}`}
            value={`−${fmt(discount)}`}
            className={styles.discountRow}
          />
        )}

        <Row
          label="Shipping"
          value={shipping === 0 ? 'FREE' : fmt(shipping)}
          valueClassName={shipping === 0 ? styles.freeText : ''}
        />

        <Row label={`Tax (8.5%)`} value={fmt(tax)} />
      </dl>

      <div className={styles.divider} />

      {/* Grand total */}
      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>Grand Total</span>
        <span className={styles.totalValue}>{fmt(grandTotal)}</span>
      </div>

      <div className={styles.divider} />

      {/* Coupon */}
      <div className={styles.couponSection}>
        <p className={styles.couponLabel}>Have a coupon?</p>
        <CouponInput />
      </div>

      <div className={styles.divider} />

      {/* Checkout CTA */}
      <button
        className={styles.checkoutBtn}
        onClick={onCheckout}
        disabled={subtotal === 0}
        type="button"
      >
        Proceed to Checkout →
      </button>

      <p className={styles.secureNote}>🔒 Secure checkout · SSL encrypted</p>
    </aside>
  );
};

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n) => `$${Number(n).toFixed(2)}`;

const Row = ({ label, value, className = '', valueClassName = '' }) => (
  <>
    <dt className={`${styles.rowLabel} ${className}`}>{label}</dt>
    <dd className={`${styles.rowValue} ${valueClassName} ${className}`}>{value}</dd>
  </>
);

export default CartSummary;
