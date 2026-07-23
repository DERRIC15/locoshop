import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    shop: null,
    items: []
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const rawShop = product.shop;
      const productShop = typeof rawShop === 'string' ? {
        _id: rawShop,
        name: product.shopName || 'Selected Shop'
      } : rawShop || {
        _id: 'd-shops',
        name: 'D Shops'
      };

      if (state.shop && state.shop._id !== productShop._id) {
        state.items = [];
      }
      state.shop = productShop;
      const existing = state.items.find((item) => item.product._id === product._id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ product: { ...product, shop: productShop }, quantity: 1 });
      }
    },
    updateQuantity: (state, action) => {
      const item = state.items.find((entry) => entry.product._id === action.payload.productId);
      if (item) item.quantity = Math.max(1, action.payload.quantity);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.product._id !== action.payload);
      if (!state.items.length) state.shop = null;
    },
    clearCart: (state) => {
      state.shop = null;
      state.items = [];
    }
  }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
