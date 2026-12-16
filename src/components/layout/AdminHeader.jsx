import { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import TodayOutlinedIcon from "@mui/icons-material/TodayOutlined";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useDispatch } from "react-redux";
import { clearAdmin } from "../../features/adminSlice";
export const DRAWER_WIDTH = 265;

export default function AdminHeader({
  adminName: fallbackName = "Admin",
  adminEmail: fallbackEmail = "admin@minimart.com",
  profilePic = "",
  onLogout,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();

  const storeName = useSelector((state) => state.admin?.name);
  const storeEmail = useSelector((state) => state.admin?.email);

  const adminName = storeName || fallbackName;
  const adminEmail = storeEmail || fallbackEmail;
  const avatarInitial = (adminName || "A").charAt(0).toUpperCase();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const openProfileMenu = Boolean(anchorEl);
  const baseUrl = process.env.REACT_APP_BACKEND_URL;

  const [openMenus, setOpenMenus] = useState({
    products: false,
    sales: false,
    transactions: false,
    txMonthly: false,
    txDaily: false,
  });
  const dispatch = useDispatch();

  const toggleMenu = (key) => {
    setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const handleLogoutClick = async () => {
  handleProfileClose();

  try {
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    await fetch(`${normalizedBase}admin/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch (err) {
    console.error("Admin logout error:", err);
  } finally {
    dispatch(clearAdmin());

    if (onLogout) {
      onLogout();
    } else {
      navigate("/system/admin/login");
    }
  }
};

  const navItemSx = (active) => ({
    borderRadius: 2,
    mx: 1.5,
    mb: 0.5,
    color: active ? "#ffffff" : "#cbd5e1",
    bgcolor: active ? "rgba(59, 130, 246, 0.2)" : "transparent",
    borderLeft: active ? "3px solid #3b82f6" : "3px solid transparent",
    "&:hover": {
      bgcolor: active ? "rgba(59, 130, 246, 0.25)" : "rgba(255, 255, 255, 0.06)",
      color: "#ffffff",
    },
  });

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        bgcolor: "#0f172a",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Toolbar
        sx={{
          px: 2.5,
          gap: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: "#3b82f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
          }}
        >
          <AdminPanelSettingsOutlinedIcon fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            Minimart
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#94a3b8", letterSpacing: "0.08em", fontWeight: 600 }}
          >
            ADMIN CONSOLE
          </Typography>
        </Box>
      </Toolbar>

      <List component="nav" sx={{ pt: 2, flexGrow: 1, overflowY: "auto" }}>
        <ListItemButton
          sx={navItemSx(isActive("/system/admin/dashboard"))}
          onClick={() => handleNavigate("/system/admin/dashboard")}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
            <DashboardOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Dashboard"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
        </ListItemButton>
        <ListItemButton
          sx={navItemSx(isActive("/system/admin/feedback"))}
          onClick={() => handleNavigate("/system/admin/feedback")}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
            <DashboardOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Feedback"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
        </ListItemButton>

        <ListItemButton sx={navItemSx(false)} onClick={() => toggleMenu("products")}>
          <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
            <Inventory2OutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Products"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
          {openMenus.products ? (
            <ExpandLess fontSize="small" />
          ) : (
            <ExpandMore fontSize="small" />
          )}
        </ListItemButton>

        <Collapse in={openMenus.products} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              sx={{ ...navItemSx(isActive("/system/admin/add-product")), pl: 4 }}
              onClick={() => handleNavigate("/system/admin/add-product")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <AddCircleOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Add Product"
                primaryTypographyProps={{ fontSize: 13.5 }}
              />
            </ListItemButton>

            <ListItemButton
              sx={{ ...navItemSx(isActive("/system/admin/products")), pl: 4 }}
              onClick={() => handleNavigate("/system/admin/products")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <Inventory2OutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Products"
                primaryTypographyProps={{ fontSize: 13.5 }}
              />
            </ListItemButton>
          </List>
        </Collapse>

        <ListItemButton sx={navItemSx(false)} onClick={() => toggleMenu("sales")}>
          <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
            <TrendingUpOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Sales"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
          {openMenus.sales ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
        </ListItemButton>

        <Collapse in={openMenus.sales} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              sx={{ ...navItemSx(isActive("/system/admin/sales/monthly")), pl: 4 }}
              onClick={() => handleNavigate("/system/admin/sales/monthly")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <CalendarMonthOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Monthly Sale"
                primaryTypographyProps={{ fontSize: 13.5 }}
              />
            </ListItemButton>

            <ListItemButton
              sx={{ ...navItemSx(isActive("/system/admin/sales/daily")), pl: 4 }}
              onClick={() => handleNavigate("/system/admin/sales/daily")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <TodayOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Daily Sale"
                primaryTypographyProps={{ fontSize: 13.5 }}
              />
            </ListItemButton>
          </List>
        </Collapse>

        <ListItemButton sx={navItemSx(false)} onClick={() => toggleMenu("transactions")}>
          <ListItemIcon sx={{ color: "inherit", minWidth: 38 }}>
            <ReceiptLongOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Transactions"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
          {openMenus.transactions ? (
            <ExpandLess fontSize="small" />
          ) : (
            <ExpandMore fontSize="small" />
          )}
        </ListItemButton>

        <Collapse in={openMenus.transactions} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              sx={{ ...navItemSx(false), pl: 4 }}
              onClick={() => toggleMenu("txMonthly")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <CalendarMonthOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Monthly"
                primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500 }}
              />
              {openMenus.txMonthly ? (
                <ExpandLess fontSize="small" />
              ) : (
                <ExpandMore fontSize="small" />
              )}
            </ListItemButton>

            <Collapse in={openMenus.txMonthly} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{
                    ...navItemSx(isActive("/system/admin/transactions/monthly/credit")),
                    pl: 6.5,
                  }}
                  onClick={() => handleNavigate("/system/admin/transactions/monthly/credit")}
                >
                  <ListItemIcon sx={{ color: "#4ade80", minWidth: 30 }}>
                    <AddCircleOutlineOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Credit"
                    primaryTypographyProps={{ fontSize: 13 }}
                  />
                </ListItemButton>

                <ListItemButton
                  sx={{
                    ...navItemSx(isActive("/system/admin/transactions/monthly/refunds")),
                    pl: 6.5,
                  }}
                  onClick={() => handleNavigate("/system/admin/transactions/monthly/refunds")}
                >
                  <ListItemIcon sx={{ color: "#f87171", minWidth: 30 }}>
                    <RemoveCircleOutlineOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Refunds"
                    primaryTypographyProps={{ fontSize: 13 }}
                  />
                </ListItemButton>
              </List>
            </Collapse>

            <ListItemButton
              sx={{ ...navItemSx(false), pl: 4 }}
              onClick={() => toggleMenu("txDaily")}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 34 }}>
                <TodayOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Daily"
                primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500 }}
              />
              {openMenus.txDaily ? (
                <ExpandLess fontSize="small" />
              ) : (
                <ExpandMore fontSize="small" />
              )}
            </ListItemButton>

            <Collapse in={openMenus.txDaily} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{
                    ...navItemSx(isActive("/system/admin/transactions/daily/credit")),
                    pl: 6.5,
                  }}
                  onClick={() => handleNavigate("/system/admin/transactions/daily/credit")}
                >
                  <ListItemIcon sx={{ color: "#4ade80", minWidth: 30 }}>
                    <AddCircleOutlineOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Credit"
                    primaryTypographyProps={{ fontSize: 13 }}
                  />
                </ListItemButton>

                <ListItemButton
                  sx={{
                    ...navItemSx(isActive("/system/admin/transactions/daily/refunds")),
                    pl: 6.5,
                  }}
                  onClick={() => handleNavigate("/system/admin/transactions/daily/refunds")}
                >
                  <ListItemIcon sx={{ color: "#f87171", minWidth: 30 }}>
                    <RemoveCircleOutlineOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Refunds"
                    primaryTypographyProps={{ fontSize: 13 }}
                  />
                </ListItemButton>
              </List>
            </Collapse>
          </List>
        </Collapse>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: "#ffffff",
          color: "#0f172a",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{ display: { md: "none" } }}
              aria-label="Open navigation drawer"
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              noWrap
              sx={{ fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}
            >
              Minimart Admin
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              onClick={handleProfileClick}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                cursor: "pointer",
                px: 1.2,
                py: 0.6,
                borderRadius: 2,
                "&:hover": { bgcolor: "#f1f5f9" },
              }}
            >
              <Avatar
                src={profilePic}
                alt={adminName}
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: "#0f172a",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {avatarInitial}
              </Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
                <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  {adminName}
                </Typography>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  {adminEmail}
                </Typography>
              </Box>
              <ExpandMore sx={{ color: "#64748b", fontSize: 18 }} />
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={openProfileMenu}
              onClose={handleProfileClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              PaperProps={{
                elevation: 3,
                sx: {
                  mt: 1,
                  minWidth: 200,
                  borderRadius: 2,
                  border: "1px solid #e2e8f0",
                },
              }}
            >
              <MenuItem
                onClick={() => {
                  handleProfileClose();
                  handleNavigate("/system/admin/profile");
                }}
              >
                <ListItemIcon>
                  <AccountCircleOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Profile Update
              </MenuItem>

              <MenuItem
                onClick={() => {
                  handleProfileClose();
                  handleNavigate("/system/admin/change-password");
                }}
              >
                <ListItemIcon>
                  <LockResetOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Change Password
              </MenuItem>

              <Divider sx={{ my: 0.5 }} />

              <MenuItem onClick={handleLogoutClick} sx={{ color: "#dc2626" }}>
                <ListItemIcon sx={{ color: "#dc2626" }}>
                  <LogoutOutlinedIcon fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
              borderRight: "none",
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
              borderRight: "none",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>
    </>
  );
}

export function AdminMain({ children }) {
  return (
    <Box
      component="main"
      sx={{
        ml: { md: `${DRAWER_WIDTH}px` },
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        minWidth: 0,
      }}
    >
      <Toolbar />
      <Box sx={{ p: 3 }}>{children}</Box>
    </Box>
  );
}