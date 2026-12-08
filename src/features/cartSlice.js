import { createSlice } from '@reduxjs/toolkit';

const roundMoney = (value) => Number(Number(value).toFixed(2));

const initialState = {
  items: [], // Each item: { productId: '', name: '', imageUrl: '', quantity: 0, price: 0, totalPrice: 0 }
  totalQuantity: 0,
  cartTotal: 0,
};

const recalculateTotals = (state) => {
  state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
  state.cartTotal = roundMoney(
    state.items.reduce((sum, item) => sum + item.totalPrice, 0)
  );
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const { productId, name = '', imageUrl = '', price, quantity = 1 } = action.payload;
      if (!productId || quantity <= 0) return;

      const existingItem = state.items.find((item) => item.productId === productId);

      if (existingItem) {
        if (name) existingItem.name = name;
        if (imageUrl) existingItem.imageUrl = imageUrl;
        if (price !== undefined) existingItem.price = price;
        existingItem.quantity += quantity;
        existingItem.totalPrice = roundMoney(existingItem.quantity * existingItem.price);
      } else {
        state.items.push({
          productId,
          name,
          imageUrl,
          quantity,
          price,
          totalPrice: roundMoney(quantity * price),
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
        item.totalPrice = roundMoney(item.quantity * item.price);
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