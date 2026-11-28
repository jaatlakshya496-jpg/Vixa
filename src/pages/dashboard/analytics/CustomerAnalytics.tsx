import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { Users, Award } from 'lucide-react';

export default function CustomerAnalytics() {
  const { customers } = useStore();

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Customer Intelligence</span>
        <h1 className="text-2xl font-black text-white">Customer Analytics</h1>
        <p className="text-xs text-slate-400">Deep dive into registered customer segments, tier distributions, and lifetime value.</p>
      </div>

      {customers.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-4">
          <Users className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No customers yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your real customers will appear here when they register or make a purchase on your online store.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Email / Phone</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-bold text-white">{c.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-400">{c.email} ({c.phone})</td>
                  <td className="py-3.5 px-4">{c.totalOrders}</td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{c.totalSpent}</td>
                  <td className="py-3.5 px-4"><span className="px-2.5 py-1 rounded-full text-xs bg-purple-500/10 text-purple-300">{c.tier}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
