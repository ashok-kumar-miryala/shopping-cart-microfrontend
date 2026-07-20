/**
 * Checkout Module — Store
 *
 * Exports the checkoutReducer for registration in the root store.
 * Re-exports all actions and selectors for single-import convenience.
 */

export { default as checkoutReducer } from './features/checkoutSlice.js';

export {
  // Constants
  CHECKOUT_STEPS,
  CHECKOUT_STEP_LABELS,

  // Async thunks
  submitOrder,
  processPayment,
  fetchPaymentMethods,

  // Sync actions
  nextStep,
  prevStep,
  goToStep,
  setShippingInfo,
  setPaymentInfo,
  setValidationErrors,
  resetCheckout,
  clearError,

  // Selectors
  selectCurrentStep,
  selectCompletedSteps,
  selectShippingInfo,
  selectPaymentInfo,
  selectCheckoutLoading,
  selectPaymentLoading,
  selectCheckoutError,
  selectOrderConfirmed,
  selectOrderId,
  selectOrderDetails,
  selectTransaction,
  selectValidationErrors,
  selectAvailablePaymentMethods,
  selectIsStepCompleted,
  selectStepLabel,
  selectCanProceedToPayment,
  selectIsOnFinalStep,
} from './features/checkoutSlice.js';
