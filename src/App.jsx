import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import AddResumePage from "./pages/AddResumePage";
import EditResumePage from "./pages/EditResumePage";
import ResumeViewPage from "./pages/ResumeViewPage";
import AIAnalyzePage from "./pages/AIAnalyzePage";
import ProgressAnalyticsPage from "./pages/ProgressAnalyticsPage";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resumes/new"
        element={
          <ProtectedRoute>
            <AddResumePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resumes/:resumeId"
        element={
          <ProtectedRoute>
            <ResumeViewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resumes/:resumeId/edit"
        element={
          <ProtectedRoute>
            <EditResumePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-analyze"
        element={
          <ProtectedRoute>
            <AIAnalyzePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/progress-analytics"
        element={
          <ProtectedRoute>
            <ProgressAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
