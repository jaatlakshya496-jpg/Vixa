import React, { useRef, useState } from 'react';
import { Film, ImagePlus, Loader2, Upload, X } from 'lucide-react';
import MediaPreview, { isVideoMediaUrl } from './MediaPreview';

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  helperText?: string;
  compact?: boolean;
  allowVideo?: boolean;
}

const IMAGE_MIME_REGEX = /^image\/(png|jpeg|jpg|webp|gif)$/i;
const VIDEO_MIME_REGEX = /^video\/(mp4|webm|quicktime|ogg)$/i;

export default function ImageUploadField({
  label = 'Product Media (Photo / Video)',
  value,
  onChange,
  placeholder = 'Or paste image / video URL (https://...)',
  helperText,
  compact = false,
  allowVideo = true,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const effectiveHelper =
    helperText ||
    (allowVideo
      ? 'Upload Photo (PNG, JPG, WEBP, GIF up to 5 MB) or Video (MP4, WEBM, MOV up to 25 MB)'
      : 'Upload PNG, JPG, WEBP, or GIF (max 5 MB)');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const isImage = IMAGE_MIME_REGEX.test(file.type);
    const isVideo = allowVideo && VIDEO_MIME_REGEX.test(file.type);

    if (!isImage && !isVideo) {
      setUploadError(
        allowVideo
          ? 'Unsupported file. Please choose PNG, JPG, WEBP, GIF, or MP4, WEBM, MOV video.'
          : 'Please select a PNG, JPG, WEBP, or GIF image.'
      );
      return;
    }

    const maxBytes = isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(isVideo ? 'Video must be smaller than 25 MB.' : 'Image must be smaller than 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/uploads/media', {
        method: 'POST',
        headers: {
          'Content-Type': file.type,
          'X-Upload-Filename': encodeURIComponent(file.name),
        },
        body: file,
      });
      const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        throw new Error(payload.error || 'Upload failed.');
      }
      onChange(payload.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const acceptTypes = allowVideo
    ? 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime,video/ogg'
    : 'image/png,image/jpeg,image/webp,image/gif';

  return (
    <div className="space-y-2 text-xs">
      {label && <label className="text-slate-300 font-medium block">{label}</label>}

      <div
        className={`rounded-xl border border-dashed border-slate-700 bg-slate-950/80 ${
          compact ? 'p-2.5' : 'p-3'
        } flex items-center gap-3`}
      >
        {value ? (
          <div className="relative flex-shrink-0">
            <MediaPreview
              src={value}
              alt="Preview"
              controls={false}
              autoPlayPreview={isVideoMediaUrl(value)}
              className={`${
                compact ? 'w-14 h-14' : 'w-20 h-16'
              } rounded-lg object-cover border border-slate-700 bg-slate-900`}
            />
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear selected media"
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div
            className={`${
              compact ? 'w-14 h-14' : 'w-20 h-16'
            } rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center gap-1 text-slate-500 flex-shrink-0`}
          >
            <ImagePlus className="w-4 h-4" />
            {allowVideo && <Film className="w-4 h-4" />}
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept={acceptTypes}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />{' '}
                {value ? 'Change File' : allowVideo ? 'Upload Photo / Video' : 'Upload Photo'}
              </>
            )}
          </button>
          <p className="text-[11px] text-slate-400 truncate">{effectiveHelper}</p>
        </div>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
      />

      {uploadError && <p className="text-[11px] text-red-400">{uploadError}</p>}
    </div>
  );
}
