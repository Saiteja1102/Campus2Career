'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logOut } from '@/lib/firebase';
import type { UserRole } from '@/types';

interface SidebarItem {
  icon: string;
  label: string;
  href: string;
}

const studentNav: SidebarItem[] = [
  { icon: 'grid_view', label: 'Home', href: '/dashboard/student' },
  { icon: 'work', label: 'Internships', href: '/internships' },
  { icon: 'description', label: 'My Applications', href: '/dashboard/student/applications' },
  { icon: 'menu_book', label: 'Logbook', href: '/dashboard/student/logbook' },
  { icon: 'psychology', label: 'Skill Lab', href: '/dashboard/student/skill-lab' },
  { icon: 'auto_awesome', label: 'Resume AI', href: '/ai-resume-analyzer' },
  { icon: 'smart_toy', label: 'AI Assistant', href: '/ai-assistant' },
  { icon: 'groups', label: 'Mentorship', href: '/mentorship' },
  { icon: 'settings', label: 'Settings', href: '/settings' },
];

const companyNav: SidebarItem[] = [
  { icon: 'grid_view', label: 'Dashboard', href: '/dashboard/company' },
  { icon: 'add_circle', label: 'Post Internship', href: '/dashboard/company/post-internship' },
  { icon: 'work', label: 'Manage Listings', href: '/dashboard/company/manage' },
  { icon: 'groups', label: 'Applicants', href: '/dashboard/company/applicants' },
  { icon: 'handshake', label: 'Mentorship', href: '/dashboard/company/mentorship' },
  { icon: 'analytics', label: 'Analytics', href: '/dashboard/company/analytics' },
  { icon: 'settings', label: 'Settings', href: '/settings' },
];

const facultyNav: SidebarItem[] = [
  { icon: 'grid_view', label: 'Dashboard', href: '/dashboard/faculty' },
  { icon: 'school', label: 'Students', href: '/dashboard/faculty/students' },
  { icon: 'assignment', label: 'Assignments', href: '/dashboard/faculty/assignments' },
  { icon: 'add_task', label: 'Assign Tasks', href: '/dashboard/faculty/assign-tasks' },
  { icon: 'fact_check', label: 'Approvals', href: '/dashboard/faculty/approvals' },
  { icon: 'record_voice_over', label: 'Mentorship', href: '/dashboard/faculty/mentorship' },
  { icon: 'analytics', label: 'Analytics', href: '/dashboard/faculty/analytics' },
  { icon: 'settings', label: 'Settings', href: '/settings' },
];

const roleConfig: Record<UserRole, { nav: SidebarItem[]; title: string; icon: string }> = {
  student: { nav: studentNav, title: 'Student Portal', icon: 'school' },
  company: { nav: companyNav, title: 'Company Portal', icon: 'business' },
  faculty: { nav: facultyNav, title: 'Faculty Portal', icon: 'account_balance' },
};

interface DashboardSidebarProps {
  role?: UserRole;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function DashboardSidebar({ role = 'student', isOpen, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const config = roleConfig[role];

  const handleSignOut = async () => {
    await logOut();
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`h-screen w-64 fixed left-0 top-0 bg-slate-50 flex flex-col p-4 gap-2 z-50 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-4 py-6 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                {config.icon}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-teal-900 leading-none">{config.title}</h1>
              <p className="text-xs text-slate-500 font-medium mt-1">Campus2Career</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {config.nav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard/student' && item.href !== '/dashboard/company' && item.href !== '/dashboard/faculty' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 transition-transform duration-300 rounded-xl ${
                  isActive
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-500 hover:bg-white/80 hover:translate-x-1'
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-200/50 space-y-1">
          {role === 'student' && (
            <div className="p-4 bg-teal-50 rounded-2xl mb-4 hidden md:block">
              <p className="text-xs font-bold text-teal-800 uppercase tracking-wider mb-1">PRO PLAN</p>
              <p className="text-[11px] text-teal-600 mb-3">
                Get unlimited AI resume reviews and priority matches.
              </p>
              <Link href="/pricing" className="w-full py-2 bg-primary text-white text-xs font-bold rounded-full hover:shadow-lg transition-shadow block text-center">
                Upgrade to Pro
              </Link>
            </div>
          )}
          <Link
            href="/help"
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-2 text-slate-500 text-sm font-medium hover:text-teal-600 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">help</span>
            <span>Help Center</span>
          </Link>
          <button onClick={handleSignOut} className="flex items-center gap-3 px-4 py-2 text-slate-500 text-sm font-medium hover:text-error transition-colors w-full">
            <span className="material-symbols-outlined text-lg">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
