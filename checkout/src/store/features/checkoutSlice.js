import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import checkoutService from '../../../../shared/src/api/services/CheckoutService.js';
import { createErrorPayload } from '../../../../shared/src/store/reduxUtils.js';

// ─────────────────────────────────────────────────────────────────────────────
// CHECKOUT STEPS
//
// The checkout flow has 3 steps:
//   1 → Shipping Information
//   2 → Payment Details
//   3 → Order Review & Confirm
//
// Navigation between steps is controlled by this slice.
// ─────────────────────────────────────────────────────────────────────────────

export const CHECKOUT_STEPS = {
  SHIPPING: 1,
  PAYMENT: 2,
  REVIEW: 3,
};

export const CHECKOUT_STEP_LABELS = {
  [CHECKOUT_STEPS.SHIPPING]: 'Shipping',
  [CHECKOUT_STEPS.PAYMENT]: 'Payment',
  [CHECKOUT_STEPS.REVIEW]: 'Review',
};

// ─────────────────────────────────────────────────────────────────────────────
// ASYNC THUNKS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Place the order.
 * Payload: { cartItems, shippingInfo, paymentInfo }
 *
 * On success: stores orderId and moves UI to "order confirmed" state.
 * On failure: stays on review step with error message.
 */
export const submitOrder = createAsyncThunk(
  'checkout/submitOrder',
  async ({ cartItems, shippingInfo, paymentInfo, total }, { rejectWithValue }) => {
    try {
      const response = await checkoutService.submitCheckout({
        cartItems,
        shippingInfo,
        paymentInfo,
        total,
      });
      return response;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

/**
 * Process the payment before finalizing the order.
 */
export const processPayment = createAsyncThunk(
  'checkout/processPayment',
  async ({ amount, paymentMethod, paymentDetails }, { rejectWithValue }) => {
    try {
      const response = await checkoutService.processPayment({
        amount,
        method: paymentMethod,
        details: paymentDetails,
      });
      return response.data; // { transactionId, status }
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

/**
 * Fetch available payment methods from the API.
 */
export const fetchPaymentMethods = createAsyncThunk(
  'checkout/fetchPaymentMethods',
  async (_, { rejectWithValue }) => {
    try {
      const response = await checkoutService.getPaymentMethods();
      return response.data;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// INITIAL STATE
// ─────────────────────────────────────────────────────────────────────────────

const initialShippingInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'US',
};

const initialPaymentInfo = {
  method: 'credit_card',   // 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer'
  cardNumber: '',
  cardholderName: '',
  expiryDate: '',
  cvv: '',
};

const initialState = {
  // Multi-step progress
  currentStep: CHECKOUT_STEPS.SHIPPING,
  completedSteps: [],

  // Form data collected across steps
  shippingInfo: initialShippingInfo,
  paymentInfo: initialPaymentInfo,

  // Available payment methods fetched from API
  availablePaymentMethods: [],
  paymentMethodsLoading: false,

  // Payment transaction result
  transaction: null,      // { transactionId, status }
  paymentLoading: false,

  // Order result (after submitOrder succeeds)
  orderId: null,
  orderDetails: null,     // full order object
  orderConfirmed: false,

  // Async state
  loading: false,
  error: null,

  // Form validation errors per step
  validationErrors: {},
};

// ─────────────────────────────────────────────────────────────────────────────
// SLICE
// ─────────────────────────────────────────────────────────────────────────────

const checkoutSlice = createSlice({
  name: 'checkout',

  initialState,

  reducers: {
    /**
     * Advance to the next checkout step.
     * Marks the current step as completed.
     */
    nextStep(state) {
      if (state.currentStep < CHECKOUT_STEPS.REVIEW) {
        if (!state.completedSteps.includes(state.currentStep)) {
          state.completedSteps.push(state.currentStep);
        }
        state.currentStep += 1;
        state.error = null;
        state.validationErrors = {};
      }
    },

    /**
     * Go back to the previous checkout step.
     */
    prevStep(state) {
      if (state.currentStep > CHECKOUT_STEPS.SHIPPING) {
        state.currentStep -= 1;
        state.error = null;
        state.validationErrors = {};
      }
    },

    /**
     * Jump directly to a specific step (only allowed for completed steps).
     * Payload: step number (1 | 2 | 3)
     */
    goToStep(state, action) {
      const step = action.payload;
      const isCompleted = state.completedSteps.includes(step);
      const isCurrentOrPrev = step <= state.currentStep;

      if (isCompleted || isCurrentOrPrev) {
        state.currentStep = step;
        state.error = null;
        state.validationErrors = {};
      }
    },

    /**
     * Update shipping information fields.
     * Payload: partial shippingInfo object — merged into existing values.
     */
    setShippingInfo(state, action) {
      state.shippingInfo = { ...state.shippingInfo, ...action.payload };

      // Clear validation errors for updated fields
      const updatedKeys = Object.keys(action.payload);
      updatedKeys.forEach((key) => {
        if (state.validationErrors[key]) {
          delete state.validationErrors[key];
        }
      });
    },

    /**
     * Update payment information fields.
     * Payload: partial paymentInfo object — merged into existing values.
     */
    setPaymentInfo(state, action) {
      state.paymentInfo = { ...state.paymentInfo, ...action.payload };

      const updatedKeys = Object.keys(action.payload);
      updatedKeys.forEach((key) => {
        if (state.validationErrors[key]) {
          delete state.validationErrors[key];
        }
      });
    },

    /**
     * Set client-side validation errors for the current step.
     * Payload: { fieldName: 'Error message', ... }
     */
    setValidationErrors(state, action) {
      state.validationErrors = action.payload;
    },

    /**
     * Clear all checkout state and return to step 1.
     * Called after a successful order or when the user abandons checkout.
     */
    resetCheckout(state) {
      return { ...initialState };
    },

    /**
     * Clear error state.
     */
    clearError(state) {
      state.error = null;
    },
  },

  // ── Async reducers ────────────────────────────────────────────────────────
  extraReducers: (builder) => {
    // ── submitOrder ───────────────────────────────────────────────────────
    builder
      .addCase(submitOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orderId = action.payload.orderId;
        state.orderDetails = action.payload;
        state.orderConfirmed = true;

        // Mark review step as completed
        if (!state.completedSteps.includes(CHECKOUT_STEPS.REVIEW)) {
          state.completedSteps.push(CHECKOUT_STEPS.REVIEW);
        }
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Failed to place order';
      });

    // ── processPayment ────────────────────────────────────────────────────
    builder
      .addCase(processPayment.pending, (state) => {
        state.paymentLoading = true;
        state.error = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.transaction = action.payload;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload?.message ?? 'Payment processing failed';
      });

    // ── fetchPaymentMethods ───────────────────────────────────────────────
    builder
      .addCase(fetchPaymentMethods.pending, (state) => {
        state.paymentMethodsLoading = true;
      })
      .addCase(fetchPaymentMethods.fulfilled, (state, action) => {
        state.paymentMethodsLoading = false;
        state.availablePaymentMethods = action.payload;
      })
      .addCase(fetchPaymentMethods.rejected, (state) => {
        state.paymentMethodsLoading = false;
        // Non-critical: fall back to hard-coded payment methods in UI
      });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// ACTION EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

export const {
  nextStep,
  prevStep,
  goToStep,
  setShippingInfo,
  setPaymentInfo,
  setValidationErrors,
  resetCheckout,
  clearError,
} = checkoutSlice.actions;

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORS
// ─────────────────────────────────────────────────────────────────────────────

// Base selectors
export const selectCheckoutState = (state) => state.checkout;
export const selectCurrentStep = (state) => state.checkout.currentStep;
export const selectCompletedSteps = (state) => state.checkout.completedSteps;
export const selectShippingInfo = (state) => state.checkout.shippingInfo;
export const selectPaymentInfo = (state) => state.checkout.paymentInfo;
export const selectCheckoutLoading = (state) => state.checkout.loading;
export const selectPaymentLoading = (state) => state.checkout.paymentLoading;
export const selectCheckoutError = (state) => state.checkout.error;
export const selectOrderConfirmed = (state) => state.checkout.orderConfirmed;
export const selectOrderId = (state) => state.checkout.orderId;
export const selectOrderDetails = (state) => state.checkout.orderDetails;
export const selectTransaction = (state) => state.checkout.transaction;
export const selectValidationErrors = (state) => state.checkout.validationErrors;
export const selectAvailablePaymentMethods = (state) => state.checkout.availablePaymentMethods;

// Derived selectors
export const selectIsStepCompleted = createSelector(
  [selectCompletedSteps, (_, step) => step],
  (completedSteps, step) => completedSteps.includes(step)
);

export const selectStepLabel = createSelector(
  selectCurrentStep,
  (step) => CHECKOUT_STEP_LABELS[step] ?? ''
);

export const selectCanProceedToPayment = createSelector(
  selectShippingInfo,
  (info) =>
    Boolean(
      info.firstName &&
        info.lastName &&
        info.email &&
        info.address &&
        info.city &&
        info.zipCode
    )
);

export const selectIsOnFinalStep = createSelector(
  selectCurrentStep,
  (step) => step === CHECKOUT_STEPS.REVIEW
);

export default checkoutSlice.reducer;
