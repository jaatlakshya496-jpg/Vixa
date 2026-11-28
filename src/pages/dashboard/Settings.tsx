import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function StoreSettings() {
  const { activeStore, updateStoreSettings, loading } = useStore();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [gstin, setGstin] = useState('');
  const [email, setEmail] = useState('jaatlakshya496@gmail.com');

  useEffect(() => {
    if (activeStore) {
      setStoreName(activeStore.businessName || '');
      setOwnerName(activeStore.ownerName || '');
      setGstin(activeStore.gstin || '');
      setEmail(activeStore.email || 'jaatlakshya496@gmail.com');
    }
  }, [activeStore]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) return;
    if (!storeName.trim()) {
      setErrorMsg('Business / Store Name cannot be empty.');
      return;
    }
    try {
      setSaving(true);
      setErrorMsg('');
      await updateStoreSettings(activeStore.id, {
        businessName: storeName.trim(),
        ownerName: ownerName.trim(),
        gstin: gstin.trim().toUpperCase(),
        email: email.trim() || 'jaatlakshya496@gmail.com',
        phone: '',
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save store settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Merchant Preferences</span>
          <h1 className="text-2xl font-black text-white">Store Settings</h1>
          <p className="text-xs text-slate-400">Update your business details, GSTIN number, and contact preferences.</p>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
        {saved && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Store settings saved to database!
          </div>
        )}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-slate-300">Business / Store Name</label>
              <input 
                type="text" 
                value={storeName}
                onChange={e => setStoreName(e.target.value)}
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300">Owner Full Name</label>
              <input 
                type="text" 
                value={ownerName}
                onChange={e => setOwnerName(e.target.value)}
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-slate-300">GSTIN Number</label>
              <input 
                type="text" 
                value={gstin}
                onChange={e => setGstin(e.target.value)}
                placeholder="Optional 15-digit GSTIN"
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm font-mono uppercase" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300">Support / Contact Email</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="jaatlakshya496@gmail.com"
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm" 
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving || loading}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
