import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupported';

import AdminHeader, { AdminMain } from '../../layout/AdminHeader';
import AdminFooter from '../../layout/AdminFooter';
import { adminAuthFetch } from '../../../services/adminAuthFetch';

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export default function Products() {
  const isAdminAuthenticated = useSelector(
    (state) => state.admin?.isAdminAuthenticated
  );
  const accessToken = useSelector((state) => state.admin?.access_token);

  const baseUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const navigate = useNavigate();

  const resolveUrl = useCallback(
    (path) => {
      if (!path) return '';
      if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
      }
      const normalizedBase = baseUrl.replace(/\/+$/, '');
      return `${normalizedBase}/${path.replace(/^\/+/, '')}`;
    },
    [baseUrl]
  );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminAuthFetch(resolveUrl('product/all-products'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail || result?.message || `Failed to fetch products (${response.status})`
        );
      }

      setProducts(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken, resolveUrl]);

  useEffect(() => {
    if (!isAdminAuthenticated || !accessToken) {
      navigate('/system/admin/login');
      return;
    }
    fetchProducts();
  }, [isAdminAuthenticated, accessToken, navigate, fetchProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await adminAuthFetch(
        resolveUrl(`api/products/${deleteTarget._id}`),
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
        }
      );

      if (response.ok) {
        fetchProducts();
      } else {
        const result = await parseJsonSafely(response);
        console.error(
          'Failed to delete product:',
          result?.detail || result?.message || response.status
        );
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <AdminHeader />
      <AdminMain>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 3 }}
          >
            <Typography variant="h4" component="h1" fontWeight={600}>
              Products
            </Typography>
          </Stack>

          <TableContainer component={Paper} elevation={2}>
            <Table sx={{ minWidth: 650 }} aria-label="products table">
              <TableHead>
                <TableRow sx={{ backgroundColor: 'grey.100' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Sno.</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Image</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Price</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={32} />
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                      <Typography color="text.secondary">No products found.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product, index) => (
                    <TableRow key={product._id} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <Avatar
                          src={resolveUrl(product.image)}
                          alt={product.name}
                          variant="rounded"
                          sx={{ width: 56, height: 56, bgcolor: 'grey.200' }}
                        >
                          <ImageNotSupportedIcon color="disabled" />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={500}>
                          {product.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        ₹{Number(product.price || 0).toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'inline-flex', gap: 1 }}>
                          <Tooltip title="Edit">
                            <IconButton
                              color="primary"
                              size="small"
                              onClick={() =>
                                navigate(`/system/admin/products/${product._id}`)
                              }
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => setDeleteTarget(product)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Container>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
        >
          <DialogTitle>Delete Product</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete{' '}
              <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              color="error"
              variant="contained"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        <AdminFooter />
      </AdminMain>
    </>
  );
}