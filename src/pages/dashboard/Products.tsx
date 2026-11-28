import React, { useState } from 'react';
import { Package, Plus, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ImageUploadField from '../../components/ImageUploadField';
import MediaPreview from '../../components/MediaPreview';

export default function ProductsManagement() {
  const { products, addProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    category: 'Apparel & Fashion',
    price: 999,
    stock: 50,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'
  });

  const filtered = products.filter(
    p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setSubmitting(true);

    try {
      await addProduct({
        name: newProduct.name.trim(),
        sku: newProduct.sku.trim(),
        category: newProduct.category,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock),
        status: Number(newProduct.stock) > 10 ? 'In Stock' : Number(newProduct.stock) > 0 ? 'Low Stock' : 'Out of Stock',
        image: newProduct.image,
      });
      setShowAddModal(false);
      setNewProduct({
        name: '',
        sku: '',
        category: 'Apparel & Fashion',
        price: 999,
        stock: 50,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
    } catch {
      // Handled by context refresh
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Catalog Management</span>
          <h1 className="text-2xl font-black text-white">Products Management</h1>
          <p className="text-xs text-slate-400">Add, edit, and manage your online store inventory items stored in the database.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {/* Search & Filter bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search products by name or category..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Showing <span className="text-white font-bold">{filtered.length}</span> products
        </div>
      </div>

      {/* Products Table or Empty State */}
      {filtered.length === 0 ? (
        <div className="p-16 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-4 shadow-xl">
          <Package className="w-16 h-16 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">No products in catalog yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Add your first physical or digital product to start selling on your VYAPAARX storefront.
          </p>
        </div>
      ) : (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <MediaPreview
                      src={p.image}
                      alt={p.name}
                      controls={false}
                      autoPlayPreview
                      className="w-10 h-10 rounded-xl object-cover border border-slate-800 flex-shrink-0"
                    />
                    <div>
                      <div className="font-bold text-white text-xs sm:text-sm">{p.name}</div>
                      <div className="text-[10px] text-slate-400">{p.sales} sales recorded</div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-purple-300">{p.sku}</td>
                  <td className="py-3.5 px-4 text-xs">{p.category}</td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{p.price.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4">{p.stock} units</td>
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
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors" title="Delete product">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Add New Product</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleAdd} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300">Product Name</label>
                <input 
                  type="text" 
                  required 
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  placeholder="e.g. Handcrafted Kashmiri Pashmina Shawl" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300">Price (₹)</label>
                  <input 
                    type="number" 
                    min={1}
                    required 
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300">Initial Stock</label>
                  <input 
                    type="number" 
                    min={0}
                    required 
                    value={newProduct.stock}
                    onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300">Category</label>
                <select 
                  value={newProduct.category}
                  onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option>Apparel & Fashion</option>
                  <option>Home & Living</option>
                  <option>Gourmet & Foods</option>
                  <option>Footwear</option>
                  <option>Beauty & Wellness</option>
                  <option>Digital Products</option>
                </select>
              </div>

              <ImageUploadField
                label="Product Media Upload (Photo or Video)"
                value={newProduct.image}
                onChange={(url) => setNewProduct({ ...newProduct, image: url })}
                compact
              />

              <div className="pt-4 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">Cancel</button>
                <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-purple-600 text-white font-semibold disabled:opacity-50">
                  {submitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
