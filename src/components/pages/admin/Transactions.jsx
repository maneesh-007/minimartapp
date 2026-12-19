import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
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

export default function Transactions() {
  const { period, kind } = useParams(); // period: "monthly" | "daily", kind: "credit" | "refunds"
  const isAdminAuthenticated = useSelector(
    (state) => state.admin?.isAdminAuthenticated
  );
  const accessToken = useSelector((state) => state.admin?.access_token);

  const baseUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { severity: 'success' | 'error', message: string }
  const navigate = useNavigate();

  const reportType = period?.toLowerCase(); // "monthly" | "daily"
  const txType = kind?.toLowerCase(); // "credit" | "refunds"

  const isValidPeriod = reportType === 'monthly' || reportType === 'daily';
  const isValidKind = txType === 'credit' || txType === 'refunds';
  const isValidRoute = isValidPeriod && isValidKind;
  const isRefund = txType === 'refunds';

  const resolveUrl = useCallback(
    (path) => {
      const normalizedBase = baseUrl.replace(/\/+$/, '');
      return `${normalizedBase}/${path.replace(/^\/+/, '')}`;
    },
    [baseUrl]
  );

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    }),
    [accessToken]
  );

  const fetchTransactions = useCallback(async () => {
    if (!isValidRoute) return;
    setLoading(true);
    try {
      const endpoint = isRefund
        ? `payment/transactions/${reportType}/refunds`
        : `payment/transactions/${reportType}`;

      const response = await adminAuthFetch(resolveUrl(endpoint), {
        method: 'GET',
        headers: authHeaders,
      });

      const result = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          result?.detail ||
            result?.message ||
            `Failed to fetch ${reportType} ${txType} (${response.status})`
        );
      }

      const list = Array.isArray(result) ? result : result?.data || [];

      const filtered = list.filter((item) => {
        const status = String(item.status || '').toUpperCase();
        if (isRefund) {
          return (
            status === 'REFUNDED' ||
            status === 'PARTIALLY_REFUNDED' ||
            Boolean(item.refund_id || item.refunded_at)
          );
        }
        return (
          status === 'AUTHORIZED' ||
          status === 'COMPLETED' ||
          status === 'SUCCESS' ||
          status === 'CAPTURED' ||
          status === 'PAID'
        );
      });

      setOrders(filtered);
    } catch (error) {
      console.error(`Error fetching ${reportType} ${txType}:`, error);
      setOrders([]);
      setFeedback({
        severity: 'error',
        message: error.message || 'Failed to load transactions.',
      });
    } finally {
      setLoading(false);
    }
  }, [isValidRoute, resolveUrl, reportType, txType, isRefund, authHeaders]);

  useEffect(() => {
    if (!isValidRoute) {
      navigate('/system/admin/transactions/daily/credit', { replace: true });
      return;
    }

    fetchTransactions();
  }, [
    isAdminAuthenticated,
    accessToken,
    isValidRoute,
    navigate,
    fetchTransactions,
  ]);

  const getPaymentId = (order) =>
    order.gateway_payment_id || order.razorpay_payment_id || order.transaction_id;

  const getItemAmount = (order) =>
    Number(
      (isRefund ? order.refund_amount ?? order.amount : order.amount) || 0
    );

  const handleCapturePayment = async (order) => {
    const paymentId = getPaymentId(order);
    const amountInRupees = getItemAmount(order);

    if (!paymentId) {
      setFeedback({
        severity: 'error',
        message: 'Missing payment ID for this transaction.',
      });
      return;
    }

    setActionLoadingId(paymentId);
    setFeedback(null);

    try {
      // Adjust path/payload to match your FastAPI endpoint
      const response = await adminAuthFetch(
        resolveUrl(`payment/transactions/${paymentId}/capture`),
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            amount_paise: Math.round(amountInRupees * 100),
            currency: 'INR',
          }),
        }
      );

      const data = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          data?.detail || data?.message || `Capture failed (${response.status})`
        );
      }

      setFeedback({
        severity: 'success',
        message: `Payment ${paymentId} captured successfully.`,
      });
      await fetchTransactions();
    } catch (error) {
      setFeedback({
        severity: 'error',
        message: error.message || 'Could not capture payment.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRefundPayment = async (order) => {
    const paymentId = getPaymentId(order);
    const amountInRupees = getItemAmount(order);

    if (!paymentId) {
      setFeedback({
        severity: 'error',
        message: 'Missing payment ID for refund.',
      });
      return;
    }

    const confirmed = window.confirm(
      `Refund ₹${amountInRupees.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
      })} for payment ${paymentId}?`
    );
    if (!confirmed) return;

    setActionLoadingId(paymentId);
    setFeedback(null);

    try {
      // Adjust path/payload to match your FastAPI endpoint
      const response = await adminAuthFetch(
        resolveUrl(`payment/transactions/${paymentId}/refund`),
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            amount_paise: Math.round(amountInRupees * 100),
            reason: 'Admin refund from dashboard',
          }),
        }
      );

      const data = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          data?.detail || data?.message || `Refund failed (${response.status})`
        );
      }

      setFeedback({
        severity: 'success',
        message: `Refund initiated for payment ${paymentId}.`,
      });
      await fetchTransactions();
    } catch (error) {
      setFeedback({
        severity: 'error',
        message: error.message || 'Could not initiate refund.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const totalAmount = useMemo(
    () =>
      orders.reduce((sum, order) => sum + getItemAmount(order), 0),
    [orders, isRefund]
  );

  const periodLabel = reportType === 'monthly' ? 'Monthly' : 'Daily';
  const kindLabel = isRefund ? 'Refunds' : 'Credit';
  const pageTitle = `${periodLabel} ${kindLabel} Transactions`;

  const maskPhone = (phone) => {
    if (!phone) return '';
    const str = String(phone).trim();
    if (str.length <= 4) return str;
    return `...xxx${str.slice(-4)}`;
  };

  const getItemDate = (order) =>
    isRefund
      ? order.refunded_at || order.updated_at || order.created_at
      : order.created_at;

  const colSpanCount = (reportType === 'monthly' ? 7 : 6) + (isRefund ? 0 : 2);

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
                {`${orders.length} individual ${reportType} ${txType} transaction(s)`}
              </Typography>
            </Box>

            <Chip
              label={`Total ${kindLabel}: ₹${totalAmount.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
              })}`}
              color={isRefund ? 'warning' : 'success'}
              sx={{ fontWeight: 700, fontSize: '0.95rem', py: 2, px: 1 }}
            />
          </Stack>

          {feedback && (
            <Alert
              severity={feedback.severity}
              onClose={() => setFeedback(null)}
              sx={{ mb: 2 }}
            >
              {feedback.message}
            </Alert>
          )}

          <TableContainer component={Paper} elevation={2}>
            <Table sx={{ minWidth: 650 }} aria-label="transactions table">
              <TableHead>
                <TableRow sx={{ backgroundColor: 'grey.100' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Sno.</TableCell>
                  {reportType === 'monthly' && (
                    <TableCell sx={{ fontWeight: 600 }}>Month</TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 600 }}>Date & Time</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {isRefund ? 'Refund / Payment ID' : 'Transaction / Payment ID'}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                  {!isRefund && (
                    <>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Actions
                      </TableCell>
                    </>
                  )}
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Amount (INR)
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={colSpanCount} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={32} />
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={colSpanCount} align="center" sx={{ py: 5 }}>
                      <Typography color="text.secondary">
                        {`No ${reportType} ${txType} transactions found.`}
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

                    const dateObj = new Date(getItemDate(order));
                    const monthLabel = !isNaN(dateObj)
                      ? dateObj.toLocaleDateString('en-IN', {
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—';

                    const formattedDate = !isNaN(dateObj)
                      ? dateObj.toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—';

                    const rowAmount = getItemAmount(order);
                    const statusUpper = String(order.status || '').toUpperCase();
                    const paymentId = getPaymentId(order);
                    const isBusy = actionLoadingId === paymentId;

                    const canCapture = statusUpper === 'AUTHORIZED';
                    const canRefund = [
                      'CAPTURED',
                      'COMPLETED',
                      'SUCCESS',
                      'PAID',
                    ].includes(statusUpper);

                    return (
                      <TableRow
                        key={
                          order.refund_id ||
                          order.id ||
                          order.transaction_id ||
                          index
                        }
                        hover
                      >
                        <TableCell>{index + 1}</TableCell>
                        {reportType === 'monthly' && (
                          <TableCell>{monthLabel}</TableCell>
                        )}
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
                            {isRefund
                              ? order.refund_id || paymentId || '—'
                              : paymentId || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell>{itemsCount || '—'}</TableCell>
                        {!isRefund && (
                          <>
                            <TableCell>
                              <Chip
                                size="small"
                                label={statusUpper || 'UNKNOWN'}
                                color={
                                  canCapture
                                    ? 'info'
                                    : canRefund
                                      ? 'success'
                                      : 'default'
                                }
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Stack
                                direction="row"
                                spacing={1}
                                justifyContent="flex-end"
                              >
                                {canCapture && (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    disabled={isBusy}
                                    onClick={() => handleCapturePayment(order)}
                                  >
                                    {isBusy ? 'Capturing...' : 'Capture'}
                                  </Button>
                                )}
                                {canRefund && (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    color="warning"
                                    disabled={isBusy}
                                    onClick={() => handleRefundPayment(order)}
                                  >
                                    {isBusy ? 'Refunding...' : 'Refund'}
                                  </Button>
                                )}
                              </Stack>
                            </TableCell>
                          </>
                        )}
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          ₹
                          {rowAmount.toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Container>
        <AdminFooter />
      </AdminMain>
    </>
  );
}