import {
  Box,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  Stack,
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
      PaperProps={{ sx: { width: { xs: "100%", sm: 380 }, p: 3 } }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Typography variant="h6" fontWeight={800}>
          Shopping Bag ({totalQuantity})
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {items.length === 0 ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <ShoppingBagOutlinedIcon
            sx={{ fontSize: 48, color: "#cbd5e1", mb: 1 }}
          />
          <Typography variant="body1" fontWeight={600} color="text.secondary">
            Your bag is empty
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Add items from the catalog to get started.
          </Typography>
        </Box>
      ) : (
        <>
          <List sx={{ flexGrow: 1, overflowY: "auto" }}>
            {items.map((item) => (
              <ListItem
                key={item.productId}
                disableGutters
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={() => dispatch(removeItem(item.productId))}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" fontWeight={700}>
                      {item.name || item.productId}
                    </Typography>
                  }
                  secondary={
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{ mt: 0.5 }}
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
                      >
                        <RemoveIcon fontSize="inherit" />
                      </IconButton>
                      <Typography variant="body2">{item.quantity}</Typography>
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
                      >
                        <AddIcon fontSize="inherit" />
                      </IconButton>
                      <Typography variant="body2" color="text.secondary">
                        × ₹{item.price.toLocaleString("en-IN")}
                      </Typography>
                    </Stack>
                  }
                />
              </ListItem>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
            <Typography variant="subtitle1" color="text.secondary">
              Subtotal
            </Typography>
            <Typography variant="h6" fontWeight={800}>
              ₹{cartTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </Typography>
          </Stack>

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
              py: 1.3,
              "&:hover": { bgcolor: "#1e293b" },
            }}
          >
            Proceed to Checkout
          </Button>
        </>
      )}
    </Drawer>
  );
}