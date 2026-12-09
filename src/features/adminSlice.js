import {createSlice} from "@reduxjs/toolkit";

const adminSlice = createSlice({
  name: "admin",
  initialState: {   
    isAuthenticated: false,
    access_token: "",
    name: "",
    email: ""
  },
  reducers: {
    setAdmin(state, action) {   
        state.isAdminAuthenticated = true;
        state.access_token = action.payload.access_token;
        state.name = action.payload.name;
        state.email = action.payload.email;
    },
    clearAdmin(state) {
        state.isAdminAuthenticated = false;
        state.access_token = "";
        state.name = "";
        state.email = "";
    }
},
});

export const { setAdmin, clearAdmin } = adminSlice.actions;
export default adminSlice.reducer;

