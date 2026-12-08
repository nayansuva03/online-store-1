import { configureStore } from "@reduxjs/toolkit";
import exampleReducer from "./slices/example.js";
import userReducer from './slices/userSlice.js'

export const store = configureStore({
  reducer: {
    example: exampleReducer,
    user: userReducer,
  },
});
