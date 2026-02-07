import { Typography } from "@mui/material";
import { useParams } from "react-router-dom";

export default function ProjectHome() {
  const { slug } = useParams();

  return (
    <>
      <Typography variant="h4" fontWeight={700}>
        {slug.replace(/-/g, " ")}
      </Typography>

      <Typography color="text.secondary" mt={1}>
        This is your project workspace.
      </Typography>
    </>
  );
}
