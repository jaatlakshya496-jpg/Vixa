import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function BusinessAccounts() {
  const { authFetch } = useAuth();
  const [businesses, setBusinesses] = useState<AdminOverviewPayload['businesses']>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: AdminOverviewPayload | null) => {
        if (data?.businesses) setBusinesses(data.businesses);
      })
      .catch(() => {});
  }, [authFetch]);

  const filtered = businesses.filter(
    (b) =>
      b.businessName.toLowerCase().includes(search.toLowerCase()) ||
      b.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Merchant Directory</span>
          <h1 className="text-2xl font-black text-white">Business Accounts</h1>
          <p className="text-xs text-slate-400">Live registered storefronts, customer counts, and verified revenue metrics.</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/20 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search business name, owner, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Total Businesses: <span className="text-white font-bold">{filtered.length}</span>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">No business accounts found.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Business Name</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Catalog & Customers</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Total Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{b.businessName}</td>
                  <td className="py-3.5 px-4 text-xs">
                    <div>{b.ownerName}</div>
                    <div className="text-[11px] font-mono text-slate-400">{b.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-indigo-300">
                    {b.productsCount} products • {b.customersCount} customers
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      b.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      b.status === 'Pending Verification' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{b.revenue.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
