import { useEffect, useState } from "react";
import { useProject } from "../../components/ProjectContext";
import {
  Box,
  Typography,
  Button,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from "@mui/material";
import { useParams } from "react-router-dom";

export default function ProjectIssues() {
  const cancelMembers = useProject();

  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [subtasks, setSubtasks] = useState([]);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [taskId, setTaskId] = useState("");
  const [subtaskId, setSubtaskId] = useState("");

  useEffect(() => {
    const load = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const pRes = await fetch(
        `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
      );
      const p = await pRes.json();
      setProject(p);

      const tRes = await fetch(
        `http://localhost:5278/api/projects/${p.id}/tasks`,
      );
      setTasks(await tRes.json());

      const iRes = await fetch(
        `http://localhost:5278/api/projects/${p.id}/issues`,
      );
      setIssues(await iRes.json());
    };

    load();
  }, [slug]);

  useEffect(() => {
    const loadSubs = async () => {
      if (!taskId) {
        setSubtasks([]);
        setSubtaskId("");
        return;
      }

      const res = await fetch(
        `http://localhost:5278/api/tasks/${taskId}/subtasks`,
      );
      setSubtasks(await res.json());
    };

    loadSubs();
  }, [taskId]);

  const handleCreate = async () => {
    if (!title.trim() || !project) return;

    const user = JSON.parse(localStorage.getItem("user"));

    await fetch("http://localhost:5278/api/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: project.id,
        taskId: taskId || null,
        subtaskId: subtaskId || null,
        title,
        description: desc,
        userId: user.userId,
      }),
    });

    const iRes = await fetch(
      `http://localhost:5278/api/projects/${project.id}/issues`,
    );
    setIssues(await iRes.json());

    setTitle("");
    setDesc("");
    setTaskId("");
    setSubtaskId("");
    setOpen(false);
  };

  const handleDeleteIssue = async (issueId) => {
    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch(`http://localhost:5278/api/issues/${issueId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.userId,
      }),
    });

    if (!res.ok) {
      alert("Nu ai permisiune");
      return;
    }

    setIssues((prev) => prev.filter((i) => i.id !== issueId));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Issues
        </Typography>
        {cancelMembers.role === "owner" && (
          <Button variant="contained" onClick={() => setOpen(true)}>
            Create Issue
          </Button>
        )}
      </Stack>

      <Stack spacing={2}>
        {issues.map((i) => (
          <Box
            key={i.id}
            sx={{
              p: 2,
              border: "1px solid #ddd",
              borderRadius: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box>
              <Typography fontWeight={600}>{i.title}</Typography>

              {(i.taskName || i.subtaskTitle) && (
                <Typography variant="body2" color="text.secondary">
                  {i.taskName}
                  {i.subtaskTitle && ` / ${i.subtaskTitle}`}
                </Typography>
              )}

              {i.description && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {i.description}
                </Typography>
              )}
            </Box>

            {cancelMembers.role === "owner" && (
              <Button
                color="error"
                size="small"
                onClick={() => handleDeleteIssue(i.id)}
              >
                Delete issue❌
              </Button>
            )}
          </Box>
        ))}
      </Stack>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create issue</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            sx={{ mt: 1 }}
          />
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            sx={{ mt: 2 }}
          />

          <TextField
            select
            fullWidth
            label="Task (optional)"
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            sx={{ mt: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {tasks.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.name}
              </MenuItem>
            ))}
          </TextField>

          {taskId && (
            <TextField
              select
              fullWidth
              label="Subtask (optional)"
              value={subtaskId}
              onChange={(e) => setSubtaskId(e.target.value)}
              sx={{ mt: 2 }}
            >
              <MenuItem value="">None</MenuItem>
              {subtasks.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.title}
                </MenuItem>
              ))}
            </TextField>
          )}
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
