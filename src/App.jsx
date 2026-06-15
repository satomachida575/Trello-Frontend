import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import HomePage from './pages/home/HomePage';
import WorkspacePage from './pages/workspace/WorkspacePage';
import BoardPage from './pages/board/BoardPage';
import RequireRole from './components/auth/RequireRole';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminWorkspaces from './pages/admin/AdminWorkspaces';
import AdminAudit from './pages/admin/AdminAudit';
import AdminBilling from './pages/admin/AdminBilling';

function PrivateRoute({ children }) {
  const token = useAuthStore((s) => s.accessToken);
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/w/:workspaceId" element={<PrivateRoute><WorkspacePage /></PrivateRoute>} />
        <Route path="/b/:boardId" element={<PrivateRoute><BoardPage /></PrivateRoute>} />
        <Route
          path="/admin"
          element={<PrivateRoute><RequireRole role="ADMIN"><AdminLayout /></RequireRole></PrivateRoute>}
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="workspaces" element={<AdminWorkspaces />} />
          <Route path="audit" element={<AdminAudit />} />
          <Route path="billing" element={<AdminBilling />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
