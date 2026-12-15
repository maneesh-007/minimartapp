// src/features/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  access_token: "",
  isAuthenticated: false,
  isInitializing: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action) => {
      const token =
        typeof action.payload === "string"
          ? action.payload
          : action.payload?.access_token || "";
      state.access_token = token;
      state.isAuthenticated = Boolean(token);
      state.isInitializing = false;
    },

    finishAuthCheck: (state) => {
      state.isInitializing = false;
    },

    logout: (state) => {
      state.access_token = "";
      state.isAuthenticated = false;
      state.isInitializing = false;
    },
  },
});

export const { setAccessToken, finishAuthCheck, logout } = authSlice.actions;
export default authSlice.reducer;