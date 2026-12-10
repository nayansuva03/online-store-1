import { configureStore } from "@reduxjs/toolkit";
import exampleReducer from "./slices/example.js";
import userReducer from "./slices/userSlice.js";
import cartReducer from "./slices/cartSlice.js";
import likesReducer from "./slices/likesSlice.js";

// Until the backend exists, keep cart + likes in localStorage so they
// survive a refresh. (Swap for API calls later.)
const CART_KEY = "store:cart";
const LIKES_KEY = "store:likes";

const load = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

const cart = load(CART_KEY);
const likes = load(LIKES_KEY);

export const store = configureStore({
  reducer: {
    example: exampleReducer,
    user: userReducer,
    cart: cartReducer,
    likes: likesReducer,
  },
  preloadedState: {
    ...(cart && { cart }),
    ...(likes && { likes }),
  },
});

store.subscribe(() => {
  try {
    const { cart, likes } = store.getState();
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
  } catch {
    // storage full or blocked — the app still works, it just won't persist
  }
});
