import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import OverviewPage from "./pages/OverviewPage";
import AssessPage from "./pages/AssessPage";
import StatisticsPage from "./pages/StatisticsPage";
import AiSummaryPage from "./pages/AiSummaryPage";
import ManageFacultyPage from "./pages/ManageFacultyPage";
import ManageStudentsPage from "./pages/ManageStudentsPage";
import CertificatePage from "./pages/CertificatePage";
import JobReadinessPage from "./pages/JobReadinessPage";
import { useAuth } from "./context/AuthContext";
import { getDefaultPath } from "./data/appConfig";

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDefaultPath(user?.role, user)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardRedirect />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="ai-summary" element={<AiSummaryPage />} />

          <Route element={<ProtectedRoute roles={["faculty", "hod"]} />}>
            <Route path="assess" element={<AssessPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={["hod"]} />}>
            <Route path="manage-faculty" element={<ManageFacultyPage />} />
            <Route path="manage-students" element={<ManageStudentsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={["student"]} />}>
            <Route path="certificate" element={<CertificatePage />} />
            <Route path="job-readiness" element={<JobReadinessPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
