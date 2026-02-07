import { useEffect, useState } from "react";
import { useProject } from "../../components/ProjectContext";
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
  IconButton,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useSearchParams, useParams } from "react-router-dom";
const priorities = [
  { label: "Do later", value: "green", color: "#4caf50" },
  { label: "Do it", value: "yellow", color: "#ffeb3b" },
  { label: "URGENT", value: "red", color: "#f44336" },
];

export default function ProjectTasks() {
  const user = JSON.parse(localStorage.getItem("user"));
  const cancelMembers = useProject();

  const { slug } = useParams();
  const [params] = useSearchParams();
  const openTaskId = params.get("open");

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("green");

  const [subtaskOpenFor, setSubtaskOpenFor] = useState(null); // taskId
  const [subTitle, setSubTitle] = useState("");
  const [subDesc, setSubDesc] = useState("");

  useEffect(() => {
    const load = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const pRes = await fetch(
        `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
      );
      const p = await pRes.json();
      setProject(p);

      const res = await fetch(
        `http://localhost:5278/api/projects/${p.id}/tasks`,
      );
      const data = await res.json();

      const mapped = await Promise.all(
        data.map(async (t) => {
          if (openTaskId === t.id) {
            const r = await fetch(
              `http://localhost:5278/api/tasks/${t.id}/subtasks`,
            );
            const subs = await r.json();

            return {
              ...t,
              expanded: true,
              subtasks: subs,
            };
          }

          return {
            ...t,
            expanded: false,
            subtasks: [],
          };
        }),
      );

      setTasks(mapped);
    };

    load();
  }, [slug, openTaskId]);

  const handleCreate = async () => {
    if (!name.trim() || !project) return;

    const res = await fetch("http://localhost:5278/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: project.id,
        name,
        color,
        userId: user.userId,
      }),
    });

    const handleDeleteTask = async (taskId) => {
      const res = await fetch(`http://localhost:5278/api/tasks/${taskId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.userId, // actorul
        }),
      });

      if (!res.ok) {
        alert("Nu ai permisiune");
        return;
      }

      // scoatem task-ul din state
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    };

    const data = await res.json();

    setTasks((prev) => [...prev, { ...data, expanded: false, subtasks: [] }]);

    setName("");
    setColor("green");
    setOpen(false);
  };
  const handleDeleteTask = async (taskId) => {
    const res = await fetch(`http://localhost:5278/api/tasks/${taskId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.userId, // actorul
      }),
    });

    if (!res.ok) {
      alert("Nu ai permisiune");
      return;
    }
    // scoatem task-ul din state
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };
  const handleDeleteSubtask = async (subtaskId) => {
    const res = await fetch(`http://localhost:5278/api/${subtaskId}`, {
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

    setTasks((prev) =>
      prev.map((t) => ({
        ...t,
        subtasks: t.subtasks.filter((s) => s.id !== subtaskId),
      })),
    );
  };

  const toggleTask = async (task) => {
    if (!task.expanded) {
      // deschidem -> încărcăm subtasks
      const res = await fetch(
        `http://localhost:5278/api/tasks/${task.id}/subtasks`,
      );
      const data = await res.json();

      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, expanded: true, subtasks: data } : t,
        ),
      );
    } else {
      // închidem
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, expanded: false } : t)),
      );
    }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Tasks
        </Typography>
        {cancelMembers.role === "owner" && (
          <Button variant="contained" onClick={() => setOpen(true)}>
            Create Task
          </Button>
        )}
      </Stack>

      <Stack spacing={2}>
        {tasks.map((t) => (
          <Paper key={t.id} sx={{ p: 2 }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: t.color || "grey",
                  }}
                />
                <Typography fontWeight={600}>{t.name}</Typography>
              </Stack>

              <Stack direction="row" alignItems="center" spacing={10}>
                {cancelMembers.role === "owner" && (
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDeleteTask(t.id)}
                  >
                    Delete Task❌
                  </IconButton>
                )}

                <IconButton onClick={() => toggleTask(t)}>
                  {t.expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Stack>
            </Stack>

            {t.expanded && (
              <Box sx={{ mt: 2, pl: 3 }}>
                {t.subtasks.length === 0 && (
                  <Typography color="text.secondary">
                    No subtasks yet.
                  </Typography>
                )}

                {t.subtasks.map((s) => (
                  <Box
                    key={s.id}
                    sx={{
                      mb: 1,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box>
                      <Typography fontWeight={500}>{s.title}</Typography>
                      {s.description && (
                        <Typography variant="body2" color="text.secondary">
                          {s.description}
                        </Typography>
                      )}
                    </Box>

                    {cancelMembers.role === "owner" && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteSubtask(s.id)}
                      >
                        Delete subtask❌
                      </IconButton>
                    )}
                  </Box>
                ))}

                {cancelMembers.role === "owner" && (
                  <Button
                    size="small"
                    sx={{ mt: 1 }}
                    onClick={() => setSubtaskOpenFor(t.id)}
                  >
                    Add subtask
                  </Button>
                )}
              </Box>
            )}
          </Paper>
        ))}
      </Stack>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Create task</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Task name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            sx={{ mt: 1 }}
          />

          <Stack direction="row" spacing={1} mt={2}>
            {priorities.map((p) => (
              <Button
                key={p.value}
                variant={color === p.value ? "contained" : "outlined"}
                onClick={() => setColor(p.value)}
                sx={{
                  color: "#000",
                  borderColor: p.color,
                  bgcolor: color === p.value ? p.color : "transparent",
                  "&:hover": {
                    bgcolor: p.color,
                    color: "#000",
                  },
                }}
              >
                {p.label}
              </Button>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(subtaskOpenFor)}
        onClose={() => setSubtaskOpenFor(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create subtask</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Title"
            value={subTitle}
            onChange={(e) => setSubTitle(e.target.value)}
            sx={{ mt: 1 }}
          />
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Description"
            value={subDesc}
            onChange={(e) => setSubDesc(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubtaskOpenFor(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!subTitle.trim()) return;

              const res = await fetch("http://localhost:5278/api/subtasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  taskId: subtaskOpenFor,
                  title: subTitle,
                  description: subDesc,
                  userId: user.userId,
                }),
              });

              const data = await res.json();

              setTasks((prev) =>
                prev.map((t) =>
                  t.id === subtaskOpenFor
                    ? { ...t, subtasks: [...t.subtasks, data] }
                    : t,
                ),
              );

              setSubTitle("");
              setSubDesc("");
              setSubtaskOpenFor(null);
            }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
