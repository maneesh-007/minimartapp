import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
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

export default function Sales() {
  const { period } = useParams(); // "monthly" or "daily"
  const isAdminAuthenticated = useSelector(
    (state) => state.admin?.isAdminAuthenticated
  );
  const accessToken = useSelector((state) => state.admin?.access_token);

  const baseUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const reportType = period?.toLowerCase();
  const isValidPeriod = reportType === 'monthly' || reportType === 'daily';

  const resolveUrl = useCallback(
    (path) => {
      const normalizedBase = baseUrl.replace(/\/+$/, '');
      return `${normalizedBase}/${path.replace(/^\/+/, '')}`;
    },
    [baseUrl]
  );

  const fetchSales = useCallback(async () => {
    if (!isValidPeriod) return;
    setLoading(true);
    try {
      const response = await adminAuthFetch(
        resolveUrl(`payment/sales/${reportType}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
        }
      );

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail ||
            result?.message ||
            `Failed to fetch ${reportType} sales (${response.status})`
        );
      }

      const list = Array.isArray(result) ? result : result?.data || [];
      setOrders(list.filter((order) => order.status === 'COMPLETED'));
    } catch (error) {
      console.error(`Error fetching ${reportType} sales:`, error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [isValidPeriod, resolveUrl, reportType, accessToken]);

  useEffect(() => {
    if (!isAdminAuthenticated || !accessToken) {
      navigate('/system/admin/login');
      return;
    }

    if (!isValidPeriod) {
      navigate('/system/admin/sales/daily', { replace: true });
      return;
    }

    fetchSales();
  }, [isAdminAuthenticated, accessToken, isValidPeriod, navigate, fetchSales]);

  // Group completed orders by Month (used only when reportType === "monthly")
  const monthlySales = useMemo(() => {
    if (reportType !== 'monthly') return [];
    const map = new Map();

    orders.forEach((order) => {
      const dateObj = new Date(order.created_at);
      if (isNaN(dateObj)) return;

      const sortKey = `${dateObj.getFullYear()}-${String(
        dateObj.getMonth() + 1
      ).padStart(2, '0')}`;

      const label = dateObj.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
      });

      const itemsCount = Array.isArray(order.order_details?.items)
        ? order.order_details.items.reduce(
            (acc, item) => acc + (item.quantity || 1),
            0
          )
        : 0;

      if (!map.has(sortKey)) {
        map.set(sortKey, {
          sortKey,
          label,
          ordersCount: 0,
          itemsSold: 0,
          revenue: 0,
        });
      }

      const entry = map.get(sortKey);
      entry.ordersCount += 1;
      entry.itemsSold += itemsCount;
      entry.revenue += Number(order.amount || 0);
    });

    return Array.from(map.values()).sort((a, b) =>
      b.sortKey.localeCompare(a.sortKey)
    );
  }, [orders, reportType]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.amount || 0), 0),
    [orders]
  );

  const pageTitle = reportType === 'monthly' ? 'Monthly Sales' : 'Daily Sales';

  const maskPhone = (phone) => {
    if (!phone) return '';
    const str = String(phone).trim();
    if (str.length <= 4) return str;
    return `...xxx${str.slice(-4)}`;
  };

  return (
    <>
      <AdminHeader />
      <AdminMain>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                {pageTitle}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {reportType === 'monthly'
                  ? `${orders.length} completed order(s) grouped by month`
                  : `${orders.length} individual completed order(s)`}
              </Typography>
            </Box>

            <Chip
              label={`Total Revenue: ₹${totalRevenue.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
              })}`}
              color="success"
              sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2, px: 1 }}
            />
          </Stack>

          <TableContainer component={Paper} elevation={2}>
            {reportType === 'daily' ? (
              /* DAILY: Individual Completed Orders */
              <Table sx={{ minWidth: 650 }} aria-label="daily sales table">
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.100' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Sno.</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Date & Time</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      Transaction / Payment ID
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Amount (INR)
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={32} />
                      </TableCell>
                    </TableRow>
                  ) : orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                        <Typography color="text.secondary">
                          No completed daily sales found.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order, index) => {
                      const itemsCount = Array.isArray(order.order_details?.items)
                        ? order.order_details.items.reduce(
                            (acc, item) => acc + (item.quantity || 1),
                            0
                          )
                        : 0;

                      const formattedDate = new Date(
                        order.created_at
                      ).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      });

                      return (
                        <TableRow
                          key={order.id || order.transaction_id || index}
                          hover
                        >
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{formattedDate}</TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>
                              {order.order_details?.fullName || 'N/A'}
                            </Typography>
                            {order.order_details?.phone && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {maskPhone(order.order_details.phone)}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {order.gateway_payment_id ||
                                order.transaction_id ||
                                '—'}
                            </Typography>
                          </TableCell>
                          <TableCell>{itemsCount || '—'}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            ₹
                            {Number(order.amount || 0).toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                            })}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            ) : (
              /* MONTHLY: Grouped Monthly Summary */
              <Table sx={{ minWidth: 650 }} aria-label="monthly sales table">
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.100' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Sno.</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Month</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Completed Orders</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Items Sold</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Revenue (INR)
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
                  ) : monthlySales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                        <Typography color="text.secondary">
                          No completed monthly sales found.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    monthlySales.map((row, index) => (
                      <TableRow key={row.sortKey} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body1" fontWeight={500}>
                            {row.label}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.ordersCount}</TableCell>
                        <TableCell>{row.itemsSold || '—'}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          ₹
                          {row.revenue.toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </TableContainer>
        </Container>
        <AdminFooter />
      </AdminMain>
    </>
  );
}