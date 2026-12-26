import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, ShieldCheck } from 'lucide-react';
import type { SafeUser, UserRole } from '../../types/cms.ts';
import { formatDateId, roleLabel } from '../../lib/sanitize.ts';
import { apiRequest } from '../../lib/api.ts';
import { ConfirmModal } from '../ui/ConfirmModal.tsx';
import { useToast } from '../ui/Toast.tsx';

interface UsersViewProps {
  currentUser: SafeUser;
}

export function UsersView({ currentUser }: UsersViewProps) {
  const { showToast } = useToast();
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Partial<SafeUser> & { password?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SafeUser | null>(null);

  async function loadUsers() {
    setLoading(true);
    try {
      const list = await apiRequest<SafeUser[]>('/api/admin/users');
      setUsers(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat daftar user.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (currentUser.role === 'super_admin') {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [currentUser.role]);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
        <ShieldCheck className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="mt-3 text-base font-semibold">Akses Terbatas</h3>
        <p className="mt-1 text-sm text-slate-500">
          Hanya Super Admin yang dapat mengelola akun pengguna dan hak akses.
        </p>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.username?.trim()) {
      showToast('Username wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/users/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        showToast('Akun pengguna diperbarui.', 'success');
      } else {
        await apiRequest('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        showToast('Pengguna baru berhasil ditambahkan.', 'success');
      }
      setEditing(null);
      await loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan pengguna.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadUsers();
      showToast('Akun pengguna dihapus.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus pengguna.', 'error');
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            User Management
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Atur akun, password terenkripsi (scrypt), status aktif, dan peran (Super Admin, Admin, Editor).
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ username: '', fullName: '', email: '', role: 'editor', active: true, password: '' })
          }
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah User</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500">
              <th className="px-5 py-3.5">Pengguna</th>
              <th className="px-5 py-3.5">Hak Akses</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Terdaftar</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                  Memuat daftar pengguna...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{u.fullName}</p>
                    <p className="text-xs text-slate-500 font-mono">
                      @{u.username} {u.email ? `· ${u.email}` : ''}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-700 dark:text-slate-300">{roleLabel(u.role)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-medium ${
                        u.active ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {u.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500 tabular-nums">
                    {formatDateId(u.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...u, password: '' })}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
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
            className="animate-fade-in w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing.id ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={editing.username || ''}
                  onChange={(e) => setEditing({ ...editing, username: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Hak Akses</label>
                <select
                  value={editing.role || 'editor'}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value as UserRole })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={editing.fullName || ''}
                onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                type="email"
                value={editing.email || ''}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {editing.id ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password (min. 8 karakter)'}
              </label>
              <input
                type="password"
                required={!editing.id}
                minLength={editing.id ? 0 : 8}
                value={editing.password || ''}
                onChange={(e) => setEditing({ ...editing, password: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active !== false}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="rounded border-slate-300 text-[#4d7c0f]"
              />
              <span>Akun aktif (diizinkan login)</span>
            </label>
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
                {saving ? 'Menyimpan...' : 'Simpan User'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus akun pengguna?"
        description={`Pengguna "@${deleteTarget?.username}" akan dihapus dan sesinya langsung diakhiri.`}
        confirmLabel="Hapus User"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
