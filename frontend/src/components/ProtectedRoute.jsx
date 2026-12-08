import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role }) {
  const { token, role: currentRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  const isAllowed = !role || role === currentRole || (role === 'agent' && currentRole === 'admin');
  if (!isAllowed) {
    const home = currentRole === 'agent' || currentRole === 'admin' ? '/agent' : currentRole === 'customer' ? '/my-parcels' : '/';
    return <Navigate to={home} replace />;
  }
  return <Outlet />;
}
