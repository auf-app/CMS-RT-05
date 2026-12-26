import React, { useEffect, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import { GripVertical, Plus, Trash2, Save } from 'lucide-react';
import type { CmsPage, MenuItem, SafeUser } from '../../types/cms.ts';
import { apiRequest } from '../../lib/api.ts';
import { uid } from '../../lib/sanitize.ts';
import { useToast } from '../ui/Toast.tsx';

interface MenuManagerViewProps {
  menus: MenuItem[];
  pages: CmsPage[];
  user: SafeUser;
  onRefresh: () => Promise<void>;
}

export function MenuManagerView({ menus, pages, user, onRefresh }: MenuManagerViewProps) {
  const { showToast } = useToast();
  const [items, setItems] = useState<MenuItem[]>(() => structuredClone(menus));
  const [saving, setSaving] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const canEdit = user.role === 'super_admin' || user.role === 'admin';

  useEffect(() => {
    setItems(structuredClone(menus));
  }, [menus]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || !canEdit) return;
    const sortable = Sortable.create(el, {
      animation: 160,
      handle: '.menu-drag',
      ghostClass: 'sortable-ghost',
      onEnd: (evt) => {
        const { oldIndex, newIndex } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        const copy = [...itemsRef.current];
        const [moved] = copy.splice(oldIndex, 1);
        copy.splice(newIndex, 0, moved);
        setItems(copy.map((m, i) => ({ ...m, order: i })));
      },
    });
    return () => sortable.destroy();
  }, [items.length, canEdit]);

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        id: uid('menu'),
        label: 'Menu Baru',
        url: '/',
        location: 'both',
        order: prev.length,
      },
    ]);
  }

  async function saveMenus() {
    setSaving(true);
    try {
      await apiRequest('/api/admin/menus', {
        method: 'PUT',
        body: JSON.stringify({ menus: items.map((m, i) => ({ ...m, order: i })) }),
      });
      await onRefresh();
      showToast('Susunan menu navigasi berhasil disimpan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan menu.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Menu Navigation
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Seret untuk mengurutkan tautan navigasi pada header dan footer website.
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Link</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={saveMenus}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md rt-btn-lime text-sm font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Menu'}</span>
            </button>
          </div>
        )}
      </div>

      <div ref={listRef} className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <span className="menu-drag text-slate-400 cursor-grab active:cursor-grabbing shrink-0">
              <GripVertical className="w-4 h-4" />
            </span>
            <input
              type="text"
              disabled={!canEdit}
              value={item.label}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, label: e.target.value };
                setItems(next);
              }}
              placeholder="Label menu"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={item.url}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, url: e.target.value };
                  setItems(next);
                }}
                placeholder="/slug atau #section"
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              {canEdit && (
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const next = [...items];
                    next[idx] = { ...item, url: e.target.value };
                    setItems(next);
                  }}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-xs max-w-[110px]"
                >
                  <option value="">Halaman</option>
                  {pages.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
                  <option value="/#tentang">#tentang</option>
                  <option value="/#layanan">#layanan</option>
                  <option value="/#portofolio">#portofolio</option>
                  <option value="/#artikel">#artikel</option>
                  <option value="/#kontak">#kontak</option>
                </select>
              )}
            </div>
            <select
              disabled={!canEdit}
              value={item.location}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, location: e.target.value as 'header' | 'footer' | 'both' };
                setItems(next);
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="both">Header & Footer</option>
              <option value="header">Header Saja</option>
              <option value="footer">Footer Saja</option>
            </select>
            {canEdit && (
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((m) => m.id !== item.id))}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                aria-label="Hapus menu"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
