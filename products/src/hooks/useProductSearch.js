import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  searchProducts,
  clearSearch,
  setSearchMode,
  selectSearchQuery,
  selectSearchResults,
  selectSearchLoading,
  selectSearchError,
  selectSearchMode,
} from '../store/index.js';

const DEBOUNCE_MS = 350;

/**
 * useProductSearch
 *
 * Provides a controlled search interface:
 *   - Debounces `dispatch(searchProducts(q))` by DEBOUNCE_MS
 *   - Exposes `search(query)` and `clear()` helpers
 *   - Returns current Redux search state for convenience
 *
 * Designed as a thin wrapper so SearchBar can use it without
 * knowing about Redux internals, and so the debounce logic lives in
 * one place.
 */
const useProductSearch = () => {
  const dispatch = useDispatch();
  const timerRef = useRef(null);

  const query = useSelector(selectSearchQuery);
  const results = useSelector(selectSearchResults);
  const isLoading = useSelector(selectSearchLoading);
  const error = useSelector(selectSearchError);
  const searchMode = useSelector(selectSearchMode);

  const search = (q) => {
    clearTimeout(timerRef.current);
    if (!q?.trim()) {
      dispatch(clearSearch());
      dispatch(setSearchMode(false));
      return;
    }
    timerRef.current = setTimeout(() => {
      dispatch(searchProducts(q.trim()));
    }, DEBOUNCE_MS);
  };

  const clear = () => {
    clearTimeout(timerRef.current);
    dispatch(clearSearch());
    dispatch(setSearchMode(false));
  };

  // Cleanup on unmount.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { query, results, isLoading, error, searchMode, search, clear };
};

export default useProductSearch;
