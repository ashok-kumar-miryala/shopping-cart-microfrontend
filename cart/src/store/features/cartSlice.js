import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import cartService from '../../../../shared/src/api/services/CartService.js';
import { createErrorPayload } from '../../../../shared/src/store/reduxUtils.js';

// ─────────────────────────────────────────────────────────────────────────────
// PERSISTENCE HELPERS
//
// Cart state is persisted to localStorage so items survive page refreshes.
// Only the `items` array is persisted — derived data (totals, counts) is
// recalculated at runtime from the saved items.
//
// Key: 'cart_items'  — matches STORAGE_KEYS.CART_ITEMS from shared/constants
// ─────────────────────────────────────────────────────────────────────────────

const CART_STORAGE_KEY = 'cart_items';

/**
 * Load persisted cart items from localStorage.
 * Called as the initial value of state.items.
 * Returns [] on any error (corrupted data, quota exceeded, etc.)
 */
const loadCartFromStorage = () => {
  try {
    const serialized = localStorage.getItem(CART_STORAGE_KEY);
    return serialized ? JSON.parse(serialized) : [];
  } catch {
    return [];
  }
};

/**
 * Save cart items to localStorage.
 * Called after every mutation that changes state.items.
 */
const saveCartToStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('[CartSlice] Could not persist cart to localStorage:', error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ASYNC THUNKS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sync the local cart with the server (e.g., after login).
 * On success the server returns the authoritative cart state.
 */
export const syncCartWithServer = createAsyncThunk(
  'cart/syncWithServer',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { items } = getState().cart;
      const response = await cartService.syncCart(items);
      return response.data;
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

/**
 * Apply a coupon code to the cart.
 */
export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, { rejectWithValue }) => {
    try {
      const response = await cartService.applyCoupon(couponCode);
      return response.data; // { discount, discountType, code }
    } catch (error) {
      return rejectWithValue(createErrorPayload(error));
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// INITIAL STATE
// ─────────────────────────────────────────────────────────────────────────────

const initialState = {
  // Array of cart line items: [{ id, name, price, image, quantity, category }]
  // Pre-loaded from localStorage so cart survives refresh
  items: loadCartFromStorage(),

  // Coupon / discount
  coupon: null,     // { code, discount, discountType }
  couponLoading: false,
  couponError: null,

  // Async state
  loading: false,
  error: null,

  // UI helpers
  lastAddedItem: null,   // product id – used to animate "added to cart" badge
  isOpen: false,         // whether cart drawer/modal is open
};

// ─────────────────────────────────────────────────────────────────────────────
// SLICE
// ─────────────────────────────────────────────────────────────────────────────

const cartSlice = createSlice({
  name: 'cart',

  initialState,

  reducers: {
    /**
     * Add a product to the cart.
     *
     * If the product already exists in the cart, increment its quantity by
     * `quantity` (default 1). Otherwise push a new line item.
     *
     * Payload: { id, name, price, image, category, quantity? }
     */
    addItem(state, action) {
      const incoming = action.payload;
      const qty = incoming.quantity ?? 1;
      const existing = state.items.find((item) => item.id === incoming.id);

      if (existing) {
        existing.quantity += qty;
      } else {
        state.items.push({ ...incoming, quantity: qty });
      }

      state.lastAddedItem = incoming.id;

      // Persist after mutation
      saveCartToStorage(state.items);
    },

    /**
     * Remove a line item entirely by product id.
     * Payload: productId (string | number)
     */
    removeItem(state, action) {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
      saveCartToStorage(state.items);
    },

    /**
     * Set the exact quantity for a line item.
     * Payload: { id, quantity }
     *
     * If quantity <= 0 the item is removed.
     */
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;

      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        const item = state.items.find((item) => item.id === id);
        if (item) item.quantity = quantity;
      }

      saveCartToStorage(state.items);
    },

    /**
     * Remove all items from the cart.
     * Called after a successful checkout.
     */
    clearCart(state) {
      state.items = [];
      state.coupon = null;
      state.lastAddedItem = null;
      saveCartToStorage([]);
    },

    /**
     * Open / close the cart sidebar/drawer.
     * Payload: boolean (optional) — if omitted, toggles current state.
     */
    setCartOpen(state, action) {
      state.isOpen = action.payload ?? !state.isOpen;
    },

    /**
     * Remove an applied coupon.
     */
    removeCoupon(state) {
      state.coupon = null;
      state.couponError = null;
    },

    /**
     * Clear cart error.
     */
    clearError(state) {
      state.error = null;
    },
  },

  // ── Async reducers ────────────────────────────────────────────────────────
  extraReducers: (builder) => {
    // ── syncCartWithServer ────────────────────────────────────────────────
    builder
      .addCase(syncCartWithServer.pending, (state) => {
        state.loading = true;
      })
      .addCase(syncCartWithServer.fulfilled, (state, action) => {
        state.loading = false;
        // Replace local items with server-authoritative items
        state.items = action.payload.items ?? state.items;
        saveCartToStorage(state.items);
      })
      .addCase(syncCartWithServer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Cart sync failed';
      });

    // ── applyCoupon ───────────────────────────────────────────────────────
    builder
      .addCase(applyCoupon.pending, (state) => {
        state.couponLoading = true;
        state.couponError = null;
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.coupon = action.payload;
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.couponLoading = false;
        state.couponError = action.payload?.message ?? 'Invalid coupon code';
      });
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// ACTION EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

export const {
  addItem,
  removeItem,
  updateQuantity,
  clearCart,
  setCartOpen,
  removeCoupon,
  clearError,
} = cartSlice.actions;

// ─────────────────────────────────────────────────────────────────────────────
// SELECTORS
// ─────────────────────────────────────────────────────────────────────────────

// Base selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartLoading = (state) => state.cart.loading;
export const selectCartError = (state) => state.cart.error;
export const selectCartOpen = (state) => state.cart.isOpen;
export const selectLastAddedItem = (state) => state.cart.lastAddedItem;
export const selectCoupon = (state) => state.cart.coupon;
export const selectCouponLoading = (state) => state.cart.couponLoading;
export const selectCouponError = (state) => state.cart.couponError;

// ── Derived / memoized selectors ──────────────────────────────────────────

/**
 * Total number of individual items (sum of all quantities).
 * Shown in cart badge icon.
 */
export const selectCartItemCount = createSelector(
  selectCartItems,
  (items) => items.reduce((sum, item) => sum + item.quantity, 0)
);

/**
 * Raw subtotal before discount.
 */
export const selectCartSubtotal = createSelector(
  selectCartItems,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

/**
 * Discount amount based on applied coupon.
 */
export const selectDiscountAmount = createSelector(
  [selectCartSubtotal, selectCoupon],
  (subtotal, coupon) => {
    if (!coupon) return 0;
    if (coupon.discountType === 'percentage') {
      return (subtotal * coupon.discount) / 100;
    }
    // flat discount
    return Math.min(coupon.discount, subtotal);
  }
);

/**
 * Final total after coupon discount.
 */
export const selectCartTotal = createSelector(
  [selectCartSubtotal, selectDiscountAmount],
  (subtotal, discount) => Math.max(0, subtotal - discount)
);

/**
 * True when the cart contains at least one item.
 */
export const selectCartHasItems = createSelector(
  selectCartItems,
  (items) => items.length > 0
);

/**
 * Quantity of a specific product in the cart.
 * Usage: useSelector(state => selectItemQuantity(state, productId))
 */
export const selectItemQuantity = createSelector(
  [selectCartItems, (_, productId) => productId],
  (items, productId) => {
    const item = items.find((i) => i.id === productId);
    return item?.quantity ?? 0;
  }
);

/**
 * Check if a specific product is already in the cart.
 */
export const selectIsInCart = createSelector(
  [selectCartItems, (_, productId) => productId],
  (items, productId) => items.some((i) => i.id === productId)
);

// ── Order Totals ─────────────────────────────────────────────────────────────

/** Free shipping threshold and flat shipping cost */
const FREE_SHIPPING_THRESHOLD = 75;
const FLAT_SHIPPING_COST = 9.99;
const TAX_RATE = 0.085; // 8.5%

/**
 * Shipping cost: FREE above the threshold, otherwise flat rate.
 */
export const selectShippingCost = createSelector(
  [selectCartSubtotal, selectDiscountAmount],
  (subtotal, discount) => {
    const afterDiscount = Math.max(0, subtotal - discount);
    if (afterDiscount === 0) return 0;           // empty / fully discounted
    return afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  }
);

/**
 * Tax calculated on (subtotal − discount).
 */
export const selectTaxAmount = createSelector(
  [selectCartSubtotal, selectDiscountAmount],
  (subtotal, discount) => {
    const taxable = Math.max(0, subtotal - discount);
    return +(taxable * TAX_RATE).toFixed(2);
  }
);

/**
 * Grand total: subtotal − discount + shipping + tax.
 */
export const selectGrandTotal = createSelector(
  [selectCartTotal, selectShippingCost, selectTaxAmount],
  (cartTotal, shipping, tax) => +(cartTotal + shipping + tax).toFixed(2)
);

/**
 * Shipping threshold info — used by CartSummary banner.
 */
export const selectShippingInfo = createSelector(
  [selectCartSubtotal, selectDiscountAmount],
  (subtotal, discount) => {
    const afterDiscount = Math.max(0, subtotal - discount);
    const remaining = FREE_SHIPPING_THRESHOLD - afterDiscount;
    return {
      isFree: afterDiscount >= FREE_SHIPPING_THRESHOLD,
      remaining: remaining > 0 ? +remaining.toFixed(2) : 0,
      threshold: FREE_SHIPPING_THRESHOLD,
    };
  }
);

export default cartSlice.reducer;
