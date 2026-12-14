import { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";
import {
  Typography,
  Container,
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Chip,
  Snackbar,
  Alert,
  Stack,
  CircularProgress,
  Paper,
} from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import AddShoppingCartOutlinedIcon from "@mui/icons-material/AddShoppingCartOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import Cart from "../layout_parts/Cart";
import { addItem } from "../../features/cartSlice";

export default function Featured() {
  const dispatch = useDispatch();
  const baseUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000/";

  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const resolveImageUrl = useCallback(
    (path) => {
      if (!path) return "";
      if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
      }
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      return `${normalizedBase}${path.replace(/^\/+/, "")}`;
    },
    [baseUrl]
  );

  const loadFeaturedProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      const response = await fetch(`${normalizedBase}product/featured`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.detail || data?.message || "Failed to load featured products");
      }

      const list = Array.isArray(data) ? data : data?.products || [];
      setProducts(list);
    } catch (err) {
      setError(err.message || "Could not load featured products.");
    } finally {
      setLoading(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    loadFeaturedProducts();
  }, [loadFeaturedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleAddToCart = (product) => {
    dispatch(
      addItem({
        productId: product._id || product.id,
        name: product.name,
        imageUrl: resolveImageUrl(product.image || product.imageUrl || product.image_url || ""),
        price: product.price,
        quantity: 1,
      })
    );
    setToastMessage(`Added "${product.name}" to your bag`);
  };

  const handleCheckout = () => {
    // Add checkout navigation or order logic here
  };

  return (
    <Box
      sx={{
        bgcolor: "#f8fafc",
        minHeight: "100vh",
        color: "#0f172a",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header Navigation */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setDrawerOpen(true)}
      />

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 }, flexGrow: 1 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          sx={{ mb: 4 }}
        >
          <Box>
            <Chip
              icon={<AutoAwesomeOutlinedIcon fontSize="small" />}
              label="Featured Picks"
              size="small"
              sx={{
                bgcolor: "#eff6ff",
                color: "#1d4ed8",
                fontWeight: 700,
                mb: 1,
              }}
            />
            <Typography
              variant="h4"
              component="h1"
              sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}
            >
              Featured Products
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Handpicked highlights from Mini Mart across categories.
            </Typography>
          </Box>

          {!loading && !error && (
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "item" : "items"}
            </Typography>
          )}
        </Stack>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #fecaca",
              bgcolor: "#fef2f2",
            }}
          >
            <Typography color="error" fontWeight={600} sx={{ mb: 2 }}>
              {error}
            </Typography>
            <Button
              variant="contained"
              onClick={loadFeaturedProducts}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Retry
            </Button>
          </Paper>
        ) : filteredProducts.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
            }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>
              No featured products found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery
                ? `No featured items matched "${searchQuery}".`
                : "No products are marked as featured right now."}
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {filteredProducts.map((product, idx) => {
              const id = product._id || product.id || idx;
              const imgSrc = resolveImageUrl(
                product.image || product.imageUrl || product.image_url || ""
              );
              const hasDiscount =
                Number(product.originalPrice) > Number(product.price) &&
                Number(product.price) > 0;

              return (
                <Grid key={id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: 3,
                      border: "1px solid #e2e8f0",
                      bgcolor: "#fff",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
                      },
                    }}
                  >
                    {imgSrc && (
                      <CardMedia
                        component="img"
                        height="200"
                        image={imgSrc}
                        alt={product.name}
                        sx={{ objectFit: "cover", bgcolor: "#f1f5f9" }}
                      />
                    )}

                    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1}
                        sx={{ mb: 1 }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={600}
                        >
                          {product.category}
                        </Typography>
                        {product.badge && (
                          <Chip
                            label={product.badge}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                          />
                        )}
                      </Stack>

                      <Typography
                        variant="subtitle1"
                        fontWeight={700}
                        sx={{ mb: 0.75, lineHeight: 1.3 }}
                      >
                        {product.name}
                      </Typography>

                      {product.description && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mb: 1.5,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {product.description}
                        </Typography>
                      )}

                      {typeof product.rating === "number" && (
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1.5 }}>
                          <StarRoundedIcon sx={{ color: "#f59e0b", fontSize: 18 }} />
                          <Typography variant="caption" fontWeight={700}>
                            {product.rating.toFixed(1)}
                          </Typography>
                          {typeof product.reviews === "number" && (
                            <Typography variant="caption" color="text.secondary">
                              ({product.reviews})
                            </Typography>
                          )}
                        </Stack>
                      )}

                      <Stack direction="row" alignItems="baseline" spacing={1}>
                        <Typography variant="h6" fontWeight={800} color="text.primary">
                          ₹{product.price}
                        </Typography>
                        {hasDiscount && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textDecoration: "line-through" }}
                          >
                            ₹{product.originalPrice}
                          </Typography>
                        )}
                      </Stack>
                    </CardContent>

                    <CardActions sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<AddShoppingCartOutlinedIcon />}
                        onClick={() => handleAddToCart(product)}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 2,
                          py: 1,
                        }}
                      >
                        Add to Bag
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      {/* Footer */}
      <Footer />

      {/* Slide-out Shopping Bag Drawer */}
      <Cart
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCheckout={handleCheckout}
      />

      {/* Add-to-Bag Feedback Notification */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={2500}
        onClose={() => setToastMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToastMessage("")}
          severity="success"
          variant="filled"
          sx={{ bgcolor: "#0f172a", borderRadius: 2 }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}