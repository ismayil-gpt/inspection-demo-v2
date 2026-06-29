import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitPlan from './pages/SubmitPlan';
import SubmissionDetail from './pages/SubmissionDetail';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSubmissions from './pages/admin/AdminSubmissions';
import AdminSubmissionDetail from './pages/admin/AdminSubmissionDetail';
import AdminVisitLog from './pages/admin/AdminVisitLog';
import AdminAnalytics from './pages/admin/AdminAnalytics';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireOfficer({ children }) {
  const { user, userDoc, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (userDoc && userDoc.role !== 'officer') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/submit" element={<RequireAuth><SubmitPlan /></RequireAuth>} />
      <Route path="/submission/:id" element={<RequireAuth><SubmissionDetail /></RequireAuth>} />
      <Route path="/admin" element={<RequireOfficer><AdminDashboard /></RequireOfficer>} />
      <Route path="/admin/submissions" element={<RequireOfficer><AdminSubmissions /></RequireOfficer>} />
      <Route path="/admin/submission/:id" element={<RequireOfficer><AdminSubmissionDetail /></RequireOfficer>} />
      <Route path="/admin/visits" element={<RequireOfficer><AdminVisitLog /></RequireOfficer>} />
      <Route path="/admin/analytics" element={<RequireOfficer><AdminAnalytics /></RequireOfficer>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
