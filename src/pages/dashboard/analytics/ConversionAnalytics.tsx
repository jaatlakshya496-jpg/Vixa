import React from 'react';
import { useStore } from '../../../context/StoreContext';

export default function ConversionAnalytics() {
  const { orders, customers } = useStore();
  const paidOrders = orders.filter(o => o.status !== 'Cancelled' && o.paymentStatus !== 'Pending').length;
  const conversionRate = customers.length ? ((orders.length / customers.length) * 100).toFixed(1) : '0.0';
  const checkoutSuccessRate = orders.length > 0 ? `${((paidOrders / orders.length) * 100).toFixed(1)}%` : '0.0%';

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Funnel Performance</span>
        <h1 className="text-2xl font-black text-white">Conversion Analytics</h1>
        <p className="text-xs text-slate-400">Store conversion rate, visitor-to-buyer funnel, and verified checkout success rates.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Overall Store Conversion Rate</div>
          <div className="text-3xl font-black text-white">{conversionRate}%</div>
          <div className="text-xs text-emerald-400 font-semibold">
            {orders.length > 0 ? 'Verified transactions recorded' : 'Awaiting completed purchases'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Checkout Success Rate</div>
          <div className="text-3xl font-black text-white">{checkoutSuccessRate}</div>
          <div className="text-xs text-purple-400 font-semibold">
            {orders.length > 0 ? 'Verified payment completions' : 'Awaiting store orders'}
          </div>
        </div>
      </div>
    </div>
  );
}
