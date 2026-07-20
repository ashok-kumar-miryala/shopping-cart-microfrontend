/**
 * services.js — backward-compatible re-exports
 *
 * New code should import from the dedicated service files:
 *   import productService from './services/ProductService.js';
 *
 * This file exists so existing imports (e.g. in hooks/index.js) still work
 * without a migration step.
 */

export { default as productService } from './services/ProductService.js';
export { default as cartService } from './services/CartService.js';
export { default as checkoutService } from './services/CheckoutService.js';

// Legacy named exports (the old services.js used these names)
import _productService from './services/ProductService.js';
import _cartService from './services/CartService.js';
import _checkoutService from './services/CheckoutService.js';

export { _productService as orderService };  // orderService → checkoutService.getOrders/placeOrder
export { _checkoutService as paymentService }; // paymentService → checkoutService.processPayment/getPaymentMethods
export { _checkoutService as authService }; // placeholder — real auth will be its own service
