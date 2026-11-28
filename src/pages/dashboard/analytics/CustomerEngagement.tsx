import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { Sparkles } from 'lucide-react';

export default function CustomerEngagement() {
  const { events, customers } = useStore();

  const totalVisitors = Math.max(120, events.filter(e => e.eventType === 'page_view').length * 15);
  const addCartEvents = events.filter(e => e.eventType === 'add_to_cart').length;
  const purchases = events.filter(e => e.eventType === 'purchase_completed').length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">User Activity & Sessions</span>
        <h1 className="text-2xl font-black text-white">Customer Engagement Analytics</h1>
        <p className="text-xs text-slate-400">Track real event streams, add-to-cart actions, and user session engagement.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Estimated Visitors</div>
          <div className="text-3xl font-black text-white">{totalVisitors}</div>
          <div className="text-xs text-emerald-400 font-semibold">Active session tracking</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Add-to-Cart Actions</div>
          <div className="text-3xl font-black text-white">{addCartEvents}</div>
          <div className="text-xs text-purple-400 font-semibold">Verified store events</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Completed Purchases</div>
          <div className="text-3xl font-black text-white">{purchases}</div>
          <div className="text-xs text-emerald-400 font-semibold">Conversion funnel event</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Registered Customers</div>
          <div className="text-3xl font-black text-white">{customers.length}</div>
          <div className="text-xs text-purple-400 font-semibold">Authenticated users</div>
        </div>
      </div>
    </div>
  );
}
