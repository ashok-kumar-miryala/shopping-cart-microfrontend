import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  applyCoupon,
  removeCoupon,
  selectCoupon,
  selectCouponLoading,
  selectCouponError,
} from '../../store/index.js';
import styles from './CouponInput.module.css';

/**
 * CouponInput
 *
 * Allows the user to enter and apply a coupon code.
 * Shows the applied coupon when one is active, with a remove button.
 * Available coupons in the fake backend: SAVE10 (10%), FLAT20 ($20 off).
 */
const CouponInput = () => {
  const dispatch = useDispatch();
  const coupon = useSelector(selectCoupon);
  const isLoading = useSelector(selectCouponLoading);
  const error = useSelector(selectCouponError);

  const [code, setCode] = useState('');

  const handleApply = useCallback(
    (e) => {
      e.preventDefault();
      if (code.trim()) dispatch(applyCoupon(code.trim().toUpperCase()));
    },
    [dispatch, code]
  );

  const handleRemove = useCallback(() => {
    dispatch(removeCoupon());
    setCode('');
  }, [dispatch]);

  // Applied state
  if (coupon) {
    const label =
      coupon.discountType === 'percentage'
        ? `${coupon.discount}% off`
        : `$${coupon.discount} off`;

    return (
      <div className={styles.applied}>
        <span className={styles.appliedIcon}>🏷️</span>
        <span className={styles.appliedText}>
          <strong>{coupon.code}</strong> — {label}
        </span>
        <button
          type="button"
          className={styles.removeBtn}
          onClick={handleRemove}
          aria-label="Remove coupon"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleApply} noValidate>
      <input
        type="text"
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        placeholder="Coupon code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        aria-label="Enter coupon code"
        disabled={isLoading}
      />
      <button
        type="submit"
        className={styles.applyBtn}
        disabled={isLoading || !code.trim()}
        aria-label="Apply coupon"
      >
        {isLoading ? <span className={styles.spinner} /> : 'Apply'}
      </button>
      {error && <p className={styles.errorMsg}>{error}</p>}
    </form>
  );
};

export default CouponInput;
