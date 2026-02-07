import { Box, Paper, Stack, Typography, Button } from "@mui/material";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ProjectSidebar from "../components/ProjectSidebar";

const NAVBAR_HEIGHT = 64;

export default function DashboardLayout({ user, setUser }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isProjectMode = location.pathname.startsWith("/app/projects/");

  // Dacă nu există user → afișezi mesajul
  if (!user) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#f4f5f7",
        }}
      >
        <Paper
          sx={{ p: 6, borderRadius: 3, textAlign: "center", maxWidth: 420 }}
        >
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              You need an account
            </Typography>

            <Typography color="text.secondary">
              You need an account to create and manage projects.
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/register")}
            >
              Create account
            </Button>

            <Button onClick={() => navigate("/login")}>
              I already have an account
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  // Dacă există user → layout-ul normal
  return (
    <Box
      sx={{
        height: "100vh",
        bgcolor: "background.default",
        transition: "background-color 0.7s ease, color 0.7s ease",
      }}
    >
      <Navbar user={user} setUser={setUser} />

      <Box
        sx={{
          display: "flex",
          height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
        }}
      >
        {isProjectMode ? <ProjectSidebar /> : <Sidebar />}

        <Box
          sx={{
            flexGrow: 1,
            p: 3,
            overflow: "auto",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
