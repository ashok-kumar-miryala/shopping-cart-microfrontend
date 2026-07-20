import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectOrderDetails,
  selectOrderId,
  resetCheckout,
} from '../../store/index.js';
import styles from './OrderConfirmation.module.css';

/**
 * OrderConfirmation
 *
 * Shown after a successful order placement.
 * Displays order number, estimated delivery, and a summary.
 *
 * Props:
 *   onContinue — navigate back to the products page
 */
const OrderConfirmation = ({ onContinue }) => {
  const dispatch = useDispatch();
  const orderId = useSelector(selectOrderId);
  const details = useSelector(selectOrderDetails);
  const confettiRef = useRef(false);

  // Fire a one-time confetti burst (if the tiny confetti lib is loaded;
  // if not, silently skipped — no hard dependency).
  useEffect(() => {
    if (confettiRef.current) return;
    confettiRef.current = true;
    try {
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
      }
    } catch { /* ignore */ }
  }, []);

  const handleContinue = () => {
    dispatch(resetCheckout());
    onContinue?.();
  };

  return (
    <div className={styles.wrapper}>
      {/* Success icon */}
      <div className={styles.iconWrap} aria-hidden="true">
        <span className={styles.icon}>✅</span>
      </div>

      <h1 className={styles.title}>Order Placed!</h1>
      <p className={styles.subtitle}>
        Thank you for your order. We'll send a confirmation to your email.
      </p>

      {/* Order details card */}
      <div className={styles.card}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Order Number</span>
          <span className={styles.rowValue}><strong>#{orderId ?? '—'}</strong></span>
        </div>

        {details?.total && (
          <div className={styles.row}>
            <span className={styles.rowLabel}>Order Total</span>
            <span className={styles.rowValue}>${Number(details.total).toFixed(2)}</span>
          </div>
        )}

        {details?.estimatedDelivery && (
          <div className={styles.row}>
            <span className={styles.rowLabel}>Estimated Delivery</span>
            <span className={styles.rowValue}>
              🚚 {details.estimatedDelivery}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleContinue}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmation;
