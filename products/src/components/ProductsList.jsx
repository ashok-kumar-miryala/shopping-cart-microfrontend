import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SearchBar from './SearchBar/SearchBar.jsx';
import SearchResults from './SearchResults/SearchResults.jsx';
import ProductCard from './ProductCard/ProductCard.jsx';
import FilterPanel from './filters/FilterPanel/FilterPanel.jsx';
import SortControl from './filters/SortControl/SortControl.jsx';
import ActiveFilters from './filters/ActiveFilters/ActiveFilters.jsx';
import {
  fetchProducts,
  selectFilteredProducts,
  selectProductsLoading,
  selectProductsError,
  selectSearchMode,
  selectPagination,
  selectFilters,
  setPage,
} from '../store/index.js';
import styles from './ProductsList.module.css';

/**
 * ProductsList — top-level product page component.
 *
 * Layout (browse mode):
 *   ┌─────────────────────────────────────────────┐
 *   │ SearchBar (full width)                      │
 *   ├────────────┬────────────────────────────────┤
 *   │ FilterPanel│ Toolbar (sort + result count)  │
 *   │ (sidebar)  │ ActiveFilters (chips)           │
 *   │            │ Product grid                   │
 *   │            │ Pagination                     │
 *   └────────────┴────────────────────────────────┘
 *
 * In searchMode the sidebar is hidden and <SearchResults> takes over.
 */
const ProductsList = ({ onAddToCart: externalAddToCart }) => {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const isLoading = useSelector(selectProductsLoading);
  const error = useSelector(selectProductsError);
  const searchMode = useSelector(selectSearchMode);
  const pagination = useSelector(selectPagination);
  const filters = useSelector(selectFilters);

  // Fetch on mount and whenever the server-side category filter changes.
  useEffect(() => {
    dispatch(
      fetchProducts({
        page: pagination.page,
        limit: pagination.limit ?? 12,
        category: filters.category || undefined,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, filters.category]);

  const handleAddToCart = useCallback(
    (product) => {
      if (externalAddToCart) {
        externalAddToCart(product);
      } else {
        window.dispatchEvent(
          new CustomEvent('cart:add', { detail: { product, quantity: 1 } })
        );
      }
    },
    [externalAddToCart]
  );

  const handlePageChange = useCallback((newPage) => {
    dispatch(setPage(newPage));
    dispatch(
      fetchProducts({
        page: newPage,
        limit: pagination.limit ?? 12,
        category: filters.category || undefined,
      })
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dispatch, pagination.limit, filters.category]);

  return (
    <div className={styles.page}>
      {/* Search bar — always visible */}
      <div className={styles.searchRow}>
        <SearchBar placeholder="Search by name, category, brand…" />
      </div>

      {searchMode ? (
        <SearchResults onAddToCart={handleAddToCart} />
      ) : (
        <div className={styles.layout}>
          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <FilterPanel />
          </aside>

          {/* Main content */}
          <div className={styles.main}>
            {/* Toolbar */}
            <div className={styles.toolbar}>
              <SortControl variant="select" />
            </div>

            {/* Active filter chips */}
            <ActiveFilters />

            {isLoading && (
              <div className={styles.loadingOverlay}>
                <span className={styles.spinner} aria-label="Loading products…" />
              </div>
            )}

            {error && !isLoading && (
              <div className={styles.errorBox}>
                <p>⚠️ {error}</p>
                <button
                  onClick={() =>
                    dispatch(fetchProducts({ page: 1, limit: 12 }))
                  }
                >
                  Retry
                </button>
              </div>
            )}

            {!isLoading && !error && (
              <>
                {products.length === 0 ? (
                  <div className={styles.emptyState}>
                    <span className={styles.emptyIcon}>📦</span>
                    <p className={styles.emptyTitle}>No products match your filters</p>
                    <p className={styles.emptyHint}>Try adjusting the filters on the left.</p>
                  </div>
                ) : (
                  <div className={styles.grid}>
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                      />
                    ))}
                  </div>
                )}

                {pagination && pagination.totalPages > 1 && (
                  <Pagination
                    current={pagination.page}
                    total={pagination.totalPages}
                    onChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Pagination sub-component ─────────────────────────────────────────────────

const Pagination = React.memo(({ current, total, onChange }) => {
  const pages = buildPageRange(current, total);
  return (
    <nav className={styles.pagination} aria-label="Product pages">
      <button
        className={styles.pageBtn}
        onClick={() => onChange(current - 1)}
        disabled={current <= 1}
        aria-label="Previous page"
      >
        ‹
      </button>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} className={styles.ellipsis}>…</span>
        ) : (
          <button
            key={p}
            className={`${styles.pageBtn} ${p === current ? styles.active : ''}`}
            onClick={() => onChange(p)}
            aria-current={p === current ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        className={styles.pageBtn}
        onClick={() => onChange(current + 1)}
        disabled={current >= total}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
});

function buildPageRange(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  if (current > 3) pages.push('…');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}

export { ProductsList };
export default ProductsList;

