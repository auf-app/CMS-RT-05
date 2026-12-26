import React, { useEffect, useState } from 'react';
import { Save, Image as ImageIcon } from 'lucide-react';
import type { MediaItem, SafeUser, SiteSettings } from '../../types/cms.ts';
import { apiRequest } from '../../lib/api.ts';
import { MediaPickerModal } from './MediaPickerModal.tsx';
import { useToast } from '../ui/Toast.tsx';

interface SettingsViewProps {
  settings: SiteSettings;
  media: MediaItem[];
  user: SafeUser;
  onMediaAdded: (item: MediaItem) => void;
  onRefresh: () => Promise<void>;
}

export function SettingsView({ settings, media, user, onMediaAdded, onRefresh }: SettingsViewProps) {
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSettings>(() => structuredClone(settings));
  const [saving, setSaving] = useState(false);
  const [pickerField, setPickerField] = useState<'logoUrl' | 'faviconUrl' | 'ogImage' | null>(null);

  const canEdit = user.role === 'super_admin' || user.role === 'admin';

  useEffect(() => {
    setForm(structuredClone(settings));
  }, [settings]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await onRefresh();
      showToast('Pengaturan website berhasil disimpan dan diterapkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl animate-fade-in pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Pengaturan Website
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Atur identitas merek, warna, font, tata letak header/footer, kontak, dan SEO global.
          </p>
        </div>
        {canEdit && (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-sm font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </button>
        )}
      </div>

      {/* Identitas Website */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-sm font-semibold">Identitas Website</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Nama Website</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Default Theme</label>
            <select
              disabled={!canEdit}
              value={form.defaultTheme}
              onChange={(e) => setForm({ ...form, defaultTheme: e.target.value as 'light' | 'dark' })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Deskripsi Website</label>
          <textarea
            rows={2}
            disabled={!canEdit}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">URL Logo</label>
            <div className="flex gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="Kosongkan untuk wordmark teks"
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setPickerField('logoUrl')}
                  className="px-3 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">URL Favicon</label>
            <div className="flex gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={form.faviconUrl}
                onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
                placeholder="/assets/uploads/..."
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setPickerField('faviconUrl')}
                  className="px-3 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Desain & Layout */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-sm font-semibold">Desain, Warna & Layout</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <label className="block">
            <span className="block text-xs font-medium mb-1">Warna Utama</span>
            <input
              type="color"
              disabled={!canEdit}
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="w-full h-10 rounded cursor-pointer border border-slate-200 dark:border-slate-700"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium mb-1">Warna Sekunder</span>
            <input
              type="color"
              disabled={!canEdit}
              value={form.secondaryColor}
              onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
              className="w-full h-10 rounded cursor-pointer border border-slate-200 dark:border-slate-700"
            />
          </label>
          <div>
            <label className="block text-xs font-medium mb-1">Font Utama</label>
            <select
              disabled={!canEdit}
              value={form.fontFamily}
              onChange={(e) =>
                setForm({ ...form, fontFamily: e.target.value as SiteSettings['fontFamily'] })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm h-10"
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="DM Sans">DM Sans</option>
              <option value="Manrope">Manrope</option>
              <option value="Outfit">Outfit</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Lebar Kontainer</label>
            <select
              disabled={!canEdit}
              value={form.containerWidth}
              onChange={(e) =>
                setForm({ ...form, containerWidth: e.target.value as SiteSettings['containerWidth'] })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm h-10"
            >
              <option value="max-w-6xl">Ramping (1152px)</option>
              <option value="max-w-7xl">Standar (1280px)</option>
              <option value="max-w-[1440px]">Lebar (1440px)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Gaya Header</label>
            <select
              disabled={!canEdit}
              value={form.headerStyle}
              onChange={(e) =>
                setForm({ ...form, headerStyle: e.target.value as SiteSettings['headerStyle'] })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="clean">Clean</option>
              <option value="bordered">Bordered</option>
              <option value="glass">Glass Translucent</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Teks Tombol Header</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.headerCtaText}
              onChange={(e) => setForm({ ...form, headerCtaText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">URL Tombol Header</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.headerCtaUrl}
              onChange={(e) => setForm({ ...form, headerCtaUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Deskripsi Footer</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.footerTagline}
              onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Teks Hak Cipta Footer</label>
            <input
              type="text"
              disabled={!canEdit}
              value={form.footerText}
              onChange={(e) => setForm({ ...form, footerText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Kontak & Sosial */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-sm font-semibold">Informasi Kontak & Media Sosial</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="email"
            disabled={!canEdit}
            value={form.contact.email}
            onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })}
            placeholder="Email kontak"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            disabled={!canEdit}
            value={form.contact.phone}
            onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })}
            placeholder="Nomor telepon"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            disabled={!canEdit}
            value={form.contact.address}
            onChange={(e) => setForm({ ...form, contact: { ...form.contact, address: e.target.value } })}
            placeholder="Alamat kantor"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            disabled={!canEdit}
            value={form.contact.hours}
            onChange={(e) => setForm({ ...form, contact: { ...form.contact, hours: e.target.value } })}
            placeholder="Jam operasional"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            disabled={!canEdit}
            value={form.social.instagram}
            onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })}
            placeholder="URL Instagram"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
          />
          <input
            type="text"
            disabled={!canEdit}
            value={form.social.linkedin}
            onChange={(e) => setForm({ ...form, social: { ...form.social, linkedin: e.target.value } })}
            placeholder="URL LinkedIn"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
          />
          <input
            type="text"
            disabled={!canEdit}
            value={form.social.twitter}
            onChange={(e) => setForm({ ...form, social: { ...form.social, twitter: e.target.value } })}
            placeholder="URL X / Twitter"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
          />
        </div>
      </section>

      {/* SEO Global */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-sm font-semibold">SEO Global</h3>
        <div>
          <label className="block text-xs font-medium mb-1">Meta Title Default</label>
          <input
            type="text"
            disabled={!canEdit}
            value={form.seo.metaTitle}
            onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaTitle: e.target.value } })}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Meta Description Default</label>
          <textarea
            rows={2}
            disabled={!canEdit}
            value={form.seo.metaDescription}
            onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaDescription: e.target.value } })}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
      </section>

      <MediaPickerModal
        open={Boolean(pickerField)}
        media={media}
        onMediaAdded={onMediaAdded}
        onSelect={(url) => {
          if (pickerField === 'logoUrl') setForm({ ...form, logoUrl: url });
          if (pickerField === 'faviconUrl') setForm({ ...form, faviconUrl: url });
          if (pickerField === 'ogImage') setForm({ ...form, seo: { ...form.seo, ogImage: url } });
          setPickerField(null);
        }}
        onClose={() => setPickerField(null)}
      />
    </form>
  );
}
