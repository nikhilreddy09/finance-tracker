import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';

export const ProtectedRoute = ({ children }) => {
  const { user, setUser } = useAuthStore();
  const [checking, setChecking] = useState(!user);

  useEffect(() => {
    if (user) return;
    authApi.me()
      .then(({ user: u }) => setUser(u))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950">
        <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
};
