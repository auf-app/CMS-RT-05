import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  LayoutTemplate,
  Images,
  Menu as MenuIcon,
  Newspaper,
  Settings,
  Users,
  DatabaseBackup,
  LogOut,
  ExternalLink,
  X,
} from 'lucide-react';
import type {
  AdminDashboardStats,
  BlogPost,
  CmsPage,
  MediaItem,
  MenuItem,
  SafeUser,
  SiteSettings,
} from '../../types/cms.ts';
import { apiRequest, setAuthToken } from '../../lib/api.ts';
import { roleLabel } from '../../lib/sanitize.ts';
import { useToast } from '../ui/Toast.tsx';
import { ThemeToggle } from '../ui/ThemeToggle.tsx';
import { AdminAuthGate } from './AdminAuthGate.tsx';
import { DashboardView } from './DashboardView.tsx';
import { PageManagerView } from './PageManagerView.tsx';
import { VisualPageBuilder } from './VisualPageBuilder.tsx';
import { MediaLibraryView } from './MediaLibraryView.tsx';
import { MenuManagerView } from './MenuManagerView.tsx';
import { BlogManagerView } from './BlogManagerView.tsx';
import { SettingsView } from './SettingsView.tsx';
import { UsersView } from './UsersView.tsx';
import { BackupRestoreView } from './BackupRestoreView.tsx';

type AdminTab =
  | 'dashboard'
  | 'pages'
  | 'builder'
  | 'media'
  | 'menus'
  | 'posts'
  | 'settings'
  | 'users'
  | 'backup';

interface AdminPanelProps {
  siteName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSiteDataUpdated: () => Promise<void>;
  onNavigatePublic: (slug: string) => void;
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  superOnly?: boolean;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pages', label: 'Page Manager', icon: FileText },
  { id: 'builder', label: 'Visual Page Builder', icon: LayoutTemplate },
  { id: 'media', label: 'Media Library', icon: Images },
  { id: 'menus', label: 'Menu Navigation', icon: MenuIcon },
  { id: 'posts', label: 'Blog / Artikel', icon: Newspaper },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings },
  { id: 'users', label: 'User Management', icon: Users, superOnly: true },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup, superOnly: true },
];

export function AdminPanel({
  siteName,
  theme,
  onToggleTheme,
  onSiteDataUpdated,
  onNavigatePublic,
}: AdminPanelProps) {
  const { showToast } = useToast();
  const [authChecked, setAuthChecked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [builderPageId, setBuilderPageId] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    try {
      const status = await apiRequest<{
        needsSetup: boolean;
        authenticated: boolean;
        user: SafeUser | null;
      }>('/api/auth/status');
      setNeedsSetup(status.needsSetup);
      setUser(status.authenticated ? status.user : null);
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [dStats, dPages, dPosts, dMedia, dMenus, dSettings] = await Promise.all([
        apiRequest<AdminDashboardStats>('/api/admin/dashboard'),
        apiRequest<CmsPage[]>('/api/admin/pages'),
        apiRequest<BlogPost[]>('/api/admin/posts'),
        apiRequest<MediaItem[]>('/api/admin/media'),
        apiRequest<MenuItem[]>('/api/admin/menus'),
        apiRequest<SiteSettings>('/api/admin/settings'),
      ]);
      setStats(dStats);
      setPages(dPages);
      setPosts(dPosts);
      setMedia(dMedia);
      setMenus(dMenus);
      setSettings(dSettings);
      setBuilderPageId((prev) => prev || dPages[0]?.id || null);
      await onSiteDataUpdated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memuat data admin.', 'error');
    }
  }, [onSiteDataUpdated, showToast]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (user) {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  async function handleLogout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout error
    }
    setAuthToken(null);
    setUser(null);
    setStats(null);
    showToast('Anda telah keluar dari panel admin.', 'info');
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3ec] dark:bg-[#0f2137] text-slate-600 dark:text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 rounded-full border-2 border-[#4d7c0f] dark:border-[#c5f06b] border-t-transparent animate-spin" />
          <p className="text-sm">Memeriksa sesi admin...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AdminAuthGate
        siteName={siteName}
        needsSetup={needsSetup}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onAuthenticated={(u) => {
          setNeedsSetup(false);
          setUser(u);
          showToast(`Selamat datang, ${u.fullName}.`, 'success');
        }}
        onBackToSite={() => onNavigatePublic('/')}
      />
    );
  }

  const currentTabLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard';

  function selectTab(tab: AdminTab) {
    setActiveTab(tab);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen flex bg-[#f5f3ec] dark:bg-[#0f2137] text-[#0f2137] dark:text-[#f5f3ec]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#081320]/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-[#0f2137]/10 dark:border-white/10 bg-white dark:bg-[#091524] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#0f2137]/10 dark:border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigatePublic('/')}
            className="text-base font-bold tracking-tight text-[#0f2137] dark:text-[#c5f06b] truncate cursor-pointer"
          >
            {settings?.siteName || siteName}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-700 dark:hover:text-white"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto cms-scroll p-3 space-y-1">
          {NAV_ITEMS.filter((item) => !item.superOnly || user.role === 'super_admin').map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'rt-btn-lime'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-[#f5f3ec] dark:hover:bg-[#132943] hover:text-[#0f2137] dark:hover:text-[#f5f3ec]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#0f2137]/10 dark:border-white/10 space-y-2">
          <div className="px-3 py-2">
            <p className="text-xs font-bold text-[#0f2137] dark:text-[#f5f3ec] truncate">
              {user.fullName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              @{user.username} · {roleLabel(user.role)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-md text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[#0f2137]/10 dark:border-white/10 bg-white/90 dark:bg-[#091524]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md border border-[#0f2137]/15 dark:border-white/15 text-[#0f2137] dark:text-[#f5f3ec]"
              aria-label="Buka sidebar"
            >
              <MenuIcon className="w-4 h-4" />
            </button>
            <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="font-bold text-[#0f2137] dark:text-[#f5f3ec]">{currentTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#0f2137]/25 dark:border-[#c5f06b]/50 text-xs font-semibold text-[#0f2137] dark:text-[#c5f06b] hover:bg-[#0f2137]/5 dark:hover:bg-[#c5f06b]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Website</span>
            </button>
          </div>
        </header>

        {/* Active Admin View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              user={user}
              theme={theme}
              onGoTo={(t) => selectTab(t as AdminTab)}
            />
          )}

          {activeTab === 'pages' && (
            <PageManagerView
              pages={pages}
              media={media}
              user={user}
              onRefresh={loadAdminData}
              onMediaAdded={(item) => setMedia((prev) => [item, ...prev])}
              onOpenBuilder={(id) => {
                setBuilderPageId(id);
                selectTab('builder');
              }}
              onPreviewSlug={onNavigatePublic}
            />
          )}

          {activeTab === 'builder' && settings && (
            <VisualPageBuilder
              pages={pages}
              selectedPageId={builderPageId}
              settings={settings}
              posts={posts}
              media={media}
              theme={theme}
              onSelectPage={setBuilderPageId}
              onMediaAdded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={loadAdminData}
            />
          )}

          {activeTab === 'media' && (
            <MediaLibraryView
              media={media}
              user={user}
              onRefresh={loadAdminData}
            />
          )}

          {activeTab === 'menus' && (
            <MenuManagerView
              menus={menus}
              pages={pages}
              user={user}
              onRefresh={loadAdminData}
            />
          )}

          {activeTab === 'posts' && (
            <BlogManagerView
              posts={posts}
              media={media}
              onRefresh={loadAdminData}
              onMediaAdded={(item) => setMedia((prev) => [item, ...prev])}
            />
          )}

          {activeTab === 'settings' && settings && (
            <SettingsView
              settings={settings}
              media={media}
              user={user}
              onMediaAdded={(item) => setMedia((prev) => [item, ...prev])}
              onRefresh={loadAdminData}
            />
          )}

          {activeTab === 'users' && <UsersView currentUser={user} />}

          {activeTab === 'backup' && (
            <BackupRestoreView currentUser={user} onRefresh={loadAdminData} />
          )}
        </main>
      </div>
    </div>
  );
}
