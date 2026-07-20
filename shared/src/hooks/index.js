import { useState, useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

/**
 * useFetch Hook
 *
 * Manages async API calls with loading, data, and error states.
 * Benefits:
 * - Reusable data fetching logic
 * - Consistent loading/error handling
 * - Reduces boilerplate in components
 */
export const useFetch = (fetchFn) => {
  const [state, setState] = useState({
    loading: false,
    data: null,
    error: null,
  });

  const execute = useCallback(async (...args) => {
    setState({ loading: true, data: null, error: null });
    try {
      const result = await fetchFn(...args);
      setState({
        loading: false,
        data: result.data,
        error: null,
      });
      return result.data;
    } catch (error) {
      setState({
        loading: false,
        data: null,
        error: error.message,
      });
      throw error;
    }
  }, [fetchFn]);

  return { ...state, execute };
};

/**
 * useCart Hook
 *
 * Manages shopping cart operations.
 * Benefits:
 * - Centralized cart logic
 * - Redux integrated
 * - Reusable across modules
 */
export const useCart = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);

  const addToCart = useCallback(
    (product) => {
      // Dispatch action to add to cart
      // dispatch(addToCart(product));
    },
    [dispatch]
  );

  const removeFromCart = useCallback(
    (productId) => {
      // Dispatch action to remove from cart
      // dispatch(removeFromCart(productId));
    },
    [dispatch]
  );

  const updateQuantity = useCallback(
    (productId, quantity) => {
      // Dispatch action to update quantity
      // dispatch(updateQuantity({ productId, quantity }));
    },
    [dispatch]
  );

  return {
    items: cart?.items || [],
    total: cart?.total || 0,
    addToCart,
    removeFromCart,
    updateQuantity,
  };
};

/**
 * useAuth Hook
 *
 * Manages authentication state.
 * Benefits:
 * - Centralized auth logic
 * - Redux integrated
 * - Easy to check user status
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  const isAuthenticated = !!auth?.user;
  const user = auth?.user || null;
  const token = auth?.token || null;

  const login = useCallback(
    (credentials) => {
      // Dispatch login action
      // dispatch(login(credentials));
    },
    [dispatch]
  );

  const logout = useCallback(() => {
    // Dispatch logout action
    // dispatch(logout());
  }, [dispatch]);

  return {
    isAuthenticated,
    user,
    token,
    loading: auth?.loading || false,
    error: auth?.error || null,
    login,
    logout,
  };
};

/**
 * useLocalStorage Hook
 *
 * Manage localStorage with React state.
 * Benefits:
 * - Synchronized with localStorage
 * - Error handling
 * - Easy to persist data
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        setStoredValue(value);
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error('Error writing to localStorage:', error);
      }
    },
    [key]
  );

  return [storedValue, setValue];
};

/**
 * useDebounce Hook
 *
 * Debounce a value with delay.
 * Benefits:
 * - Reduces API calls for search
 * - Improves performance
 * - Common pattern in apps
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * usePrevious Hook
 *
 * Access previous value of a prop/state.
 * Benefits:
 * - Useful for comparison
 * - Avoid re-renders
 */
export const usePrevious = (value) => {
  const ref = useRef();

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
};
