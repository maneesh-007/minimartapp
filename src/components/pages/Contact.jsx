import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import SendIcon from "@mui/icons-material/Send";
import Header from "../layout/Header";
import Footer from "../layout/Footer";

const REACT_BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL ||
  process.env.REACT_BACKEND_URL ||
  "";

const INQUIRY_TOPICS = [
  "Order & Delivery Status",
  "Product Availability",
  "Payment & Billing",
  "Returns & Refunds",
  "General Feedback",
];

const CONTACT_CHANNELS = [
  {
    icon: EmailOutlinedIcon,
    title: "Email Support",
    detail: "support@minimart.com",
    subtext: "We typically respond within 24 hours.",
  },
  {
    icon: PhoneOutlinedIcon,
    title: "Customer Helpline",
    detail: "+91 98765 43210",
    subtext: "Mon – Sat, 9:00 AM – 7:00 PM IST",
  },
  {
    icon: LocationOnOutlinedIcon,
    title: "Store & Dispatch Hub",
    detail: "MiniMart Retail Operations",
    subtext: "Kochi, Kerala, India",
  },
];

export default function Contact() {
  const theme = useTheme();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "Order & Delivery Status",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFeedback({
        type: "error",
        text: "Please fill in your name, email address, and message.",
      });
      return;
    }

    setLoading(true);
    try {
      const baseUrl = REACT_BACKEND_URL.endsWith("/")
        ? REACT_BACKEND_URL
        : `${REACT_BACKEND_URL}/`;

      const response = await fetch(`${baseUrl}feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          subject: formData.subject,
          message: formData.message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Unable to send your message right now."
        );
      }

      setFeedback({
        type: "success",
        text:
          data.message ||
          "Thank you for contacting MiniMart! Our team will get back to you shortly.",
      });

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        subject: "Order & Delivery Status",
        message: "",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Something went wrong while submitting the form.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <Header />

      {/* Hero Section */}
      <Box
        component="section"
        sx={{
          py: { xs: 6, md: 9 },
          background: `linear-gradient(135deg, ${alpha(
            theme.palette.primary.main,
            0.08
          )} 0%, ${alpha(theme.palette.secondary.main, 0.06)} 100%)`,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={2} alignItems="flex-start" sx={{ maxWidth: 680 }}>
            <Chip
              icon={<SupportAgentOutlinedIcon fontSize="small" />}
              label="Contact MiniMart"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 600, bgcolor: "background.paper" }}
            />

            <Typography
              component="h1"
              variant="h2"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.02em",
                fontSize: { xs: "2rem", sm: "2.65rem", md: "3rem" },
                lineHeight: 1.15,
                color: "text.primary",
              }}
            >
              We’re here to help with every order.
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontSize: { xs: "1rem", md: "1.125rem" }, lineHeight: 1.7 }}
            >
              Have a question about a product, delivery schedule, or payment? Send
              us a note below and our customer care team will respond promptly.
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* Main Content: Form + Contact Details */}
      <Box component="section" sx={{ py: { xs: 6, md: 8 }, flexGrow: 1 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="flex-start">
            {/* Contact Form Card */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                }}
              >
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Typography variant="overline" color="primary" fontWeight={700} letterSpacing={1.1}>
                    Send a Message
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, mb: 1 }}>
                    Get in touch with our team
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Fill out the details below and we will follow up via email or phone.
                  </Typography>

                  {feedback.text && (
                    <Alert
                      severity={feedback.type}
                      onClose={() => setFeedback({ type: "", text: "" })}
                      sx={{ mb: 3, borderRadius: 2 }}
                    >
                      {feedback.text}
                    </Alert>
                  )}

                  <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          required
                          label="Full Name"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Jason"
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          required
                          type="email"
                          label="Email Address"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="jason@example.com"
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Phone Number"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="7894561230"
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          select
                          fullWidth
                          label="Topic"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                        >
                          {INQUIRY_TOPICS.map((topic) => (
                            <MenuItem key={topic} value={topic}>
                              {topic}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <TextField
                          fullWidth
                          required
                          multiline
                          rows={4}
                          label="Message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Tell us how we can help you..."
                        />
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          disabled={loading}
                          endIcon={
                            loading ? (
                              <CircularProgress size={18} color="inherit" />
                            ) : (
                              <SendIcon />
                            )
                          }
                          sx={{
                            px: 4,
                            py: 1.35,
                            borderRadius: 2,
                            fontWeight: 600,
                            textTransform: "none",
                          }}
                        >
                          {loading ? "Sending Message..." : "Submit Message"}
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Support Channels & Hours Card */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={3}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <CardContent sx={{ p: { xs: 3, sm: 3.5 } }}>
                    <Typography variant="overline" color="primary" fontWeight={700} letterSpacing={1.1}>
                      Direct Support
                    </Typography>
                    <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5, mb: 2.5 }}>
                      Other ways to reach us
                    </Typography>

                    <Stack spacing={2.5} divider={<Divider />}>
                      {CONTACT_CHANNELS.map((item) => {
                        const IconComponent = item.icon;
                        return (
                          <Stack key={item.title} direction="row" spacing={2} alignItems="flex-start">
                            <Box
                              sx={{
                                width: 44,
                                height: 44,
                                borderRadius: 2,
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: "primary.main",
                              }}
                            >
                              <IconComponent fontSize="small" />
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {item.title}
                              </Typography>
                              <Typography variant="body2" fontWeight={600} color="text.primary">
                                {item.detail}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.subtext}
                              </Typography>
                            </Box>
                          </Stack>
                        );
                      })}
                    </Stack>
                  </CardContent>
                </Card>

                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: alpha(theme.palette.primary.main, 0.04),
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                      <AccessTimeOutlinedIcon color="primary" fontSize="small" />
                      <Typography variant="subtitle1" fontWeight={700}>
                        Quick Response Guarantee
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                      Need urgent assistance with an active order? Include your
                      registered phone number or transaction ID in the message so
                      our team can look it up right away.
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}