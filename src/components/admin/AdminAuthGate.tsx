import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import type { SafeUser } from '../../types/cms.ts';
import { apiRequest, setAuthToken } from '../../lib/api.ts';
import { ThemeToggle } from '../ui/ThemeToggle.tsx';
import { BrandMark } from '../frontend/FrontendSite.tsx';

interface AdminAuthGateProps {
  siteName: string;
  needsSetup: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthenticated: (user: SafeUser) => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  siteName,
  needsSetup,
  theme,
  onToggleTheme,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [username, setUsername] = useState(needsSetup ? 'admin' : '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (username.trim().length < 3) {
        setError('Username minimal 3 karakter.');
        return;
      }
      if (password.length < 8) {
        setError('Password minimal 8 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/setup', {
          method: 'POST',
          body: JSON.stringify({
            username: username.trim(),
            fullName: fullName.trim() || 'Super Admin',
            email: email.trim(),
            password,
            rememberMe,
          }),
        });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal membuat akun Super Admin.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: SafeUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password, rememberMe }),
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa kembali kredensial Anda.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col bg-[#f5f3ec] dark:bg-[#0f2137] text-[#0f2137] dark:text-[#f5f3ec]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 right-[6%] w-80 h-80 rounded-full bg-[#92ba6b]/45 dark:bg-[#92ba6b]/35 animate-orb-1"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-5rem] left-[-4rem] w-72 h-72 rounded-full bg-[#5b6d80]/30 dark:bg-[#5b6d80]/40 animate-orb-2"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 rounded-md border border-[#0f2137]/20 dark:border-[#f5f3ec]/25 bg-white/80 dark:bg-[#091524]/80 px-4 py-2 text-xs font-semibold text-[#0f2137] dark:text-[#f5f3ec] hover:bg-white dark:hover:bg-[#132943] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke {siteName}</span>
        </button>
        <div className="bg-white/80 dark:bg-[#091524]/80 rounded-md border border-[#0f2137]/10 dark:border-[#f5f3ec]/15">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
        </div>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-5 py-10">
        <div className="animate-fade-in w-full max-w-md rounded-xl border border-[#0f2137]/12 dark:border-[#f5f3ec]/12 bg-[#f5f3ec] dark:bg-[#091524] p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-3">
            <BrandMark color={theme === 'dark' ? '#c5f06b' : '#0f2137'} />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4d7c0f] dark:text-[#c5f06b]">
                {needsSetup ? 'Pengaturan Awal' : 'Admin Panel'}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{siteName}</p>
            </div>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0f2137] dark:text-[#f5f3ec]">
            {needsSetup ? 'Buat Akun Super Admin' : 'Masuk Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {needsSetup
              ? 'Belum ada akun admin terdaftar. Tetapkan username dan password Super Admin pertama Anda (tersimpan aman dengan hash scrypt).'
              : 'Kelola halaman, Visual Page Builder, artikel, media, dan pengaturan situs.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40 focus:border-[#4d7c0f] dark:focus:border-[#c5f06b]"
              />
            </div>

            {needsSetup && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Nadia Pramudita"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40 focus:border-[#4d7c0f] dark:focus:border-[#c5f06b]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@domainanda.id"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40 focus:border-[#4d7c0f] dark:focus:border-[#c5f06b]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsSetup ? 'Minimal 8 karakter' : 'Masukkan password'}
                  required
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40 focus:border-[#4d7c0f] dark:focus:border-[#c5f06b]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Konfirmasi Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  required
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4d7c0f]/40 dark:focus:ring-[#c5f06b]/40 focus:border-[#4d7c0f] dark:focus:border-[#c5f06b]"
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-[#4d7c0f] focus:ring-[#4d7c0f]"
              />
              <span>Ingat sesi login saya di perangkat ini</span>
            </label>

            {error && (
              <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md rt-btn-lime py-3 text-xs font-bold uppercase tracking-wider disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Memproses...'
                : needsSetup
                  ? 'Aktifkan Super Admin & Masuk'
                  : 'Masuk ke Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
