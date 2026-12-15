import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { useDispatch } from "react-redux";
import {setAccessToken} from '../../features/authSlice'
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success", // "success" | "error" | "warning"
  });

  const baseUrl = process.env.REACT_APP_BACKEND_URL || "";
  const navigate = useNavigate();

  const showToast = (message, severity = "error") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = (_event, reason) => {
    if (reason === "clickaway") return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleValidation = (event) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      showToast("Please enter both email and password.", "warning");
      return;
    }

    handleLogin();
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      const url = `${normalizedBase}customer/login`;

      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.log(data);
      // Adjust this condition to match your backend contract (e.g., data.success, data.status === 'success', or token presence)
      const isLoginSuccessful =
        response.ok &&
        (data.success === true ||
          data.status === "success" ||
          data.status === true ||
          Boolean(data.access_token));

      if (isLoginSuccessful) {
        dispatch(setAccessToken({
          access_token:data.access_token,
          isAuthenticated:true

        }))
        showToast(data.message || "Login successful!", "success");
        setTimeout(() => {
          navigate("/");
        }, 800);
      } else {
        showToast("Invalid email or password.", "error");
      }
    } catch (error) {
      console.error("Login error:", error);
      showToast("Unable to reach the server. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <Container maxWidth="xs" sx={{ flex: 1, display: "flex", alignItems: "center", py: 6 }}>
        <Paper elevation={3} sx={{ p: 4, width: "100%", borderRadius: 2 }}>
          <Typography variant="h5" component="h1" fontWeight={600} gutterBottom>
            Sign In
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter your credentials to access your dashboard.
          </Typography>

          <Box component="form" onSubmit={handleValidation} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading ? "Signing in..." : "Login"}
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Container>

      <Footer />

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}