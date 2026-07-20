/**
 * CheckoutService
 *
 * Handles the entire checkout flow:
 *   1. Fetch available payment methods
 *   2. Process payment (charge the card)
 *   3. Place the order (create order record, clear cart)
 *   4. Retrieve order details for the confirmation page
 *
 * Each method is isolated so the checkout multi-step form can call them
 * independently or together depending on the flow.
 */

import apiClient from '../client.js';
import API_ENDPOINTS from '../endpoints.js';

class CheckoutService {
  // ── Payment ──────────────────────────────────────────────────────────────

  /**
   * Fetch the list of accepted payment methods.
   * Called when the payment step mounts — drives the method selector UI.
   *
   * Marked _silent because it's a background fetch that fills a dropdown.
   *
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}
   *   response.data → [{ id, label, icon }, ...]
   */
  getPaymentMethods(signal) {
    return apiClient.get(API_ENDPOINTS.PAYMENTS.METHODS, {
      _silent: true,
      signal,
    });
  }

  /**
   * Process a payment transaction.
   *
   * In a real app this would call Stripe/Braintree. Here it calls the fake
   * backend which always returns success (useful for testing the full flow).
   *
   * @param {object} paymentData
   * @param {number}  paymentData.amount          - Total amount in USD
   * @param {string}  paymentData.method          - 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer'
   * @param {string}  [paymentData.cardNumber]    - 16-digit card number
   * @param {string}  [paymentData.cardholderName]
   * @param {string}  [paymentData.expiryDate]    - MM/YY
   * @param {string}  [paymentData.cvv]
   * @param {AbortSignal} [signal]
   *
   * @returns {Promise<AxiosResponse>}
   *   response.data → { transactionId, status: 'approved' | 'declined' }
   */
  processPayment(paymentData, signal) {
    // Strip sensitive card data from logs by marking the config
    return apiClient.post(API_ENDPOINTS.PAYMENTS.PROCESS, paymentData, {
      signal,
      _isSensitive: true,
    });
  }

  // ── Orders ───────────────────────────────────────────────────────────────

  /**
   * Place an order.
   *
   * The backend:
   *   1. Creates the order record with generated orderId
   *   2. Calculates subtotal, 8% tax, shipping (free over $50)
   *   3. Returns total and estimated delivery date
   *   4. Clears the server-side cart
   *
   * @param {object} orderData
   * @param {Array}  orderData.items            - Cart line items
   * @param {object} orderData.shipping         - Shipping address info
   * @param {object} orderData.payment          - Payment method + last4
   * @param {AbortSignal} [signal]
   *
   * @returns {Promise<AxiosResponse>}
   *   response.data → { orderId, total, estimatedDelivery, status }
   */
  placeOrder(orderData, signal) {
    return apiClient.post(API_ENDPOINTS.ORDERS.CREATE, orderData, { signal });
  }

  /**
   * Fetch a single order for the confirmation / order-detail page.
   *
   * @param {string} orderId
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → full order object
   */
  getOrder(orderId, signal) {
    return apiClient.get(API_ENDPOINTS.ORDERS.GET_BY_ID(orderId), { signal });
  }

  /**
   * Fetch the authenticated user's order history.
   *
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → order[]
   */
  getOrders(signal) {
    return apiClient.get(API_ENDPOINTS.ORDERS.LIST, { signal });
  }

  // ── Validation helpers (client-side, no network call) ────────────────────

  /**
   * Validate shipping info fields.
   * Returns an errors object: { [fieldName]: errorMessage }
   * Empty object means valid.
   *
   * @param {object} info
   * @returns {{ [key: string]: string }}
   */
  validateShipping(info = {}) {
    const errors = {};
    if (!info.firstName?.trim()) errors.firstName = 'First name is required';
    if (!info.lastName?.trim()) errors.lastName = 'Last name is required';
    if (!info.email?.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (!info.address?.trim()) errors.address = 'Address is required';
    if (!info.city?.trim()) errors.city = 'City is required';
    if (!info.zipCode?.trim()) {
      errors.zipCode = 'ZIP code is required';
    } else if (!/^\d{5}(-\d{4})?$/.test(info.zipCode)) {
      errors.zipCode = 'Enter a valid ZIP code (e.g. 10001)';
    }
    if (!info.country?.trim()) errors.country = 'Country is required';
    return errors;
  }

  /**
   * Validate payment info fields.
   *
   * @param {object} info
   * @returns {{ [key: string]: string }}
   */
  validatePayment(info = {}) {
    const errors = {};
    if (!info.method) {
      errors.method = 'Select a payment method';
      return errors;
    }

    if (info.method === 'credit_card' || info.method === 'debit_card') {
      const raw = (info.cardNumber ?? '').replace(/\s/g, '');
      if (!raw) {
        errors.cardNumber = 'Card number is required';
      } else if (!/^\d{16}$/.test(raw)) {
        errors.cardNumber = 'Enter a valid 16-digit card number';
      }
      if (!info.cardholderName?.trim()) {
        errors.cardholderName = 'Cardholder name is required';
      }
      if (!info.expiryDate?.trim()) {
        errors.expiryDate = 'Expiry date is required';
      } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(info.expiryDate)) {
        errors.expiryDate = 'Use MM/YY format (e.g. 12/27)';
      }
      if (!info.cvv?.trim()) {
        errors.cvv = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(info.cvv)) {
        errors.cvv = 'CVV must be 3 or 4 digits';
      }
    }

    return errors;
  }

  /**
   * Full checkout: validate → process payment → place order.
   *
   * This convenience method runs the entire flow in sequence. Use it when
   * you want to submit everything from one Redux thunk.
   *
   * @param {object} params
   * @param {Array}  params.cartItems
   * @param {object} params.shippingInfo
   * @param {object} params.paymentInfo
   * @param {number} params.total            - Cart total (used for payment)
   * @param {AbortSignal} [signal]
   *
   * @returns {Promise<{ orderId, total, estimatedDelivery, status }>}
   * @throws  ApiError on payment decline or order failure
   */
  async submitCheckout({ cartItems, shippingInfo, paymentInfo, total }, signal) {
    // 1. Client-side validation first (no network call)
    const shippingErrors = this.validateShipping(shippingInfo);
    const paymentErrors = this.validatePayment(paymentInfo);
    const allErrors = { ...shippingErrors, ...paymentErrors };

    if (Object.keys(allErrors).length > 0) {
      const err = new Error('Validation failed');
      err.validationErrors = allErrors;
      throw err;
    }

    // 2. Process payment
    await this.processPayment(
      {
        amount: total,
        method: paymentInfo.method,
        cardNumber: paymentInfo.cardNumber,
        cardholderName: paymentInfo.cardholderName,
        expiryDate: paymentInfo.expiryDate,
        cvv: paymentInfo.cvv,
      },
      signal
    );

    // 3. Place order
    const orderResponse = await this.placeOrder(
      {
        items: cartItems,
        shipping: shippingInfo,
        payment: {
          method: paymentInfo.method,
          cardNumber: paymentInfo.cardNumber,
        },
      },
      signal
    );

    return orderResponse.data;
  }
}

export default new CheckoutService();
