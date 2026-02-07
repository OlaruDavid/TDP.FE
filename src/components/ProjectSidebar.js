import { Box, List, ListItemButton, ListItemText } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

export default function ProjectSidebar() {
  const navigate = useNavigate();
  const { slug } = useParams();

  return (
    <Box
      sx={{
        width: 240,
        bgcolor: "#1e1e2f",
        color: "#fff",
        p: 2,
        height: "100%",
      }}
    >
      <List>
        <ListItemButton onClick={() => navigate("/app/projects")}>
          <ListItemText primary="← Back to Projects" />
        </ListItemButton>

        <ListItemButton onClick={() => navigate(`/app/projects/${slug}`)}>
          <ListItemText primary="Home" />
        </ListItemButton>

        <ListItemButton onClick={() => navigate(`/app/projects/${slug}/board`)}>
          <ListItemText primary="Board" />
        </ListItemButton>

        <ListItemButton
          onClick={() => navigate(`/app/projects/${slug}/issues`)}
        >
          <ListItemText primary="Issues" />
        </ListItemButton>

        <ListItemButton
          onClick={() => navigate(`/app/projects/${slug}/change-task`)}
        >
          <ListItemText primary="Change Task" />
        </ListItemButton>

        <ListItemButton onClick={() => navigate(`/app/projects/${slug}/tasks`)}>
          <ListItemText primary="Tasks" />
        </ListItemButton>

        <ListItemButton
          onClick={() => navigate(`/app/projects/${slug}/members`)}
        >
          <ListItemText primary="Members" />
        </ListItemButton>
      </List>
    </Box>
  );
}
