/**
 * Cart Module — Store
 *
 * Exports the cartReducer for registration in the root store.
 * Re-exports all actions and selectors for single-import convenience.
 */

export { default as cartReducer } from './features/cartSlice.js';

export {
  // Async thunks
  syncCartWithServer,
  applyCoupon,

  // Sync actions
  addItem,
  removeItem,
  updateQuantity,
  clearCart,
  setCartOpen,
  removeCoupon,
  clearError,

  // Selectors
  selectCartItems,
  selectCartLoading,
  selectCartError,
  selectCartOpen,
  selectLastAddedItem,
  selectCoupon,
  selectCouponLoading,
  selectCouponError,
  selectCartItemCount,
  selectCartSubtotal,
  selectDiscountAmount,
  selectCartTotal,
  selectShippingCost,
  selectTaxAmount,
  selectGrandTotal,
  selectShippingInfo,
  selectCartHasItems,
  selectItemQuantity,
  selectIsInCart,
} from './features/cartSlice.js';
