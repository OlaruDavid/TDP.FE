import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Switch,
  Divider,
  Button,
  TextField,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useThemeMode } from "../../components/ThemeContext";

export default function SettingsPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const { mode, toggleTheme } = useThemeMode();

  const handleDeleteAccount = async () => {
    const ok = window.confirm(
      "Sigur vrei să-ți ștergi contul? Toate datele vor fi pierdute.",
    );
    if (!ok) return;

    const res = await fetch(`http://localhost:5278/api/auth/${user.userId}`, {
      method: "DELETE",
      headers: {
        "X-User-Id": user.userId,
      },
    });

    if (!res.ok) {
      alert("Eroare la ștergerea contului");
      return;
    }

    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <Box maxWidth={700} mx="auto">
      <Typography variant="h4" fontWeight={700} mb={3}>
        Settings
      </Typography>

      <Stack spacing={3}>
        {/* 🌙 APPEARANCE */}
        <Paper sx={{ p: 3 }}>
          <Typography fontWeight={600} mb={1}>
            Appearance
          </Typography>

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography>Dark mode</Typography>
            <Switch checked={mode === "dark"} onChange={toggleTheme} />
          </Stack>
        </Paper>

        {/* ☠️ DANGER ZONE */}
        <Paper
          sx={{
            p: 3,
            border: "1px solid",
            borderColor: "error.main",
          }}
        >
          <Typography fontWeight={600} color="error" mb={1}>
            Danger zone
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAccount}
          >
            Delete account
          </Button>
        </Paper>

        <Button onClick={() => navigate("/app")}>Go back</Button>
      </Stack>
    </Box>
  );
}
