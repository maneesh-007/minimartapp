import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
  access_token: "",
  name: "",
  email: "",
  isAdminInitializing: true,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    setAdmin(state, action) {
      const payload = action.payload || {};
      state.isAuthenticated = true;
      state.access_token = payload.access_token || "";
      state.name = payload.name ?? payload.admin_name ?? "";
      state.email = payload.email || "";
      state.isAdminInitializing = false;
    },
    clearAdmin(state) {
      state.isAuthenticated = false;
      state.access_token = "";
      state.name = "";
      state.email = "";
      state.isAdminInitializing = false;
    },
    setAdminAccessToken(state, action) {
      const token =
        typeof action.payload === "string"
          ? action.payload
          : action.payload?.access_token;
      if (token) {
        state.access_token = token;
        state.isAuthenticated = true;
        
      }
    },
    finishAdminInit(state) {
      state.isAdminInitializing = false;
    },
  },
});

export const {
  setAdmin,
  clearAdmin,
  finishAdminInit,
  setAdminAccessToken,
} = adminSlice.actions;

export default adminSlice.reducer;