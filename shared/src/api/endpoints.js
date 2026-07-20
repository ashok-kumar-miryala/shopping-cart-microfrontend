/**
 * API Endpoints
 *
 * All backend routes in one place — no magic strings in service files.
 * Paths are relative to the Axios baseURL (http://localhost:3000/api/v1).
 */

const API_ENDPOINTS = {
  PRODUCTS: {
    LIST: '/products',
    GET_BY_ID: (id) => `/products/${id}`,
    SEARCH: '/products/search',
  },

  CART: {
    GET: '/cart',
    ADD_ITEM: '/cart/items',
    UPDATE_ITEM: (itemId) => `/cart/items/${itemId}`,
    REMOVE_ITEM: (itemId) => `/cart/items/${itemId}`,
    CLEAR: '/cart',
    COUPON: '/cart/coupon',
  },

  ORDERS: {
    LIST: '/orders',
    CREATE: '/orders',
    GET_BY_ID: (id) => `/orders/${id}`,
  },

  AUTH: {
    LOGIN: '/auth/login',
  },

  PAYMENTS: {
    METHODS: '/payment/methods',
    PROCESS: '/payment/process',
  },
};

export default API_ENDPOINTS;
