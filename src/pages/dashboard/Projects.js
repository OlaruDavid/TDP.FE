import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Projects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));

        if (!user) return;

        const res = await fetch(
          `http://localhost:5278/api/projects?userId=${user.userId}`,
        );

        if (!res.ok) {
          console.error("Failed to load projects");
          return;
        }

        const data = await res.json();
        setProjects(data);
      } catch (err) {
        console.error("Cannot reach backend", err);
      }
    };

    loadProjects();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const res = await fetch("http://localhost:5278/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Name: name,
          UserId: user.userId,
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {}

      if (!res.ok) {
        console.error("Backend error:", data);
        return;
      }

      setProjects((prev) => [...prev, data]);
      setOpen(false);
      setName("");

      navigate(`/app/projects/${data.slug}`);
    } catch (err) {
      console.error("Cannot reach backend", err);
    }
  };

  const handleDeleteProject = async (projectId) => {
    const ok = window.confirm(
      "Sigur vrei să ștergi acest proiect? Tot conținutul va fi pierdut.",
    );
    if (!ok) return;

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return;

    const res = await fetch(
      `http://localhost:5278/api/projects/delete/${projectId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.userId,
        }),
      },
    );

    if (!res.ok) {
      alert("Nu ai permisiune să ștergi acest proiect.");
      return;
    }

    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  if (projects.length === 0) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          sx={{
            p: 6,
            borderRadius: 3,
            textAlign: "center",
            maxWidth: 420,
          }}
        >
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              No projects yet
            </Typography>

            <Typography color="text.secondary">
              You don’t have any projects right now. Create your first project
              to start organizing your work.
            </Typography>

            <Button
              variant="contained"
              size="large"
              sx={{ mt: 2 }}
              onClick={() => setOpen(true)}
            >
              Create New Project
            </Button>
          </Stack>
        </Paper>

        {/* Modal */}
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle>Create new project</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreate}>
              Create
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4" fontWeight={700}>
          Projects
        </Typography>

        <Button variant="contained" onClick={() => setOpen(true)}>
          Create New Project
        </Button>
      </Stack>

      <Grid container spacing={2}>
        {projects.map((p) => {
          const isOwner = p.role === "owner";
          return (
            <Grid item xs={12} sm={6} md={4} key={p.slug}>
              <Paper
                onClick={() => navigate(`/app/projects/${p.slug}`)}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  cursor: "pointer",
                  borderLeft: `6px solid ${isOwner ? "#4caf50" : "#2196f3"}`,
                  position: "relative",
                  "&:hover": {
                    boxShadow: 4,
                  },
                }}
              >
                {isOwner && (
                  <Button
                    size="small"
                    color="error"
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      minWidth: "auto",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(p.id);
                    }}
                  >
                    ❌
                  </Button>
                )}

                <Typography fontWeight={600}>{p.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {p.slug}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    mt: 1,
                    display: "inline-block",
                    color: isOwner ? "success.main" : "info.main",
                    fontWeight: 600,
                  }}
                >
                  {isOwner ? "OWNER" : "MEMBER"}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Modal */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Create new project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
