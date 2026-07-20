import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  searchProducts,
  clearSearch,
  setSearchMode,
  selectSearchQuery,
  selectSearchLoading,
} from '../../store/index.js';
import styles from './SearchBar.module.css';

const DEBOUNCE_MS = 350;

/**
 * SearchBar
 *
 * Controlled input that debounces the user's typing before dispatching
 * the `searchProducts` thunk.  Clearing the input resets search mode.
 */
const SearchBar = ({ placeholder = 'Search products…' }) => {
  const dispatch = useDispatch();
  const storedQuery = useSelector(selectSearchQuery);
  const isLoading = useSelector(selectSearchLoading);

  // Local state drives the input; Redux state is the committed query.
  const [value, setValue] = useState(storedQuery ?? '');
  const timerRef = useRef(null);
  const inputRef = useRef(null);

  // Keep local value in sync if the query is cleared externally (e.g. route change).
  useEffect(() => {
    if (!storedQuery) setValue('');
  }, [storedQuery]);

  const handleChange = useCallback(
    (e) => {
      const raw = e.target.value;
      setValue(raw);

      clearTimeout(timerRef.current);

      if (!raw.trim()) {
        dispatch(clearSearch());
        dispatch(setSearchMode(false));
        return;
      }

      timerRef.current = setTimeout(() => {
        dispatch(searchProducts(raw.trim()));
      }, DEBOUNCE_MS);
    },
    [dispatch]
  );

  const handleClear = useCallback(() => {
    setValue('');
    dispatch(clearSearch());
    dispatch(setSearchMode(false));
    inputRef.current?.focus();
  }, [dispatch]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') handleClear();
      if (e.key === 'Enter' && value.trim()) {
        clearTimeout(timerRef.current);
        dispatch(searchProducts(value.trim()));
      }
    },
    [dispatch, handleClear, value]
  );

  // Clean up pending debounce on unmount.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <div className={styles.wrapper} role="search">
      <span className={styles.icon} aria-hidden="true">🔍</span>

      <input
        ref={inputRef}
        type="search"
        className={styles.input}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Search products"
        autoComplete="off"
      />

      {isLoading && (
        <span className={styles.spinner} aria-label="Searching…" />
      )}

      {value && !isLoading && (
        <button
          className={styles.clearBtn}
          onClick={handleClear}
          aria-label="Clear search"
          type="button"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
