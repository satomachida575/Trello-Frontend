import { Navigate } from 'react-router-dom';
import { usePermission } from '../../hooks/usePermission';

export default function RequireRole({ role, children }) {
  const { hasRole } = usePermission();
  return hasRole(role) ? children : <Navigate to="/" replace />;
}
