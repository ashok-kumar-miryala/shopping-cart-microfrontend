import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { shallowEqual } from 'react-redux';
import {
  selectCartItemCount,
  selectCartHasItems,
  selectCartSubtotal,
  setCartOpen,
} from '../../../../cart/src/store/index.js';

/**
 * useCartBadge
 *
 * Encapsulates all cart-badge concerns:
 *   - Current item count   (re-renders only when count changes)
 *   - Has items boolean    (re-renders only when empty↔non-empty flips)
 *   - Subtotal             (for tooltip / hover display)
 *   - openCart callback    (stable reference via useCallback)
 *
 * Performance strategy:
 *
 *   1. `selectCartItemCount` is a `createSelector` selector — it memoizes
 *      the `reduce` computation and returns the SAME number reference if
 *      items array hasn't changed.  useSelector bails out of re-render
 *      when the returned value is `===` equal.
 *
 *   2. `selectCartHasItems` memoizes the boolean — the badge renders
 *      visible/hidden based on this, avoiding recalc for every subtotal change.
 *
 *   3. `openCart` is wrapped in useCallback with an empty dep array — the
 *      dispatch reference is stable, so this callback never changes and
 *      won't cause memo-wrapped children to re-render.
 *
 *   4. Multiple useSelector calls > one useSelector with shallowEqual for
 *      independent primitives — each selector subscription is independent,
 *      so updating the subtotal won't re-render a component that only
 *      consumes `count`.
 */
const useCartBadge = () => {
  const dispatch = useDispatch();

  const count = useSelector(selectCartItemCount);
  const hasItems = useSelector(selectCartHasItems);
  const subtotal = useSelector(selectCartSubtotal);

  const openCart = useCallback(() => {
    dispatch(setCartOpen(true));
  }, [dispatch]);

  const closeCart = useCallback(() => {
    dispatch(setCartOpen(false));
  }, [dispatch]);

  const toggleCart = useCallback(() => {
    dispatch(setCartOpen());   // no arg → toggles
  }, [dispatch]);

  return {
    count,
    hasItems,
    subtotal,
    openCart,
    closeCart,
    toggleCart,
  };
};

export default useCartBadge;
