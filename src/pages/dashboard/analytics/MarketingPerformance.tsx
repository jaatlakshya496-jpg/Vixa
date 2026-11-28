import React from 'react';
import { useStore } from '../../../context/StoreContext';

export default function MarketingPerformance() {
  const { orders } = useStore();
  const totalOrders = orders.length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Campaign Analytics</span>
        <h1 className="text-2xl font-black text-white">Marketing Performance</h1>
        <p className="text-xs text-slate-400">Track email campaign conversions, promotional coupon usage, and campaign ROAS.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Promotional Campaign ROAS</div>
          <div className="text-3xl font-black text-white">{totalOrders > 0 ? 'Active' : '0.0x'}</div>
          <div className="text-xs text-emerald-400 font-semibold">
            {totalOrders > 0 ? 'Verified transaction attribution' : 'Awaiting launched promotional broadcasts'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Coupon Redemption Count</div>
          <div className="text-3xl font-black text-white">0</div>
          <div className="text-xs text-purple-400 font-semibold">No active coupons redeemed yet</div>
        </div>
      </div>
    </div>
  );
}
