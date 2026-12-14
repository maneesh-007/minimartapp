import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Header from "../layout/Header";
import Footer from "../layout/Footer";

const HIGHLIGHTS = [
  {
    icon: VerifiedOutlinedIcon,
    title: "Curated Everyday Essentials",
    description:
      "Every item in MiniMart is selected for quality, freshness, and day-to-day reliability so you can shop with confidence.",
  },
  {
    icon: LocalShippingOutlinedIcon,
    title: "Fast & Dependable Delivery",
    description:
      "Streamlined order processing and careful packaging ensure your groceries and daily goods arrive on schedule.",
  },
  {
    icon: SupportAgentOutlinedIcon,
    title: "Responsive Customer Care",
    description:
      "Have a question about an order, item, or delivery? Our support team is ready to help quickly without runarounds.",
  },
];

const METRICS = [
  { value: "100%", label: "Quality-Checked Inventory" },
  { value: "24/7", label: "Seamless Online Ordering" },
  { value: "Fast", label: "Doorstep Dispatch" },
];

export default function About() {
  const theme = useTheme();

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
          py: { xs: 7, md: 10 },
          background: `linear-gradient(135deg, ${alpha(
            theme.palette.primary.main,
            0.08
          )} 0%, ${alpha(theme.palette.secondary.main, 0.06)} 100%)`,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2.5} alignItems="flex-start">
                <Chip
                  icon={<StorefrontOutlinedIcon fontSize="small" />}
                  label="About MiniMart"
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
                    fontSize: { xs: "2.125rem", sm: "2.75rem", md: "3.25rem" },
                    lineHeight: 1.15,
                    color: "text.primary",
                  }}
                >
                  Everyday shopping made simple, fast, and reliable.
                </Typography>

                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontSize: { xs: "1rem", md: "1.125rem" }, lineHeight: 1.7, maxWidth: 620 }}
                >
                  Welcome to <strong>MiniMart</strong>. We are dedicated to providing
                  you with thoughtfully chosen products and dependable service. Our
                  mission is to make your online shopping experience enjoyable,
                  transparent, and hassle-free from cart to doorstep.
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ pt: 1 }}>
                  <Button
  component={RouterLink}
  to="/shop"
  variant="contained"
  size="large"
  endIcon={<ArrowForwardIcon />}
  sx={{ px: 3, py: 1.25, borderRadius: 2, fontWeight: 600, textTransform: "none" }}
>
  Explore Products
</Button>
<Button
  component={RouterLink}
  to="/contact"
  variant="outlined"
  size="large"
  sx={{ px: 3, py: 1.25, borderRadius: 2, fontWeight: 600, textTransform: "none" }}
>
  Contact Us
</Button>
                </Stack>
              </Stack>
            </Grid>

            {/* Mission & Snapshot Card */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  p: { xs: 2.5, sm: 3.5 },
                }}
              >
                <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                  <Typography variant="overline" color="primary" fontWeight={700} letterSpacing={1.1}>
                    Our Promise
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, mb: 1.5 }}>
                    Quality you can count on every day
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, mb: 3 }}>
                    Our team is passionate about curating a wide range of high-quality
                    products to meet your everyday needs. We believe in offering
                    exceptional customer service and ensuring that every purchase you
                    make is a positive one.
                  </Typography>

                  <Divider sx={{ mb: 2.5 }} />

                  <Grid container spacing={2} textAlign="center">
                    {METRICS.map((metric) => (
                      <Grid key={metric.label} size={{ xs: 4 }}>
                        <Typography variant="h6" fontWeight={800} color="primary.main">
                          {metric.value}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3, display: "block", mt: 0.25 }}>
                          {metric.label}
                        </Typography>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Core Pillars Section */}
      <Box component="section" sx={{ py: { xs: 7, md: 9 }, flexGrow: 1 }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 640, mb: 5 }}>
            <Typography variant="overline" color="primary" fontWeight={700} letterSpacing={1.1}>
              Why MiniMart
            </Typography>
            <Typography
              component="h2"
              variant="h3"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "1.65rem", md: "2.125rem" },
                mt: 0.5,
                mb: 1.5,
              }}
            >
              Built around convenience and care
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.65 }}>
              Whether you are stocking up on daily staples or picking up last-minute
              essentials, we focus on the details that make a difference.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {HIGHLIGHTS.map((item) => {
              const IconComponent = item.icon;
              return (
                <Grid key={item.title} size={{ xs: 12, md: 4 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border: "1px solid",
                      borderColor: "divider",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: theme.shadows[4],
                        borderColor: alpha(theme.palette.primary.main, 0.4),
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3.5 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: "primary.main",
                          mb: 2.5,
                        }}
                      >
                        <IconComponent />
                      </Box>
                      <Typography variant="h6" fontWeight={700} gutterBottom>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                        {item.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}