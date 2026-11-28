import React from 'react';
import { Globe } from 'lucide-react';
import { useStore } from '../../../context/StoreContext';

export default function WebsiteTraffic() {
  const { events } = useStore();

  const totalEvents = events.length;
  const mobileCount = events.filter((e) => e.device === 'mobile').length;
  const desktopCount = events.filter((e) => e.device === 'desktop').length;
  const tabletCount = events.filter((e) => e.device === 'tablet').length;

  const directCount = events.filter((e) => e.source === 'direct').length;
  const socialCount = events.filter((e) => e.source === 'social' || e.source === 'instagram').length;
  const searchCount = events.filter((e) => e.source === 'search' || e.source === 'organic').length;

  const pct = (cnt: number) => (totalEvents > 0 ? `${Math.round((cnt / totalEvents) * 100)}%` : '0%');

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-1 shadow-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Traffic & Sources</span>
        <h1 className="text-2xl font-black text-white">Website Traffic Analytics</h1>
        <p className="text-xs text-slate-400">Live verified traffic sources, device breakdowns, and visitor acquisition channels.</p>
      </div>

      {totalEvents === 0 ? (
        <div className="p-16 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-3 shadow-xl">
          <Globe className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No website traffic recorded yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Live visitor sessions and channel breakdowns will automatically register here as customers visit your storefront.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Traffic Sources</h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Email & Direct Store Link</span>
                <span className="font-bold text-purple-300">{pct(directCount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Organic Search</span>
                <span className="font-bold text-purple-300">{pct(searchCount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Social & Campaign Sharing</span>
                <span className="font-bold text-purple-300">{pct(socialCount)}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Device Breakdown</h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Mobile Smartphones</span>
                <span className="font-bold text-emerald-400">{pct(mobileCount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Desktop Computers</span>
                <span className="font-bold text-indigo-400">{pct(desktopCount)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                <span>Tablet Devices</span>
                <span className="font-bold text-slate-400">{pct(tabletCount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
