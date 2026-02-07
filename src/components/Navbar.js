import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import FolderIcon from "@mui/icons-material/Folder";
import SearchIcon from "@mui/icons-material/Search";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import HomeIcon from "@mui/icons-material/Home";

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpenMenu = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    handleCloseMenu();
    navigate("/login");
  };

  return (
    <Box
      sx={{
        height: 64,
        width: "100%",
        px: 2,
        display: "flex",
        alignItems: "center",
        borderBottom: "1px solid #e0e0e0",
        bgcolor: "background.default",
        transition: "background-color 1s ease, color 1s ease",
        gap: 2,
      }}
    >
      {/* Logo */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <DashboardIcon color="primary" />
        <Typography fontWeight={800}>TDP</Typography>
      </Box>

      {/* Nav buttons */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Button startIcon={<HomeIcon />} onClick={() => navigate("/app")}>
          Dashboard
        </Button>

        <Button
          startIcon={<FolderIcon />}
          onClick={() => navigate("/app/projects")}
        >
          Projects
        </Button>
      </Box>

      {/* Spacer */}
      <Box sx={{ flexGrow: 1 }} />

      {/* User */}
      <IconButton onClick={handleOpenMenu} sx={{ ml: "10px" }}>
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: "primary.main",
          }}
        >
          U
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleCloseMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: { mt: 1.5, minWidth: 220, borderRadius: 2 },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography fontWeight={600}>
            {user ? `${user.firstName} ${user.lastName}` : "—"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>

        <Divider />

        <MenuItem
          sx={{ color: "green" }}
          onClick={() => navigate("/app/profile")}
        >
          Profile
        </MenuItem>

        <MenuItem sx={{ color: "error.main" }} onClick={handleLogout}>
          Sign out
        </MenuItem>
      </Menu>
    </Box>
  );
}
