import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthSession } from '../hooks/useAuthSession';

export function ProtectedRoute() {
  const { session, loading } = useAuthSession();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!session) {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  return <Outlet />;
}
