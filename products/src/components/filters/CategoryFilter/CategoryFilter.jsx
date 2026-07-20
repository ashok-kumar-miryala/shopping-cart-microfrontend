import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters, selectFilters } from '../../../store/index.js';
import styles from './CategoryFilter.module.css';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'electronics', label: '🔌 Electronics' },
  { value: 'clothing', label: '👗 Clothing' },
  { value: 'home', label: '🏠 Home' },
  { value: 'books', label: '📚 Books' },
  { value: 'sports', label: '⚽ Sports' },
];

/**
 * CategoryFilter
 *
 * Renders a list of radio-style buttons for category selection.
 * Dispatches setFilters({ category }) on selection change.
 */
const CategoryFilter = () => {
  const dispatch = useDispatch();
  const { category: selected } = useSelector(selectFilters);

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Category</legend>
      <ul className={styles.list} role="radiogroup">
        {CATEGORIES.map(({ value, label }) => (
          <li key={value}>
            <button
              role="radio"
              aria-checked={selected === value}
              className={`${styles.btn} ${selected === value ? styles.active : ''}`}
              onClick={() => dispatch(setFilters({ category: value }))}
              type="button"
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
};

export default CategoryFilter;
