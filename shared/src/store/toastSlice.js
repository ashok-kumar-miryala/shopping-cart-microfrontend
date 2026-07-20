import { createSlice } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    toasts: [],
  },
  reducers: {
    addToast: {
      reducer(state, action) {
        state.toasts.push(action.payload);
      },
      prepare({ message, type = 'info', duration = 4000 }) {
        return {
          payload: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            message,
            type,
            duration,
          },
        };
      },
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export const selectToasts = (state) => state.toast?.toasts || [];
export default toastSlice.reducer;
