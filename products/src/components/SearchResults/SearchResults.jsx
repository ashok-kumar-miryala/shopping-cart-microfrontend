import React, { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../ProductCard/ProductCard.jsx';
import SearchFilters from '../SearchFilters/SearchFilters.jsx';
import {
  selectFilteredSearchResults,
  selectSearchQuery,
  selectSearchLoading,
  selectSearchError,
} from '../../store/index.js';
import styles from './SearchResults.module.css';

/**
 * SearchResults
 *
 * Displays the filtered search results grid.
 * Handles loading, error and empty states.
 * onAddToCart is threaded down from ProductsList.
 */
const SearchResults = ({ onAddToCart }) => {
  const query = useSelector(selectSearchQuery);
  const results = useSelector(selectFilteredSearchResults);
  const isLoading = useSelector(selectSearchLoading);
  const error = useSelector(selectSearchError);

  if (isLoading) {
    return (
      <div className={styles.stateBox}>
        <span className={styles.spinner} aria-label="Searching…" />
        <p>Searching for "{query}"…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${styles.stateBox} ${styles.error}`}>
        <p>⚠️ {error}</p>
      </div>
    );
  }

  return (
    <section aria-label="Search results">
      <header className={styles.header}>
        <h2 className={styles.title}>
          Results for <em>"{query}"</em>
        </h2>
      </header>

      <SearchFilters />

      {results.length === 0 ? (
        <div className={styles.stateBox}>
          <span className={styles.emptyIcon}>🔍</span>
          <p className={styles.emptyTitle}>No products found</p>
          <p className={styles.emptyHint}>
            Try a different search term or adjust your filters.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {results.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              query={query}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default SearchResults;
