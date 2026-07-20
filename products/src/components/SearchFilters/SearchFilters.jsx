import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setSearchFilters,
  clearSearchFilters,
  selectSearchFilters,
  selectSearchResultsCount,
} from '../../store/index.js';
import styles from './SearchFilters.module.css';

const CATEGORIES = ['electronics', 'clothing', 'home', 'books', 'sports'];
const RATINGS = [4, 3, 2, 1];

/**
 * SearchFilters
 *
 * Renders category / price-range / rating / sort controls.
 * All filtering is client-side — no API call is made when filters change.
 */
const SearchFilters = () => {
  const dispatch = useDispatch();
  const filters = useSelector(selectSearchFilters);
  const count = useSelector(selectSearchResultsCount);

  const handleChange = (key) => (e) => {
    dispatch(setSearchFilters({ [key]: e.target.value }));
  };

  const hasActiveFilters =
    filters.category ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.rating !== '';

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        {/* Category */}
        <select
          className={styles.select}
          value={filters.category}
          onChange={handleChange('category')}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>

        {/* Min price */}
        <input
          type="number"
          className={styles.priceInput}
          placeholder="Min $"
          min={0}
          value={filters.minPrice}
          onChange={handleChange('minPrice')}
          aria-label="Minimum price"
        />

        {/* Max price */}
        <input
          type="number"
          className={styles.priceInput}
          placeholder="Max $"
          min={0}
          value={filters.maxPrice}
          onChange={handleChange('maxPrice')}
          aria-label="Maximum price"
        />

        {/* Rating */}
        <select
          className={styles.select}
          value={filters.rating}
          onChange={handleChange('rating')}
          aria-label="Filter by rating"
        >
          <option value="">Any Rating</option>
          {RATINGS.map((r) => (
            <option key={r} value={r}>
              {r}★ &amp; up
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            className={styles.clearBtn}
            onClick={() => dispatch(clearSearchFilters())}
            type="button"
          >
            Clear filters
          </button>
        )}
      </div>

      <span className={styles.count}>
        {count} result{count !== 1 ? 's' : ''}
      </span>
    </div>
  );
};

export default SearchFilters;
