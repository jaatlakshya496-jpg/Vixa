import React from 'react';
import { Sparkles } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import type { PageKey } from '../content/defaultSiteContent';

export default function PageHeader({ page }: { page: PageKey }) {
  const { content } = useSiteContent();
  const pageContent = content.pages[page];

  return (
    <div className="relative">
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[560px] max-w-full h-56 bg-purple-600/20 blur-[110px] rounded-full pointer-events-none" />
      <div className="relative text-center max-w-3xl mx-auto space-y-4">
        {pageContent.badge && (
          <span className="inline-flex items-center gap-2 text-[11px] font-bold text-purple-200 uppercase tracking-[0.18em] bg-purple-950/60 px-4 py-2 rounded-full border border-purple-400/30 shadow-lg shadow-purple-950/30">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            {pageContent.badge}
          </span>
        )}
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.08]">
          {pageContent.title}
        </h1>
        <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
          {pageContent.subtitle}
        </p>
      </div>

      {pageContent.image && (
        <div className="relative max-w-5xl mx-auto mt-10 rounded-3xl overflow-hidden border border-purple-400/25 shadow-2xl shadow-purple-950/50 bg-slate-950">
          <img
            src={pageContent.image}
            alt={pageContent.title}
            className="w-full max-h-[420px] object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05030f] via-transparent to-transparent" />
        </div>
      )}
    </div>
  );
}
