import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Store, Package, Layers, ShoppingCart, Users, 
  BarChart3, Sparkles, Megaphone, CreditCard, Settings, LogOut, 
  Bell, Search, ChevronDown, ChevronUp, Menu, X, ShieldAlert, 
  TrendingUp, Globe, PieChart, Repeat, FileSpreadsheet, Lock, Mail 
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import WorkspaceProfileMenu from '../components/WorkspaceProfileMenu';

export default function DashboardLayout() {
  const { activeStore, products, orders, customers, events } = useStore();
  const { user, loading: authLoading, authError, signInWithGoogle, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analyticsDropdown, setAnalyticsDropdown] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ label: string; sub: string; path: string }> = [];
    for (const p of products) {
      if (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) {
        results.push({ label: p.name, sub: `Product • ₹${p.price}`, path: '/dashboard/products' });
      }
    }
    for (const o of orders) {
      if (o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)) {
        results.push({ label: o.orderNumber, sub: `Order • ${o.customerName}`, path: '/dashboard/orders' });
      }
    }
    for (const c of customers) {
      if (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)) {
        results.push({ label: c.name, sub: `Customer • ${c.email}`, path: '/dashboard/customers' });
      }
    }
    return results.slice(0, 6);
  }, [searchQuery, products, orders, customers]);

  const notifications = React.useMemo(() => {
    const alerts: Array<{ id: string; text: string; path: string }> = [];
    for (const p of products) {
      if (p.stock <= 10) {
        alerts.push({ id: `low-${p.id}`, text: `Low stock: ${p.name} (${p.stock} left)`, path: '/dashboard/inventory' });
      }
    }
    for (const e of events.slice(0, 4)) {
      alerts.push({
        id: e.id,
        text: `${e.eventType.replace(/_/g, ' ')}${e.actorName ? ` — ${e.actorName}` : ''}`,
        path: '/dashboard',
      });
    }
    return alerts.slice(0, 6);
  }, [products, events]);

  const storeName = activeStore?.businessName || 'VYAPAARX Merchant Store';
  const storeInitials = storeName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('') || 'VX';

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Online Store', path: '/dashboard/store', icon: Store },
    { label: 'Products', path: '/dashboard/products', icon: Package },
    { label: 'Inventory', path: '/dashboard/inventory', icon: Layers },
    { label: 'Orders', path: '/dashboard/orders', icon: ShoppingCart },
    { label: 'Customers / CRM', path: '/dashboard/customers', icon: Users },
  ];

  const analyticsSubItems = [
    { label: 'Analytics Overview', path: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Customer Analytics', path: '/dashboard/analytics/customer', icon: Users },
    { label: 'Customer Engagement', path: '/dashboard/analytics/engagement', icon: Sparkles },
    { label: 'Website Traffic', path: '/dashboard/analytics/traffic', icon: Globe },
    { label: 'Product Performance', path: '/dashboard/analytics/products', icon: Package },
    { label: 'Sales Analytics', path: '/dashboard/analytics/sales', icon: TrendingUp },
    { label: 'Order Analytics', path: '/dashboard/analytics/orders', icon: ShoppingCart },
    { label: 'Conversion Analytics', path: '/dashboard/analytics/conversion', icon: PieChart },
    { label: 'Customer Retention', path: '/dashboard/analytics/retention', icon: Repeat },
    { label: 'Marketing Performance', path: '/dashboard/analytics/marketing', icon: Megaphone },
    { label: 'Reports & Export', path: '/dashboard/analytics/reports', icon: FileSpreadsheet },
  ];

  const bottomNavItems = [
    { label: 'Enquiries & Email', path: '/dashboard/enquiries', icon: Mail },
    { label: 'AI Assistant', path: '/dashboard/ai-assistant', icon: Sparkles },
    { label: 'Marketing Tools', path: '/dashboard/marketing', icon: Megaphone },
    { label: 'Billing & Sub', path: '/dashboard/billing', icon: CreditCard },
    { label: 'Store Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname === path || (path !== '/dashboard/analytics' && location.pathname.startsWith(path));
  };

  const isAnalyticsActive = location.pathname.startsWith('/dashboard/analytics');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-purple-600/30">
            <div className="w-full h-full bg-[#050B14] rounded-[14px] flex items-center justify-center">
              <Lock className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Merchant Sign-In Required</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sign in with your Google account to securely access your VYAPAARX business dashboard and store records.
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
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all"
          >
            Continue with Google
          </button>
          <div className="pt-2">
            <Link to="/" className="text-xs text-slate-400 hover:text-purple-400">
              &larr; Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050B14] text-slate-100 flex font-sans selection:bg-purple-500 selection:text-white">
      {/* Sidebar for Desktop */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#03070d] border-r border-slate-800/80 flex flex-col transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo area */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-[#050B14] rounded-[10px] flex items-center justify-center">
                <span className="text-lg font-black text-purple-400">V</span>
              </div>
            </div>
            <div>
              <div className="text-lg font-bold text-white tracking-tight">VYAPAARX</div>
              <div className="text-[10px] text-purple-400 uppercase tracking-widest font-medium">Business Hub</div>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Store switch badge */}
        <div className="mx-4 my-3 p-3 bg-slate-900/80 border border-purple-500/30 rounded-xl flex items-center gap-3 shadow-inner">
          <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 font-bold text-sm">
            {storeInitials}
          </div>
          <div className="overflow-hidden flex-grow">
            <div className="text-xs font-semibold text-white truncate">{storeName}</div>
            <div className="text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {activeStore?.status || 'Active'} Store
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Business Analytics Group */}
          <div className="pt-2">
            <button
              onClick={() => setAnalyticsDropdown(!analyticsDropdown)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isAnalyticsActive 
                  ? 'bg-purple-950/60 text-purple-300 border border-purple-500/40' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4 text-purple-400" />
                <span>Business Analytics</span>
              </div>
              {analyticsDropdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {analyticsDropdown && (
              <div className="pl-4 mt-1 space-y-1 border-l border-slate-800 ml-4">
                {analyticsSubItems.map((sub) => {
                  const SubIcon = sub.icon;
                  const subActive = location.pathname === sub.path;
                  return (
                    <Link
                      key={sub.path}
                      to={sub.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        subActive 
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 font-semibold' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                      }`}
                    >
                      <SubIcon className={`w-3.5 h-3.5 ${subActive ? 'text-white' : 'text-purple-400'}`} />
                      <span>{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all mt-1 ${
                  active 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Footer actions in sidebar */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <Link to="/" className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors">
            <Store className="w-3.5 h-3.5 text-purple-400" /> View Public Site
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/20 transition-colors">
            <LogOut className="w-3.5 h-3.5" /> Logout Session
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-72 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-40 bg-[#050B14]/90 backdrop-blur-md border-b border-slate-800/80 h-20 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative hidden sm:block w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, orders, customers..." 
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:border-purple-500 transition-all"
              />
              {searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400">No matching records found</div>
                  ) : (
                    searchResults.map((res, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          navigate(res.path);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-800 border-b border-slate-800/80 last:border-b-0 transition-colors"
                      >
                        <div className="text-xs font-semibold text-white truncate">{res.label}</div>
                        <div className="text-[11px] text-purple-300 truncate">{res.sub}</div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label="Toggle notifications"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-purple-500/40 transition-all"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500"></span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-3 space-y-2 z-50">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800">
                    <span className="text-xs font-bold text-white">Store Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[11px] text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3 text-center">No new notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate(n.path);
                        }}
                        className="w-full text-left p-2 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-xs text-slate-200 transition-colors"
                      >
                        {n.text}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <WorkspaceProfileMenu onBeforeOpen={() => setNotificationsOpen(false)} />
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
