import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StepIndicator from './StepIndicator/StepIndicator.jsx';
import ShippingStep from './ShippingStep/ShippingStep.jsx';
import PaymentStep from './PaymentStep/PaymentStep.jsx';
import ReviewStep from './ReviewStep/ReviewStep.jsx';
import OrderConfirmation from './OrderConfirmation/OrderConfirmation.jsx';
import CheckoutSidebar from './CheckoutSidebar/CheckoutSidebar.jsx';
import {
  fetchPaymentMethods,
  selectCurrentStep,
  selectOrderConfirmed,
  CHECKOUT_STEPS,
} from '../store/index.js';
import { selectCartHasItems } from '../../../../cart/src/store/index.js';
import styles from './CheckoutView.module.css';

/**
 * CheckoutView
 *
 * Top-level checkout page.  Orchestrates the 3-step flow:
 *   Step 1: ShippingStep  (shipping + billing address)
 *   Step 2: PaymentStep   (card / PayPal / bank)
 *   Step 3: ReviewStep    (read-only summary + place order)
 *
 * After successful order: shows OrderConfirmation.
 * If cart is empty on mount: shows an empty-cart message.
 *
 * Props:
 *   onContinue — navigate back to products page (passed from shell)
 *   onNavigate — general navigation callback from shell
 */
const CheckoutView = ({ onContinue, onNavigate }) => {
  const dispatch = useDispatch();
  const step = useSelector(selectCurrentStep);
  const orderConfirmed = useSelector(selectOrderConfirmed);
  const hasItems = useSelector(selectCartHasItems);

  // Pre-fetch available payment methods on mount (background, silent)
  useEffect(() => {
    dispatch(fetchPaymentMethods());
  }, [dispatch]);

  // Guard: redirect if cart is empty and order not yet confirmed
  if (!hasItems && !orderConfirmed) {
    return (
      <div className={styles.emptyGuard}>
        <span className={styles.emptyIcon}>🛒</span>
        <h2>Your cart is empty</h2>
        <p>Add some items before proceeding to checkout.</p>
        <button
          type="button"
          className={styles.browseBtn}
          onClick={onContinue}
        >
          Browse Products
        </button>
      </div>
    );
  }

  if (orderConfirmed) {
    return (
      <main className={styles.page}>
        <OrderConfirmation onContinue={onContinue ?? (() => onNavigate?.('products'))} />
      </main>
    );
  }

  const renderStep = () => {
    switch (step) {
      case CHECKOUT_STEPS.SHIPPING: return <ShippingStep />;
      case CHECKOUT_STEPS.PAYMENT:  return <PaymentStep />;
      case CHECKOUT_STEPS.REVIEW:
        return (
          <ReviewStep
            onOrderPlaced={() => { /* orderConfirmed flag handles routing */ }}
          />
        );
      default: return <ShippingStep />;
    }
  };

  return (
    <main className={styles.page}>
      {/* Breadcrumb */}
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Checkout</h1>
        <button
          type="button"
          className={styles.backLink}
          onClick={onContinue}
        >
          ← Back to cart
        </button>
      </header>

      {/* Progress indicator */}
      <StepIndicator />

      {/* Two-column layout: form + sidebar */}
      <div className={styles.layout}>
        <div className={styles.formColumn}>
          {renderStep()}
        </div>
        <div className={styles.sidebarColumn}>
          <CheckoutSidebar />
        </div>
      </div>
    </main>
  );
};

export { CheckoutView };
export default CheckoutView;
