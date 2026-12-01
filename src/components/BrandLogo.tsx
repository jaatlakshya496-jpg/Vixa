import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

export default function BrandLogo({
  size = 'md',
  showTagline = true,
}: {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}) {
  const { content } = useSiteContent();
  const dimensions = {
    sm: 'w-8 h-8 text-base',
    md: 'w-10 h-10 text-xl',
    lg: 'w-14 h-14 text-3xl',
  }[size];

  return (
    <span className="flex items-center gap-3">
      <span
        className={`${dimensions} rounded-xl bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 p-[2px] shadow-lg shadow-purple-600/30 flex items-center justify-center flex-shrink-0`}
      >
        <span className="w-full h-full rounded-[10px] bg-[#05030f] flex items-center justify-center overflow-hidden">
          {content.brand.logoUrl ? (
            <img
              src={content.brand.logoUrl}
              alt={content.brand.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-black bg-gradient-to-r from-purple-300 to-indigo-200 bg-clip-text text-transparent">
              {content.brand.name.trim().charAt(0).toUpperCase() || 'V'}
            </span>
          )}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block font-extrabold tracking-tight text-white leading-tight">
          {content.brand.name}
        </span>
        {showTagline && (
          <span className="block text-[10px] text-purple-300 font-medium tracking-[0.16em] uppercase truncate">
            {content.brand.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
