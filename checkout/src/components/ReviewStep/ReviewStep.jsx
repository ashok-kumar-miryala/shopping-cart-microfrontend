import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  prevStep,
  submitOrder,
  goToStep,
  selectShippingInfo,
  selectPaymentInfo,
  selectCheckoutLoading,
  selectCheckoutError,
  CHECKOUT_STEPS,
} from '../../store/index.js';
import {
  selectCartItems,
  selectCartSubtotal,
  selectDiscountAmount,
  selectShippingCost,
  selectTaxAmount,
  selectGrandTotal,
  clearCart,
} from '../../../../../cart/src/store/index.js';
import { addToast } from '../../../../../shared/src/index.js';
import styles from './ReviewStep.module.css';

const maskCard = (num) => {
  const digits = num.replace(/\s/g, '');
  return digits.length >= 4 ? `•••• •••• •••• ${digits.slice(-4)}` : '••••';
};

/**
 * ReviewStep
 *
 * Step 3: Read-only summary of shipping, payment, and order items.
 * The user can click "Edit" on each section to jump back.
 * Submitting dispatches `submitOrder` thunk.
 */
const ReviewStep = ({ onOrderPlaced }) => {
  const dispatch = useDispatch();
  const shipping = useSelector(selectShippingInfo);
  const payment = useSelector(selectPaymentInfo);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectDiscountAmount);
  const shippingCost = useSelector(selectShippingCost);
  const tax = useSelector(selectTaxAmount);
  const grandTotal = useSelector(selectGrandTotal);
  const isLoading = useSelector(selectCheckoutLoading);
  const error = useSelector(selectCheckoutError);

  const handlePlaceOrder = async () => {
    const result = await dispatch(
      submitOrder({
        cartItems: items,
        shippingInfo: shipping,
        paymentInfo: payment,
        total: grandTotal,
      })
    );

    if (submitOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      dispatch(
        addToast({
          message: 'Order placed successfully!',
          type: 'success',
        })
      );
      onOrderPlaced?.();
    } else {
      dispatch(
        addToast({
          message: result.payload?.message || 'Failed to place order. Please try again.',
          type: 'error',
        })
      );
    }
  };

  return (
    <div className={styles.step}>
      {/* Shipping summary */}
      <ReviewCard
        title="Shipping Address"
        onEdit={() => dispatch(goToStep(CHECKOUT_STEPS.SHIPPING))}
      >
        <p>{shipping.firstName} {shipping.lastName}</p>
        <p>{shipping.address}</p>
        <p>{shipping.city}, {shipping.state} {shipping.zipCode}</p>
        <p>{shipping.country}</p>
        {shipping.email && <p className={styles.muted}>{shipping.email}</p>}
      </ReviewCard>

      {/* Payment summary */}
      <ReviewCard
        title="Payment"
        onEdit={() => dispatch(goToStep(CHECKOUT_STEPS.PAYMENT))}
      >
        {payment.method === 'credit_card' || payment.method === 'debit_card' ? (
          <>
            <p>{payment.method === 'credit_card' ? '💳 Credit Card' : '🏦 Debit Card'}</p>
            <p>{maskCard(payment.cardNumber)}</p>
            <p>{payment.cardholderName}</p>
          </>
        ) : payment.method === 'paypal' ? (
          <p>🅿️ PayPal</p>
        ) : (
          <p>🏛️ Bank Transfer</p>
        )}
      </ReviewCard>

      {/* Items summary */}
      <ReviewCard title="Items" onEdit={() => {}}>
        <ul className={styles.itemList}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <img
                src={item.image}
                alt={item.name}
                className={styles.thumb}
                onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/40?text=?'; }}
              />
              <div className={styles.itemInfo}>
                <p className={styles.itemName}>{item.name}</p>
                <p className={styles.itemMeta}>Qty: {item.quantity}</p>
              </div>
              <p className={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</p>
            </li>
          ))}
        </ul>

        {/* Totals */}
        <dl className={styles.totals}>
          <dt>Subtotal</dt><dd>${subtotal.toFixed(2)}</dd>
          {discount > 0 && (<><dt className={styles.green}>Discount</dt><dd className={styles.green}>−${discount.toFixed(2)}</dd></>)}
          <dt>Shipping</dt><dd className={shippingCost === 0 ? styles.green : ''}>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</dd>
          <dt>Tax (8.5%)</dt><dd>${tax.toFixed(2)}</dd>
        </dl>
        <div className={styles.grandTotal}>
          <span>Grand Total</span>
          <span className={styles.grandAmt}>${grandTotal.toFixed(2)}</span>
        </div>
      </ReviewCard>

      {/* Error */}
      {error && (
        <div className={styles.errorBox}>⚠️ {error}</div>
      )}

      {/* Navigation */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => dispatch(prevStep())}
          disabled={isLoading}
        >
          ← Back
        </button>
        <button
          type="button"
          className={styles.placeBtn}
          onClick={handlePlaceOrder}
          disabled={isLoading || items.length === 0}
        >
          {isLoading ? (
            <><span className={styles.spinner} /> Placing Order…</>
          ) : (
            `Place Order · $${grandTotal.toFixed(2)}`
          )}
        </button>
      </div>
    </div>
  );
};

// ── Helper sub-component ──────────────────────────────────────────────────────

const ReviewCard = ({ title, children, onEdit }) => (
  <div className={styles.card}>
    <div className={styles.cardHeader}>
      <h4 className={styles.cardTitle}>{title}</h4>
      {onEdit && (
        <button type="button" className={styles.editBtn} onClick={onEdit}>
          Edit
        </button>
      )}
    </div>
    <div className={styles.cardBody}>{children}</div>
  </div>
);

export default ReviewStep;
