/**
 * CartService
 *
 * All cart-related API operations.
 *
 * Key design decisions:
 *   • Every mutation (add/update/remove) returns the updated cart from the
 *     server — the Redux slice replaces its items with this authoritative list.
 *   • `syncCart` is called once on login so the server and Redux stay in sync.
 *   • Background operations (sync) are marked _silent so they don't trigger
 *     the global loading bar.
 */

import apiClient from '../client.js';
import API_ENDPOINTS from '../endpoints.js';

class CartService {
  /**
   * Fetch the current cart for the authenticated (or guest) user.
   *
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → { id, userId, items[], updatedAt }
   */
  getCart(signal) {
    return apiClient.get(API_ENDPOINTS.CART.GET, { signal });
  }

  /**
   * Add a product to the cart.
   * If the product already exists, the server increments its quantity.
   *
   * @param {string|number} productId
   * @param {number} [quantity=1]
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → updated cart
   */
  addItem(productId, quantity = 1, signal) {
    return apiClient.post(
      API_ENDPOINTS.CART.ADD_ITEM,
      { productId: String(productId), quantity },
      { signal }
    );
  }

  /**
   * Update the quantity of an existing cart line item.
   * Passing quantity ≤ 0 will remove the item.
   *
   * @param {string} itemId      - Cart line item ID (not product ID)
   * @param {number} quantity
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → updated cart
   */
  updateItem(itemId, quantity, signal) {
    return apiClient.patch(
      API_ENDPOINTS.CART.UPDATE_ITEM(itemId),
      { quantity },
      { signal }
    );
  }

  /**
   * Remove a single line item from the cart entirely.
   *
   * @param {string} itemId
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → { success: true }
   */
  removeItem(itemId, signal) {
    return apiClient.delete(API_ENDPOINTS.CART.REMOVE_ITEM(itemId), { signal });
  }

  /**
   * Remove all items from the cart.
   * Called after a successful order placement.
   *
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → { success: true }
   */
  clearCart(signal) {
    return apiClient.delete(API_ENDPOINTS.CART.CLEAR, { signal });
  }

  /**
   * Validate and apply a coupon code.
   *
   * @param {string} code   - Coupon code string (e.g. 'SAVE10')
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}
   *   response.data → { code, discount, discountType, minOrderValue }
   *
   * Throws ApiError(BAD_REQUEST) if the code is invalid or expired.
   */
  applyCoupon(code, signal) {
    return apiClient.post(
      API_ENDPOINTS.CART.COUPON,
      { code: code.toUpperCase().trim() },
      { signal }
    );
  }

  /**
   * Sync local cart items with the server after login.
   * Items already in the server cart are merged; local-only items are added.
   *
   * Marked _silent so it does not trigger the global loading indicator.
   *
   * @param {Array}  items   - Local cart items array from Redux state
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → merged cart
   */
  syncCart(items, signal) {
    return apiClient.post(
      '/cart/sync',
      { items },
      { _silent: true, signal }
    );
  }

  /**
   * Convenience: add a full product object to the cart.
   * Extracts only the fields the backend needs.
   *
   * @param {{ id, name, price, image, category }} product
   * @param {number} [quantity=1]
   * @param {AbortSignal} [signal]
   */
  addProduct(product, quantity = 1, signal) {
    return this.addItem(product.id, quantity, signal);
  }
}

export default new CartService();
