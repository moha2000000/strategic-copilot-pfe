import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import PortfolioDashboard from "./pages/PortfolioDashboard";
import ProjectsListPage from "./pages/ProjectsListPage";
import ProjectDashboard from "./pages/ProjectDashboard";
import TalentsPage from "./pages/TalentsPage";
import DecisionLogPage from "./pages/DecisionLogPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<PortfolioDashboard />} />
          <Route path="projects" element={<ProjectsListPage />} />
          <Route path="projects/:id" element={<ProjectDashboard />} />
          <Route path="talents" element={<TalentsPage />} />
          <Route path="decision-log" element={<DecisionLogPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
