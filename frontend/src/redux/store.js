import { configureStore } from "@reduxjs/toolkit";
import exampleReducer from "./slices/example.js";

export const store = configureStore({
  reducer: {
    example: exampleReducer,
  },
});
