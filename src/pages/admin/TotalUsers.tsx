import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function TotalUsers() {
  const { authFetch } = useAuth();
  const [search, setSearch] = useState('');
  const [usersList, setUsersList] = useState<
    Array<{ id: string; name: string; email: string; role: string; status: string; joined: string }>
  >([]);

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: AdminOverviewPayload | null) => {
        if (!data) return;
        const combined = [
          ...(data.users || []),
          ...(data.customers || []).map((c) => ({
            id: c.id,
            name: c.name,
            email: c.email,
            role: `Customer (${c.city})`,
            status: c.tier || 'Active',
            joined: c.createdAt,
          })),
        ];
        setUsersList(combined);
      })
      .catch(() => {});
  }, [authFetch]);

  const filtered = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Directory</span>
          <h1 className="text-2xl font-black text-white">Total Users & Customer Profiles</h1>
          <p className="text-xs text-slate-400">Live directory of authenticated users and customer profiles across your storefronts.</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/20 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Total Directory: <span className="text-white font-bold">{filtered.length} records</span>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">No user or customer profiles recorded yet.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Role / City</th>
                <th className="py-3 px-4">Tier / Status</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{u.name}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-indigo-300">{u.email}</td>
                  <td className="py-3.5 px-4 text-xs">{u.role}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-400">
                    {new Date(u.joined).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
