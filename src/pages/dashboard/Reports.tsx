import React, { useState, useMemo } from 'react';
import { BarChart3, Download, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function SalesReports() {
  const { orders, exportCsv, activeStore, loading } = useStore();
  const [downloading, setDownloading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const metrics = useMemo(() => {
    const validOrders = orders.filter(o => o.status !== 'Cancelled' && o.paymentStatus !== 'Pending');
    const grossRevenue = validOrders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
    const gstCollected = Math.round(grossRevenue * 0.18);
    const platformCommission = Math.round(grossRevenue * 0.10);
    const netMarginPct = grossRevenue > 0 ? (((grossRevenue - gstCollected - platformCommission) / grossRevenue) * 100).toFixed(1) : '0.0';

    const byDate = new Map<string, number>();
    for (const o of validOrders) {
      const dateKey = String(o.date || '').slice(0, 10) || 'Unknown';
      byDate.set(dateKey, (byDate.get(dateKey) || 0) + Number(o.totalAmount || 0));
    }
    const series = Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12);

    return { grossRevenue, gstCollected, netMarginPct, series, validCount: validOrders.length };
  }, [orders]);

  const handleExport = () => {
    if (orders.length === 0) return;
    setDownloading(true);
    exportCsv(
      `${activeStore?.storeSlug || 'vyapaarx'}-gst-sales-report.csv`,
      orders.map(o => ({
        OrderNumber: o.orderNumber,
        Customer: o.customerName,
        Phone: o.customerPhone,
        TotalAmountINR: o.totalAmount,
        EstimatedGST18Pct: Math.round(o.totalAmount * 0.18),
        Status: o.status,
        PaymentMethod: o.paymentMethod,
        Date: o.date,
      }))
    );
    setDownloading(false);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const maxBar = Math.max(1, ...metrics.series.map(([, v]) => v));

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Financial Intelligence</span>
          <h1 className="text-2xl font-black text-white">Sales & Reports</h1>
          <p className="text-xs text-slate-400">Download GST tax summaries, profit & loss reports, and live revenue analytics.</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={downloading || orders.length === 0}
          className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> {downloading ? 'Generating CSV...' : 'Export GST Report (CSV)'}
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" /> GST tax summary CSV report successfully generated and downloaded!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Gross Revenue (Paid)</div>
          <div className="text-3xl font-black text-white">
            {loading ? '—' : `₹${metrics.grossRevenue.toLocaleString('en-IN')}`}
          </div>
          <div className="text-xs text-emerald-400 font-semibold">
            {metrics.validCount} verified paid order{metrics.validCount === 1 ? '' : 's'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Estimated GST (18%)</div>
          <div className="text-3xl font-black text-white">
            {loading ? '—' : `₹${metrics.gstCollected.toLocaleString('en-IN')}`}
          </div>
          <div className="text-xs text-purple-400 font-semibold">
            {metrics.grossRevenue > 0 ? 'Ready for GSTR-3B reconciliation' : 'Awaiting verified orders'}
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Net Retained Margin</div>
          <div className="text-3xl font-black text-white">{loading ? '—' : `${metrics.netMarginPct}%`}</div>
          <div className="text-xs text-emerald-400 font-semibold">After 18% GST & 10% platform fee</div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
        <h3 className="text-base font-bold text-white">Revenue Breakdown by Date</h3>
        {metrics.series.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2 p-6">
            <BarChart3 className="w-9 h-9 text-slate-600" />
            <p className="text-sm font-semibold text-slate-300">No sales report data yet</p>
            <p className="text-xs text-slate-400 max-w-sm">
              Real-time revenue bars will appear here as verified paid customer orders are recorded.
            </p>
          </div>
        ) : (
          <div className="h-64 flex items-end justify-between gap-4 pt-6 px-4 pb-3 bg-slate-950/60 rounded-2xl border border-slate-800">
            {metrics.series.map(([date, val]) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[10px] text-purple-300 font-semibold">₹{val.toLocaleString('en-IN')}</span>
                <div
                  className="w-full max-w-[44px] bg-gradient-to-t from-purple-600 to-indigo-500 rounded-t-lg shadow-md"
                  style={{ height: `${Math.max(8, Math.round((val / maxBar) * 100))}%` }}
                ></div>
                <span className="text-[10px] text-slate-400">{date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
