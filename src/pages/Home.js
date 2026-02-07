import { Box, Typography, Button, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#41475360",
        px: 2,
      }}
    >
      <Stack spacing={3} alignItems="center" maxWidth={600}>
        <Typography variant="h3" fontWeight={800}>
          Welcome to TDP
        </Typography>

        <Typography variant="h5" fontWeight={600} color="text.secondary">
          ToDoProjects
        </Typography>

        <Typography variant="body1" color="text.secondary" align="center">
          TDP is a simple and powerful task management app that helps you
          organize projects, track progress, and get things done faster using a
          clean Kanban-style workflow.
        </Typography>

        <Button
          variant="contained"
          size="large"
          sx={{ mt: 2, px: 4 }}
          onClick={() => navigate("/register")}
        >
          Getting Started
        </Button>
      </Stack>
    </Box>
  );
}
