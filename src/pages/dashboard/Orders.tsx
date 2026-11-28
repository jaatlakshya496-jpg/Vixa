import React, { useState } from 'react';
import { ShoppingCart, Plus, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';

export default function OrdersManagement() {
  const { orders, placeOrder, updateOrderStatus } = useStore();
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    itemsCount: 1,
    totalAmount: 1000,
    paymentMethod: 'UPI' as Order['paymentMethod'],
  });

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await placeOrder(form);
      setShowOrderModal(false);
      setForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        itemsCount: 1,
        totalAmount: 1000,
        paymentMethod: 'UPI',
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Fulfillment Center</span>
          <h1 className="text-2xl font-black text-white">Orders Management</h1>
          <p className="text-xs text-slate-400">Manage real order statuses, track verified payments, and dispatch shipments.</p>
        </div>
        <button
          onClick={() => setShowOrderModal(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Record Real Order
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="p-16 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-4 shadow-xl">
          <ShoppingCart className="w-16 h-16 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">No orders yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Genuine customer orders will appear here once buyers place an order or you record an invoice.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Order Number</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {orders.map(ord => (
                <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-purple-300">{ord.orderNumber}</td>
                  <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{ord.customerName}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-400">{ord.customerPhone || 'Email Verified'}</td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{ord.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-purple-300">{ord.paymentMethod}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      ord.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      ord.status === 'Shipped' ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' :
                      ord.status === 'Processing' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {ord.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <select 
                      value={ord.status}
                      onChange={e => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                      className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-purple-500"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Record Verified Order</h3>
              <button onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">{formError}</div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300">Customer Name</label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={e => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Enter buyer name"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-300">Customer Email</label>
                <input
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={e => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="jaatlakshya496@gmail.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300">Items Count</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.itemsCount}
                    onChange={e => setForm({ ...form, itemsCount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300">Order Total (₹)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.totalAmount}
                    onChange={e => setForm({ ...form, totalAmount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-slate-300">Payment Method</label>
                <select
                  value={form.paymentMethod}
                  onChange={e => setForm({ ...form, paymentMethod: e.target.value as Order['paymentMethod'] })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="UPI">UPI</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="NetBanking">NetBanking</option>
                  <option value="COD">COD</option>
                </select>
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button type="button" onClick={() => setShowOrderModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-purple-600 text-white font-semibold disabled:opacity-50">
                  {submitting ? 'Recording...' : 'Save Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
