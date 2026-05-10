import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireAuth({ children }) {
  const { isAuthenticated, token, family } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    if (token && family) {
      return <Navigate to="/choose-person" replace state={{ from: location }} />;
    }
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
