import { Box, Paper, Typography } from "@mui/material";

export default function AuthLayout({ title, children }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f4f5f7",
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: 400,
          p: 4,
          borderRadius: 2,
        }}
      >
        <Typography variant="h5" fontWeight={700} mb={3}>
          {title}
        </Typography>
        {children}
      </Paper>
    </Box>
  );
}
