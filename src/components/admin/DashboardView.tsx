import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { FileText, Mail, Check, Trash2, ArrowRight } from 'lucide-react';
import type { AdminDashboardStats, ContactMessage, SafeUser } from '../../types/cms.ts';
import { formatDateTimeId, roleLabel } from '../../lib/sanitize.ts';
import { apiRequest } from '../../lib/api.ts';
import { useToast } from '../ui/Toast.tsx';

interface DashboardViewProps {
  stats: AdminDashboardStats | null;
  user: SafeUser;
  theme: 'light' | 'dark';
  onGoTo: (tab: string) => void;
}

export function DashboardView({ stats, user, theme, onGoTo }: DashboardViewProps) {
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  const canReadMessages = user.role === 'super_admin' || user.role === 'admin';

  useEffect(() => {
    if (!canReadMessages) return;
    setLoadingMsgs(true);
    apiRequest<ContactMessage[]>('/api/admin/messages')
      .then(setMessages)
      .catch(() => {})
      .finally(() => setLoadingMsgs(false));
  }, [canReadMessages]);

  useEffect(() => {
    if (!stats || !canvasRef.current) return;
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const isDark = theme === 'dark';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)';
    const textColor = isDark ? '#94a3b8' : '#475569';

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: stats.weeklySeries.map((d) => d.label),
        datasets: [
          {
            label: 'Halaman',
            data: stats.weeklySeries.map((d) => d.pages),
            backgroundColor: isDark ? '#c5f06b' : '#4d7c0f',
            borderRadius: 6,
            maxBarThickness: 28,
          },
          {
            label: 'Artikel',
            data: stats.weeklySeries.map((d) => d.posts),
            backgroundColor: isDark ? '#92ba6b' : '#0f2137',
            borderRadius: 6,
            maxBarThickness: 28,
          },
          {
            label: 'Media',
            data: stats.weeklySeries.map((d) => d.media),
            backgroundColor: isDark ? '#64748b' : '#5b6d80',
            borderRadius: 6,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: textColor,
              boxWidth: 10,
              boxHeight: 10,
              font: { size: 12, family: 'DM Sans, sans-serif' },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 12 } },
          },
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, precision: 0, color: textColor, font: { size: 12 } },
            grid: { color: gridColor },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [stats, theme]);

  async function toggleRead(msg: ContactMessage) {
    try {
      const updated = await apiRequest<ContactMessage>(`/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ read: !msg.read }),
      });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
    } catch {
      showToast('Gagal memperbarui status pesan.', 'error');
    }
  }

  async function deleteMessage(id: string) {
    try {
      await apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast('Pesan dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus pesan.', 'error');
    }
  }

  if (!stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
      </div>
    );
  }

  const kpis = [
    { label: 'Total Halaman', value: stats.totalPages, hint: 'Kelola di Page Manager', tab: 'pages' },
    { label: 'Halaman Published', value: stats.publishedPages, hint: 'Aktif di frontend', tab: 'pages' },
    { label: 'Halaman Draft', value: stats.draftPages, hint: 'Belum dipublikasikan', tab: 'pages' },
    { label: 'Total Artikel', value: stats.totalPosts, hint: `${stats.publishedPosts} tayang`, tab: 'posts' },
    { label: 'Total User', value: stats.totalUsers, hint: `${stats.totalMedia} aset media`, tab: user.role === 'super_admin' ? 'users' : 'media' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Halo, {user.fullName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Masuk sebagai {roleLabel(user.role)}. Ringkasan aktivitas dan konten website Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onGoTo('builder')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md rt-btn-lime text-xs font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap"
        >
          <span>Buka Page Builder</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onGoTo(item.tab)}
            className="text-left rounded-xl border border-[#0f2137]/10 dark:border-white/10 bg-white dark:bg-[#091524] p-5 hover:border-[#4d7c0f] dark:hover:border-[#c5f06b]/60 shadow-xs transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</p>
            <p
              className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                i % 2 === 0 ? 'text-[#4d7c0f] dark:text-[#c5f06b]' : 'text-[#0f2137] dark:text-[#f5f3ec]'
              }`}
            >
              {item.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.hint}</p>
          </button>
        ))}
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Statistik Pembaruan 7 Hari Terakhir
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Jumlah halaman, artikel, dan media yang diperbarui per hari.
              </p>
            </div>
          </div>
          <div className="h-64 w-full relative">
            <canvas ref={canvasRef} />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Aktivitas Terakhir
            </h3>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-64 cms-scroll pr-1">
            {stats.recentActivity.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">Belum ada aktivitas.</p>
            ) : (
              stats.recentActivity.map((act) => (
                <div key={act.id} className="py-3 first:pt-0">
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="font-medium">{act.actor}</span> {act.action.toLowerCase()}{' '}
                    <span className="font-medium">{act.target}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatDateTimeId(act.timestamp)} · {roleLabel(act.role)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Contact Form Inbox */}
      {canReadMessages && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Pesan Masuk dari Formulir Kontak
              </h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {messages.filter((m) => !m.read).length} belum dibaca · {messages.length} total
            </span>
          </div>
          {loadingMsgs ? (
            <p className="text-xs text-slate-500 py-4">Memuat pesan...</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Belum ada pesan masuk dari pengunjung website.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {messages.slice(0, 8).map((msg) => (
                <div key={msg.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {msg.subject}
                      {!msg.read && (
                        <span className="ml-2 text-xs font-semibold text-[#4d7c0f] dark:text-[#c5f06b]">
                          Baru
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {msg.name} · {msg.email} · {formatDateTimeId(msg.createdAt)}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {msg.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleRead(msg)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{msg.read ? 'Tandai Baru' : 'Sudah Dibaca'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMessage(msg.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      aria-label="Hapus pesan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
