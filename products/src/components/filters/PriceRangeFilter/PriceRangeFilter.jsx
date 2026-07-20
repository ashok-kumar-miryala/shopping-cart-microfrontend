import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters, selectFilters } from '../../../store/index.js';
import styles from './PriceRangeFilter.module.css';

const PRESETS = [
  { label: 'Under $25',    min: '',   max: '25' },
  { label: '$25 – $50',   min: '25',  max: '50' },
  { label: '$50 – $100',  min: '50',  max: '100' },
  { label: '$100 – $200', min: '100', max: '200' },
  { label: 'Over $200',   min: '200', max: '' },
];

/**
 * PriceRangeFilter
 *
 * Offers quick preset chips AND free-form min/max inputs.
 * Both update the same filters.minPrice / filters.maxPrice state.
 */
const PriceRangeFilter = () => {
  const dispatch = useDispatch();
  const { minPrice, maxPrice } = useSelector(selectFilters);

  // Local controlled state avoids a Redux dispatch on every keystroke.
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  // Sync back if cleared from outside (e.g., "Clear all filters")
  useEffect(() => { setLocalMin(minPrice); }, [minPrice]);
  useEffect(() => { setLocalMax(maxPrice); }, [maxPrice]);

  const commitRange = () => {
    dispatch(setFilters({ minPrice: localMin, maxPrice: localMax }));
  };

  const applyPreset = ({ min, max }) => {
    setLocalMin(min);
    setLocalMax(max);
    dispatch(setFilters({ minPrice: min, maxPrice: max }));
  };

  const isPresetActive = ({ min, max }) =>
    localMin === min && localMax === max;

  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Price Range</legend>

      {/* Quick presets */}
      <div className={styles.presets}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`${styles.chip} ${isPresetActive(p) ? styles.chipActive : ''}`}
            onClick={() => applyPreset(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Manual inputs */}
      <div className={styles.inputs}>
        <div className={styles.inputWrap}>
          <span className={styles.prefix}>$</span>
          <input
            type="number"
            className={styles.input}
            placeholder="Min"
            min={0}
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            onBlur={commitRange}
            aria-label="Minimum price"
          />
        </div>
        <span className={styles.dash}>–</span>
        <div className={styles.inputWrap}>
          <span className={styles.prefix}>$</span>
          <input
            type="number"
            className={styles.input}
            placeholder="Max"
            min={0}
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            onBlur={commitRange}
            aria-label="Maximum price"
          />
        </div>
        <button
          type="button"
          className={styles.applyBtn}
          onClick={commitRange}
          aria-label="Apply price range"
        >
          Go
        </button>
      </div>
    </fieldset>
  );
};

export default PriceRangeFilter;
