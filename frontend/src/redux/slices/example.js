import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  email: "",
};

const exampleSlice = createSlice({
  name: "example",

  initialState,

  reducers: {
    setEmail: (state, action) => {
      state.email = action.payload;
    },
  },
});

export const {
  setEmail,
} = exampleSlice.actions;

export default exampleSlice.reducer;
