import React, { useState } from 'react';
import { Sliders, CheckCircle2 } from 'lucide-react';

export default function PlatformSettings() {
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">System Configuration</span>
          <h1 className="text-2xl font-black text-white">Platform Settings</h1>
          <p className="text-xs text-slate-400">Configure global platform parameters, maintenance mode, and notification gateways.</p>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-6">
        {saved && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Platform settings updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300">Platform Maintenance Mode</label>
            <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm">
              <option>Disabled (Normal Operations)</option>
              <option>Enabled (Scheduled Maintenance)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300">Default New User Plan</label>
            <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm">
              <option>Starter MSME (14-Day Free Trial)</option>
              <option>Growth Business</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button type="submit" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 transition-all">
              Save Platform Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
