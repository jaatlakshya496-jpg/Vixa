import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { ShoppingCart } from 'lucide-react';

export default function OrderAnalytics() {
  const { orders } = useStore();
  const delivered = orders.filter(o => o.status === 'Delivered').length;
  const processing = orders.filter(o => o.status === 'Processing').length;
  const cancelled = orders.filter(o => o.status === 'Cancelled').length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Fulfillment Metrics</span>
        <h1 className="text-2xl font-black text-white">Order Analytics</h1>
        <p className="text-xs text-slate-400">Order status breakdown, fulfillment rates, and delivery performance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Delivered Orders</div>
          <div className="text-3xl font-black text-white">{delivered}</div>
          <div className="text-xs text-emerald-400 font-semibold">Successfully completed</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Processing / Shipped</div>
          <div className="text-3xl font-black text-white">{processing}</div>
          <div className="text-xs text-purple-400 font-semibold">In fulfillment pipeline</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Cancelled Orders</div>
          <div className="text-3xl font-black text-white">{cancelled}</div>
          <div className="text-xs text-red-400 font-semibold">Returned or cancelled</div>
        </div>
      </div>
    </div>
  );
}
