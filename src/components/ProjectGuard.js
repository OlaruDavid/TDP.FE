import { useEffect, useState } from "react";
import { useNavigate, useParams, Outlet } from "react-router-dom";
import { ProjectContext } from "./ProjectContext";

export default function ProjectGuard() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const stored = localStorage.getItem("user");
      if (!stored) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(stored);

      try {
        const res = await fetch(
          `http://localhost:5278/api/projects/${slug}?userId=${user.userId}`,
        );

        if (!res.ok) {
          navigate("/app/projects");
          return;
        }

        const data = await res.json();
        setProject(data);
      } catch {
        navigate("/app/projects");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [slug]);

  if (loading) return null; // sau loader

  if (!project) return null;

  return (
    <ProjectContext.Provider value={project}>
      <Outlet />
    </ProjectContext.Provider>
  );
}
