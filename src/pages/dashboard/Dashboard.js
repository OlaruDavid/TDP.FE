import { Box, Typography, Grid, Paper, Stack, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <Box>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Dashboard
          </Typography>
          <Typography color="text.secondary">
            Welcome back! Here’s an overview of your workspace.
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Projects
              </Typography>
              <Typography color="text.secondary" mb={2}>
                Manage all your active projects
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate("/app/projects")}
              >
                View Projects
              </Button>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600} mb={1}>
            Quick Start
          </Typography>
          <Typography color="text.secondary" mb={2}>
            Jump directly into one of your projects and start working.
          </Typography>

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              onClick={() => navigate("/app/projects")}
            >
              Go to Projects
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate("/app/projects")}
            >
              Create New Project
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
