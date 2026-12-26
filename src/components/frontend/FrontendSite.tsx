import React, { useMemo, useState } from 'react';
import { Menu, X, Lock, Search, ArrowUpRight } from 'lucide-react';
import type { BlogPost, CmsPage, MenuItem, SiteSettings } from '../../types/cms.ts';
import { formatDateId, safeUrl, sanitizeHtml } from '../../lib/sanitize.ts';
import { SectionRenderer } from './SectionRenderer.tsx';
import { SmartImage } from '../ui/SmartImage.tsx';
import { ThemeToggle } from '../ui/ThemeToggle.tsx';

interface FrontendSiteProps {
  settings: SiteSettings;
  menus: MenuItem[];
  pages: CmsPage[];
  posts: BlogPost[];
  activeSlug: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (url: string) => void;
}

export function BrandMark({ color = '#c5f06b' }: { color?: string }) {
  return (
    <span
      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border shrink-0 transition-transform duration-200 hover:scale-105"
      style={{ borderColor: color, color }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="M4 18L12 5l8 13H4z" />
        <line x1="9" y1="14" x2="15" y2="14" />
      </svg>
    </span>
  );
}

export function FrontendSite({
  settings,
  menus,
  pages,
  posts,
  activeSlug,
  theme,
  onToggleTheme,
  onNavigate,
}: FrontendSiteProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const normalizedSlug = activeSlug === '' ? '/' : activeSlug;
  const page =
    normalizedSlug === '/'
      ? pages.find((p) => p.isHomepage) || pages.find((p) => p.slug === '/') || pages[0]
      : pages.find((p) => p.slug === normalizedSlug);

  const headerMenus = menus.filter((m) => m.location === 'header' || m.location === 'both').slice(0, 5);
  const footerMenus = menus.filter((m) => m.location === 'footer' || m.location === 'both');
  const primary = settings.primaryColor || '#c5f06b';
  const isPureIframePage =
    Boolean(page) &&
    page!.sections.length === 1 &&
    page!.sections[0].type === 'iframe' &&
    Boolean(page!.sections[0].content.iframeFullBleed);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: pages.slice(0, 4), posts: posts.slice(0, 3) };
    return {
      pages: pages.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.seo.description || '').toLowerCase().includes(q)
      ),
      posts: posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q)
      ),
    };
  }, [pages, posts, searchQuery]);

  function handleNav(url: string) {
    setDrawerOpen(false);
    setSearchOpen(false);
    onNavigate(url);
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-[#f5f3ec] dark:bg-[#0f2137] text-[#0f2137] dark:text-[#f8fafc] transition-colors duration-300"
      style={{ fontFamily: `'${settings.fontFamily || 'Plus Jakarta Sans'}', 'DM Sans', system-ui, sans-serif` }}
    >
      {/* Minimalist Full-Bleed Header matching deep navy editorial style */}
      <header className="sticky top-0 z-40 h-16 px-5 sm:px-10 lg:px-14 bg-[#f5f3ec]/90 dark:bg-[#0f2137]/90 backdrop-blur-md border-b border-[#0f2137]/10 dark:border-white/8 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {settings.logoUrl ? (
            <img
              src={safeUrl(settings.logoUrl)}
              alt={settings.siteName}
              className="h-7 w-7 rounded-sm object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <BrandMark color={theme === 'dark' ? primary : '#0f2137'} />
          )}
          <span className="text-sm sm:text-[15px] font-bold tracking-tight uppercase text-[#0f2137] dark:text-white">
            {settings.siteName}
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-[12px] font-medium tracking-[0.06em] uppercase text-[#0f2137]/70 dark:text-slate-300">
          {headerMenus.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.url)}
              className="hover:text-[#0f2137] dark:hover:text-[#c5f06b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari halaman atau artikel"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#0f2137]/70 dark:text-slate-300 hover:bg-[#0f2137]/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('/admin')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold tracking-wide rt-btn-lime cursor-pointer whitespace-nowrap"
          >
            <span>{settings.headerCtaText || 'Admin Panel'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Buka menu"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#0f2137]/80 dark:text-slate-200 hover:bg-[#0f2137]/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Quick Slide Drawer */}
      {drawerOpen && (
        <div className="fixed top-16 right-4 sm:right-10 z-50 w-72 rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-[#f5f3ec] dark:bg-[#132943] shadow-2xl p-5 animate-fade-in">
          <div className="space-y-1">
            {headerMenus.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.url)}
                className="block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-[#0f2137] dark:text-slate-100 hover:bg-[#0f2137]/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="my-4 border-t border-[#0f2137]/10 dark:border-white/10" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-medium text-[#0f2137]/70 dark:text-slate-300">Tema Tampilan</span>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
          <button
            type="button"
            onClick={() => handleNav('/admin')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-bold rt-btn-lime cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Buka Admin Panel</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {!page ? (
          <div className="max-w-3xl mx-auto px-6 py-28 text-center animate-fade-in">
            <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
            <p className="mt-3 text-sm text-[#0f2137]/70 dark:text-slate-300">
              Alamat <span className="font-mono">{normalizedSlug}</span> belum tersedia atau masih berstatus draf.
            </p>
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="mt-6 px-5 py-2.5 rounded-md text-xs font-bold rt-btn-lime cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        ) : page.sections.length === 0 ? (
          <div className="max-w-3xl mx-auto px-6 py-28 text-center">
            <h1 className="text-3xl font-bold">{page.title}</h1>
            <p className="mt-3 text-sm text-[#0f2137]/70 dark:text-slate-300">
              Halaman ini belum memiliki section. Tambahkan melalui Visual Page Builder di /admin.
            </p>
          </div>
        ) : (
          page.sections.map((section) => (
            <SectionRenderer
              key={section.id}
              section={section}
              settings={settings}
              posts={posts}
              theme={theme}
              onNavigate={handleNav}
              onSelectPost={setSelectedPost}
            />
          ))
        )}
      </main>

      {/* Quiet Editorial Footer (hidden on pure edge-to-edge full iframe pages) */}
      {!isPureIframePage && (
        <footer className="bg-[#eae7dc] dark:bg-[#091524] border-t border-[#0f2137]/10 dark:border-white/8">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-12 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              <div className="md:col-span-5">
                <div className="inline-flex items-center gap-2.5">
                  <BrandMark color={theme === 'dark' ? primary : '#0f2137'} />
                  <span className="text-base font-bold uppercase tracking-tight text-[#0f2137] dark:text-white">
                    {settings.siteName}
                  </span>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-[#0f2137]/70 dark:text-slate-400 max-w-sm">
                  {settings.footerTagline || settings.description}
                </p>
              </div>
              <div className="md:col-span-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f2137]/50 dark:text-slate-500">
                  Navigasi
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#0f2137]/80 dark:text-slate-300">
                  {footerMenus.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => handleNav(m.url)}
                        className="hover:text-[#0f2137] dark:hover:text-[#c5f06b] transition-colors cursor-pointer"
                      >
                        {m.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f2137]/50 dark:text-slate-500">
                  Kontak &amp; Pengelolaan
                </p>
                <div className="mt-3 space-y-1.5 text-sm text-[#0f2137]/75 dark:text-slate-300">
                  <p>{settings.contact.email}</p>
                  <p className="tabular-nums">{settings.contact.phone}</p>
                  <p>{settings.contact.hours}</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <ThemeToggle theme={theme} onToggle={onToggleTheme} />
                  <button
                    type="button"
                    onClick={() => handleNav('/admin')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold rt-btn-lime cursor-pointer whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-12 pt-6 border-t border-[#0f2137]/10 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#0f2137]/60 dark:text-slate-500">
              <p>{settings.footerText}</p>
              <div className="flex items-center gap-5">
                {settings.social.instagram && (
                  <a href={safeUrl(settings.social.instagram)} target="_blank" rel="noreferrer" className="hover:text-[#c5f06b] transition-colors">
                    Instagram
                  </a>
                )}
                {settings.social.linkedin && (
                  <a href={safeUrl(settings.social.linkedin)} target="_blank" rel="noreferrer" className="hover:text-[#c5f06b] transition-colors">
                    LinkedIn
                  </a>
                )}
                {settings.social.twitter && (
                  <a href={safeUrl(settings.social.twitter)} target="_blank" rel="noreferrer" className="hover:text-[#c5f06b] transition-colors">
                    X
                  </a>
                )}
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#060e18]/75 backdrop-blur-sm p-4 pt-20"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in w-full max-w-lg rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-[#f5f3ec] dark:bg-[#132943] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#0f2137]/10 dark:border-white/10">
              <Search className="w-4 h-4 text-[#0f2137]/60 dark:text-[#c5f06b] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari halaman atau artikel..."
                className="flex-1 bg-transparent text-sm text-[#0f2137] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto cms-scroll space-y-4">
              {searchResults.pages.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Halaman
                  </p>
                  <div className="space-y-1">
                    {searchResults.pages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleNav(p.slug)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md text-left text-sm hover:bg-[#0f2137]/8 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <span className="font-semibold text-[#0f2137] dark:text-white">{p.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#0f2137]/60 dark:text-[#c5f06b]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searchResults.posts.length > 0 && (
                <div>
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Artikel
                  </p>
                  <div className="space-y-1">
                    {searchResults.posts.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setSelectedPost(post);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md text-left text-sm hover:bg-[#0f2137]/8 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <span className="font-medium text-[#0f2137] dark:text-slate-100 truncate pr-3">{post.title}</span>
                        <span className="text-xs text-[#0f2137]/60 dark:text-[#c5f06b] shrink-0">{post.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searchResults.pages.length === 0 && searchResults.posts.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">Tidak ada hasil untuk “{searchQuery}”.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Blog Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#060e18]/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedPost(null)}
          role="dialog"
          aria-modal="true"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] overflow-y-auto cms-scroll rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-[#f5f3ec] dark:bg-[#132943] shadow-2xl"
          >
            <div className="relative h-56 sm:h-64 bg-[#091524]">
              <SmartImage src={selectedPost.featuredImage} alt={selectedPost.title} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-md bg-[#091524]/80 text-white flex items-center justify-center hover:bg-[#091524] transition-colors cursor-pointer"
                aria-label="Tutup artikel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-medium text-[#0f2137]/60 dark:text-[#c5f06b]">
                {selectedPost.category} · {selectedPost.author} · {formatDateId(selectedPost.publishedAt)} · {selectedPost.readTime}
              </p>
              <h2 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0f2137] dark:text-white">
                {selectedPost.title}
              </h2>
              <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#0f2137]/80 dark:text-slate-200">
                {selectedPost.content.includes('<') ? (
                  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(selectedPost.content) }} />
                ) : (
                  selectedPost.content.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>)
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
