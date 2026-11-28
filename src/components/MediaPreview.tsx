import React from 'react';

export function isVideoMediaUrl(url?: string | null): boolean {
  if (!url) return false;
  const cleaned = url.trim().toLowerCase();
  return (
    cleaned.startsWith('data:video/') ||
    /\.(mp4|webm|mov|ogv)(\?.*|#.*)?$/i.test(cleaned)
  );
}

interface MediaPreviewProps {
  src: string;
  alt?: string;
  className?: string;
  controls?: boolean;
  muted?: boolean;
  autoPlayPreview?: boolean;
}

export default function MediaPreview({
  src,
  alt = 'Media preview',
  className = 'w-full h-32 object-cover rounded-xl',
  controls = true,
  muted = true,
  autoPlayPreview = false,
}: MediaPreviewProps) {
  if (isVideoMediaUrl(src)) {
    return (
      <video
        src={src}
        controls={controls}
        muted={muted}
        playsInline
        loop={autoPlayPreview}
        autoPlay={autoPlayPreview}
        preload="metadata"
        className={`${className} bg-slate-950`}
      />
    );
  }

  return <img src={src} alt={alt} className={className} />;
}
