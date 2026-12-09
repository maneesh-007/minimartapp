import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  Paper,
  Radio,
  RadioGroup,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import Cart from "../layout_parts/Cart";
import { clearCart } from "../../features/cartSlice";

const roundMoney = (value) => Number(Number(value).toFixed(2));
const DELIVERY_FEE = 40;
const APP_NAME = "Minimart";

export default function CheckOut() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, totalQuantity, cartTotal } = useSelector((state) => state.cart);
  const { isAuthenticated, access_token } = useSelector((state) => state.auth);

  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastTxnId, setLastTxnId] = useState("");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const cleanBaseUrl = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "");
  const effectiveDeliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const grandTotal = roundMoney(cartTotal + effectiveDeliveryFee);

  useEffect(() => {
    if (isAuthenticated === false) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const showToast = (message, severity = "success") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = (_, reason) => {
    if (reason === "clickaway") return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleFieldChange = (field) => (event) => {
    setShipping((prev) => ({ ...prev, [field]: event.target.value }));
    if (errorMessage) setErrorMessage("");
  };

  const updateTransactionStatus = async (payload) => {
    const res = await fetch(`${cleanBaseUrl}/payment/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(access_token ? { Authorization: `Bearer ${access_token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Failed to update transaction status on server.");
    }

    return res.json();
  };

  const openRazorpayGateway = (checkoutData, fallbackAmountPaise) => {
    if (!window.Razorpay) {
      setSubmitting(false);
      const msg = "Payment gateway script failed to load. Please refresh and try again.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    const razorpayKey =
      checkoutData.key_id || process.env.REACT_APP_RAZORPAY_KEY_ID || "";

    if (!razorpayKey) {
      setSubmitting(false);
      const msg = "Razorpay test key is missing in frontend environment variables.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    const options = {
      key: razorpayKey,
      amount: checkoutData.amount ?? fallbackAmountPaise,
      currency: checkoutData.currency || "INR",
      name: APP_NAME,
      description: `Order Payment (${checkoutData.transaction_id})`,
      ...(checkoutData.razorpay_order_id
        ? { order_id: checkoutData.razorpay_order_id }
        : {}),
      prefill: {
        name: shipping.fullName,
        contact: shipping.phone,
      },
      handler: async function (response) {
        try {
          await updateTransactionStatus({
            transaction_id: checkoutData.transaction_id,
            status: "SUCCESS",
            razorpay_payment_id: response.razorpay_payment_id || null,
            razorpay_order_id: response.razorpay_order_id || null,
            razorpay_signature: response.razorpay_signature || null,
          });

          setLastTxnId(checkoutData.transaction_id);
          dispatch(clearCart());
          setOrderPlaced(true);
          setErrorMessage("");
          showToast(
            `Order placed! Transaction ID: ${checkoutData.transaction_id}`,
            "success"
          );
        } catch (err) {
          const msg = err.message || "Payment succeeded, but status update failed.";
          setErrorMessage(msg);
          showToast(msg, "error");
        } finally {
          setSubmitting(false);
        }
      },
      modal: {
        ondismiss: function () {
          setSubmitting(false);
          const msg = "Payment window closed before completion.";
          setErrorMessage(msg);
          showToast(msg, "warning");
        },
      },
    };

    const rzp = new window.Razorpay(options);

    rzp.on("payment.failed", async function (resp) {
      const reason =
        resp?.error?.description || resp?.error?.reason || "Payment failed";
      const gatewayPaymentId = resp?.error?.metadata?.payment_id || null;

      try {
        await updateTransactionStatus({
          transaction_id: checkoutData.transaction_id,
          status: "FAILED",
          razorpay_payment_id: gatewayPaymentId,
          reason,
        });
      } catch {
        // Keep UI failure feedback even if status call encounters an issue
      }

      setSubmitting(false);
      setErrorMessage(`Payment failed: ${reason}`);
      showToast(`Payment failed: ${reason}`, "error");
    });

    rzp.open();
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (items.length === 0) {
      const msg = "Your cart is empty. Add items before checking out.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    if (
      !shipping.fullName.trim() ||
      !shipping.phone.trim() ||
      !shipping.addressLine1.trim() ||
      !shipping.city.trim() ||
      !shipping.state.trim() ||
      !shipping.postalCode.trim()
    ) {
      const msg = "Please fill in all required delivery fields.";
      setErrorMessage(msg);
      showToast(msg, "error");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    console.log(access_token);
    try {
      const url = `${cleanBaseUrl}/payment/checkouts`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(access_token ? { Authorization: `Bearer ${access_token}` } : {}),
        },
        body: JSON.stringify({
          ...shipping,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.id ?? item.productId,
            quantity: item.quantity,
          })),
          amount: grandTotal,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.detail || "Could not initiate checkout transaction.");
      }

      const result = await response.json();

      if (!result.transaction_id) {
        throw new Error("Backend did not return a transaction_id.");
      }

      const amountInPaise = Math.round(grandTotal * 100);
      openRazorpayGateway(result, amountInPaise);
    } catch (err) {
      setSubmitting(false);
      const msg = err.message || "Something went wrong while placing the order.";
      setErrorMessage(msg);
      showToast(msg, "error");
    }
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
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setDrawerOpen(true)}
      />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 6, flexGrow: 1 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 800, letterSpacing: "-0.02em", mb: 3 }}
        >
          Checkout
        </Typography>

        {orderPlaced ? (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, md: 6 },
              borderRadius: 4,
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
              textAlign: "center",
              maxWidth: 600,
              mx: "auto",
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 56, color: "#15803d", mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
              Order Placed
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1.5 }}>
              Thanks, {shipping.fullName || "customer"}. Your order is being prepared for
              delivery to {shipping.addressLine1}, {shipping.city}.
            </Typography>
            {lastTxnId && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Transaction ID: <strong>{lastTxnId}</strong>
              </Typography>
            )}
            <Button
              variant="contained"
              href="/"
              sx={{
                bgcolor: "#0f172a",
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                py: 1.2,
                borderRadius: 2,
                "&:hover": { bgcolor: "#1e293b" },
              }}
            >
              Back to Mini Mart
            </Button>
          </Paper>
        ) : items.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              borderRadius: 4,
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
              textAlign: "center",
            }}
          >
            <ShoppingBagOutlinedIcon sx={{ fontSize: 48, color: "#64748b", mb: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Your bag is empty
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Browse the catalog to add groceries, snacks, or electronics first.
            </Typography>
            <Button
              variant="contained"
              href="/#catalog"
              sx={{
                bgcolor: "#0f172a",
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                py: 1.2,
                borderRadius: 2,
                "&:hover": { bgcolor: "#1e293b" },
              }}
            >
              Browse Catalog
            </Button>
          </Paper>
        ) : (
          <Box component="form" onSubmit={handlePlaceOrder} noValidate>
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {errorMessage}
              </Alert>
            )}

            <Grid container spacing={3}>
              {/* Delivery & Payment Form */}
              <Grid size={{ xs: 12, md: 7 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#fff",
                    mb: 3,
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    Delivery Address
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Full Name"
                        required
                        fullWidth
                        value={shipping.fullName}
                        onChange={handleFieldChange("fullName")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label="Phone Number"
                        required
                        fullWidth
                        value={shipping.phone}
                        onChange={handleFieldChange("phone")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Street Address / House No."
                        required
                        fullWidth
                        value={shipping.addressLine1}
                        onChange={handleFieldChange("addressLine1")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Landmark / Apartment (Optional)"
                        fullWidth
                        value={shipping.addressLine2}
                        onChange={handleFieldChange("addressLine2")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label="City"
                        required
                        fullWidth
                        value={shipping.city}
                        onChange={handleFieldChange("city")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label="State"
                        required
                        fullWidth
                        value={shipping.state}
                        onChange={handleFieldChange("state")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label="PIN Code"
                        required
                        fullWidth
                        value={shipping.postalCode}
                        onChange={handleFieldChange("postalCode")}
                      />
                    </Grid>
                  </Grid>
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#fff",
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                    Payment Method
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <FormControlLabel
                        value="upi"
                        control={<Radio />}
                        label="UPI (GPay, PhonePe, Paytm)"
                      />
                      <FormControlLabel
                        value="card"
                        control={<Radio />}
                        label="Credit / Debit Card"
                      />
                      <FormControlLabel
                        value="cod"
                        control={<Radio />}
                        label="Cash on Delivery"
                      />
                    </RadioGroup>
                  </FormControl>
                </Paper>
              </Grid>

              {/* Order Summary */}
              <Grid size={{ xs: 12, md: 5 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#fff",
                    position: { md: "sticky" },
                    top: { md: 24 },
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    Order Summary ({totalQuantity}{" "}
                    {totalQuantity === 1 ? "item" : "items"})
                  </Typography>

                  <Stack spacing={2} sx={{ mb: 2.5 }}>
                    {items.map((item, idx) => (
                      <Stack
                        key={item.productId ?? item.id ?? idx}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1.5}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1.5}
                          sx={{ minWidth: 0 }}
                        >
                          <Avatar
                            src={item.imageUrl || undefined}
                            alt={item.name}
                            variant="rounded"
                            sx={{
                              width: 48,
                              height: 48,
                              bgcolor: "#f1f5f9",
                              flexShrink: 0,
                            }}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                              {item.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Qty: {item.quantity} × ₹{item.price}
                            </Typography>
                          </Box>
                        </Stack>
                        <Typography variant="body2" sx={{ fontWeight: 700, flexShrink: 0 }}>
                          ₹{roundMoney(item.totalPrice ?? item.price * item.quantity)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={1} sx={{ mb: 2.5 }}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Subtotal
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ₹{cartTotal}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        Delivery Fee
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ₹{effectiveDeliveryFee}
                      </Typography>
                    </Stack>
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      Total
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      ₹{grandTotal}
                    </Typography>
                  </Stack>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={submitting}
                    sx={{
                      bgcolor: "#0f172a",
                      color: "#fff",
                      fontWeight: 700,
                      textTransform: "none",
                      py: 1.4,
                      borderRadius: 2,
                      "&:hover": { bgcolor: "#1e293b" },
                    }}
                  >
                    {submitting ? "Processing..." : `Place Order · ₹${grandTotal}`}
                  </Button>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}
      </Container>

      <Footer />

      <Cart
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCheckout={() => setDrawerOpen(false)}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}