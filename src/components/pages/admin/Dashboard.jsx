import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts/PieChart";
import { LineChart } from "@mui/x-charts/LineChart";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CurrencyRupeeOutlinedIcon from "@mui/icons-material/CurrencyRupeeOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import AdminHeader, { AdminMain } from "../../layout/AdminHeader";
import AdminFooter from "../../layout/AdminFooter";
import { adminAuthFetch } from "../../../services/adminAuthFetch";

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

const BASE_KPI_CARDS = [
  {
    key: "revenue",
    title: "Total Revenue",
    value: "₹4,82,590",
    change: "+14.2%",
    subtitle: "vs last month",
    icon: <CurrencyRupeeOutlinedIcon />,
    color: "#2563eb",
  },
  {
    key: "orders",
    title: "Orders Placed",
    value: "1,284",
    change: "+8.6%",
    subtitle: "vs last month",
    icon: <ShoppingBagOutlinedIcon />,
    color: "#16a34a",
  },
  {
    key: "customers",
    title: "Total Customers",
    value: "3,642",
    change: "+11.4%",
    subtitle: "active accounts",
    icon: <PeopleAltOutlinedIcon />,
    color: "#9333ea",
  },
  {
    key: "products",
    title: "Total Products",
    value: "318",
    change: "+24 new",
    subtitle: "across 7 categories",
    icon: <Inventory2OutlinedIcon />,
    color: "#ea580c",
  },
];

const MONTHLY_MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ORDERS_PLACED_DATA = [165, 192, 210, 198, 246, 273];
const NEW_CUSTOMERS_DATA = [95, 120, 134, 128, 162, 189];

const CATEGORY_COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#64748b",
];

const REVENUE_TREND_DATA = [54000, 62500, 71000, 68400, 84200, 96800];

const ORDER_STATUS_DATA = [
  { id: 0, value: 890, label: "Completed", color: "#22c55e" },
  { id: 1, value: 245, label: "Processing", color: "#3b82f6" },
  { id: 2, value: 98, label: "Pending", color: "#f59e0b" },
  { id: 3, value: 51, label: "Refunded", color: "#ef4444" },
];

const RECENT_ORDERS = [
  {
    id: "#ORD-9482",
    customer: "Aarav Sharma",
    category: "Electronics",
    items: 2,
    amount: 4599,
    status: "Completed",
    date: "09 Dec 2026",
  },
  {
    id: "#ORD-9481",
    customer: "Priya Nair",
    category: "Apparel & Fashion",
    items: 3,
    amount: 2150,
    status: "Processing",
    date: "09 Dec 2026",
  },
  {
    id: "#ORD-9480",
    customer: "Rohan Verma",
    category: "Home & Kitchen",
    items: 1,
    amount: 1299,
    status: "Completed",
    date: "08 Dec 2026",
  },
  {
    id: "#ORD-9479",
    customer: "Sneha Menon",
    category: "Beauty & Care",
    items: 4,
    amount: 1840,
    status: "Pending",
    date: "08 Dec 2026",
  },
  {
    id: "#ORD-9478",
    customer: "Vikram Patel",
    category: "Sports & Outdoors",
    items: 1,
    amount: 3499,
    status: "Refunded",
    date: "07 Dec 2026",
  },
];

const getStatusChipColor = (status) => {
  switch (status) {
    case "Completed":
      return "success";
    case "Processing":
      return "primary";
    case "Pending":
      return "warning";
    case "Refunded":
      return "error";
    default:
      return "default";
  }
};

export default function Dashboard() {
  const accessToken = useSelector((state) => state.admin?.access_token);
  const adminName = useSelector((state) => state.admin?.name) || "Admin";
  const navigate = useNavigate();

  const baseUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
  const [totalProducts, setTotalProducts] = useState(null);
  const [loadingTotalProducts, setLoadingTotalProducts] = useState(true);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [loadingCategoryBreakdown, setLoadingCategoryBreakdown] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const resolveUrl = useCallback(
    (path) => {
      if (!path) return "";
      if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
      }
      const normalizedBase = baseUrl.replace(/\/+$/, "");
      return `${normalizedBase}/${path.replace(/^\/+/, "")}`;
    },
    [baseUrl]
  );

  const fetchTotalProducts = useCallback(async () => {
    setLoadingTotalProducts(true);
    try {
      const response = await adminAuthFetch(resolveUrl("product/total-products"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail ||
            result?.message ||
            `Failed to fetch total products (${response.status})`
        );
      }

      if (typeof result?.total_products === "number") {
        setTotalProducts(result.total_products);
      }
    } catch (error) {
      console.error("Error fetching total products:", error);
    } finally {
      setLoadingTotalProducts(false);
    }
  }, [accessToken, resolveUrl]);

  const fetchCategoryBreakdown = useCallback(async () => {
    setLoadingCategoryBreakdown(true);
    setCategoryError("");
    try {
      const response = await fetch(resolveUrl("product/category-breakdown"), {
        method: "GET",
      });

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail ||
            result?.message ||
            `Failed to fetch category breakdown (${response.status})`
        );
      }

      const rows = Array.isArray(result?.categories)
        ? result.categories
        : Array.isArray(result)
          ? result
          : [];

      setCategoryBreakdown(rows);
      if (typeof result?.total_products === "number") {
        setTotalProducts(result.total_products);
      }
    } catch (error) {
      console.error("Error fetching category breakdown:", error);
      setCategoryError(error.message || "Unable to load category breakdown");
      setCategoryBreakdown([]);
    } finally {
      setLoadingCategoryBreakdown(false);
    }
  }, [resolveUrl]);

  useEffect(() => {
    fetchTotalProducts();
    fetchCategoryBreakdown();
  }, [fetchTotalProducts, fetchCategoryBreakdown]);

  const categoryPieData = useMemo(
    () =>
      categoryBreakdown.map((item, idx) => ({
        id: idx,
        value: Number(item.count) || 0,
        label: item.category || "Books & Other",
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      })),
    [categoryBreakdown]
  );

  const breakdownTotalItems = useMemo(() => {
    if (typeof totalProducts === "number") return totalProducts;
    if (categoryBreakdown.length > 0) {
      return categoryBreakdown.reduce(
        (sum, item) => sum + (Number(item.count) || 0),
        0
      );
    }
    return 0;
  }, [categoryBreakdown, totalProducts]);

  const stats = useMemo(
    () =>
      BASE_KPI_CARDS.map((card) => {
        if (card.key !== "products") return card;
        return {
          ...card,
          value: loadingTotalProducts
            ? "..."
            : totalProducts !== null
              ? new Intl.NumberFormat("en-IN").format(totalProducts)
              : card.value,
        };
      }),
    [loadingTotalProducts, totalProducts]
  );

  const formatRupees = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <>
      <AdminHeader />
      <AdminMain>
        <Box sx={{ bgcolor: "#F8FAFC", minHeight: "100vh", py: 3 }}>
          <Container maxWidth="xl">
            {/* Header Section */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1}
              sx={{ mb: 4 }}
            >
              <Box>
                <Typography variant="h4" fontWeight={700} color="text.primary">
                  Welcome back, {adminName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Overview of store orders, customer growth, revenue, and product categories.
                </Typography>
              </Box>
              <Chip
                icon={<TrendingUpIcon />}
                label="Last 6 Months Overview"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 600, bgcolor: "background.paper" }}
              />
            </Stack>

            {/* KPI Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              {stats.map((item) => (
                <Grid item xs={12} sm={6} lg={3} key={item.key}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: "1px solid",
                      borderColor: "divider",
                      height: "100%",
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            fontWeight={600}
                          >
                            {item.title}
                          </Typography>
                          <Typography
                            variant="h4"
                            fontWeight={800}
                            sx={{ my: 1, color: "#0f172a" }}
                          >
                            {item.value}
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              label={item.change}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: 12,
                                fontWeight: 700,
                                bgcolor: alpha("#16a34a", 0.12),
                                color: "#15803d",
                              }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {item.subtitle}
                            </Typography>
                          </Stack>
                        </Box>

                        <Avatar
                          variant="rounded"
                          sx={{
                            bgcolor: alpha(item.color, 0.12),
                            color: item.color,
                            width: 48,
                            height: 48,
                            borderRadius: 2.5,
                          }}
                        >
                          {item.icon}
                        </Avatar>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Row 1: Bar Chart (Orders vs Customers) + Pie Chart (Products by Category) */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} lg={7}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Orders Placed & New Customers
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      Monthly comparison of completed orders and customer signups
                    </Typography>
                    <Box sx={{ width: "100%", height: 320 }}>
                      <BarChart
                        xAxis={[
                          {
                            scaleType: "band",
                            data: MONTHLY_MONTHS,
                          },
                        ]}
                        series={[
                          {
                            data: ORDERS_PLACED_DATA,
                            label: "Orders Placed",
                            color: "#3b82f6",
                          },
                          {
                            data: NEW_CUSTOMERS_DATA,
                            label: "New Customers",
                            color: "#10b981",
                          },
                        ]}
                        height={310}
                        borderRadius={6}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} lg={5}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Products by Category
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      Catalog breakdown across active product categories (
                      {breakdownTotalItems} items)
                    </Typography>
                    <Box
                      sx={{
                        width: "100%",
                        height: 320,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {loadingCategoryBreakdown ? (
                        <Typography color="text.secondary">
                          Loading categories...
                        </Typography>
                      ) : categoryError ? (
                        <Typography color="error.main" variant="body2">
                          {categoryError}
                        </Typography>
                      ) : categoryPieData.length === 0 ? (
                        <Typography color="text.secondary" variant="body2">
                          No category breakdown data returned.
                        </Typography>
                      ) : (
                        <PieChart
                          series={[
                            {
                              data: categoryPieData,
                              innerRadius: 55,
                              outerRadius: 105,
                              paddingAngle: 3,
                              cornerRadius: 5,
                              highlightScope: {
                                faded: "global",
                                highlighted: "item",
                              },
                            },
                          ]}
                          height={300}
                        />
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Row 2: Line Chart (Monthly Revenue) + Donut Chart (Order Status) */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} lg={7}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Monthly Revenue Growth (₹)
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      Gross sales revenue trend in INR over the last 6 months
                    </Typography>
                    <Box sx={{ width: "100%", height: 300 }}>
                      <LineChart
                        xAxis={[
                          {
                            scaleType: "point",
                            data: MONTHLY_MONTHS,
                          },
                        ]}
                        series={[
                          {
                            data: REVENUE_TREND_DATA,
                            label: "Revenue (₹)",
                            color: "#8b5cf6",
                            area: true,
                          },
                        ]}
                        height={290}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} lg={5}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700}>
                      Order Fulfillment Status
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      Distribution of total orders by current delivery/payment state
                    </Typography>
                    <Box
                      sx={{
                        width: "100%",
                        height: 300,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PieChart
                        series={[
                          {
                            data: ORDER_STATUS_DATA,
                            innerRadius: 45,
                            outerRadius: 100,
                            paddingAngle: 3,
                            cornerRadius: 4,
                          },
                        ]}
                        height={290}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Row 3: Recent Orders Table */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700}>
                  Recent Customer Orders
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2.5 }}
                >
                  Latest transactions placed across the storefront
                </Typography>

                <TableContainer component={Paper} elevation={0} variant="outlined">
                  <Table sx={{ minWidth: 650 }} aria-label="recent orders table">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "grey.50" }}>
                        <TableCell sx={{ fontWeight: 700 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                        
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          Items
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          Status
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {RECENT_ORDERS.map((order) => (
                        <TableRow key={order.id} hover>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {order.id}
                          </TableCell>
                          <TableCell>{order.customer}</TableCell>
                          
                          <TableCell align="center">{order.items}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {formatRupees(order.amount)}
                          </TableCell>
                          <TableCell>{order.date}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={order.status}
                              color={getStatusChipColor(order.status)}
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 600 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Container>
        </Box>
        <AdminFooter />
      </AdminMain>
    </>
  );
}