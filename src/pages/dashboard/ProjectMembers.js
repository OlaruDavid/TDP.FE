import { useEffect, useState } from "react";
import { useProject } from "../../components/ProjectContext";
import {
  Box,
  Typography,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { useParams } from "react-router-dom";

export default function ProjectMembers() {
  const { slug } = useParams();

  const cancelMembers = useProject();

  const [members, setMembers] = useState([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const load = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      // ia proiectul după slug
      const pRes = await fetch(
        `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
      );
      const p = await pRes.json();

      // apoi ia membrii cu GUID-ul proiectului
      const res = await fetch(
        `http://localhost:5278/api/projects/${p.id}/members`,
      );
      const data = await res.json();

      setMembers(data);
    };

    load();
  }, [slug]);

  const handleAdd = async () => {
    const user = JSON.parse(localStorage.getItem("user"));

    const pRes = await fetch(
      `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
    );
    const p = await pRes.json();

    const res = await fetch(
      `http://localhost:5278/api/projects/${p.id}/members`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Id": user.userId,
        },
        body: JSON.stringify({ email, role: "member" }),
      },
    );

    if (!res.ok) {
      alert("Nu ai permisiune sau userul nu există");
      return;
    }

    const r = await fetch(`http://localhost:5278/api/projects/${p.id}/members`);
    const data = await r.json();
    setMembers(data);

    setEmail("");
    setOpen(false);
  };

  const handleDelete = async (memberId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const res = await fetch(`http://localhost:5278/api/projects/${memberId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.userId,
      }),
    });

    if (!res.ok) {
      alert("Nu ai permisiune");
      return;
    }

    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4">Members</Typography>
        {cancelMembers.role === "owner" && (
          <Button variant="contained" onClick={() => setOpen(true)}>
            Add member
          </Button>
        )}
      </Stack>

      {members.length === 0 && (
        <Typography color="text.secondary">It’s just you here.</Typography>
      )}

      <Stack spacing={1}>
        {members.map((m) => (
          <Box
            key={m.id}
            sx={{
              p: 1.5,
              border: "1px solid #ddd",
              borderRadius: 1,
            }}
          >
            <Typography fontWeight={600}>
              {m.firstName} {m.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {m.email} — {m.role}
            </Typography>
            {cancelMembers.role === "owner" && m.role !== "owner" && (
              <Button color="error" onClick={() => handleDelete(m.id)}>
                Remove member ❌
              </Button>
            )}
          </Box>
        ))}
      </Stack>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Add member</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="User email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            sx={{ mt: 1 }}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
