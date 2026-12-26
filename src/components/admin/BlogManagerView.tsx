import React, { useMemo, useState } from 'react';
import { Plus, Search, Edit3, Trash2, X, Image as ImageIcon } from 'lucide-react';
import type { BlogPost, MediaItem } from '../../types/cms.ts';
import { formatDateId } from '../../lib/sanitize.ts';
import { apiRequest } from '../../lib/api.ts';
import { ConfirmModal } from '../ui/ConfirmModal.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';
import { useToast } from '../ui/Toast.tsx';

interface BlogManagerViewProps {
  posts: BlogPost[];
  media: MediaItem[];
  onRefresh: () => Promise<void>;
  onMediaAdded: (item: MediaItem) => void;
}

export function BlogManagerView({ posts, media, onRefresh, onMediaAdded }: BlogManagerViewProps) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return posts;
    const q = search.toLowerCase();
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
    );
  }, [posts, search]);

  function openCreate() {
    setEditing({
      title: '',
      slug: '',
      category: 'Desain Web',
      excerpt: '',
      content: '',
      featuredImage: '',
      status: 'published',
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title?.trim()) {
      showToast('Judul artikel wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/posts/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        showToast('Artikel berhasil diperbarui.', 'success');
      } else {
        await apiRequest('/api/admin/posts', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        showToast('Artikel baru ditambahkan.', 'success');
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan artikel.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/posts/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await onRefresh();
      showToast('Artikel dihapus.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus artikel.', 'error');
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Blog & Artikel
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Artikel berstatus Published langsung tampil pada section Artikel di halaman utama.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Artikel</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul, kategori, atau penulis..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Judul</th>
              <th className="px-5 py-3.5">Kategori</th>
              <th className="px-5 py-3.5">Penulis</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Tanggal</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                  Belum ada artikel.
                </td>
              </tr>
            ) : (
              filtered.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                      {post.title}
                    </p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{post.slug}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{post.category}</td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{post.author}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-medium ${
                        post.status === 'published'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {post.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500 tabular-nums">
                    {formatDateId(post.publishedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(post))}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] overflow-y-auto cms-scroll rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing.id ? 'Edit Artikel' : 'Tulis Artikel Baru'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Judul Artikel</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Slug URL</label>
                <input
                  type="text"
                  value={editing.slug || ''}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="otomatis-dari-judul"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Kategori</label>
                <input
                  type="text"
                  value={editing.category || ''}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Status</label>
                <select
                  value={editing.status || 'published'}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Gambar Utama</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.featuredImage || ''}
                  onChange={(e) => setEditing({ ...editing, featuredImage: e.target.value })}
                  placeholder="/assets/uploads/..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Pilih
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Ringkasan (Excerpt)</label>
              <textarea
                rows={2}
                value={editing.excerpt || ''}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Isi Artikel</label>
              <textarea
                rows={7}
                required
                value={editing.content || ''}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                placeholder="Pisahkan paragraf dengan satu baris kosong."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-bold rounded-md rt-btn-lime cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Artikel'}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onMediaAdded={onMediaAdded}
        onSelect={(url) => editing && setEditing({ ...editing, featuredImage: url })}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus artikel?"
        description={`Artikel "${deleteTarget?.title}" akan dihapus secara permanen.`}
        confirmLabel="Hapus Artikel"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
