import { Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import Home from "../pages/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import DashboardLayout from "../layouts/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import Projects from "../pages/dashboard/Projects";
import ProjectHome from "../pages/dashboard/ProjectHome";
import Settings from "../pages/dashboard/Settings";
import ProjectBoard from "../pages/dashboard/ProjectBoard";
import ProjectMembers from "../pages/dashboard/ProjectMembers";
import ProjectIssues from "../pages/dashboard/ProjectIssues";
import ProjectChangeTask from "../pages/dashboard/ProjectChangeTask";
import ProjectTasks from "../pages/dashboard/ProjectTasks";
import ProjectGuard from "../components/ProjectGuard";
import ProfilePage from "../pages/ProfilePage";
export default function Router() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login setUser={setUser} />} />
      <Route path="/register" element={<Register setUser={setUser} />} />

      {/* App intern */}
      <Route
        path="/app"
        element={<DashboardLayout user={user} setUser={setUser} />}
      >
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />

        {/* Project mode */}
        <Route path="projects/:slug" element={<ProjectGuard />}>
          <Route index element={<ProjectHome />} />
          <Route path="board" element={<ProjectBoard />} />
          <Route path="issues" element={<ProjectIssues />} />
          <Route path="change-task" element={<ProjectChangeTask />} />
          <Route path="tasks" element={<ProjectTasks />} />
          <Route path="members" element={<ProjectMembers />} />
        </Route>
        <Route path="/app/profile" element={<ProfilePage />} />

        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
