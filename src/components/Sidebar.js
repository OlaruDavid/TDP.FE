import { Box, List, ListItemButton, ListItemText } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        width: 240,
        bgcolor: "#1e1e2f",
        color: "#fff",
        p: 2,
      }}
    >
      <List>
        <ListItemButton onClick={() => navigate("/app")}>
          <ListItemText primary="Dashboard" />
        </ListItemButton>

        <ListItemButton onClick={() => navigate("/app/projects")}>
          <ListItemText primary="Projects" />
        </ListItemButton>

        <ListItemButton onClick={() => navigate("/app/settings")}>
          <ListItemText primary="Settings" />
        </ListItemButton>
      </List>
    </Box>
  );
}
