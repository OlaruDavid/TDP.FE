import { useEffect, useState } from "react";
import { Box, Typography, TextField, Stack, Button } from "@mui/material";

import { useProject } from "../../components/ProjectContext";

import { useParams } from "react-router-dom";

const priorities = [
  { label: "Do later", value: "green", color: "#4caf50" },
  { label: "Do it", value: "yellow", color: "#ffeb3b" },
  { label: "URGENT", value: "red", color: "#f44336" },
];

export default function ProjectChangeTask() {
  const cancelMembers = useProject();

  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [subtasks, setSubtasks] = useState([]);

  const [tasks, setTasks] = useState([]);
  const [selected, setSelected] = useState(null);

  const [name, setName] = useState("");
  const [color, setColor] = useState("");

  const [editingSub, setEditingSub] = useState(null);
  const [subTitle, setSubTitle] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [subColumn, setSubColumn] = useState("todo");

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
      const data = await tRes.json();
      setTasks(data);
    };

    load();
  }, [slug]);

  useEffect(() => {
    if (!selected) return;
    setName(selected.name);
    setColor(selected.color || "");
  }, [selected]);

  const handleSave = async () => {
    if (!selected) return;
    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch(`http://localhost:5278/api/tasks/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color, userId: user.userId }),
    });

    if (!res.ok) {
      alert("Nu ai permisiune să modifici task-ul");
      return; // 🔥 NU mai faci setState
    }

    const updated = { ...selected, name, color };

    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelected(updated);
  };

  useEffect(() => {
    const loadSubs = async () => {
      if (!selected) {
        setSubtasks([]);
        return;
      }

      const res = await fetch(
        `http://localhost:5278/api/tasks/${selected.id}/subtasks`,
      );
      const data = await res.json();
      setSubtasks(data);
    };

    loadSubs();
  }, [selected]);

  return (
    <Box sx={{ display: "flex", height: "100%" }}>
      {/* Lista task-uri */}
      <Box sx={{ width: 260, pr: 2, borderRight: "1px solid #ddd" }}>
        <Typography fontWeight={700} mb={2}>
          Tasks
        </Typography>

        <Stack spacing={1}>
          {tasks.map((t) => (
            <Box
              key={t.id}
              onClick={() => {
                setSelected(t);
                setEditingSub(null);
              }}
              sx={{
                p: 1.5,
                borderRadius: 1,
                cursor: "pointer",
                bgcolor:
                  selected?.id === t.id ? "action.selected" : "transparent",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: t.color || "grey",
                  }}
                />
                <Typography fontSize={14}>{t.name}</Typography>
              </Stack>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* Editor */}
      <Box sx={{ flexGrow: 1, pl: 3 }}>
        {!selected && (
          <Typography color="text.secondary">Select a task to edit.</Typography>
        )}

        {selected && (
          <Box>
            <Typography variant="h5" mb={2}>
              Edit Task
            </Typography>

            <TextField
              fullWidth
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Stack direction="row" spacing={1} mt={2}>
              {priorities.map((p) => (
                <Button
                  key={p.value}
                  variant={color === p.value ? "contained" : "outlined"}
                  onClick={() => setColor(p.value)}
                  sx={{
                    color: "#707070",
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
            {cancelMembers.role === "owner" && (
              <Button variant="contained" sx={{ mt: 3 }} onClick={handleSave}>
                Save
              </Button>
            )}
          </Box>
        )}
        {selected && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" mb={1}>
              Subtasks
            </Typography>

            {subtasks.length === 0 && (
              <Typography color="text.secondary">No subtasks yet.</Typography>
            )}

            <Stack spacing={1}>
              {subtasks.map((s) => (
                <Box
                  key={s.id}
                  onClick={() => {
                    if (editingSub?.id === s.id) {
                      setEditingSub(null);
                      return;
                    }
                    setEditingSub(s);
                    setSubTitle(s.title);
                    setSubDesc(s.description || "");
                    setSubColumn(s.column || "todo");
                  }}
                  sx={{
                    p: 1.5,
                    border: "1px solid #ddd",
                    borderRadius: 1,
                    cursor: "pointer",
                    bgcolor:
                      editingSub?.id === s.id ? "#535455" : "transparent",
                  }}
                >
                  <Typography fontWeight={500}>{s.title}</Typography>
                  {s.description && (
                    <Typography variant="body2" color="text.secondary">
                      {s.description}
                    </Typography>
                  )}
                </Box>
              ))}
            </Stack>

            {editingSub && (
              <Box
                sx={{
                  mt: 3,
                  p: 2,
                  border: "1px solid #ddd",
                  borderRadius: 2,
                }}
              >
                <Typography fontWeight={700} mb={2}>
                  Edit Subtask
                </Typography>

                <TextField
                  fullWidth
                  label="Title"
                  value={subTitle}
                  onChange={(e) => setSubTitle(e.target.value)}
                />

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Description"
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                  sx={{ mt: 2 }}
                />

                <Stack direction="row" spacing={1} mt={2}>
                  {["todo", "progress", "done"].map((c) => (
                    <Button
                      key={c}
                      variant={subColumn === c ? "contained" : "outlined"}
                      onClick={() => setSubColumn(c)}
                    >
                      {c}
                    </Button>
                  ))}
                </Stack>

                {cancelMembers.role === "owner" && (
                  <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={async () => {
                      const user = JSON.parse(localStorage.getItem("user"));
                      const res = await fetch(
                        `http://localhost:5278/api/subtasks/${editingSub.id}`,
                        {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            title: subTitle,
                            description: subDesc,
                            column: subColumn,
                            userId: user.userId,
                          }),
                        },
                      );

                      if (!res.ok) {
                        alert("Nu ai permisiune să modifici subtask-ul");
                        return; // 🔥 oprești update-ul UI
                      }

                      setSubtasks((prev) =>
                        prev.map((s) =>
                          s.id === editingSub.id
                            ? {
                                ...s,
                                title: subTitle,
                                description: subDesc,
                                column: subColumn,
                              }
                            : s,
                        ),
                      );

                      setEditingSub(null);
                    }}
                  >
                    Save Subtask
                  </Button>
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
