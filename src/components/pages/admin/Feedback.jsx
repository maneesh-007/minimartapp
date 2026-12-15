import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";

import AdminHeader, { AdminMain } from "../../layout/AdminHeader";
import AdminFooter from "../../layout/AdminFooter";
import { adminAuthFetch } from "../../../services/adminAuthFetch";

import {
  FeedbackOutlined as FeedbackIcon,
  Search as SearchIcon,
  VisibilityOutlined as ViewIcon,
  CheckCircle as ResolveIcon,
  UndoOutlined as ReopenIcon,
  Error as DeleteIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export default function Feedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const isAdminAuthenticated = useSelector(
    (state) => state.admin?.isAuthenticated ?? state.admin?.isAdminAuthenticated
  );
  const accessToken = useSelector((state) => state.admin?.access_token);

  const baseUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000/";
  const navigate = useNavigate();

  const resolveEndpoint = useCallback(
    (path) => {
      const normalizedBase = baseUrl.replace(/\/+$/, "");
      return `${normalizedBase}/${path.replace(/^\/+/, "")}`;
    },
    [baseUrl]
  );

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminAuthFetch(resolveEndpoint("feedback/"), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      const data = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          data?.detail || data?.message || `Failed to load feedback (${response.status}).`
        );
      }

      setFeedbacks(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setToast({
        open: true,
        message: err.message || "Error fetching feedback.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken, resolveEndpoint]);

  useEffect(() => {
    if (isAdminAuthenticated === false && !accessToken) {
      // navigate("/system/admin/login");
      console.log("Admin not authenticated. Redirecting to login.");
      console.log("isAdminAuthenticated:", isAdminAuthenticated);
      console.log("accessToken:", accessToken);
      return;
    }
    fetchFeedbacks();
  }, [isAdminAuthenticated, accessToken, navigate, fetchFeedbacks]);

  const handleToggleResolved = async (item) => {
    setActionLoadingId(item.id);
    try {
      const response = await adminAuthFetch(resolveEndpoint(`feedback/${item.id}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ is_resolved: !item.is_resolved }),
      });

      const updated = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          updated?.detail ||
            updated?.message ||
            `Failed to update feedback status (${response.status}).`
        );
      }

      const nextItem =
        updated && typeof updated === "object"
          ? { ...item, ...updated }
          : { ...item, is_resolved: !item.is_resolved };

      setFeedbacks((prev) =>
        prev.map((fb) => (fb.id === item.id ? nextItem : fb))
      );
      if (selectedFeedback?.id === item.id) {
        setSelectedFeedback(nextItem);
      }

      setToast({
        open: true,
        message: nextItem.is_resolved
          ? "Marked feedback as resolved."
          : "Reopened feedback.",
        severity: "success",
      });
    } catch (err) {
      setToast({
        open: true,
        message: err.message || "Could not update status.",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setActionLoadingId(targetId);

    try {
      const response = await adminAuthFetch(resolveEndpoint(`feedback/${targetId}`), {
        method: "DELETE",
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      const data = await parseJsonSafely(response);
      if (!response.ok) {
        throw new Error(
          data?.detail || data?.message || `Failed to delete feedback (${response.status}).`
        );
      }

      setFeedbacks((prev) => prev.filter((fb) => fb.id !== targetId));
      if (selectedFeedback?.id === targetId) {
        setSelectedFeedback(null);
      }

      setToast({
        open: true,
        message: "Feedback deleted.",
        severity: "success",
      });
    } catch (err) {
      setToast({
        open: true,
        message: err.message || "Could not delete feedback.",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
      setDeleteTarget(null);
    }
  };

  const filteredFeedbacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return feedbacks.filter((item) => {
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "resolved"
          ? Boolean(item.is_resolved)
          : !item.is_resolved;

      const matchesSearch =
        !q ||
        item.full_name?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.subject?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [feedbacks, searchQuery, statusFilter]);

  const paginatedFeedbacks = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredFeedbacks.slice(start, start + rowsPerPage);
  }, [filteredFeedbacks, page, rowsPerPage]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return String(dateValue);
    return parsed.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <>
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
            {/* Page Header */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={2}
              sx={{ mb: 4 }}
            >
              <Box>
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
                    <FeedbackIcon />
                  </Box>
                  <Typography variant="h4" fontWeight={700} color="text.primary">
                    Customer Feedback
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Review, resolve, and manage inquiries submitted from the Contact page.
                </Typography>
              </Box>

              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchFeedbacks}
                disabled={loading}
                sx={{
                  bgcolor: "background.paper",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Refresh
              </Button>
            </Stack>

            {/* Filters Card */}
            <Card
              elevation={0}
              sx={{
                mb: 3,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  alignItems={{ xs: "stretch", sm: "center" }}
                  justifyContent="space-between"
                >
                  <TextField
                    size="small"
                    placeholder="Search by name, email, phone, subject, or message..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(0);
                    }}
                    sx={{ minWidth: { sm: 340 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Stack direction="row" spacing={2} alignItems="center">
                    <TextField
                      select
                      size="small"
                      label="Status"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(0);
                      }}
                      sx={{ minWidth: 160 }}
                    >
                      <MenuItem value="all">All ({feedbacks.length})</MenuItem>
                      <MenuItem value="open">
                        Open ({feedbacks.filter((f) => !f.is_resolved).length})
                      </MenuItem>
                      <MenuItem value="resolved">
                        Resolved ({feedbacks.filter((f) => f.is_resolved).length})
                      </MenuItem>
                    </TextField>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            {/* Data Table */}
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                overflow: "hidden",
              }}
            >
              {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  <TableContainer>
                    <Table sx={{ minWidth: 800 }}>
                      <TableHead>
                        <TableRow
                          sx={{
                            bgcolor: (theme) =>
                              alpha(theme.palette.primary.main, 0.04),
                          }}
                        >
                          <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Message</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Submitted</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            Actions
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {paginatedFeedbacks.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                              <Typography variant="subtitle1" fontWeight={600}>
                                No feedback records found
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {searchQuery || statusFilter !== "all"
                                  ? "Try adjusting your search or status filter."
                                  : "Customer feedback submissions will appear here."}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedFeedbacks.map((row) => {
                            const isBusy = actionLoadingId === row.id;
                            return (
                              <TableRow
                                key={row.id}
                                hover
                                sx={{
                                  "&:last-child td, &:last-child th": { border: 0 },
                                }}
                              >
                                <TableCell>
                                  <Typography variant="subtitle2" fontWeight={600}>
                                    {row.full_name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {row.email}
                                  </Typography>
                                </TableCell>

                                <TableCell>
                                  <Typography variant="body2">
                                    {row.phone || "—"}
                                  </Typography>
                                </TableCell>

                                <TableCell>
                                  <Typography variant="body2" fontWeight={500}>
                                    {row.subject}
                                  </Typography>
                                </TableCell>

                                <TableCell sx={{ maxWidth: 260 }}>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    noWrap
                                    title={row.message}
                                  >
                                    {row.message}
                                  </Typography>
                                </TableCell>

                                <TableCell>
                                  <Chip
                                    label={row.is_resolved ? "Resolved" : "Open"}
                                    color={row.is_resolved ? "success" : "warning"}
                                    size="small"
                                    variant="outlined"
                                    sx={{ fontWeight: 600 }}
                                  />
                                </TableCell>

                                <TableCell>
                                  <Typography variant="caption" color="text.secondary">
                                    {formatDate(row.created_at)}
                                  </Typography>
                                </TableCell>

                                <TableCell align="right">
                                  <Stack
                                    direction="row"
                                    spacing={0.5}
                                    justifyContent="flex-end"
                                  >
                                    <Tooltip title="View Full Message">
                                      <IconButton
                                        size="small"
                                        onClick={() => setSelectedFeedback(row)}
                                      >
                                        <ViewIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>

                                    <Tooltip
                                      title={
                                        row.is_resolved
                                          ? "Reopen Inquiry"
                                          : "Mark as Resolved"
                                      }
                                    >
                                      <span>
                                        <IconButton
                                          size="small"
                                          color={
                                            row.is_resolved ? "warning" : "success"
                                          }
                                          disabled={isBusy}
                                          onClick={() => handleToggleResolved(row)}
                                        >
                                          {row.is_resolved ? (
                                            <ReopenIcon fontSize="small" />
                                          ) : (
                                            <ResolveIcon fontSize="small" />
                                          )}
                                        </IconButton>
                                      </span>
                                    </Tooltip>

                                    <Tooltip title="Delete">
                                      <span>
                                        <IconButton
                                          size="small"
                                          color="error"
                                          disabled={isBusy}
                                          onClick={() => setDeleteTarget(row)}
                                        >
                                          <DeleteIcon fontSize="small" />
                                        </IconButton>
                                      </span>
                                    </Tooltip>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            );
                          })
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <TablePagination
                    component="div"
                    count={filteredFeedbacks.length}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => {
                      setRowsPerPage(parseInt(e.target.value, 10));
                      setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                  />
                </>
              )}
            </Paper>
          </Container>
        </Box>
        <AdminFooter />
      </AdminMain>

      {/* View Feedback Details Modal */}
      <Dialog
        open={Boolean(selectedFeedback)}
        onClose={() => setSelectedFeedback(null)}
        maxWidth="sm"
        fullWidth
      >
        {selectedFeedback && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>
              {selectedFeedback.subject}
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {selectedFeedback.full_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedFeedback.email}
                      {selectedFeedback.phone ? ` • ${selectedFeedback.phone}` : ""}
                    </Typography>
                  </Box>
                  <Chip
                    label={selectedFeedback.is_resolved ? "Resolved" : "Open"}
                    color={selectedFeedback.is_resolved ? "success" : "warning"}
                    size="small"
                  />
                </Stack>

                <Divider />

                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                    gutterBottom
                  >
                    Submitted on {formatDate(selectedFeedback.created_at)}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ whiteSpace: "pre-wrap", lineHeight: 1.65 }}
                  >
                    {selectedFeedback.message}
                  </Typography>
                </Box>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button
                onClick={() => handleToggleResolved(selectedFeedback)}
                color={selectedFeedback.is_resolved ? "warning" : "success"}
                variant="outlined"
                sx={{ textTransform: "none" }}
              >
                {selectedFeedback.is_resolved
                  ? "Mark as Open"
                  : "Mark as Resolved"}
              </Button>
              <Button
                onClick={() => setSelectedFeedback(null)}
                variant="contained"
                sx={{ textTransform: "none" }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Confirm Delete Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Feedback?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to permanently delete the message from{" "}
            <strong>{deleteTarget?.full_name}</strong>? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            sx={{ textTransform: "none" }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}