import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UploadCloud,
  ListFilter,
  Building2,
  Send,
  FileCode2,
  Workflow,
  MailCheck,
  Inbox,
  Kanban,
  BarChart3,
  Settings,
  LogOut,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import aspireLogo from '../assets/Aspirelogo.jpg';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leads', label: 'Lead Management', icon: Users },
  { to: '/import', label: 'Import Leads', icon: UploadCloud },
  { to: '/lists', label: 'Lead Lists', icon: ListFilter },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/campaigns', label: 'Campaigns', icon: Send },
  { to: '/templates', label: 'Email Templates', icon: FileCode2 },
  { to: '/automation', label: 'Automation', icon: Workflow },
  { to: '/logs', label: 'Email Logs', icon: MailCheck },
  { to: '/inbox', label: 'Inbox / Replies', icon: Inbox },
  { to: '/pipeline', label: 'Sales Pipeline', icon: Kanban },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800">
          <img
            src={aspireLogo}
            alt="Aspire Mediatech Solutions"
            className="w-10 h-10 rounded-full object-cover bg-white p-0.5 shrink-0"
          />
          <div>
            <div className="text-sm font-bold text-white leading-tight">Aspire LeadFlow</div>
            <div className="text-[11px] text-slate-400">International B2B CRM</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <div className="px-3 py-2 rounded-lg bg-slate-800/70 mb-2">
            <div className="text-xs font-semibold text-white truncate">{user?.name || 'Admin'}</div>
            <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-xs text-slate-500 hidden sm:block">
            Aspire Mediatech Solution • International B2B Lead & Bulk Email Automation
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 uppercase">
              {user?.role || 'admin'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
