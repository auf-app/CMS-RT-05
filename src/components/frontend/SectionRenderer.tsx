import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Globe,
  Layers,
  Layout,
  Mail,
  MapPin,
  Palette,
  Phone,
  Shield,
  Zap,
  CheckCircle2,
  Star,
  ExternalLink,
} from 'lucide-react';
import type { BlogPost, PageBlock, PageSection, SiteSettings } from '../../types/cms.ts';
import { formatDateId, safeUrl, sanitizeHtml } from '../../lib/sanitize.ts';
import { SmartImage } from '../ui/SmartImage.tsx';
import { HeroShowcaseVisual } from './HeroShowcaseVisual.tsx';
import { ScrollReveal } from './ScrollReveal.tsx';
import { SEED_MEDIA_URLS } from '../../lib/defaultData.ts';
import { apiRequest } from '../../lib/api.ts';
import { useToast } from '../ui/Toast.tsx';

function renderNamedIcon(name?: string, className = 'w-5 h-5') {
  switch (name) {
    case 'layout':
      return <Layout className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'gauge':
      return <Gauge className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Layers className={className} />;
  }
}

function getPaddingClass(p?: string): string {
  switch (p) {
    case 'sm':
      return 'py-10 md:py-14';
    case 'md':
      return 'py-14 md:py-20';
    case 'xl':
      return 'py-24 md:py-32';
    default:
      return 'py-16 md:py-24';
  }
}

function isSafeEmbedUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  return /^https?:\/\//i.test(trimmed);
}

function IframeEmbed({
  url,
  title,
  heightMode = 'full',
  customHeight = 680,
  fullBleed = false,
  allowFullscreen = true,
}: {
  url?: string;
  title?: string;
  heightMode?: 'full' | '75vh' | '600px' | '480px' | 'custom';
  customHeight?: number;
  fullBleed?: boolean;
  allowFullscreen?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const valid = isSafeEmbedUrl(url);

  const heightStyle: React.CSSProperties =
    heightMode === 'full'
      ? { height: 'calc(100vh - 4rem)', minHeight: '540px' }
      : heightMode === '75vh'
        ? { height: '75vh', minHeight: '420px' }
        : heightMode === '600px'
          ? { height: '600px' }
          : heightMode === '480px'
            ? { height: '480px' }
            : { height: `${Math.max(240, Math.min(2000, customHeight || 680))}px` };

  if (!valid) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center rounded-md border border-dashed border-[#0f2137]/25 dark:border-white/20 bg-white/40 dark:bg-[#091524]/60 p-10 text-center"
        style={{ minHeight: '340px' }}
      >
        <Globe className="w-8 h-8 text-[#0f2137]/40 dark:text-[#c5f06b]/70" />
        <p className="mt-3 text-sm font-semibold text-[#0f2137] dark:text-white">
          Iframe Full Page belum diisi URL
        </p>
        <p className="mt-1 text-xs text-[#0f2137]/60 dark:text-slate-400 max-w-md">
          Masukkan URL <span className="font-mono">https://...</span> yang valid melalui panel Inspector di Visual Page Builder.
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full relative ${fullBleed ? '' : 'rounded-md border border-[#0f2137]/15 dark:border-white/12 overflow-hidden shadow-2xl'}`}>
      {!fullBleed && (
        <div className="h-10 px-4 bg-[#eae7dc] dark:bg-[#091524] border-b border-[#0f2137]/10 dark:border-white/10 flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-[#0f2137] dark:text-slate-200 truncate">
            {title || 'Embedded Page'}
          </span>
          <a
            href={safeUrl(url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#0f2137]/75 dark:text-[#c5f06b] hover:opacity-80 shrink-0"
          >
            <span>Buka Tab Baru</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
      {!loaded && (
        <div className="absolute inset-0 top-0 flex items-center justify-center bg-[#f5f3ec]/80 dark:bg-[#091524]/80 pointer-events-none z-10">
          <div className="flex flex-col items-center gap-2 text-xs text-[#0f2137]/70 dark:text-slate-300">
            <div className="w-6 h-6 rounded-full border-2 border-[#c5f06b] border-t-transparent animate-spin" />
            <span>Memuat halaman iframe...</span>
          </div>
        </div>
      )}
      <iframe
        src={safeUrl(url)}
        title={title || 'Embedded Content'}
        onLoad={() => setLoaded(true)}
        allowFullScreen={allowFullscreen}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        className="w-full bg-white border-0 block"
        style={heightStyle}
      />
    </div>
  );
}

function ContactFormWidget({ submitLabel = 'Kirim Pesan' }: { submitLabel?: string }) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email tidak valid.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Pesan minimal 10 karakter.');
      return;
    }
    setSending(true);
    try {
      await apiRequest('/api/public/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject: subject || 'Pertanyaan dari Website', message }),
      });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Pesan Anda telah dikirim dan tersimpan.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-md border border-[#c5f06b]/40 bg-[#c5f06b]/10 p-8 text-center animate-fade-in">
        <CheckCircle2 className="w-8 h-8 text-[#0f2137] dark:text-[#c5f06b] mx-auto" />
        <h4 className="mt-3 text-base font-bold text-[#0f2137] dark:text-white">
          Terima kasih, pesan Anda sudah diterima.
        </h4>
        <p className="mt-1.5 text-sm text-[#0f2137]/75 dark:text-slate-300">
          Pengurus akan meninjau dan membalas melalui email dalam satu hari kerja.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 px-5 py-2.5 text-xs font-bold rounded-md rt-btn-lime cursor-pointer"
        >
          Kirim Pesan Lain
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-white dark:bg-[#132943] p-6 sm:p-8 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0f2137] dark:text-slate-200 mb-1.5">
            Nama Lengkap
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Adi Wijaya"
            required
            className="w-full rounded-md border border-[#0f2137]/15 dark:border-white/15 bg-[#f5f3ec]/60 dark:bg-[#091524] px-3.5 py-2.5 text-sm text-[#0f2137] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c5f06b]/60 focus:border-[#c5f06b]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0f2137] dark:text-slate-200 mb-1.5">
            Alamat Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            required
            className="w-full rounded-md border border-[#0f2137]/15 dark:border-white/15 bg-[#f5f3ec]/60 dark:bg-[#091524] px-3.5 py-2.5 text-sm text-[#0f2137] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c5f06b]/60 focus:border-[#c5f06b]"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#0f2137] dark:text-slate-200 mb-1.5">
          Topik
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Pertanyaan, usulan kegiatan, atau informasi kas"
          className="w-full rounded-md border border-[#0f2137]/15 dark:border-white/15 bg-[#f5f3ec]/60 dark:bg-[#091524] px-3.5 py-2.5 text-sm text-[#0f2137] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c5f06b]/60 focus:border-[#c5f06b]"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-[#0f2137] dark:text-slate-200 mb-1.5">
          Pesan
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan pesan Anda..."
          required
          className="w-full rounded-md border border-[#0f2137]/15 dark:border-white/15 bg-[#f5f3ec]/60 dark:bg-[#091524] px-3.5 py-2.5 text-sm text-[#0f2137] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c5f06b]/60 focus:border-[#c5f06b] resize-y"
        />
      </div>
      {error && <p className="text-xs font-medium text-red-500">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-xs font-bold rt-btn-lime disabled:opacity-60 cursor-pointer whitespace-nowrap"
      >
        <span>{sending ? 'Mengirim...' : submitLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}

function BlockRenderer({
  block,
  theme,
  onNavigate,
}: {
  block: PageBlock;
  theme: 'light' | 'dark';
  onNavigate: (url: string) => void;
}) {
  const alignClass =
    block.props.align === 'center'
      ? 'text-center items-center'
      : block.props.align === 'right'
        ? 'text-right items-end'
        : 'text-left items-start';

  switch (block.type) {
    case 'iframe':
      return (
        <IframeEmbed
          url={block.props.url}
          title={block.props.iframeTitle || block.props.caption}
          heightMode={
            block.props.iframeHeight === 'full' ||
            block.props.iframeHeight === '75vh' ||
            block.props.iframeHeight === '600px' ||
            block.props.iframeHeight === '480px'
              ? block.props.iframeHeight
              : 'custom'
          }
          customHeight={block.props.height || 600}
          fullBleed={Boolean(block.props.iframeFullBleed)}
        />
      );
    case 'heading': {
      const Tag = block.props.level || 'h3';
      const sizeClass =
        Tag === 'h1'
          ? 'text-3xl md:text-5xl font-bold tracking-tight'
          : Tag === 'h2'
            ? 'text-2xl md:text-3xl font-bold tracking-tight'
            : 'text-xl font-bold tracking-tight';
      return (
        <Tag
          className={`w-full ${sizeClass} ${alignClass.split(' ')[0]}`}
          style={block.props.textColor ? { color: block.props.textColor } : undefined}
        >
          {block.props.text || 'Judul Bagian'}
        </Tag>
      );
    }
    case 'text':
      return (
        <p className={`w-full text-[15px] leading-relaxed opacity-85 ${alignClass.split(' ')[0]}`}>
          {block.props.text || 'Tulis paragraf konten di sini.'}
        </p>
      );
    case 'image':
      return (
        <figure className="w-full overflow-hidden rounded-md border border-[#0f2137]/15 dark:border-white/12">
          <SmartImage src={block.props.src} alt={block.props.alt || 'Gambar'} className="w-full h-64 md:h-80 object-cover" />
          {block.props.caption && (
            <figcaption className="px-4 py-2.5 text-xs opacity-70 border-t border-[#0f2137]/10 dark:border-white/10">
              {block.props.caption}
            </figcaption>
          )}
        </figure>
      );
    case 'button': {
      const variant = block.props.variant || 'primary';
      const url = safeUrl(block.props.url);
      return (
        <div className={`w-full flex flex-col ${alignClass}`}>
          <button
            type="button"
            onClick={() => onNavigate(url)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              variant === 'primary'
                ? 'rt-btn-lime'
                : theme === 'dark'
                  ? 'rt-btn-outline'
                  : 'rt-btn-outline-light'
            }`}
          >
            <span>{block.props.text || 'Lihat Detail'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }
    case 'video': {
      const src = safeUrl(block.props.src);
      const isDirectVideo = /\.(mp4|webm)(\?.*)?$/i.test(src);
      return (
        <div className="w-full overflow-hidden rounded-md border border-white/12 bg-black aspect-video">
          {isDirectVideo ? (
            <video src={src} controls className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 p-6 text-center">
              <p className="text-sm font-medium">{block.props.caption || 'Video Embed'}</p>
              <p className="mt-1 text-xs text-slate-400">Unggah file MP4/WebM melalui Media Library.</p>
            </div>
          )}
        </div>
      );
    }
    case 'banner':
      return (
        <div className="w-full rounded-md bg-[#c5f06b] text-[#0f2137] p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h4 className="text-xl md:text-2xl font-bold tracking-tight">
              {block.props.heading || 'Siap berkolaborasi bersama warga?'}
            </h4>
            {block.props.text && <p className="mt-2 text-sm opacity-80 leading-relaxed">{block.props.text}</p>}
          </div>
          {block.props.caption && (
            <button
              type="button"
              onClick={() => onNavigate(safeUrl(block.props.url || '#kontak'))}
              className="px-5 py-2.5 rounded-md bg-[#0f2137] text-[#f5f3ec] text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {block.props.caption}
            </button>
          )}
        </div>
      );
    case 'card':
      return (
        <div className="rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-white dark:bg-[#132943] p-6 transition-transform duration-200 hover:-translate-y-1">
          <h4 className="text-base font-bold text-[#0f2137] dark:text-white">{block.props.heading || 'Judul Kartu'}</h4>
          <p className="mt-2 text-sm leading-relaxed text-[#0f2137]/75 dark:text-slate-300">
            {block.props.text || 'Deskripsi ringkas isi kartu konten.'}
          </p>
        </div>
      );
    case 'gallery': {
      const imgs = block.props.images || [];
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {imgs.map((img, idx) => (
            <div key={idx} className="overflow-hidden rounded-md border border-[#0f2137]/12 dark:border-white/12">
              <SmartImage src={img.url} alt={img.alt || `Galeri ${idx + 1}`} className="w-full aspect-[4/3] object-cover" />
            </div>
          ))}
        </div>
      );
    }
    case 'testimonial':
      return (
        <blockquote className="rounded-md border border-[#0f2137]/15 dark:border-white/12 bg-white dark:bg-[#132943] p-6 md:p-8">
          <p className="text-base leading-relaxed">“{block.props.text || 'Kerja sama berjalan lancar dan transparan.'}”</p>
          <footer className="mt-4 text-xs opacity-70">
            <span className="font-bold">{block.props.author || 'Warga'}</span>
            {block.props.role && <> · {block.props.role}</>}
          </footer>
        </blockquote>
      );
    case 'divider':
      return <hr className="w-full border-[#0f2137]/12 dark:border-white/10 my-2" />;
    case 'spacer':
      return <div style={{ height: `${Math.max(12, Math.min(180, block.props.height || 36))}px` }} />;
    case 'icon':
      return (
        <div className={`w-full flex items-center gap-3 ${block.props.align === 'center' ? 'justify-center' : ''}`}>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#c5f06b] text-[#0f2137]">
            {renderNamedIcon(block.props.iconName, 'w-5 h-5')}
          </span>
          {block.props.text && <span className="text-sm font-semibold">{block.props.text}</span>}
        </div>
      );
    case 'contact-form':
      return <ContactFormWidget submitLabel={block.props.text || 'Kirim Pesan'} />;
    case 'custom-html':
      return (
        <div
          className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.props.html || '') }}
        />
      );
    default:
      return null;
  }
}

interface SectionRendererProps {
  section: PageSection;
  settings: SiteSettings;
  posts: BlogPost[];
  theme: 'light' | 'dark';
  onNavigate: (url: string) => void;
  onSelectPost?: (post: BlogPost) => void;
  isBuilderPreview?: boolean;
}

export function SectionRenderer({
  section,
  settings,
  posts,
  theme,
  onNavigate,
  onSelectPost,
  isBuilderPreview = false,
}: SectionRendererProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(section.content.items?.[0]?.id || null);

  if (section.hidden && !isBuilderPreview) return null;

  const primary = settings.primaryColor || '#c5f06b';
  const bg =
    theme === 'dark'
      ? section.style.backgroundDark || '#0f2137'
      : section.style.background || '#f5f3ec';
  const fg = theme === 'dark' ? '#f8fafc' : '#0f2137';

  const anchorId =
    section.type === 'about'
      ? 'tentang'
      : section.type === 'services'
        ? 'layanan'
        : section.type === 'portfolio'
          ? 'portofolio'
          : section.type === 'blog'
            ? 'artikel'
            : section.type === 'faq'
              ? 'faq'
              : section.type === 'contact'
                ? 'kontak'
                : section.id;

  const pad = getPaddingClass(section.style.paddingY);
  const isCustomHeroImg = Boolean(
    section.content.image &&
      section.content.image !== SEED_MEDIA_URLS.heroStudio &&
      !section.content.image.includes('hero_studio_workspace')
  );

  // IFRAME FULL PAGE SECTION (edge-to-edge or contained)
  if (section.type === 'iframe') {
    const fullBleed = Boolean(section.content.iframeFullBleed);
    return (
      <section
        id={anchorId}
        style={{ backgroundColor: bg, color: fg }}
        className={section.hidden ? 'opacity-45' : ''}
      >
        {fullBleed ? (
          <IframeEmbed
            url={section.content.iframeUrl}
            title={section.content.iframeTitle || section.label}
            heightMode={section.content.iframeHeight || 'full'}
            customHeight={section.content.iframeCustomHeight}
            fullBleed
            allowFullscreen={section.content.iframeAllowFullscreen !== false}
          />
        ) : (
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-10 md:py-14">
            {(section.content.kicker || section.content.heading) && (
              <div className="mb-6">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f2137]/60 dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                {section.content.heading && (
                  <h2 className="mt-1.5 text-2xl md:text-3xl font-bold tracking-tight">
                    {section.content.heading}
                  </h2>
                )}
              </div>
            )}
            <IframeEmbed
              url={section.content.iframeUrl}
              title={section.content.iframeTitle || section.label}
              heightMode={section.content.iframeHeight || '75vh'}
              customHeight={section.content.iframeCustomHeight}
              fullBleed={false}
              allowFullscreen={section.content.iframeAllowFullscreen !== false}
            />
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      id={anchorId}
      style={{ backgroundColor: bg, color: fg }}
      className={`relative overflow-hidden border-b border-[#0f2137]/8 dark:border-white/6 transition-colors duration-300 ${
        section.hidden ? 'opacity-45' : ''
      }`}
    >
      {/* HERO — Directly inspired by uploaded RT05 reference mockup */}
      {section.type === 'hero' ? (
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-14 pb-8 md:pt-20 md:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center my-auto">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col items-start">
              {section.content.kicker && (
                <p className="animate-stagger-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#0f2137]/65 dark:text-slate-300/80">
                  {section.content.kicker}
                </p>
              )}

              <h1 className="animate-stagger-2 mt-5 text-[clamp(2.6rem,5.6vw,4.9rem)] leading-[1.01] font-bold tracking-[-0.03em]">
                <span className="block">{section.content.heading || 'Satu Lingkungan RT,'}</span>
                {section.content.headingAccent && (
                  <span
                    className="block mt-1"
                    style={{ color: theme === 'dark' ? primary : '#4d7c0f' }}
                  >
                    {section.content.headingAccent}
                  </span>
                )}
              </h1>

              {section.content.description && (
                <p className="animate-stagger-3 mt-6 text-[15px] sm:text-[17px] leading-relaxed text-[#0f2137]/70 dark:text-slate-300 max-w-lg">
                  {section.content.description}
                </p>
              )}

              {/* Dual Lime Buttons + Outline Button Below matching mockup */}
              <div className="animate-stagger-4 mt-8 flex flex-col items-start gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {section.content.buttonText && (
                    <button
                      type="button"
                      onClick={() => onNavigate(safeUrl(section.content.buttonUrl))}
                      className="inline-flex items-center justify-center rounded-[5px] px-5 py-3 text-[13px] font-bold rt-btn-lime cursor-pointer whitespace-nowrap"
                    >
                      {section.content.buttonText}
                    </button>
                  )}
                  {section.content.secondaryButtonText && (
                    <button
                      type="button"
                      onClick={() => onNavigate(safeUrl(section.content.secondaryButtonUrl))}
                      className="inline-flex items-center justify-center rounded-[5px] px-5 py-3 text-[13px] font-bold rt-btn-lime cursor-pointer whitespace-nowrap"
                    >
                      {section.content.secondaryButtonText}
                    </button>
                  )}
                </div>

                {section.content.thirdButtonText && (
                  <button
                    type="button"
                    onClick={() => onNavigate(safeUrl(section.content.thirdButtonUrl))}
                    className={`group inline-flex items-center gap-2.5 rounded-[5px] px-5 py-3 text-[13px] font-bold cursor-pointer whitespace-nowrap ${
                      theme === 'dark' ? 'rt-btn-outline' : 'rt-btn-outline-light'
                    }`}
                  >
                    <span>{section.content.thirdButtonText}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Tilted Warm Ivory Commitment Card + Overlapping Circles */}
            <div className="lg:col-span-5">
              <HeroShowcaseVisual
                cardKicker={section.content.cardKicker}
                cardTitle={section.content.cardTitle}
                cardFooter={section.content.cardFooter}
                primaryColor={primary}
                image={section.content.image}
                imageAlt={section.content.imageAlt}
                useCustomImage={isCustomHeroImg}
              />
            </div>
          </div>

          {/* Subtle Bottom Editorial Bar matching reference ("01 / COMPANY RT05" — "klik ↓") */}
          <div className="pt-12 flex items-center justify-between text-[11px] font-mono tracking-[0.14em] text-[#0f2137]/45 dark:text-slate-400/75">
            <span>{section.content.bottomLeftLabel || '01 / COMPANY RT05'}</span>
            <button
              type="button"
              onClick={() => {
                const nextSec = document.getElementById(anchorId)?.nextElementSibling;
                nextSec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-1.5 hover:text-[#c5f06b] transition-colors cursor-pointer"
            >
              <span>{section.content.bottomRightLabel || 'klik'}</span>
              <ArrowDown className="w-3.5 h-3.5 animate-scroll-cue" />
            </button>
          </div>
        </div>
      ) : (
        <ScrollReveal immediate={isBuilderPreview} className={`max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 ${pad}`}>
          {/* SLIDER / BANNER */}
          {section.type === 'slider' && (() => {
            const slides = section.content.slides || [];
            const active = slides[slideIdx % Math.max(1, slides.length)];
            if (!active) return null;
            return (
              <div className="rounded-md border border-[#0f2137]/12 dark:border-white/10 bg-[#091524] text-white overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[340px]">
                  <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#c5f06b] tabular-nums">
                        Sorotan 0{slideIdx + 1} / 0{slides.length}
                      </p>
                      <h2 className="mt-4 text-2xl md:text-3xl font-bold leading-tight tracking-tight">
                        {active.title}
                      </h2>
                      <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-slate-300 max-w-lg">
                        {active.subtitle}
                      </p>
                    </div>
                    <div className="mt-8 flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(safeUrl(active.buttonUrl))}
                        className="inline-flex items-center gap-2 rounded-[5px] px-5 py-2.5 text-xs font-bold rt-btn-lime cursor-pointer whitespace-nowrap"
                      >
                        <span>{active.buttonText || 'Selengkapnya'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      {slides.length > 1 && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                            className="w-9 h-9 rounded-[5px] border border-white/20 flex items-center justify-center hover:border-[#c5f06b] hover:text-[#c5f06b] transition-colors cursor-pointer"
                            aria-label="Slide sebelumnya"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                            className="w-9 h-9 rounded-[5px] border border-white/20 flex items-center justify-center hover:border-[#c5f06b] hover:text-[#c5f06b] transition-colors cursor-pointer"
                            aria-label="Slide berikutnya"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-6 relative min-h-[240px]">
                    <SmartImage src={active.image} alt={active.title} className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ABOUT */}
          {section.type === 'about' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1 relative">
                <div className="relative z-10 overflow-hidden rounded-md border border-[#0f2137]/15 dark:border-white/12 shadow-2xl">
                  <SmartImage
                    src={section.content.image}
                    alt={section.content.imageAlt || section.content.heading || 'Tentang kami'}
                    className="w-full h-[300px] sm:h-[380px] object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-3 text-3xl md:text-4xl font-bold tracking-tight leading-tight">
                  {section.content.heading}
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed opacity-80">
                  {section.content.description}
                </p>
                {section.content.buttonText && (
                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => onNavigate(safeUrl(section.content.buttonUrl))}
                      className={`group inline-flex items-center gap-2 rounded-[5px] px-5 py-2.5 text-xs font-bold cursor-pointer ${
                        theme === 'dark' ? 'rt-btn-outline' : 'rt-btn-outline-light'
                      }`}
                    >
                      <span>{section.content.buttonText}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SERVICES */}
          {section.type === 'services' && (
            <div>
              <div className="max-w-2xl">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-3xl md:text-4xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
                {section.content.description && (
                  <p className="mt-3 text-[15px] leading-relaxed opacity-80">
                    {section.content.description}
                  </p>
                )}
              </div>
              <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-5">
                {(section.content.items || []).map((item, idx) => {
                  const span = idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
                  return (
                    <div
                      key={item.id || idx}
                      className={`${span} rounded-md border border-[#0f2137]/12 dark:border-white/10 bg-white dark:bg-[#132943] p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#c5f06b]/60`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="text-lg font-bold tracking-tight text-[#0f2137] dark:text-white">
                            {item.title}
                          </h3>
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#c5f06b] text-[#0f2137] shrink-0">
                            {renderNamedIcon(item.icon, 'w-5 h-5')}
                          </span>
                        </div>
                        <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#0f2137]/75 dark:text-slate-300">
                          {item.description}
                        </p>
                      </div>
                      {item.metric && (
                        <p className="mt-6 pt-4 border-t border-[#0f2137]/10 dark:border-white/10 text-xs font-mono text-[#4d7c0f] dark:text-[#c5f06b]">
                          {item.metric}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PORTFOLIO */}
          {section.type === 'portfolio' && (
            <div>
              <div className="max-w-2xl">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-3xl md:text-4xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
                {section.content.description && (
                  <p className="mt-3 text-[15px] leading-relaxed opacity-80">
                    {section.content.description}
                  </p>
                )}
              </div>
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {(section.content.items || []).map((item, idx) => (
                  <article
                    key={item.id || idx}
                    className="group rounded-md border border-[#0f2137]/12 dark:border-white/10 overflow-hidden bg-white dark:bg-[#132943] flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#c5f06b]/55"
                  >
                    <div className="overflow-hidden aspect-[4/3] bg-[#091524]">
                      <SmartImage
                        src={item.image}
                        alt={item.title || 'Kegiatan'}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        {item.category && (
                          <p className="text-[11px] font-mono uppercase tracking-wider text-[#4d7c0f] dark:text-[#c5f06b]">
                            {item.category}
                          </p>
                        )}
                        <h3 className="mt-1.5 text-lg font-bold text-[#0f2137] dark:text-white">{item.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#0f2137]/75 dark:text-slate-300">
                          {item.description}
                        </p>
                      </div>
                      {item.metric && (
                        <p className="mt-5 pt-4 border-t border-[#0f2137]/10 dark:border-white/10 text-xs font-mono text-[#0f2137]/70 dark:text-slate-300 tabular-nums">
                          {item.metric}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS */}
          {section.type === 'testimonials' && (
            <div>
              <div className="max-w-2xl">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-3xl md:text-4xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
              </div>
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {(section.content.items || []).map((item, idx) => (
                  <blockquote
                    key={item.id || idx}
                    className="rounded-md border border-[#0f2137]/12 dark:border-white/10 bg-[#f5f3ec] dark:bg-[#132943] p-7 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                  >
                    <p className="text-[15px] leading-relaxed text-[#0f2137]/85 dark:text-slate-200">
                      “{item.description}”
                    </p>
                    <footer className="mt-6 pt-4 border-t border-[#0f2137]/10 dark:border-white/10 text-xs">
                      <p className="font-bold text-[#0f2137] dark:text-white">{item.author}</p>
                      <p className="mt-0.5 text-[#0f2137]/60 dark:text-slate-400">
                        {item.role}
                        {item.company ? ` · ${item.company}` : ''}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          {/* BLOG / ARTIKEL */}
          {section.type === 'blog' && (
            <div>
              <div className="max-w-2xl">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-3xl md:text-4xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
                {section.content.description && (
                  <p className="mt-3 text-[15px] leading-relaxed opacity-80">
                    {section.content.description}
                  </p>
                )}
              </div>
              {posts.length === 0 ? (
                <p className="mt-8 text-sm opacity-60">Belum ada artikel yang diterbitkan.</p>
              ) : (
                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {posts.slice(0, 6).map((post) => (
                    <article
                      key={post.id}
                      onClick={() => onSelectPost?.(post)}
                      className="group cursor-pointer rounded-md border border-[#0f2137]/12 dark:border-white/10 overflow-hidden bg-white dark:bg-[#132943] flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#c5f06b]/55"
                    >
                      <div className="overflow-hidden aspect-[4/3] bg-[#091524]">
                        <SmartImage
                          src={post.featuredImage}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="p-6 flex flex-col flex-1 justify-between">
                        <div>
                          <p className="text-xs font-mono text-[#4d7c0f] dark:text-[#c5f06b]">
                            {post.category} · {formatDateId(post.publishedAt)}
                          </p>
                          <h3 className="mt-2 text-base font-bold leading-snug text-[#0f2137] dark:text-white group-hover:text-[#c5f06b] transition-colors">
                            {post.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#0f2137]/75 dark:text-slate-300 line-clamp-3">
                            {post.excerpt}
                          </p>
                        </div>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2137] dark:text-[#c5f06b]">
                          Baca artikel <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FAQ */}
          {section.type === 'faq' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-2xl md:text-3xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
              </div>
              <div className="lg:col-span-8 divide-y divide-[#0f2137]/12 dark:divide-white/10 border-t border-b border-[#0f2137]/12 dark:border-white/10">
                {(section.content.items || []).map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-[15px] font-semibold">{item.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#4d7c0f] dark:text-[#c5f06b] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-5 text-sm leading-relaxed opacity-80 max-w-2xl">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CONTACT */}
          {section.type === 'contact' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                {section.content.kicker && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4d7c0f] dark:text-[#c5f06b]">
                    {section.content.kicker}
                  </p>
                )}
                <h2 className="mt-2.5 text-3xl md:text-4xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed opacity-80">
                  {section.content.description}
                </p>
                <div className="mt-8 space-y-4 text-sm">
                  {(section.content.email || settings.contact.email) && (
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-md bg-[#c5f06b] text-[#0f2137] flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span>{section.content.email || settings.contact.email}</span>
                    </div>
                  )}
                  {(section.content.phone || settings.contact.phone) && (
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-md bg-[#c5f06b] text-[#0f2137] flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </span>
                      <span className="tabular-nums">{section.content.phone || settings.contact.phone}</span>
                    </div>
                  )}
                  {(section.content.address || settings.contact.address) && (
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-md bg-[#c5f06b] text-[#0f2137] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <span>{section.content.address || settings.contact.address}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="lg:col-span-7">
                <ContactFormWidget submitLabel={section.content.submitLabel || 'Kirim Pesan'} />
              </div>
            </div>
          )}

          {/* CUSTOM BLOCKS */}
          {section.type === 'custom' && (
            <div className="space-y-6">
              {section.content.heading && (
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
                  {section.content.heading}
                </h2>
              )}
              <div className="space-y-5">
                {(section.content.blocks || []).map((block) => (
                  <BlockRenderer key={block.id} block={block} theme={theme} onNavigate={onNavigate} />
                ))}
              </div>
            </div>
          )}
        </ScrollReveal>
      )}
    </section>
  );
}
