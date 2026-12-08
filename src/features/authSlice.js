import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  access_token: "",
  isAuthenticated: false,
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
    },

    logout: (state) => {
      state.access_token = "";
      state.isAuthenticated = false;
    },
  },
});

export const { setAccessToken, logout } = authSlice.actions;
export default authSlice.reducer;