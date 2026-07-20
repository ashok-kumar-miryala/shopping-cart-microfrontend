import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import productService from '../../../../shared/src/api/services/ProductService.js';
import { createErrorPayload } from '../../../../shared/src/store/reduxUtils.js';

// ─────────────────────────────────────────────────────────────────────────────
// ASYNC THUNKS
//
// createAsyncThunk generates three action types automatically:
//   pending  → fetchProducts/pending
//   fulfilled → fetchProducts/fulfilled
//   rejected → fetchProducts/rejected
//
// Each thunk handles a single async operation. The slice's extraReducers
// respond to all three lifecycle actions to manage loading/error/data state.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch all products, optionally with pagination and filters.
 * Dispatched by: ProductsList on mount and filter changes.
 */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 20, category, sort } = {}, { rejectWithValue }) => {
    try {
      const response = await productService.getAll({ page, limit, category, sort });
      return response.data;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

/**
 * Fetch a single product by ID.
 * Dispatched by: ProductDetail page on mount.
 */
export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await productService.getById(productId);
      return response.data;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

/**
 * Search products by query string.
 * Dispatched by: SearchBar component (debounced).
 */
export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (query, { rejectWithValue }) => {
    try {
      const response = await productService.search(query);
      return response.data;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// INITIAL STATE
// ─────────────────────────────────────────────────────────────────────────────

const initialState = {
  // Product list
  items: [],
  totalItems: 0,
  totalPages: 0,
  currentPage: 1,

  // Selected product (detail view)
  selectedProduct: null,

  // Search results (separate from main list)
  searchResults: [],
  searchQuery: '',

  // searchMode: true when user has typed in the search bar (switches UI from
  // browse grid → search results view)
  searchMode: false,

  // Filters applied specifically to search results (independent of browse filters)
  searchFilters: {
    category: '',
    minPrice: '',
    maxPrice: '',
    rating: '',
  },

  // UI state
  loading: false,
  searchLoading: false,
  detailLoading: false,
  error: null,
  searchError: null,

  // Filters & sorting applied to the list
  filters: {
    category: '',
    minPrice: '',
    maxPrice: '',
    rating: '',
    inStockOnly: false,
  },
  sortBy: 'default',

  // Pagination
  pagination: {
    page: 1,
    limit: 20,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// SLICE
// ─────────────────────────────────────────────────────────────────────────────

const productsSlice = createSlice({
  name: 'products',

  initialState,

  // ── Synchronous reducers ──────────────────────────────────────────────────
  // These run instantly and update state without async operations.
  reducers: {
    /**
     * Update active filters. Merges into existing filters object so you can
     * set one key at a time: dispatch(setFilters({ category: 'electronics' }))
     */
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      // Reset to page 1 whenever filters change
      state.pagination.page = 1;
    },

    /**
     * Reset all filters to default values.
     */
    clearFilters(state) {
      state.filters = {
        category: '',
        minPrice: '',
        maxPrice: '',
        rating: '',
        inStockOnly: false,
      };
      state.sortBy = 'default';
      state.pagination.page = 1;
    },

    /**
     * Update sort order.
     */
    setSortBy(state, action) {
      state.sortBy = action.payload;
      state.pagination.page = 1;
    },

    /**
     * Navigate to a specific page.
     */
    setPage(state, action) {
      state.pagination.page = action.payload;
    },

    /**
     * Set the currently viewed product (optimistic — used when navigating
     * from a list where we already have partial product data).
     */
    setSelectedProduct(state, action) {
      state.selectedProduct = action.payload;
    },

    /**
     * Clear selected product when leaving detail page.
     */
    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.detailLoading = false;
    },

    /**
     * Clear search state when user clears the search bar.
     */
    clearSearch(state) {
      state.searchResults = [];
      state.searchQuery = '';
      state.searchLoading = false;
      state.searchMode = false;
      state.searchError = null;
    },

    /**
     * Update search query text (does NOT fire API — the hook handles debouncing).
     */
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.searchMode = action.payload.trim().length > 0;
    },

    /**
     * Toggle search mode explicitly (e.g. click outside to dismiss).
     */
    setSearchMode(state, action) {
      state.searchMode = action.payload;
    },

    /**
     * Update search-specific filters (independent from browse filters).
     * Merges — so dispatch(setSearchFilters({ category: 'electronics' })) works.
     */
    setSearchFilters(state, action) {
      state.searchFilters = { ...state.searchFilters, ...action.payload };
    },

    /**
     * Reset all search filters to defaults.
     */
    clearSearchFilters(state) {
      state.searchFilters = {
        category: '',
        minPrice: '',
        maxPrice: '',
        rating: '',
      };
    },

    /**
     * Clear error state after the user has been notified.
     */
    clearError(state) {
      state.error = null;
      state.searchError = null;
    },
  },

  // ── Async reducers (extraReducers) ────────────────────────────────────────
  // Respond to the lifecycle actions (pending/fulfilled/rejected) of each
  // createAsyncThunk defined above.
  extraReducers: (builder) => {
    // ── fetchProducts ────────────────────────────────────────────────────
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        // Backend returns { products, total, totalPages, currentPage }
        state.items = action.payload.products ?? action.payload;
        state.totalItems = action.payload.total ?? state.items.length;
        state.totalPages = action.payload.totalPages ?? 1;
        state.currentPage = action.payload.currentPage ?? 1;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Failed to fetch products';
      });

    // ── fetchProductById ─────────────────────────────────────────────────
    builder
      .addCase(fetchProductById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload?.message ?? 'Failed to fetch product';
      });

    // ── searchProducts ───────────────────────────────────────────────────
    builder
      .addCase(searchProducts.pending, (state, action) => {
        state.searchLoading = true;
        state.searchError = null;
        // Reflect query immediately so UI shows it while loading
        state.searchQuery = action.meta.arg;
        state.searchMode = true;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.products ?? action.payload;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.payload?.message ?? 'Search failed';
      });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// ACTION EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

export const {
  setFilters,
  clearFilters,
  setSortBy,
  setPage,
  setSelectedProduct,
  clearSelectedProduct,
  clearSearch,
  clearError,
  setSearchQuery,
  setSearchMode,
  setSearchFilters,
  clearSearchFilters,
} = productsSlice.actions;

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORS
//
// Selectors encapsulate how to read from state. Components import selectors
// instead of navigating the state tree directly — so if state shape changes,
// only selectors need updating.
//
// createSelector (from reselect) memoizes derived data so components only
// re-render when their specific data changes, not on every state update.
// ─────────────────────────────────────────────────────────────────────────────

// Base selectors (simple slices of state)
export const selectProductsState = (state) => state.products;
export const selectAllProducts = (state) => state.products.items;
export const selectSelectedProduct = (state) => state.products.selectedProduct;
export const selectProductsLoading = (state) => state.products.loading;
export const selectDetailLoading = (state) => state.products.detailLoading;
export const selectSearchLoading = (state) => state.products.searchLoading;
export const selectProductsError = (state) => state.products.error;
export const selectSearchError = (state) => state.products.searchError;
export const selectSearchResults = (state) => state.products.searchResults;
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectSearchMode = (state) => state.products.searchMode;
export const selectSearchFilters = (state) => state.products.searchFilters;
export const selectFilters = (state) => state.products.filters;
export const selectSortBy = (state) => state.products.sortBy;
export const selectPagination = (state) => state.products.pagination;
export const selectTotalPages = (state) => state.products.totalPages;
export const selectTotalItems = (state) => state.products.totalItems;

// ── Memoized: filter/sort the browse list ────────────────────────────────────
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectFilters, selectSortBy],
  (products, filters, sortBy) => {
    let result = [...products];

    if (filters.category) {
      result = result.filter(
        (p) => p.category?.toLowerCase() === filters.category.toLowerCase()
      );
    }
    if (filters.minPrice !== '') {
      result = result.filter((p) => p.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice !== '') {
      result = result.filter((p) => p.price <= Number(filters.maxPrice));
    }
    if (filters.rating !== '') {
      result = result.filter((p) => p.rating >= Number(filters.rating));
    }
    if (filters.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    switch (sortBy) {
      case 'price-asc':    result.sort((a, b) => a.price - b.price); break;
      case 'price-desc':   result.sort((a, b) => b.price - a.price); break;
      case 'name-asc':     result.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'rating-desc':  result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)); break;
      // Newest: descending id (higher id = added later in the catalogue)
      case 'newest':       result.sort((a, b) => Number(b.id) - Number(a.id)); break;
      default: break;
    }

    return result;
  }
);

// ── Derived: count active browse filters (used to show badge on filter button)
export const selectActiveFilterCount = createSelector(
  [selectFilters, selectSortBy],
  (filters, sortBy) => {
    let count = 0;
    if (filters.category) count++;
    if (filters.minPrice !== '') count++;
    if (filters.maxPrice !== '') count++;
    if (filters.rating !== '') count++;
    if (filters.inStockOnly) count++;
    if (sortBy !== 'default') count++;
    return count;
  }
);

// ── Memoized: apply search filters to search results (client-side) ───────────
//
// The backend full-text search returns all matching products.  The user can
// then narrow by category / price / rating without a new API call — these
// filters run instantly in the browser.
export const selectFilteredSearchResults = createSelector(
  [selectSearchResults, selectSearchFilters],
  (results, filters) => {
    let out = [...results];

    if (filters.category) {
      out = out.filter(
        (p) => p.category?.toLowerCase() === filters.category.toLowerCase()
      );
    }
    if (filters.minPrice !== '') {
      out = out.filter((p) => p.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice !== '') {
      out = out.filter((p) => p.price <= Number(filters.maxPrice));
    }
    if (filters.rating !== '') {
      out = out.filter((p) => p.rating >= Number(filters.rating));
    }

    return out;
  }
);

export const selectProductsCount = createSelector(
  selectAllProducts,
  (products) => products.length
);

export const selectSearchResultsCount = createSelector(
  selectFilteredSearchResults,
  (results) => results.length
);

export default productsSlice.reducer;
