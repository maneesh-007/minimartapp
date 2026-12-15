// src/components/CustomerRouteGuard.jsx
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { finishAuthCheck } from "../features/authSlice";
import { refreshCustomerToken } from "../services/customerAuthFetch";

export default function CustomerRouteGuard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { access_token, isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth
  );
  const cleanBaseUrl = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "");

  useEffect(() => {
    console.log("Checking customer authentication status...");
    // Already have a token in memory—no need to call /customer/refresh
    if (access_token) {
      if (isInitializing) {
        dispatch(finishAuthCheck());
      }
      return;
    }

    // No token in memory yet: try /customer/refresh once for this protected page
    refreshCustomerToken(cleanBaseUrl).catch(() => {
      dispatch(finishAuthCheck());
    });

    // 
    
  }, [access_token, isInitializing, cleanBaseUrl, dispatch]);

  // Still checking /customer/refresh on initial entry to this protected page
  if (isInitializing || (!access_token && isAuthenticated)) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Not authenticated: redirect during render before <CheckOut /> mounts
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}