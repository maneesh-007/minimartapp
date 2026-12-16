import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Stack,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  Badge,
  IconButton,
  InputBase,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  alpha,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import LockResetIcon from "@mui/icons-material/LockReset";
import LogoutIcon from "@mui/icons-material/Logout";
import { useDispatch } from "react-redux";
import {setAccessToken} from '../../features/authSlice';
const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Featured", to: "/featured" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Header({
  searchQuery,
  setSearchQuery,
  onOpenCart,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);

  const [anchorEl, setAnchorEl] = useState(null);
  const openProfileMenu = Boolean(anchorEl);
  const navigate = useNavigate();
  const [auth, setAuth] = useState(false);
   const { isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();
  const baseUrl = process.env.REACT_APP_BACKEND_URL || "";


  useEffect(()=>{

    setAuth(isAuthenticated);

  },[isAuthenticated]);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavigate = (path) => {
    handleMenuClose();
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleLogout = async() => {
    handleMenuClose();
    setMobileMenuOpen(false);
    setAuth(false);
    
    try {
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    const url = `${normalizedBase}customer/logout`;

    await fetch(url, {
      method: "POST",
      credentials: "include",
    });
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    dispatch(
      setAccessToken({
        access_token: null,
        isAuthenticated: false,
      })
    );
    navigate("/");
  }
  };

  const renderDesktopAuth = () => {
    if (!auth) {
      return (
        <Stack
          direction="row"
          spacing={1}
          sx={{ display: { xs: "none", sm: "flex" }, flexShrink: 0 }}
        >
          <Button
            component={RouterLink}
            to="/login"
            sx={{
              color: "#0f172a",
              fontWeight: 600,
              fontSize: "0.85rem",
              textTransform: "none",
              px: 1.75,
              borderRadius: 2,
              "&:hover": { bgcolor: "#f1f5f9" },
            }}
          >
            Login
          </Button>
          <Button
            variant="contained"
            disableElevation
            component={RouterLink}
            to="/signup"
            sx={{
              bgcolor: "#0f172a",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.85rem",
              textTransform: "none",
              px: 2,
              borderRadius: 2,
              "&:hover": { bgcolor: "#1e293b" },
            }}
          >
            Sign Up
          </Button>
        </Stack>
      );
    }

    return (
      <Box sx={{ display: { xs: "none", sm: "flex" }, flexShrink: 0 }}>
        <IconButton
          onClick={handleMenuOpen}
          size="small"
          aria-controls={openProfileMenu ? "profile-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={openProfileMenu ? "true" : undefined}
        >
          <Avatar sx={{ bgcolor: "#0f172a", width: 38, height: 38 }}>
            <PersonIcon fontSize="small" />
          </Avatar>
        </IconButton>
      </Box>
    );
  };

  const renderMobileAuth = () => {
    if (!auth) {
      return (
        <Stack spacing={1.25}>
          <Button
            fullWidth
            variant="outlined"
            component={RouterLink}
            to="/login"
            onClick={() => setMobileMenuOpen(false)}
            sx={{
              borderColor: "#cbd5e1",
              color: "#0f172a",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            Login
          </Button>
          <Button
            fullWidth
            variant="contained"
            disableElevation
            component={RouterLink}
            to="/signup"
            onClick={() => setMobileMenuOpen(false)}
            sx={{
              bgcolor: "#0f172a",
              color: "#fff",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            Sign Up
          </Button>
        </Stack>
      );
    }

    return (
      <Stack spacing={1}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<ShoppingBagOutlinedIcon />}
          onClick={() => handleNavigate("/my-orders")}
          sx={{
            justifyContent: "flex-start",
            borderColor: "#e2e8f0",
            color: "#0f172a",
            fontWeight: 600,
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          My Orders
        </Button>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LockResetIcon />}
          onClick={() => handleNavigate("/change-password")}
          sx={{
            justifyContent: "flex-start",
            borderColor: "#e2e8f0",
            color: "#0f172a",
            fontWeight: 600,
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          Change Password
        </Button>
        <Button
          fullWidth
          variant="text"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            justifyContent: "flex-start",
            fontWeight: 600,
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          Logout
        </Button>
      </Stack>
    );
  };

  return (
    <>
      {/* Top Announcement Strip */}
      <Box
        sx={{
          bgcolor: "#0f172a",
          color: "#f8fafc",
          py: 0.75,
          px: 2,
          textAlign: "center",
          fontSize: "0.75rem",
          letterSpacing: "0.04em",
          fontWeight: 500,
        }}
      >
        FREE EXPRESS DELIVERY ON ORDERS ABOVE ₹499 &nbsp;•&nbsp; INSTANT STORE PICKUP AVAILABLE
      </Box>

      {/* Main Sticky Navigation Bar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #e2e8f0",
          color: "#0f172a",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2, py: 0.75 }}>
            {/* Mobile Hamburger Button */}
            <IconButton
              onClick={() => setMobileMenuOpen(true)}
              sx={{ display: { xs: "flex", md: "none" }, color: "#0f172a" }}
              aria-label="open navigation menu"
            >
              <MenuIcon />
            </IconButton>

            {/* Brand Logo */}
            <Stack
              component={RouterLink}
              to="/"
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ textDecoration: "none", color: "inherit", flexShrink: 0 }}
            >
              <Box
                sx={{
                  bgcolor: "#0f172a",
                  color: "#fff",
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "1.1rem",
                }}
              >
                M
              </Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, letterSpacing: "-0.02em", color: "#0f172a" }}
              >
                MINI MART
              </Typography>
            </Stack>

            {/* Desktop Navigation Links */}
            <Stack
              direction="row"
              spacing={0.5}
              sx={{ display: { xs: "none", md: "flex" }, ml: 1 }}
            >
              {NAV_LINKS.map((link) => (
                <Button
                  key={link.label}
                  component={RouterLink}
                  to={link.to}
                  sx={{
                    color: "#334155",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    textTransform: "none",
                    px: 1.5,
                    borderRadius: 1.5,
                    "&:hover": { bgcolor: "#f1f5f9", color: "#0f172a" },
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Stack>

            {/* Search Input */}
            <Box
              sx={{
                flexGrow: 1,
                maxWidth: 380,
                display: "flex",
                alignItems: "center",
                bgcolor: "#f1f5f9",
                borderRadius: 2,
                px: 1.75,
                py: 0.45,
                border: "1px solid transparent",
                transition: "all 0.2s",
                "&:focus-within": {
                  bgcolor: "#fff",
                  borderColor: "#0f172a",
                  boxShadow: `0 0 0 3px ${alpha("#0f172a", 0.08)}`,
                },
              }}
            >
              <SearchIcon sx={{ color: "#64748b", mr: 1, fontSize: 19 }} />
              <InputBase
                placeholder="Search products, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ width: "100%", fontSize: "0.875rem" }}
              />
            </Box>

            <Box sx={{ flexGrow: 1, display: { xs: "none", lg: "block" } }} />

            {/* Desktop Auth / Profile */}
            {renderDesktopAuth()}

            {/* Cart Trigger */}
            <IconButton
              onClick={onOpenCart}
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                px: 1.5,
                py: 0.8,
                gap: 1,
                color: "#0f172a",
                flexShrink: 0,
                "&:hover": { bgcolor: "#f1f5f9" },
              }}
            >
              <Badge badgeContent={totalQuantity} color="primary">
                <ShoppingBagOutlinedIcon fontSize="small" />
              </Badge>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, display: { xs: "none", lg: "block" } }}
              >
                Bag
              </Typography>
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Shared Profile Menu for Desktop */}
      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={openProfileMenu}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            elevation: 3,
            sx: {
              mt: 1,
              minWidth: 190,
              borderRadius: 2,
              border: "1px solid #e2e8f0",
            },
          },
        }}
      >
        <MenuItem onClick={() => handleNavigate("/my-orders")}>
          <ListItemIcon>
            <ShoppingBagOutlinedIcon fontSize="small" />
          </ListItemIcon>
          My Orders
        </MenuItem>

        <MenuItem onClick={() => handleNavigate("/change-password")}>
          <ListItemIcon>
            <LockResetIcon fontSize="small" />
          </ListItemIcon>
          Change Password
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Mobile Drawer Menu */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{ sx: { width: 270, bgcolor: "#fff", p: 2 } }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 1 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            MINI MART
          </Typography>
          <IconButton onClick={() => setMobileMenuOpen(false)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Divider sx={{ mb: 1 }} />

        <List disablePadding>
          {NAV_LINKS.map((link) => (
            <ListItem key={link.label} disablePadding>
              <ListItemButton
                component={RouterLink}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                sx={{ borderRadius: 1.5 }}
              >
                <ListItemText
                  primary={link.label}
                  primaryTypographyProps={{ fontWeight: 600, fontSize: "0.95rem" }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 2 }} />

        {renderMobileAuth()}
      </Drawer>
    </>
  );
}