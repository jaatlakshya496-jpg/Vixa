import React from 'react';
import { useStore } from '../../../context/StoreContext';

export default function CustomerRetention() {
  const { customers } = useStore();
  const repeatCustomers = customers.filter(c => c.totalOrders > 1).length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Loyalty & Repeat Buyers</span>
        <h1 className="text-2xl font-black text-white">Customer Retention</h1>
        <p className="text-xs text-slate-400">Repeat purchase rates, customer lifetime value, and loyalty tiers.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Repeat Customers</div>
          <div className="text-3xl font-black text-white">{repeatCustomers}</div>
          <div className="text-xs text-emerald-400 font-semibold">Customers with 2+ orders</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Retention Rate</div>
          <div className="text-3xl font-black text-white">{customers.length ? Math.round((repeatCustomers / customers.length) * 100) : 0}%</div>
          <div className="text-xs text-purple-400 font-semibold">Healthy customer loyalty</div>
        </div>
      </div>
    </div>
  );
}
