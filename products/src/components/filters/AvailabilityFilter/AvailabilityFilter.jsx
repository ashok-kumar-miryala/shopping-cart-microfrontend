import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters, selectFilters } from '../../../store/index.js';
import styles from './AvailabilityFilter.module.css';

/**
 * AvailabilityFilter
 *
 * Single "In Stock Only" toggle.
 * Uses a visually styled checkbox that dispatches setFilters({ inStockOnly }).
 */
const AvailabilityFilter = () => {
  const dispatch = useDispatch();
  const { inStockOnly } = useSelector(selectFilters);

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Availability</legend>
      <label className={styles.label}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={inStockOnly}
          onChange={(e) =>
            dispatch(setFilters({ inStockOnly: e.target.checked }))
          }
          aria-label="Show in-stock products only"
        />
        <span className={styles.customCheck} aria-hidden="true">
          {inStockOnly && <span className={styles.checkmark}>✓</span>}
        </span>
        <span className={styles.text}>In Stock Only</span>
        <span className={styles.badge}>Available</span>
      </label>
    </fieldset>
  );
};

export default AvailabilityFilter;
