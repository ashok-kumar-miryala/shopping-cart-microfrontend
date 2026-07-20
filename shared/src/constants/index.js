/**
 * Application Constants
 *
 * Centralized constants used across all modules.
 * Benefits:
 * - Single source of truth for values
 * - Easy to update globally
 * - Prevents magic strings/numbers
 * - Consistent terminology
 */

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';
export const ENVIRONMENT = process.env.REACT_APP_ENVIRONMENT || 'development';

/**
 * Storage Keys
 * Used for localStorage operations
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER: 'user',
  CART: 'cart',
  PREFERENCES: 'preferences',
  REDUX_STATE: 'reduxState',
};

/**
 * HTTP Status Codes
 * For error handling
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

/**
 * Error Messages
 * User-friendly error messages
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized. Please login.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input.',
  GENERIC_ERROR: 'An error occurred. Please try again.',
};

/**
 * Routes
 * Application routes
 */
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_CONFIRMATION: '/checkout/confirmation',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:id',
  NOT_FOUND: '*',
};

/**
 * Payment Methods
 */
export const PAYMENT_METHODS = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  PAYPAL: 'paypal',
  APPLE_PAY: 'apple_pay',
  GOOGLE_PAY: 'google_pay',
};

/**
 * Order Status
 */
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

/**
 * Product Categories
 */
export const PRODUCT_CATEGORIES = {
  ELECTRONICS: 'electronics',
  CLOTHING: 'clothing',
  BOOKS: 'books',
  HOME: 'home',
  SPORTS: 'sports',
  TOYS: 'toys',
};

/**
 * Currency
 */
export const CURRENCY = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  INR: 'INR',
};

/**
 * Pagination
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE: 1,
};

/**
 * Timeouts (in milliseconds)
 */
export const TIMEOUTS = {
  SHORT: 3000,      // 3 seconds
  MEDIUM: 5000,     // 5 seconds
  LONG: 10000,      // 10 seconds
  API_TIMEOUT: 30000, // 30 seconds
};

export default {
  API_URL,
  ENVIRONMENT,
  STORAGE_KEYS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  ROUTES,
  PAYMENT_METHODS,
  ORDER_STATUS,
  PRODUCT_CATEGORIES,
  CURRENCY,
  PAGINATION,
  TIMEOUTS,
};
