import React, { useState } from 'react';
import { useStore } from '../../../context/StoreContext';
import { Download, CheckCircle2 } from 'lucide-react';

export default function ReportsExport() {
  const { customers, orders, products, exportCsv } = useStore();
  const [success, setSuccess] = useState('');

  const handleExportCustomers = () => {
    exportCsv('vyapaarx_customers.csv', customers);
    setSuccess('Customers CSV exported successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleExportOrders = () => {
    exportCsv('vyapaarx_orders.csv', orders);
    setSuccess('Orders CSV exported successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleExportProducts = () => {
    exportCsv('vyapaarx_products.csv', products);
    setSuccess('Products CSV exported successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Data Exports</span>
        <h1 className="text-2xl font-black text-white">Reports & Export</h1>
        <p className="text-xs text-slate-400">Download CSV reports for customers, orders, inventory products, and GST summaries.</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Customers CSV</h3>
          <p className="text-xs text-slate-400">Export verified customer records and contact details.</p>
          <button onClick={handleExportCustomers} className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Download Customers
          </button>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Orders CSV</h3>
          <p className="text-xs text-slate-400">Export completed transactions and fulfillment data.</p>
          <button onClick={handleExportOrders} className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Download Orders
          </button>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Products CSV</h3>
          <p className="text-xs text-slate-400">Export catalog items, stock levels, and pricing.</p>
          <button onClick={handleExportProducts} className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Download Products
          </button>
        </div>
      </div>
    </div>
  );
}
