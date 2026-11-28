import React, { useEffect, useState } from 'react';
import { TrendingUp, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function RevenueAnalytics() {
  const { authFetch } = useAuth();
  const [stats, setStats] = useState<AdminOverviewPayload['stats'] | null>(null);

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: AdminOverviewPayload | null) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, [authFetch]);

  const totalRev = stats?.totalRevenue ?? 0;
  const totalOrders = stats?.totalOrders ?? 0;
  const aov = totalOrders > 0 ? Math.round(totalRev / totalOrders) : 0;
  const arr = totalRev * 12;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Financial Performance</span>
          <h1 className="text-2xl font-black text-white">Revenue Analytics</h1>
          <p className="text-xs text-slate-400">Live verified platform revenue, annualized run rate, and average order value.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Verified Total Revenue</div>
          <div className="text-3xl font-black text-white">₹{totalRev.toLocaleString('en-IN')}</div>
          <div className="text-xs text-emerald-400 font-semibold">
            {totalRev > 0 ? 'Verified completed orders' : 'Awaiting real merchant sales'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Annualized Run Rate (ARR)</div>
          <div className="text-3xl font-black text-white">₹{arr.toLocaleString('en-IN')}</div>
          <div className="text-xs text-indigo-400 font-semibold">Projected 12-month volume</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Average Order Value (AOV)</div>
          <div className="text-3xl font-black text-white">₹{aov.toLocaleString('en-IN')}</div>
          <div className="text-xs text-purple-400 font-semibold">Per completed order</div>
        </div>
      </div>
    </div>
  );
}
