import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Copy,
  Trash2,
  Edit3,
  LayoutTemplate,
  Home,
  ExternalLink,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import type { CmsPage, MediaItem, SafeUser } from '../../types/cms.ts';
import { formatDateId } from '../../lib/sanitize.ts';
import { apiRequest } from '../../lib/api.ts';
import { useToast } from '../ui/Toast.tsx';
import { ConfirmModal } from '../ui/ConfirmModal.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';

interface PageManagerViewProps {
  pages: CmsPage[];
  media: MediaItem[];
  user: SafeUser;
  onRefresh: () => Promise<void>;
  onMediaAdded: (item: MediaItem) => void;
  onOpenBuilder: (pageId: string) => void;
  onPreviewSlug: (slug: string) => void;
}

export function PageManagerView({
  pages,
  media,
  user,
  onRefresh,
  onMediaAdded,
  onOpenBuilder,
  onPreviewSlug,
}: PageManagerViewProps) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<Partial<CmsPage> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsPage | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const canManageStructure = user.role === 'super_admin' || user.role === 'admin';

  const filtered = useMemo(() => {
    return pages.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    });
  }, [pages, search, statusFilter]);

  function openCreate() {
    setEditing({
      title: '',
      slug: '/',
      status: 'draft',
      isHomepage: false,
      seo: { title: '', description: '', featuredImage: '' },
      sections: [
        {
          id: `sec_${Date.now()}`,
          type: 'hero',
          label: 'Hero Utama',
          hidden: false,
          content: {
            kicker: 'Halaman Baru',
            heading: 'Judul utama halaman Anda.',
            description: 'Edit teks, gambar, dan tata letak melalui Visual Page Builder.',
            buttonText: 'Hubungi Kami',
            buttonUrl: '/#kontak',
          },
          style: {
            background: '#ffffff',
            backgroundDark: '#020617',
            textColor: '#0f172a',
            textColorDark: '#f8fafc',
            paddingY: 'lg',
          },
        },
      ],
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !editing.title?.trim()) {
      showToast('Judul halaman wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/pages/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        showToast('Perubahan halaman disimpan.', 'success');
      } else {
        await apiRequest('/api/admin/pages', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        showToast('Halaman baru berhasil dibuat.', 'success');
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan halaman.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(page: CmsPage) {
    try {
      await apiRequest(`/api/admin/pages/${page.id}/duplicate`, { method: 'POST' });
      showToast(`"${page.title}" berhasil digandakan.`, 'success');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menggandakan halaman.', 'error');
    }
  }

  async function handleSetHomepage(page: CmsPage) {
    try {
      await apiRequest(`/api/admin/pages/${page.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isHomepage: true, status: 'published' }),
      });
      showToast(`"${page.title}" dijadikan halaman utama.`, 'success');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengatur halaman utama.', 'error');
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/pages/${deleteTarget.id}`, { method: 'DELETE' });
      showToast(`Halaman "${deleteTarget.title}" dihapus.`, 'success');
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus halaman.', 'error');
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Page Manager
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Kelola halaman, URL slug, pengaturan SEO, dan status publikasi.
          </p>
        </div>
        {canManageStructure && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Halaman</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau slug halaman..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st === 'all' ? 'Semua' : st === 'published' ? 'Published' : 'Draft'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Judul Halaman</th>
              <th className="px-5 py-3.5">Slug URL</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Section</th>
              <th className="px-5 py-3.5">Diperbarui</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                  Tidak ada halaman yang sesuai filter.
                </td>
              </tr>
            ) : (
              filtered.map((page) => (
                <tr key={page.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {page.title}
                    </div>
                    {page.isHomepage && (
                      <p className="text-xs text-[#4d7c0f] dark:text-[#c5f06b] mt-0.5 font-medium">Halaman Utama</p>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {page.slug}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-medium ${
                        page.status === 'published'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {page.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-5 py-4 tabular-nums text-slate-600 dark:text-slate-400">
                    {page.sections.length}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500 tabular-nums">
                    {formatDateId(page.updatedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenBuilder(page.id)}
                        title="Edit di Page Builder"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#c5f06b]/20 text-[#365314] dark:text-[#c5f06b] text-xs font-semibold hover:bg-[#c5f06b]/35 cursor-pointer whitespace-nowrap"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        <span>Builder</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(page))}
                        title="Pengaturan Halaman & SEO"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {page.status === 'published' && (
                        <button
                          type="button"
                          onClick={() => onPreviewSlug(page.slug)}
                          title="Lihat halaman"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canManageStructure && !page.isHomepage && (
                        <button
                          type="button"
                          onClick={() => handleSetHomepage(page)}
                          title="Jadikan Halaman Utama"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Home className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canManageStructure && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(page)}
                            title="Gandakan halaman"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(page)}
                            title="Hapus halaman"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setEditing(null)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in w-full max-w-lg max-h-[90vh] overflow-y-auto cms-scroll rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {editing.id ? 'Edit Pengaturan Halaman' : 'Buat Halaman Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nama / Judul Halaman
                </label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Contoh: Layanan"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  URL / Slug
                </label>
                <input
                  type="text"
                  value={editing.slug || ''}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="/layanan"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Status Publikasi
                </label>
                <select
                  value={editing.status || 'draft'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              {canManageStructure && (
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isHomepage)}
                      onChange={(e) => setEditing({ ...editing, isHomepage: e.target.checked })}
                      className="rounded border-slate-300 text-[#4d7c0f]"
                    />
                    <span>Jadikan Halaman Utama (Homepage)</span>
                  </label>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Pengaturan SEO</p>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={editing.seo?.title || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      seo: { ...(editing.seo || { title: '', description: '' }), title: e.target.value },
                    })
                  }
                  placeholder="Judul yang muncul di hasil pencarian"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={2}
                  value={editing.seo?.description || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      seo: { ...(editing.seo || { title: '', description: '' }), description: e.target.value },
                    })
                  }
                  placeholder="Deskripsi ringkas untuk mesin pencari"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm resize-y"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Featured Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editing.seo?.featuredImage || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: { ...(editing.seo || { title: '', description: '' }), featuredImage: e.target.value },
                      })
                    }
                    placeholder="/assets/uploads/..."
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Pilih</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-bold rounded-md rt-btn-lime cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Halaman'}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        media={media}
        onMediaAdded={onMediaAdded}
        onSelect={(url) =>
          editing &&
          setEditing({
            ...editing,
            seo: { ...(editing.seo || { title: '', description: '' }), featuredImage: url },
          })
        }
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus halaman ini?"
        description={`Halaman "${deleteTarget?.title}" akan dihapus permanen dari database JSON. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Halaman"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
