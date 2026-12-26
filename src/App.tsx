import { useCallback, useEffect, useState } from 'react';
import type { PublicSiteBootstrap } from './types/cms.ts';
import { DEFAULT_MENUS, DEFAULT_PAGES, DEFAULT_POSTS, DEFAULT_SETTINGS } from './lib/defaultData.ts';
import { ToastProvider } from './components/ui/Toast.tsx';
import { FrontendSite } from './components/frontend/FrontendSite.tsx';
import { AdminPanel } from './components/admin/AdminPanel.tsx';

function readStoredTheme(): 'light' | 'dark' | null {
  try {
    const val = window.localStorage.getItem('karsa_theme');
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStoredTheme() || 'dark');
  const [loading, setLoading] = useState(true);
  const [siteData, setSiteData] = useState<PublicSiteBootstrap>({
    settings: DEFAULT_SETTINGS,
    menus: DEFAULT_MENUS,
    pages: DEFAULT_PAGES.filter((p) => p.status === 'published'),
    posts: DEFAULT_POSTS.filter((p) => p.status === 'published'),
  });

  // Apply .dark class to <html> element for Tailwind v4 custom dark variant
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as PublicSiteBootstrap;
      setSiteData(data);
      // Apply global CSS variables from CMS settings
      document.documentElement.style.setProperty('--cms-primary', data.settings.primaryColor || '#c5f06b');
      document.documentElement.style.setProperty('--cms-secondary', data.settings.secondaryColor || '#0f2137');
      if (!readStoredTheme() && (data.settings.defaultTheme === 'dark' || data.settings.defaultTheme === 'light')) {
        setTheme(data.settings.defaultTheme);
      }
    } catch {
      // Keep default seeded view if network hiccups briefly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname || '/');
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update document SEO title & meta description based on active page or admin route
  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      document.title = `Admin Panel — ${siteData.settings.siteName}`;
      return;
    }
    const page =
      pathname === '/'
        ? siteData.pages.find((p) => p.isHomepage) || siteData.pages.find((p) => p.slug === '/')
        : siteData.pages.find((p) => p.slug === pathname);

    const title = page?.seo.title || siteData.settings.seo.metaTitle || siteData.settings.siteName;
    const desc = page?.seo.description || siteData.settings.seo.metaDescription || siteData.settings.description;
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [pathname, siteData]);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('karsa_theme', next);
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  }

  function handleNavigate(url: string) {
    if (!url || url === '#') return;
    if (/^https?:\/\//i.test(url) || url.startsWith('mailto:') || url.startsWith('tel:')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    const [targetPathRaw, hash] = url.split('#');
    const targetPath = targetPathRaw || '/';

    if (targetPath !== pathname) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
    }

    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

  return (
    <ToastProvider>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center bg-[#f5f3ec] dark:bg-[#0f2137]">
          <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-300">
            <div className="w-7 h-7 rounded-full border-2 border-[#4d7c0f] dark:border-[#c5f06b] border-t-transparent animate-spin" />
            <span className="text-xs font-medium">Memuat {siteData.settings.siteName}...</span>
          </div>
        </div>
      ) : isAdmin ? (
        <AdminPanel
          siteName={siteData.settings.siteName}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSiteDataUpdated={fetchSiteData}
          onNavigatePublic={(slug) => handleNavigate(slug || '/')}
        />
      ) : (
        <FrontendSite
          settings={siteData.settings}
          menus={siteData.menus}
          pages={siteData.pages}
          posts={siteData.posts}
          activeSlug={pathname}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavigate}
        />
      )}
    </ToastProvider>
  );
}
