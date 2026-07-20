/**
 * API Layer — Public Entry Point
 *
 * Import everything your components, hooks, and thunks need from this file:
 *
 *   import {
 *     productService,
 *     cartService,
 *     checkoutService,
 *     apiClient,
 *     ApiError,
 *     ERROR_CODES,
 *     loadingState,
 *     createCancelToken,
 *   } from '@shared/api';
 */

// ── Axios client + utilities ──────────────────────────────────────────────────
export { default as apiClient, loadingState, createCancelToken, API_BASE_URL } from './client.js';

// ── Normalized error class ────────────────────────────────────────────────────
export { default as ApiError, ERROR_CODES, fromAxiosError } from './ApiError.js';

// ── Endpoint constants ────────────────────────────────────────────────────────
export { default as API_ENDPOINTS } from './endpoints.js';

// ── Domain services ───────────────────────────────────────────────────────────
export { default as productService } from './services/ProductService.js';
export { default as cartService } from './services/CartService.js';
export { default as checkoutService } from './services/CheckoutService.js';
