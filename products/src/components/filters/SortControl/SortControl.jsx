import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSortBy, selectSortBy } from '../../../store/index.js';
import styles from './SortControl.module.css';

const OPTIONS = [
  { value: 'default',     label: 'Relevance' },
  { value: 'newest',      label: 'Newest First' },
  { value: 'price-asc',   label: 'Price: Low → High' },
  { value: 'price-desc',  label: 'Price: High → Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
  { value: 'name-asc',    label: 'Name: A → Z' },
];

/**
 * SortControl
 *
 * Can render in two variants:
 *   variant="select"  — dropdown (default, compact)
 *   variant="buttons" — segmented button group (for horizontal toolbars)
 */
const SortControl = ({ variant = 'select' }) => {
  const dispatch = useDispatch();
  const sortBy = useSelector(selectSortBy);

  if (variant === 'buttons') {
    return (
      <div className={styles.btnGroup} role="group" aria-label="Sort products">
        {OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={`${styles.btn} ${sortBy === value ? styles.btnActive : ''}`}
            onClick={() => dispatch(setSortBy(value))}
            aria-pressed={sortBy === value}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <label className={styles.selectWrap}>
      <span className={styles.selectLabel}>Sort by:</span>
      <select
        className={styles.select}
        value={sortBy}
        onChange={(e) => dispatch(setSortBy(e.target.value))}
        aria-label="Sort products"
      >
        {OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default SortControl;
