import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { Package } from 'lucide-react';

export default function ProductPerformance() {
  const { products } = useStore();

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Catalog Intelligence</span>
        <h1 className="text-2xl font-black text-white">Product Performance Analytics</h1>
        <p className="text-xs text-slate-400">View most viewed, most purchased, and inventory catalog performance.</p>
      </div>

      {products.length === 0 ? (
        <div className="p-16 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-3 shadow-xl">
          <Package className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No products in catalog yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Real products you add in Products Management will show sales, stock, and revenue performance here.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-bold text-white">{p.name}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-purple-300">{p.sku}</td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{p.price}</td>
                  <td className="py-3.5 px-4">{p.stock} units</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-400">{p.sales} orders</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
