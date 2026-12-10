import { createSlice } from "@reduxjs/toolkit";

// Cart stores only { id, quantity }. Names and prices are looked up from the
// catalog when rendering, so they can never go stale.
const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    addToCart: (state, { payload: { id, quantity = 1, max = 10 } }) => {
      const item = state.items.find((i) => i.id === id);
      if (item) item.quantity = Math.min(item.quantity + quantity, max);
      else state.items.push({ id, quantity: Math.min(quantity, max) });
    },
    setQuantity: (state, { payload: { id, quantity, max = 10 } }) => {
      const item = state.items.find((i) => i.id === id);
      if (item) item.quantity = Math.max(1, Math.min(quantity, max));
    },
    removeFromCart: (state, { payload: id }) => {
      state.items = state.items.filter((i) => i.id !== id);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
