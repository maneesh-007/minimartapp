import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // Each item: { productId: '', quantity: 0, price: 0, totalPrice: 0 }
  totalQuantity: 0,
  cartTotal: 0,
};

const recalculateTotals = (state) => {
  state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
  state.cartTotal = Number(
    state.items.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)
  );
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const { productId, price, quantity = 1 } = action.payload;
      const existingItem = state.items.find((item) => item.productId === productId);

      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.totalPrice = Number((existingItem.quantity * existingItem.price).toFixed(2));
      } else {
        state.items.push({
          productId,
          quantity,
          price,
          totalPrice: Number((quantity * price).toFixed(2)),
        });
      }

      recalculateTotals(state);
    },

    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((i) => i.productId === productId);

      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.productId !== productId);
      } else {
        item.quantity = quantity;
        item.totalPrice = Number((item.quantity * item.price).toFixed(2));
      }

      recalculateTotals(state);
    },

    removeItem: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.productId !== productId);
      recalculateTotals(state);
    },

    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.cartTotal = 0;
    },
  },
});

export const { addItem, updateQuantity, removeItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;