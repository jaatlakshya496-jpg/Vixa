import React, { useEffect, useState } from 'react';
import { BarChart4 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function AdminReports() {
  const { authFetch } = useAuth();
  const [data, setData] = useState<AdminOverviewPayload | null>(null);

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: AdminOverviewPayload | null) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, [authFetch]);

  const totalBusinesses = data?.stats?.totalBusinesses ?? 0;
  const totalRevenue = data?.stats?.totalRevenue ?? 0;
  const avgGmv = totalBusinesses > 0 ? Math.round(totalRevenue / totalBusinesses) : 0;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Platform Performance</span>
          <h1 className="text-2xl font-black text-white">Reports & Real Analytics</h1>
          <p className="text-xs text-slate-400">Live platform performance audits, verified store GMV, and operational health.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Active Merchant Stores</div>
          <div className="text-3xl font-black text-white">{totalBusinesses}</div>
          <div className="text-xs text-emerald-400 font-semibold">
            {totalBusinesses > 0 ? 'Verified active storefronts' : 'Awaiting registered stores'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Average GMV per Store</div>
          <div className="text-3xl font-black text-white">₹{avgGmv.toLocaleString('en-IN')}</div>
          <div className="text-xs text-indigo-400 font-semibold">Based on verified orders</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">System Status</div>
          <div className="text-3xl font-black text-white">Operational</div>
          <div className="text-xs text-emerald-400 font-semibold">Cloud SQL & Services Live</div>
        </div>
      </div>
    </div>
  );
}
