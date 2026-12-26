import React, { useMemo, useRef, useState } from 'react';
import { X, Upload, Search, Check, Film } from 'lucide-react';
import type { MediaItem } from '../../types/cms.ts';
import { SmartImage } from '../ui/SmartImage.tsx';
import { apiRequest } from '../../lib/api.ts';
import { formatBytes } from '../../lib/sanitize.ts';
import { useToast } from '../ui/Toast.tsx';

interface MediaPickerModalProps {
  open: boolean;
  media: MediaItem[];
  onMediaAdded: (item: MediaItem) => void;
  onSelect: (url: string) => void;
  onClose: () => void;
  acceptVideo?: boolean;
}

export function MediaPickerModal({
  open,
  media,
  onMediaAdded,
  onSelect,
  onClose,
  acceptVideo = false,
}: MediaPickerModalProps) {
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return media.filter((item) => {
      if (!acceptVideo && item.kind === 'video') return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.filename.toLowerCase().includes(q)
      );
    });
  }, [media, query, acceptVideo]);

  if (!open) return null;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'Halaman');
      const created = await apiRequest<MediaItem>('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      onMediaAdded(created);
      showToast(`"${created.name}" berhasil diunggah.`, 'success');
      onSelect(created.url);
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengunggah file.', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in w-full max-w-4xl max-h-[85vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Pilih dari Media Library
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama file atau kategori..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept={acceptVideo ? 'image/*,video/mp4,video/webm' : 'image/*'}
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Mengunggah...' : 'Unggah File Baru'}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto cms-scroll p-6">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-14">
              Tidak ada media yang cocok dengan pencarian Anda.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.url);
                    onClose();
                  }}
                  className="group text-left rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-[#4d7c0f] dark:hover:border-[#c5f06b] transition-colors cursor-pointer bg-white dark:bg-slate-950"
                >
                  <div className="aspect-[4/3] relative bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {item.kind === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Film className="w-8 h-8" />
                      </div>
                    ) : (
                      <SmartImage
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 bg-[#0f2137]/40 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1 rounded-md rt-btn-lime px-2.5 py-1 text-xs font-bold">
                        <Check className="w-3.5 h-3.5" /> Pilih
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium truncate text-slate-900 dark:text-slate-100">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 tabular-nums">
                      {item.category} · {formatBytes(item.size)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
