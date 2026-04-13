'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { ROUTES } from '@/lib/constants';
import type { UserRole } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireProfile?: boolean;
}

export default function AuthGuard({
  children,
  allowedRoles,
  requireProfile = true,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { firebaseUser, profile, loading, initialized } = useAuthStore();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!initialized || loading) return;

    // Not logged in - redirect to login
    if (!firebaseUser) {
      router.replace(`${ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // Logged in but no profile - redirect to role selection
    if (requireProfile && !profile) {
      router.replace(ROUTES.ROLE_SELECTION);
      return;
    }

    // Check role-based access
    if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
      // Redirect to appropriate dashboard based on actual role
      const dashboardRoutes: Record<UserRole, string> = {
        student: ROUTES.STUDENT_DASHBOARD,
        company: ROUTES.COMPANY_DASHBOARD,
        faculty: ROUTES.FACULTY_DASHBOARD,
      };
      router.replace(dashboardRoutes[profile.role]);
      return;
    }

    setIsAuthorized(true);
  }, [firebaseUser, profile, loading, initialized, router, pathname, allowedRoles, requireProfile]);

  // Show loading state while checking auth
  if (!initialized || loading || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-on-surface-variant font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
