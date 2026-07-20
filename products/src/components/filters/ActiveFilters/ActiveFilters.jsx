import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setFilters,
  setSortBy,
  clearFilters,
  selectFilters,
  selectSortBy,
  selectActiveFilterCount,
  selectFilteredProducts,
} from '../../../store/index.js';
import styles from './ActiveFilters.module.css';

const SORT_LABELS = {
  'price-asc':   'Price: Low → High',
  'price-desc':  'Price: High → Low',
  'rating-desc': 'Highest Rated',
  'name-asc':    'Name A → Z',
  'newest':      'Newest First',
};

/**
 * ActiveFilters
 *
 * Renders one chip per active filter.
 * Clicking ✕ on a chip removes only that filter.
 * "Clear all" removes every filter at once.
 */
const ActiveFilters = () => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const sortBy = useSelector(selectSortBy);
  const activeCount = useSelector(selectActiveFilterCount);
  const products = useSelector(selectFilteredProducts);

  if (activeCount === 0) return null;

  const chips = [];

  if (filters.category) {
    chips.push({
      key: 'category',
      label: `Category: ${capitalize(filters.category)}`,
      onRemove: () => dispatch(setFilters({ category: '' })),
    });
  }
  if (filters.minPrice !== '' || filters.maxPrice !== '') {
    const min = filters.minPrice ? `$${filters.minPrice}` : '';
    const max = filters.maxPrice ? `$${filters.maxPrice}` : '';
    const label = min && max ? `${min} – ${max}` : min ? `From ${min}` : `Up to ${max}`;
    chips.push({
      key: 'price',
      label: `Price: ${label}`,
      onRemove: () => dispatch(setFilters({ minPrice: '', maxPrice: '' })),
    });
  }
  if (filters.rating !== '') {
    chips.push({
      key: 'rating',
      label: `${filters.rating}★ & up`,
      onRemove: () => dispatch(setFilters({ rating: '' })),
    });
  }
  if (filters.inStockOnly) {
    chips.push({
      key: 'inStock',
      label: 'In Stock Only',
      onRemove: () => dispatch(setFilters({ inStockOnly: false })),
    });
  }
  if (sortBy !== 'default') {
    chips.push({
      key: 'sort',
      label: `Sort: ${SORT_LABELS[sortBy] ?? sortBy}`,
      onRemove: () => dispatch(setSortBy('default')),
    });
  }

  return (
    <div className={styles.wrapper} aria-label="Active filters">
      <span className={styles.resultsCount}>
        {products.length} result{products.length !== 1 ? 's' : ''}
      </span>

      <div className={styles.chips}>
        {chips.map(({ key, label, onRemove }) => (
          <span key={key} className={styles.chip}>
            {label}
            <button
              type="button"
              className={styles.removeBtn}
              onClick={onRemove}
              aria-label={`Remove ${label} filter`}
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        className={styles.clearAll}
        onClick={() => dispatch(clearFilters())}
      >
        Clear all
      </button>
    </div>
  );
};

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default ActiveFilters;
