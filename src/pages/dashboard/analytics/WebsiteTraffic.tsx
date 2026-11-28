import React from 'react';
import { Globe } from 'lucide-react';

export default function WebsiteTraffic() {
  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Traffic & Sources</span>
        <h1 className="text-2xl font-black text-white">Website Traffic Analytics</h1>
        <p className="text-xs text-slate-400">Analyze traffic sources, device breakdowns, and visitor acquisition channels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Traffic Sources</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Email & Direct Link Sharing</span>
              <span className="font-bold text-purple-300">64%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Google Organic Search</span>
              <span className="font-bold text-purple-300">22%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Instagram Social Ads</span>
              <span className="font-bold text-purple-300">14%</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white">Device Breakdown</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Mobile Smartphones</span>
              <span className="font-bold text-emerald-400">85%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Desktop Computers</span>
              <span className="font-bold text-indigo-400">12%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
              <span>Tablet Devices</span>
              <span className="font-bold text-slate-400">3%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
