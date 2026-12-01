import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck, Users, Building2, CreditCard, TrendingUp,
  UserCog, CheckCircle2, Headphones, BarChart4, Sliders,
  FileText, LogOut, Bell, Menu, X, Store, ArrowLeft, Lock, ShieldAlert,
  Palette, Mail, Eye, EyeOff, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isOwnerEmail } from '../lib/owner';
import WorkspaceProfileMenu from '../components/WorkspaceProfileMenu';

export default function AdminLayout() {
  const { user, loading: authLoading, authError, signInWithGoogle, signInWithEmail, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [signingIn, setSigningIn] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const adminNavItems = [
    { label: 'Admin Overview', path: '/admin', icon: ShieldCheck },
    { label: 'Website Content', path: '/admin/content', icon: Palette },
    { label: 'Total Users', path: '/admin/users', icon: Users },
    { label: 'Business Accounts', path: '/admin/businesses', icon: Building2 },
    { label: 'Subscription Mgmt', path: '/admin/subscriptions', icon: CreditCard },
    { label: 'Revenue Analytics', path: '/admin/revenue', icon: TrendingUp },
    { label: 'User Management', path: '/admin/user-management', icon: UserCog },
    { label: 'Business Verification', path: '/admin/verification', icon: CheckCircle2 },
    { label: 'Support Tickets', path: '/admin/support', icon: Headphones },
    { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart4 },
    { label: 'Platform Settings', path: '/admin/settings', icon: Sliders },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: FileText },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    setLoginError(null);

    if (!email.trim().includes('@') || !password) {
      setLoginError('Enter the owner email and its correct password.');
      return;
    }
    if (!isOwnerEmail(email)) {
      setLoginError('This email is not the verified platform owner.');
      return;
    }

    setSigningIn(true);
    const result = await signInWithEmail(email, password);
    setSigningIn(false);

    if (!result.ok) {
      setLoginError(result.error || 'The owner email or password is incorrect.');
      return;
    }

    if (!isOwnerEmail(user?.email || email)) {
      await logout();
      setLoginError('Only the platform owner can open this control center.');
      return;
    }

    navigate('/admin', { replace: true });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#03060b] text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Verifying platform owner authorization...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#03060b] text-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/30 shadow-2xl space-y-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <div className="w-full h-full bg-[#03060b] rounded-[14px] flex items-center justify-center">
              <Lock className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Owner Control Center</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              This Super Admin portal is strictly private and accessible only to the verified platform owner.
            </p>
          </div>
          {authError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
          >
            Sign In as Platform Owner
          </button>
          <div className="pt-2">
            <Link to="/" className="text-xs text-slate-400 hover:text-indigo-400">
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isOwnerEmail(user.email)) {
    return (
      <div className="min-h-screen bg-[#03060b] text-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/90 border border-red-500/30 shadow-2xl space-y-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7 text-red-400" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Owner Access Only</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Signed in as <span className="text-slate-200 font-mono">{user.email}</span>. Super Admin monitoring is restricted exclusively to the platform owner.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/dashboard"
              className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold text-center"
            >
              Business Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 py-3 px-4 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#03060b] text-slate-100 flex font-sans selection:bg-indigo-500 selection:text-white">
      {/* Super Admin Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#020408] border-r border-indigo-500/20 flex flex-col transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo area */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-indigo-500/20">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <div className="w-full h-full bg-[#03060b] rounded-[10px] flex items-center justify-center">
                <span className="text-lg font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">A</span>
              </div>
            </div>
            <div>
              <div className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
                VYAPAARX <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono">ADMIN</span>
              </div>
              <div className="text-[10px] text-indigo-400 uppercase tracking-widest font-medium">Owner Only</div>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1 custom-scrollbar">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-indigo-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Footer actions in sidebar */}
        <div className="p-4 border-t border-indigo-500/20 space-y-2">
          <Link to="/dashboard" className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors">
            <Store className="w-3.5 h-3.5 text-indigo-400" /> Business Dashboard
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/20 transition-colors">
            <LogOut className="w-3.5 h-3.5" /> Admin Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-40 bg-[#03060b]/90 backdrop-blur-md border-b border-indigo-500/20 h-20 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="font-semibold text-white">Super Admin Portal</span>
              <span>/</span>
              <span className="text-indigo-400 capitalize">{location.pathname.split('/').pop() || 'overview'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white transition-colors">
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" /> Public Site
            </Link>

            <button
              type="button"
              onClick={() => navigate('/admin/support')}
              title="View Owner Notifications & Support Tickets"
              className="relative p-2.5 rounded-xl bg-slate-900 border border-indigo-500/20 text-slate-300 hover:text-white hover:border-indigo-500/50 transition-all"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500"></span>
            </button>

            <WorkspaceProfileMenu />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-grow p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
