import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Globe, LogOut, ShieldAlert, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { isOwnerEmail } from '../lib/owner';

interface WorkspaceProfileMenuProps {
  compact?: boolean;
  onBeforeOpen?: () => void;
}

export default function WorkspaceProfileMenu({
  compact = false,
  onBeforeOpen,
}: WorkspaceProfileMenuProps) {
  const { user, logout } = useAuth();
  const { activeStore } = useStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  if (!user) return null;

  const canAccessSuperAdmin = isOwnerEmail(user.email);
  const displayName = activeStore?.ownerName || user.displayName || 'Account';
  const emailLabel = user.email || '';
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'LM';

  const inDashboard = location.pathname.startsWith('/dashboard');
  const inAdmin = location.pathname.startsWith('/admin');

  const handleGo = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          if (!open && onBeforeOpen) onBeforeOpen();
          setOpen((prev) => !prev);
        }}
        className={`flex items-center gap-2.5 rounded-xl border transition-all cursor-pointer ${
          compact
            ? 'px-2.5 py-1.5 bg-slate-900/90 border-slate-700 hover:border-purple-500/50'
            : 'pl-2 pr-3 py-1.5 bg-slate-900/70 border-slate-800 hover:border-purple-500/50'
        }`}
      >
        <div
          className={`${
            compact ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm'
          } rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-md shadow-purple-600/30 flex-shrink-0`}
        >
          {initials}
        </div>
        <div className="hidden sm:block text-left min-w-0 max-w-[170px]">
          <div className="text-xs font-semibold text-white truncate">{displayName}</div>
          <div className="text-[11px] text-purple-300 truncate">{emailLabel}</div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-purple-500/30 shadow-2xl p-3 space-y-2 z-50"
        >
          <div className="px-2.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800">
            <div className="text-xs font-bold text-white truncate">{displayName}</div>
            <div className="text-[11px] font-mono text-purple-300 truncate">{emailLabel}</div>
          </div>

          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-1">
            Switch Section
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleGo('/dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                inDashboard
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <Store className="w-4 h-4" /> Business Dashboard
              </span>
              {inDashboard && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20">Active</span>
              )}
            </button>

            {canAccessSuperAdmin && (
              <button
                type="button"
                role="menuitem"
                onClick={() => handleGo('/admin')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  inAdmin
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950 hover:bg-slate-800 text-indigo-200 border border-indigo-500/30'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-indigo-400" /> Super Admin
                </span>
                {inAdmin && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20">Active</span>
                )}
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleGo('/')}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[11px] font-medium flex items-center justify-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-purple-400" /> Public Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-[11px] font-medium flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
