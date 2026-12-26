import React, { useEffect, useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Database, ShieldCheck } from 'lucide-react';
import type { SafeUser } from '../../types/cms.ts';
import { apiRequest, getAuthToken } from '../../lib/api.ts';
import { formatBytes, formatDateTimeId } from '../../lib/sanitize.ts';
import { ConfirmModal } from '../ui/ConfirmModal.tsx';
import { useToast } from '../ui/Toast.tsx';

interface SnapshotInfo {
  filename: string;
  size: number;
  createdAt: string;
}

interface BackupRestoreViewProps {
  currentUser: SafeUser;
  onRefresh: () => Promise<void>;
}

export function BackupRestoreView({ currentUser, onRefresh }: BackupRestoreViewProps) {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [snapshots, setSnapshots] = useState<SnapshotInfo[]>([]);
  const [pendingImport, setPendingImport] = useState<Record<string, unknown> | null>(null);
  const [restoreFile, setRestoreFile] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  async function loadSnapshots() {
    try {
      const list = await apiRequest<SnapshotInfo[]>('/api/admin/backup/snapshots');
      setSnapshots(list);
    } catch {
      // ignore if restricted
    }
  }

  useEffect(() => {
    if (currentUser.role === 'super_admin') loadSnapshots();
  }, [currentUser.role]);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
        <ShieldCheck className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="mt-3 text-base font-semibold">Akses Terbatas</h3>
        <p className="mt-1 text-sm text-slate-500">
          Fitur Backup & Restore database hanya tersedia untuk Super Admin.
        </p>
      </div>
    );
  }

  async function handleExport() {
    try {
      const token = getAuthToken();
      const res = await fetch('/api/admin/backup/export', {
        credentials: 'include',
        headers: {
          'X-Requested-With': 'KarsaCMS',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error('Gagal mengekspor backup.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `karsa-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('File backup JSON berhasil diunduh.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal ekspor backup.', 'error');
    }
  }

  async function handleCreateSnapshot() {
    setBusy(true);
    try {
      await apiRequest('/api/admin/backup/snapshot', {
        method: 'POST',
        body: JSON.stringify({ label: 'manual' }),
      });
      await loadSnapshots();
      showToast('Snapshot cadangan dibuat di server.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal membuat snapshot.', 'error');
    } finally {
      setBusy(false);
    }
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as Record<string, unknown>;
        if (!Array.isArray(parsed.pages) || !parsed.settings || !Array.isArray(parsed.menus)) {
          throw new Error('Struktur JSON tidak sesuai format backup Karsa CMS.');
        }
        setPendingImport(parsed);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'File JSON tidak valid.', 'error');
      }
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function confirmImport() {
    if (!pendingImport) return;
    setBusy(true);
    try {
      await apiRequest('/api/admin/backup/import', {
        method: 'POST',
        body: JSON.stringify(pendingImport),
      });
      setPendingImport(null);
      await loadSnapshots();
      await onRefresh();
      showToast('Database berhasil dipulihkan dari file JSON.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengimpor backup.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function confirmRestoreSnapshot() {
    if (!restoreFile) return;
    setBusy(true);
    try {
      await apiRequest(`/api/admin/backup/restore/${encodeURIComponent(restoreFile)}`, {
        method: 'POST',
      });
      setRestoreFile(null);
      await loadSnapshots();
      await onRefresh();
      showToast('Snapshot berhasil dipulihkan.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memulihkan snapshot.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetDefaults() {
    setBusy(true);
    try {
      await apiRequest('/api/admin/backup/reset', { method: 'POST' });
      setConfirmReset(false);
      await loadSnapshots();
      await onRefresh();
      showToast('Konten website dikembalikan ke default.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mereset konten.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Backup & Restore
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Ekspor, impor, dan pulihkan seluruh database JSON website Anda (halaman, artikel, menu, media, dan pengaturan).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">Export Database JSON</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Unduh seluruh data halaman, artikel, menu, dan pengaturan dalam satu file JSON (tanpa hash password).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md rt-btn-lime text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download JSON
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">Import Database JSON</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Validasi struktur otomatis dan pembuatan snapshot pengaman sebelum data ditimpa.
            </p>
          </div>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleFileSelected} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Pilih File JSON
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">Reset Konten Default</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Kembalikan halaman dan pengaturan awal Karsa Studio. Akun admin tetap aman.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset ke Default
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-semibold">Snapshot Tersimpan di Server</h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleCreateSnapshot}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Buat Snapshot Baru
          </button>
        </div>
        {snapshots.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Belum ada snapshot tersimpan. Klik "Buat Snapshot Baru" untuk menyimpan cadangan cepat.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {snapshots.map((snap) => (
              <div key={snap.filename} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-mono text-xs text-slate-800 dark:text-slate-200">{snap.filename}</p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    {formatDateTimeId(snap.createdAt)} · {formatBytes(snap.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRestoreFile(snap.filename)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Pulihkan
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingImport)}
        title="Konfirmasi Import Database?"
        description="File JSON valid dan siap dipulihkan. Snapshot otomatis akan dibuat terlebih dahulu sebelum data halaman, menu, artikel, dan pengaturan diperbarui."
        confirmLabel="Pulihkan Sekarang"
        busy={busy}
        onConfirm={confirmImport}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmModal
        open={Boolean(restoreFile)}
        title="Pulihkan dari snapshot ini?"
        description={`Data saat ini akan diganti dengan isi snapshot "${restoreFile}".`}
        confirmLabel="Pulihkan Snapshot"
        busy={busy}
        onConfirm={confirmRestoreSnapshot}
        onCancel={() => setRestoreFile(null)}
      />

      <ConfirmModal
        open={confirmReset}
        title="Reset seluruh konten ke default?"
        description="Semua halaman, artikel, menu, dan pengaturan akan dikembalikan ke contoh awal Karsa Studio. Akun admin tidak akan dihapus."
        confirmLabel="Ya, Reset Konten"
        destructive
        busy={busy}
        onConfirm={handleResetDefaults}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
