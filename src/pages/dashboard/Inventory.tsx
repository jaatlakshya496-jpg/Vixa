import React from 'react';
import { Layers, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function InventoryManagement() {
  const { products, restockProduct } = useStore();
  const lowStockCount = products.filter(p => p.stock <= 10).length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Warehouse Stock</span>
          <h1 className="text-2xl font-black text-white">Inventory Management</h1>
          <p className="text-xs text-slate-400">Monitor stock levels, low-inventory alerts, and warehouse reorders from the database.</p>
        </div>
        <div className="flex items-center gap-3">
          {lowStockCount > 0 ? (
            <span className="px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-xl flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> {lowStockCount} Item{lowStockCount > 1 ? 's' : ''} Need Restock
            </span>
          ) : (
            <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Stock Levels Healthy
            </span>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="p-16 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-4 shadow-xl">
          <Layers className="w-16 h-16 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">No inventory items yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Products you add in Products Management will appear here for warehouse stock tracking.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Stock Status</th>
                <th className="py-3 px-4 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{p.name}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-purple-300">{p.sku}</td>
                  <td className="py-3.5 px-4 font-semibold">{p.stock} units</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      p.status === 'In Stock' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      p.status === 'Low Stock' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button 
                      onClick={() => restockProduct(p.id, 50)}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 hover:text-white text-purple-300 text-xs font-semibold transition-all border border-purple-500/30 flex items-center gap-1.5 ml-auto"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Restock (+50)
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
