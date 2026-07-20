import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters, selectFilters } from '../../../store/index.js';
import styles from './RatingFilter.module.css';

const OPTIONS = [
  { value: '4', label: '4★ & up' },
  { value: '3', label: '3★ & up' },
  { value: '2', label: '2★ & up' },
  { value: '1', label: '1★ & up' },
];

/**
 * RatingFilter
 *
 * Visual star-based rating selector.
 * Selecting a threshold shows products at or above that rating.
 */
const RatingFilter = () => {
  const dispatch = useDispatch();
  const { rating: selected } = useSelector(selectFilters);

  const toggle = (value) => {
    // Clicking the same rating again clears the filter
    dispatch(setFilters({ rating: selected === value ? '' : value }));
  };

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Rating</legend>
      <ul className={styles.list}>
        {OPTIONS.map(({ value, label }) => (
          <li key={value}>
            <button
              type="button"
              className={`${styles.row} ${selected === value ? styles.active : ''}`}
              onClick={() => toggle(value)}
              aria-pressed={selected === value}
            >
              <Stars count={Number(value)} />
              <span className={styles.label}>{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
};

// ── helper ────────────────────────────────────────────────────────────────────

const Stars = ({ count }) => (
  <span className={styles.stars} aria-hidden="true">
    {Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < count ? styles.starFull : styles.starEmpty}>
        ★
      </span>
    ))}
  </span>
);

export default RatingFilter;
