import { Box, Link, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function AdminFooter({
  appName = "Minimart",
  version = "v1.0.0",
  supportEmail = "support@minimart.local",
}) {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        py: 2,
        px: { xs: 2, sm: 3 },
        bgcolor: "#ffffff",
        borderTop: "1px solid #e2e8f0",
        color: "#64748b",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={1.5}
      >
        {/* Left: Copyright & Environment Tag */}
        <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
          <Typography variant="body2" sx={{ color: "#475569", fontWeight: 500 }}>
            © {currentYear} {appName} Admin Console. All rights reserved.
          </Typography>
          <Typography
            variant="caption"
            sx={{
              px: 1,
              py: 0.25,
              borderRadius: 1,
              bgcolor: "#f1f5f9",
              color: "#0f172a",
              fontWeight: 700,
            }}
          >
            {version}
          </Typography>
        </Stack>

        {/* Right: Quick Admin Links */}
        <Stack direction="row" alignItems="center" spacing={2.5} flexWrap="wrap">
          <Link
            component="button"
            type="button"
            underline="hover"
            variant="body2"
            onClick={() => navigate("/system/admin/dashboard")}
            sx={{ color: "#64748b", fontWeight: 500, "&:hover": { color: "#0f172a" } }}
          >
            Dashboard
          </Link>
          <Link
            component="button"
            type="button"
            underline="hover"
            variant="body2"
            onClick={() => navigate("/system/admin/sales/daily")}
            sx={{ color: "#64748b", fontWeight: 500, "&:hover": { color: "#0f172a" } }}
          >
            Daily Sales
          </Link>
          <Link
            href={`mailto:${supportEmail}`}
            underline="hover"
            variant="body2"
            sx={{ color: "#64748b", fontWeight: 500, "&:hover": { color: "#0f172a" } }}
          >
            Support
          </Link>
        </Stack>
      </Stack>
    </Box>
  );
}