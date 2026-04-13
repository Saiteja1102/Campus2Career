'use client';

import AuthGuard from '@/components/providers/AuthGuard';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import DashboardTopBar from '@/components/layout/DashboardTopBar';
import { useAuthStore } from '@/store/auth-store';
import { useState } from 'react';

export default function CompanyDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, firebaseUser } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const userName = profile?.company_name || profile?.full_name || firebaseUser?.displayName || 'Company';
  const userSubtitle = profile?.industry || 'Industry';
  const userImage = profile?.logo_url || profile?.avatar_url || firebaseUser?.photoURL || undefined;

  return (
    <AuthGuard allowedRoles={['company']}>
      <div className="min-h-screen bg-surface">
        <DashboardSidebar
          role="company"
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <main className="lg:ml-64 min-h-screen">
          <DashboardTopBar
            userName={userName}
            userSubtitle={userSubtitle}
            userImage={userImage}
            onMenuClick={() => setIsSidebarOpen(true)}
          />
          <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">{children}</div>
        </main>
      </div>
    </AuthGuard>
  );
}
