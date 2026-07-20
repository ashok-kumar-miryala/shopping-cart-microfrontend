export { default as productsReducer } from './features/productsSlice.js';

export {
  // Async thunks
  fetchProducts,
  fetchProductById,
  searchProducts,

  // Sync actions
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

  // Selectors
  selectAllProducts,
  selectSelectedProduct,
  selectProductsLoading,
  selectDetailLoading,
  selectSearchLoading,
  selectProductsError,
  selectSearchError,
  selectSearchResults,
  selectSearchQuery,
  selectSearchMode,
  selectSearchFilters,
  selectFilters,
  selectSortBy,
  selectPagination,
  selectTotalPages,
  selectTotalItems,
  selectFilteredProducts,
  selectFilteredSearchResults,
  selectActiveFilterCount,
  selectProductsCount,
  selectSearchResultsCount,
} from './features/productsSlice.js';
