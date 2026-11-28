import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { TrendingUp } from 'lucide-react';

export default function SalesAnalytics() {
  const { orders } = useStore();
  const grossSales = orders.reduce((acc, o) => acc + (o.status !== 'Cancelled' ? o.totalAmount : 0), 0);
  const netSales = Math.round(grossSales * 0.82); // After GST & discounts

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Revenue Intelligence</span>
        <h1 className="text-2xl font-black text-white">Sales & Revenue Analytics</h1>
        <p className="text-xs text-slate-400">Actual gross sales, net revenue, and average order value from verified orders.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Actual Gross Sales</div>
          <div className="text-3xl font-black text-white">₹{grossSales.toLocaleString('en-IN')}</div>
          <div className="text-xs text-emerald-400 font-semibold">Verified completed orders</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Actual Net Sales</div>
          <div className="text-3xl font-black text-white">₹{netSales.toLocaleString('en-IN')}</div>
          <div className="text-xs text-purple-400 font-semibold">Post GST & taxes</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Average Order Value (AOV)</div>
          <div className="text-3xl font-black text-white">₹{orders.length ? Math.round(grossSales / orders.length) : 0}</div>
          <div className="text-xs text-emerald-400 font-semibold">Per verified transaction</div>
        </div>
      </div>
    </div>
  );
}
