import {
  Box,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  Divider,
  Stack,
  Paper,
} from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { useSelector, useDispatch } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import { removeItem, updateQuantity } from "../../features/cartSlice";

export default function Cart({ open, onClose, onCheckout }) {
  const dispatch = useDispatch();
  const { items, totalQuantity, cartTotal } = useSelector(
    (state) => state.cart
  );

  const handleCheckoutClick = () => {
    onCheckout?.();
    onClose?.();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 400 },
            maxWidth: "100vw",
            p: 3,
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
            bgcolor: "#ffffff",
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          pb: 2,
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 1,
            minWidth: 0,
          }}
        >
          <Typography variant="h6" fontWeight={800} color="#0f172a" noWrap>
            Shopping Bag
          </Typography>
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              minWidth: 22,
              height: 22,
              px: 0.75,
              borderRadius: 999,
              bgcolor: "#0f172a",
              color: "#ffffff",
              fontSize: 12,
              fontWeight: 700,
              lineHeight: 1,
              position: "static",
              top: "auto",
            }}
          >
            {totalQuantity}
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          aria-label="Close cart"
          sx={{ flexShrink: 0 }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Empty State */}
      {items.length === 0 ? (
        <Box
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            py: 8,
          }}
        >
          <ShoppingBagOutlinedIcon
            sx={{ fontSize: 56, color: "#cbd5e1", mb: 1.5 }}
          />
          <Typography variant="subtitle1" fontWeight={700} color="#334155">
            Your bag is empty
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Add items from the catalog to get started.
          </Typography>
        </Box>
      ) : (
        <>
          {/* Cart Items */}
          <List
            sx={{
              flexGrow: 1,
              overflowY: "auto",
              py: 2,
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            {items.map((item) => {
              const lineTotal = item.price * item.quantity;

              return (
                <Paper
                  key={item.productId}
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: 2.5,
                    borderColor: "#e2e8f0",
                    bgcolor: "#f8fafc",
                    width: "100%",
                    boxSizing: "border-box",
                    overflow: "hidden",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    spacing={1}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        color="#0f172a"
                        noWrap
                      >
                        {item.name || item.productId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ₹{item.price.toLocaleString("en-IN")} each
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      onClick={() => dispatch(removeItem(item.productId))}
                      sx={{
                        flexShrink: 0,
                        color: "#94a3b8",
                        "&:hover": { color: "#ef4444", bgcolor: "#fee2e2" },
                      }}
                      aria-label="Remove item"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mt: 1.5 }}
                  >
                    {/* Quantity Stepper */}
                    <Stack
                      direction="row"
                      alignItems="center"
                      sx={{
                        border: "1px solid #cbd5e1",
                        borderRadius: 1.5,
                        bgcolor: "#ffffff",
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity - 1,
                            })
                          )
                        }
                        sx={{ borderRadius: 1.5, p: 0.5 }}
                      >
                        <RemoveIcon sx={{ fontSize: 16 }} />
                      </IconButton>

                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{ minWidth: 28, textAlign: "center" }}
                      >
                        {item.quantity}
                      </Typography>

                      <IconButton
                        size="small"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              quantity: item.quantity + 1,
                            })
                          )
                        }
                        sx={{ borderRadius: 1.5, p: 0.5 }}
                      >
                        <AddIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>

                    {/* Item Total */}
                    <Typography
                      variant="subtitle2"
                      fontWeight={800}
                      color="#0f172a"
                      sx={{ whiteSpace: "nowrap" }}
                    >
                      ₹{lineTotal.toLocaleString("en-IN")}
                    </Typography>
                  </Stack>
                </Paper>
              );
            })}
          </List>

          <Divider />

          {/* Footer */}
          <Box sx={{ pt: 2 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              gap={2}
              sx={{ mb: 0.5 }}
            >
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                Subtotal
              </Typography>
              <Typography
                variant="h6"
                fontWeight={800}
                color="#0f172a"
                sx={{ whiteSpace: "nowrap" }}
              >
                ₹{cartTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </Typography>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 2 }}
            >
              Taxes and delivery calculated at checkout.
            </Typography>

            <Button
              component={RouterLink}
              to="/checkout"
              fullWidth
              variant="contained"
              size="large"
              disableElevation
              onClick={handleCheckoutClick}
              sx={{
                bgcolor: "#0f172a",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 2,
                py: 1.4,
                "&:hover": { bgcolor: "#1e293b" },
              }}
            >
              Proceed to Checkout
            </Button>
          </Box>
        </>
      )}
    </Drawer>
  );
}