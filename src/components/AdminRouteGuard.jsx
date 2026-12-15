// src/components/CustomerRouteGuard.jsx
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import {finishAdminInit} from '../features/adminSlice';
import {refreshAdminToken} from '../services/adminAuthFetch';



export default function AdminRouteGuard() {

    const dispatch = useDispatch();
    const location = useLocation();
    const { access_token, isAuthenticated, isAdminInitializing } = useSelector(
        (state) => state.admin
    );
    const cleanBaseUrl = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "");

    useEffect(() => {
        console.log("Checking admin authentication status...");
        // Already have a token in memory—no need to call /admin/refresh
        if (access_token) {
          if (isAdminInitializing) {
            dispatch(finishAdminInit());
          }
          return;
        }
    
        // No token in memory yet: try /customer/refresh once for this protected page
        refreshAdminToken(cleanBaseUrl).catch(() => {
          dispatch(finishAdminInit());
        });
    
        // 
        
      }, [access_token, isAdminInitializing, cleanBaseUrl, dispatch]);

    // Still checking /customer/refresh on initial entry to this protected page
  if (isAdminInitializing || (!access_token && isAuthenticated)) {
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
    return <Navigate to="login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}