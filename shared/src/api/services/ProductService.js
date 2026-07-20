/**
 * ProductService
 *
 * All product-related API operations in one place.
 *
 * Design choices:
 *   • Every public method accepts an optional `signal` (AbortSignal) so
 *     callers can cancel the request when a component unmounts.
 *   • Methods return the Axios response object so callers have access to
 *     both `response.data` and response headers (for pagination, etc.).
 *   • Errors bubble up as ApiError instances — no try/catch here; let the
 *     hook or thunk decide how to handle them.
 *   • Loading state is tracked globally by apiClient's interceptors.
 */

import apiClient from '../client.js';
import API_ENDPOINTS from '../endpoints.js';

class ProductService {
  // ── List & Filtering ────────────────────────────────────────────────────

  /**
   * Fetch paginated product list with optional filters and sorting.
   *
   * @param {object} params
   * @param {number}  [params.page=1]        - Current page (1-based)
   * @param {number}  [params.limit=20]       - Items per page
   * @param {string}  [params.category]       - Filter by category slug
   * @param {number}  [params.minPrice]       - Minimum price filter
   * @param {number}  [params.maxPrice]       - Maximum price filter
   * @param {number}  [params.rating]         - Minimum rating (e.g. 4 → 4+ stars)
   * @param {boolean} [params.featured]       - Return only featured products
   * @param {string}  [params._sort]          - Sort field (price, rating, name)
   * @param {string}  [params._order]         - 'asc' | 'desc'
   * @param {AbortSignal} [signal]
   *
   * @returns {Promise<AxiosResponse>}
   *   response.data → { products[], total, totalPages, currentPage, limit }
   */
  getAll(params = {}, signal) {
    const { page = 1, limit = 20, ...rest } = params;
    return apiClient.get(API_ENDPOINTS.PRODUCTS.LIST, {
      params: { _page: page, _limit: limit, ...rest },
      signal,
    });
  }

  /**
   * Fetch a single product by its ID.
   *
   * @param {string|number} id
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}  response.data → product object
   */
  getById(id, signal) {
    return apiClient.get(API_ENDPOINTS.PRODUCTS.GET_BY_ID(id), { signal });
  }

  /**
   * Full-text search across name, description, brand, category and tags.
   *
   * @param {string} query          - Search string (min 2 chars recommended)
   * @param {AbortSignal} [signal]
   * @returns {Promise<AxiosResponse>}
   *   response.data → { products[], total }
   */
  search(query, signal) {
    return apiClient.get(API_ENDPOINTS.PRODUCTS.SEARCH, {
      params: { q: query },
      signal,
    });
  }

  /**
   * Fetch only featured products (home page hero section, etc.)
   *
   * @param {number} [limit=8]
   * @param {AbortSignal} [signal]
   */
  getFeatured(limit = 8, signal) {
    return this.getAll({ featured: true, limit }, signal);
  }

  /**
   * Fetch products in a specific category, sorted by a field.
   *
   * @param {string} category
   * @param {object} [options]
   * @param {string} [options.sort='rating']
   * @param {string} [options.order='desc']
   * @param {number} [options.limit=20]
   * @param {AbortSignal} [signal]
   */
  getByCategory(category, options = {}, signal) {
    const { sort = 'rating', order = 'desc', limit = 20 } = options;
    return this.getAll({ category, _sort: sort, _order: order, limit }, signal);
  }

  /**
   * Fetch "related" products — same category, different ID, limited count.
   *
   * @param {string|number} productId   - Exclude this product from results
   * @param {string} category           - Match this category
   * @param {number} [limit=4]
   * @param {AbortSignal} [signal]
   */
  async getRelated(productId, category, limit = 4, signal) {
    const response = await this.getByCategory(category, { limit: 10 }, signal);
    const filtered = (response.data.products ?? response.data)
      .filter((p) => String(p.id) !== String(productId))
      .slice(0, limit);

    return { ...response, data: { products: filtered, total: filtered.length } };
  }

  /**
   * Fetch products sorted by price (ascending or descending).
   *
   * @param {string} order   - 'asc' | 'desc'
   * @param {number} [limit=20]
   * @param {AbortSignal} [signal]
   */
  getByPrice(order = 'asc', limit = 20, signal) {
    return this.getAll({ _sort: 'price', _order: order, limit }, signal);
  }

  /**
   * Fetch top-rated products.
   *
   * @param {number} [limit=10]
   * @param {AbortSignal} [signal]
   */
  getTopRated(limit = 10, signal) {
    return this.getAll({ _sort: 'rating', _order: 'desc', limit }, signal);
  }
}

export default new ProductService();
