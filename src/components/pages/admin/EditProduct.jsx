import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ErrorBoundary } from "react-error-boundary";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Alert,
  Stack,
  Switch,
  TextField,
  Typography,
  CircularProgress,
  Chip,
  alpha,
} from "@mui/material";
import {
  CloudUpload as CloudUploadIcon,
  Inventory2 as ProductIcon,
  Category as CategoryIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  RestartAlt as ResetIcon,
  ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";
import AdminHeader, { AdminMain } from "../../layout/AdminHeader";
import AdminFooter from "../../layout/AdminFooter";
import { adminAuthFetch } from "../../../services/adminAuthFetch";

const CATEGORIES = [
  "Electronics",
  "Apparel & Fashion",
  "Home & Kitchen",
  "Beauty & Personal Care",
  "Sports & Outdoors",
  "Books & Media",
  "Other",
];

const INITIAL_FORM_STATE = {
  name: "",
  price: "",
  originalPrice: "",
  category: "",
  description: "",
  status: true,
  is_featured: false,
};

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          border: "1px solid",
          borderColor: "error.light",
          borderRadius: 3,
          bgcolor: (theme) => alpha(theme.palette.error.main, 0.04),
        }}
      >
        <ErrorIcon color="error" sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h6" gutterBottom fontWeight={600}>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {error?.message || "An unexpected error occurred. Please contact the Administrator."}
        </Typography>
        <Button variant="outlined" color="error" onClick={resetErrorBoundary}>
          Try Again
        </Button>
      </Paper>
    </Container>
  );
}

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export default function EditProduct() {
  const params = useParams();
  const productId = params.id || params.productId;
  const navigate = useNavigate();

  const isAdminAuthenticated = useSelector((state) => state.admin?.isAdminAuthenticated);
  const accessToken = useSelector((state) => state.admin?.access_token);
  const baseUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [initialProductData, setInitialProductData] = useState(INITIAL_FORM_STATE);
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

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

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setFetching(false);
      return;
    }
    setFetching(true);
    try {
      const response = await adminAuthFetch(resolveUrl(`product/${productId}`), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      const data = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          data?.detail || data?.message || `Failed to load product details (${response.status})`
        );
      }

      const product = data?.product || data || {};
      const featuredValue =
        product.is_featured !== undefined
          ? Boolean(product.is_featured)
          : product.isFeatured !== undefined
          ? Boolean(product.isFeatured)
          : false;

      const mapped = {
        name: product.name || "",
        price: product.price !== undefined && product.price !== null ? String(product.price) : "",
        originalPrice:
          product.originalPrice !== undefined && product.originalPrice !== null
            ? String(product.originalPrice)
            : product.original_price !== undefined && product.original_price !== null
            ? String(product.original_price)
            : "",
        category: product.category || "",
        description: product.description || "",
        status: product.status !== undefined ? Boolean(product.status) : true,
        is_featured: featuredValue,
      };

      setFormData(mapped);
      setInitialProductData(mapped);
      setExistingImageUrl(resolveUrl(product.image || product.image_url || ""));
      setImageFile(null);
      setErrors({});
    } catch (err) {
      console.error("Error fetching product:", err);
      setToast({
        open: true,
        message: err.message || "Could not load product.",
        severity: "error",
      });
    } finally {
      setFetching(false);
    }
  }, [productId, accessToken, resolveUrl]);

  useEffect(() => {
    if (isAdminAuthenticated === false || !accessToken) {
      navigate("/system/admin/login");
      return;
    }
    loadProduct();
  }, [isAdminAuthenticated, accessToken, navigate, loadProduct]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleBooleanToggle = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.checked }));
  };

  const handleImageSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setToast({
        open: true,
        message: "Please upload a valid image file (PNG, JPG, WEBP).",
        severity: "error",
      });
      return;
    }
    setImageFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleImageSelect(file);
  };

  const handleResetChanges = () => {
    setFormData(initialProductData);
    setImageFile(null);
    setImagePreview(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Product name is required";
    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = "Enter a valid selling price";
    }
    if (
      formData.originalPrice &&
      Number(formData.originalPrice) < Number(formData.price)
    ) {
      newErrors.originalPrice =
        "Original price should be greater than or equal to selling price";
    }
    if (!formData.category) newErrors.category = "Please select a category";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateProduct = async (e) => {
    e?.preventDefault?.();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("price", String(parseFloat(formData.price) || 0));
      payload.append(
        "originalPrice",
        String(parseFloat(formData.originalPrice) || 0)
      );
      payload.append("category", formData.category);
      payload.append("status", String(formData.status));
      payload.append("is_featured", String(formData.is_featured));
      payload.append("description", formData.description.trim());

      if (imageFile) {
        payload.append("image", imageFile);
      }

      const response = await adminAuthFetch(resolveUrl(`product/update/${productId}`), {
        method: "PUT",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: payload,
      });

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail || result?.message || `Failed to update product (${response.status})`
        );
      }

      setInitialProductData({ ...formData });
      if (result?.image || result?.image_url) {
        setExistingImageUrl(resolveUrl(result.image || result.image_url));
      } else if (imagePreview) {
        setExistingImageUrl(imagePreview);
      }
      setImageFile(null);

      setToast({
        open: true,
        message: "Product updated successfully!",
        severity: "success",
      });
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        message: err.message || "Network error while updating product.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const discountPercent =
    Number(formData.originalPrice) > Number(formData.price) &&
    Number(formData.price) > 0
      ? Math.round(
          ((Number(formData.originalPrice) - Number(formData.price)) /
            Number(formData.originalPrice)) *
            100
        )
      : 0;

  const displayedImage = imagePreview || existingImageUrl;

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <AdminHeader />
      <AdminMain>
        <Box
          sx={{
            minHeight: "100vh",
            bgcolor: "#F8FAFC",
            py: { xs: 3, md: 5 },
          }}
        >
          <Container maxWidth="lg">
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={2}
              sx={{ mb: 4 }}
            >
              <Box>
                <Button
                  size="small"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate("/system/admin/products")}
                  sx={{ mb: 1, textTransform: "none", px: 0 }}
                >
                  Back to Products
                </Button>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      display: "flex",
                    }}
                  >
                    <ProductIcon />
                  </Box>
                  <Typography variant="h4" fontWeight={700} color="text.primary">
                    Edit Product
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Update product details, pricing, and media for ID #{productId}.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5}>
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<ResetIcon />}
                  onClick={handleResetChanges}
                  disabled={saving || fetching}
                  sx={{
                    bgcolor: "background.paper",
                    borderColor: "divider",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Reset
                </Button>
                <Button
                  variant="contained"
                  onClick={handleUpdateProduct}
                  disabled={saving || fetching}
                  startIcon={
                    saving ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <SuccessIcon />
                    )
                  }
                  sx={{
                    px: 3,
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
                  }}
                >
                  {saving ? "Updating..." : "Save Changes"}
                </Button>
              </Stack>
            </Stack>

            {fetching ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Box component="form" onSubmit={handleUpdateProduct} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={8}>
                    <Stack spacing={3}>
                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                          <Typography variant="h6" fontWeight={600} gutterBottom>
                            General Information
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 3 }}
                          >
                            Basic details that help customers identify your product.
                          </Typography>

                          <Stack spacing={2.5}>
                            <TextField
                              fullWidth
                              required
                              label="Product Name"
                              placeholder="e.g., Wireless Noise-Canceling Headphones"
                              value={formData.name}
                              onChange={handleChange("name")}
                              error={Boolean(errors.name)}
                              helperText={errors.name}
                            />

                            <TextField
                              select
                              fullWidth
                              required
                              label="Category"
                              value={formData.category}
                              onChange={handleChange("category")}
                              error={Boolean(errors.category)}
                              helperText={errors.category}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <CategoryIcon fontSize="small" color="action" />
                                  </InputAdornment>
                                ),
                              }}
                            >
                              {CATEGORIES.map((option) => (
                                <MenuItem key={option} value={option}>
                                  {option}
                                </MenuItem>
                              ))}
                            </TextField>

                            <TextField
                              fullWidth
                              multiline
                              rows={4}
                              label="Product Description"
                              placeholder="Write a compelling description highlighting key features, materials, and specifications..."
                              value={formData.description}
                              onChange={handleChange("description")}
                            />
                          </Stack>
                        </CardContent>
                      </Card>

                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{ mb: 0.5 }}
                          >
                            <Typography variant="h6" fontWeight={600}>
                              Pricing
                            </Typography>
                            {discountPercent > 0 && (
                              <Chip
                                label={`${discountPercent}% OFF`}
                                color="success"
                                size="small"
                                sx={{ fontWeight: 700 }}
                              />
                            )}
                          </Stack>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 3 }}
                          >
                            Set the selling price and optional compare-at retail price.
                          </Typography>

                          <Grid container spacing={2.5}>
                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                required
                                type="number"
                                label="Selling Price"
                                placeholder="0.00"
                                inputProps={{ step: "0.01", min: "0" }}
                                value={formData.price}
                                onChange={handleChange("price")}
                                error={Boolean(errors.price)}
                                helperText={errors.price}
                                InputProps={{
                                  startAdornment: (
                                    <InputAdornment position="start">
                                      <Typography fontWeight={600} color="text.secondary">
                                        ₹
                                      </Typography>
                                    </InputAdornment>
                                  ),
                                }}
                              />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                              <TextField
                                fullWidth
                                type="number"
                                label="Original Price (Compare at)"
                                placeholder="0.00"
                                inputProps={{ step: "0.01", min: "0" }}
                                value={formData.originalPrice}
                                onChange={handleChange("originalPrice")}
                                error={Boolean(errors.originalPrice)}
                                helperText={
                                  errors.originalPrice ||
                                  "Leave blank if not on sale"
                                }
                                InputProps={{
                                  startAdornment: (
                                    <InputAdornment position="start">
                                      <Typography fontWeight={600} color="text.secondary">
                                        ₹
                                      </Typography>
                                    </InputAdornment>
                                  ),
                                }}
                              />
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    </Stack>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <Stack spacing={3}>
                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                          <Typography variant="h6" fontWeight={600} gutterBottom>
                            Product Media
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2.5 }}
                          >
                            Current product photo and upload option to replace it.
                          </Typography>

                          {!displayedImage ? (
                            <Box
                              component="label"
                              onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                              }}
                              onDragLeave={() => setIsDragging(false)}
                              onDrop={handleDrop}
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                p: 4,
                                borderRadius: 2.5,
                                border: "2px dashed",
                                borderColor: isDragging
                                  ? "primary.main"
                                  : "divider",
                                bgcolor: (theme) =>
                                  isDragging
                                    ? alpha(theme.palette.primary.main, 0.06)
                                    : alpha(theme.palette.action.hover, 0.4),
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                textAlign: "center",
                                "&:hover": {
                                  borderColor: "primary.main",
                                  bgcolor: (theme) =>
                                    alpha(theme.palette.primary.main, 0.04),
                                },
                              }}
                            >
                              <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(e) =>
                                  handleImageSelect(e.target.files?.[0])
                                }
                              />
                              <Box
                                sx={{
                                  p: 1.5,
                                  borderRadius: "50%",
                                  bgcolor: "background.paper",
                                  boxShadow: 1,
                                  mb: 1.5,
                                  color: "primary.main",
                                }}
                              >
                                <CloudUploadIcon fontSize="medium" />
                              </Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                Click to upload or drag & drop
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ mt: 0.5 }}
                              >
                                PNG, JPG, or WEBP (Max 5MB)
                              </Typography>
                            </Box>
                          ) : (
                            <Box
                              component="label"
                              onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                              }}
                              onDragLeave={() => setIsDragging(false)}
                              onDrop={handleDrop}
                              sx={{
                                display: "block",
                                cursor: "pointer",
                                borderRadius: 2.5,
                                overflow: "hidden",
                                border: "2px solid",
                                borderColor: isDragging ? "primary.main" : "divider",
                              }}
                            >
                              <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(e) =>
                                  handleImageSelect(e.target.files?.[0])
                                }
                              />
                              <Box
                                component="img"
                                src={displayedImage}
                                alt={formData.name || "Product Image"}
                                sx={{
                                  width: "100%",
                                  height: 240,
                                  objectFit: "cover",
                                  display: "block",
                                }}
                              />
                              <Divider />
                              <Typography
                                variant="caption"
                                noWrap
                                sx={{
                                  display: "block",
                                  px: 2,
                                  py: 1,
                                  bgcolor: "background.paper",
                                  fontWeight: 500,
                                }}
                              >
                                {imageFile
                                  ? `${imageFile.name} (new image selected - click to change)`
                                  : "Current image (click or drop to replace)"}
                              </Typography>
                            </Box>
                          )}
                        </CardContent>
                      </Card>

                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            Visibility & Status
                          </Typography>
                          <Stack spacing={2} sx={{ mt: 1.5 }}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <Typography variant="body2" color="text.secondary">
                                Storefront Status
                              </Typography>
                              <Chip
                                label={formData.status ? "Active" : "Inactive"}
                                color={formData.status ? "success" : "default"}
                                variant="outlined"
                                size="small"
                                sx={{ fontWeight: 600 }}
                              />
                            </Stack>

                            <Divider />

                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              spacing={2}
                            >
                              <Box>
                                <Typography variant="body2" fontWeight={600}>
                                  Featured Product
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Highlight this item in featured sections
                                </Typography>
                              </Box>
                              <Switch
                                checked={formData.is_featured}
                                onChange={handleBooleanToggle("is_featured")}
                                color="primary"
                                inputProps={{
                                  "aria-label": "Toggle featured product",
                                }}
                              />
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            )}
          </Container>
        </Box>
        <AdminFooter />
      </AdminMain>

      <Snackbar
        open={toast.open}
        autoHideDuration={4500}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ErrorBoundary>
  );
}