import { Box, Typography, Button, Stack, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) return null;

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
      alert("Nu s-a putut șterge contul");
      return;
    }

    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <Box maxWidth={500} mx="auto">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" fontWeight={700} mb={3}>
          Profile
        </Typography>

        <Stack spacing={1} mb={3}>
          <Typography>
            <strong>Email:</strong> {user.email}
          </Typography>
          <Typography>
            <strong>First name:</strong> {user.firstName}
          </Typography>
          <Typography>
            <strong>Last name:</strong> {user.lastName}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={2}>
          <Button variant="outlined" onClick={() => navigate("/app")}>
            Go back
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAccount}
          >
            Delete account
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
