import React, { useEffect, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import {
  Undo2,
  Redo2,
  Save,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Copy,
  Trash2,
  Plus,
  Monitor,
  Tablet,
  Smartphone,
  Image as ImageIcon,
  X,
  Type,
  AlignLeft,
  Square,
  Play,
  Megaphone,
  LayoutGrid,
  Images,
  Quote,
  Minus,
  MoveVertical,
  Sparkles,
  Mail,
  Code2,
  AppWindow,
} from 'lucide-react';
import type {
  BlogPost,
  BlockType,
  CmsPage,
  MediaItem,
  PageBlock,
  PageSection,
  SectionType,
  SiteSettings,
} from '../../types/cms.ts';
import { SEED_MEDIA_URLS } from '../../lib/defaultData.ts';
import { uid } from '../../lib/sanitize.ts';
import { apiRequest } from '../../lib/api.ts';
import { useToast } from '../ui/Toast.tsx';
import { SectionRenderer } from '../frontend/SectionRenderer.tsx';
import { MediaPickerModal } from './MediaPickerModal.tsx';

interface VisualPageBuilderProps {
  pages: CmsPage[];
  selectedPageId: string | null;
  settings: SiteSettings;
  posts: BlogPost[];
  media: MediaItem[];
  theme: 'light' | 'dark';
  onSelectPage: (pageId: string) => void;
  onMediaAdded: (item: MediaItem) => void;
  onRefresh: () => Promise<void>;
}

const SECTION_TEMPLATES: Array<{ type: SectionType; label: string; desc: string }> = [
  { type: 'hero', label: 'Hero Section', desc: 'Headline utama + CTA + gambar' },
  { type: 'slider', label: 'Banner / Slider', desc: 'Slide sorotan interaktif' },
  { type: 'about', label: 'About Section', desc: 'Profil & cerita visual' },
  { type: 'services', label: 'Services / Layanan', desc: 'Grid bento layanan utama' },
  { type: 'portfolio', label: 'Portfolio / Galeri', desc: 'Kartu proyek terpilih' },
  { type: 'testimonials', label: 'Testimoni', desc: 'Kutipan klien terverifikasi' },
  { type: 'blog', label: 'Artikel / Blog', desc: 'Otomatis dari menu Artikel' },
  { type: 'faq', label: 'FAQ Accordion', desc: 'Pertanyaan yang sering diajukan' },
  { type: 'contact', label: 'Contact Section', desc: 'Info kontak & formulir' },
  { type: 'iframe', label: 'Iframe Full Page', desc: 'Sematkan halaman web penuh' },
  { type: 'custom', label: 'Section Kustom', desc: 'Kanvas untuk komponen drag & drop' },
];

const BLOCK_COMPONENTS: Array<{
  type: BlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: 'heading', label: 'Heading', icon: Type },
  { type: 'text', label: 'Text / Paragraph', icon: AlignLeft },
  { type: 'image', label: 'Image', icon: ImageIcon },
  { type: 'button', label: 'Button', icon: Square },
  { type: 'video', label: 'Video', icon: Play },
  { type: 'banner', label: 'Banner', icon: Megaphone },
  { type: 'card', label: 'Card', icon: LayoutGrid },
  { type: 'gallery', label: 'Gallery', icon: Images },
  { type: 'testimonial', label: 'Testimonial', icon: Quote },
  { type: 'divider', label: 'Divider', icon: Minus },
  { type: 'spacer', label: 'Spacer', icon: MoveVertical },
  { type: 'icon', label: 'Icon', icon: Sparkles },
  { type: 'contact-form', label: 'Contact Form', icon: Mail },
  { type: 'iframe', label: 'Iframe Embed', icon: AppWindow },
  { type: 'custom-html', label: 'Custom HTML', icon: Code2 },
];

function createDefaultSection(type: SectionType): PageSection {
  const id = uid('sec');
  const baseStyle = {
    background: '#f5f3ec',
    backgroundDark: '#0f2137',
    textColor: '#0f2137',
    textColorDark: '#f5f3ec',
    paddingY: 'md' as const,
  };
  switch (type) {
    case 'hero':
      return {
        id,
        type,
        label: 'Hero Section',
        hidden: false,
        style: baseStyle,
        content: {
          kicker: 'PROFESIONAL • TERPERCAYA • BERKUALITAS',
          heading: 'Satu Lingkungan RT,',
          headingAccent: 'satu tujuan.',
          description: '"Warga RT 5 selalu dilimpahi keberuntungan, kesehatan, dan rezeki yang berkah di setiap langkah."',
          buttonText: 'Lihat Kas Keuangan v1',
          buttonUrl: '#layanan',
          secondaryButtonText: 'Lihat Kas Keuangan v2',
          secondaryButtonUrl: '#portofolio',
          thirdButtonText: 'Lihat Kas Kegiatan',
          thirdButtonUrl: '#artikel',
          cardKicker: 'OUR COMMITMENT',
          cardTitle: 'Guyub & Rukun.',
          cardFooter: 'Strategi · Inovasi · Kolaborasi',
          bottomLeftLabel: '01 / COMPANY RT05',
          bottomRightLabel: 'klik ↓',
          image: '',
          imageAlt: 'Hero section visual',
        },
      };
    case 'slider':
      return {
        id,
        type,
        label: 'Banner / Slider',
        hidden: false,
        style: { ...baseStyle, background: '#f8fafc', backgroundDark: '#0f172a' },
        content: {
          slides: [
            {
              title: 'Promosi atau sorotan utama halaman.',
              subtitle: 'Tambahkan ringkasan singkat dan tombol aksi langsung.',
              image: SEED_MEDIA_URLS.fintechWeb,
              buttonText: 'Selengkapnya',
              buttonUrl: '#layanan',
            },
          ],
        },
      };
    case 'about':
      return {
        id,
        type,
        label: 'About Section',
        hidden: false,
        style: baseStyle,
        content: {
          kicker: 'Tentang Kami',
          heading: 'Pendekatan kerja terstruktur untuk hasil jangka panjang.',
          description: 'Ceritakan latar belakang perusahaan, pengalaman tim, serta nilai yang membedakan layanan Anda.',
          buttonText: 'Selengkapnya',
          buttonUrl: '/tentang',
          image: SEED_MEDIA_URLS.teamCollab,
          imageAlt: 'Tim kolaborasi',
        },
      };
    case 'services':
      return {
        id,
        type,
        label: 'Layanan',
        hidden: false,
        style: { ...baseStyle, background: '#f8fafc', backgroundDark: '#0f172a' },
        content: {
          kicker: 'Layanan',
          heading: 'Solusi yang kami tawarkan.',
          items: [
            { id: uid('srv'), title: '01. Strategi & Riset', description: 'Pemetaan kebutuhan pengguna dan struktur halaman.', metric: 'Fase 1', icon: 'layout' },
            { id: uid('srv'), title: '02. Implementasi Web', description: 'Pengembangan responsif dan ramah SEO.', metric: 'Fase 2', icon: 'layers' },
          ],
        },
      };
    case 'portfolio':
      return {
        id,
        type,
        label: 'Portofolio',
        hidden: false,
        style: baseStyle,
        content: {
          kicker: 'Portofolio',
          heading: 'Karya pilihan terbaru.',
          items: [
            { id: uid('prt'), category: 'Web', title: 'Nama Proyek', description: 'Deskripsi singkat capaian proyek.', metric: '+85% konversi', image: SEED_MEDIA_URLS.fintechWeb },
          ],
        },
      };
    case 'testimonials':
      return {
        id,
        type,
        label: 'Testimoni',
        hidden: false,
        style: { ...baseStyle, background: '#f8fafc', backgroundDark: '#0f172a' },
        content: {
          kicker: 'Testimoni',
          heading: 'Apa kata klien kami.',
          items: [
            { id: uid('tst'), description: 'Proses cepat dan hasil desain sangat rapi.', author: 'Siti Rahma', role: 'Direktur', company: 'Perusahaan' },
          ],
        },
      };
    case 'blog':
      return {
        id,
        type,
        label: 'Artikel Terbaru',
        hidden: false,
        style: baseStyle,
        content: {
          kicker: 'Artikel',
          heading: 'Catatan & wawasan terbaru.',
          description: 'Artikel diambil otomatis dari menu Blog / Artikel.',
        },
      };
    case 'faq':
      return {
        id,
        type,
        label: 'FAQ',
        hidden: false,
        style: { ...baseStyle, background: '#f8fafc', backgroundDark: '#0f172a' },
        content: {
          kicker: 'FAQ',
          heading: 'Pertanyaan yang sering diajukan.',
          items: [
            { id: uid('faq'), question: 'Bagaimana cara memulai proyek?', answer: 'Hubungi tim kami melalui formulir kontak untuk sesi konsultasi singkat.' },
          ],
        },
      };
    case 'contact':
      return {
        id,
        type,
        label: 'Kontak',
        hidden: false,
        style: baseStyle,
        content: {
          kicker: 'Kontak',
          heading: 'Hubungi tim kami.',
          description: 'Kirimkan pertanyaan atau permintaan penawaran melalui formulir ini.',
          submitLabel: 'Kirim Pesan',
        },
      };
    case 'iframe':
      return {
        id,
        type,
        label: 'Iframe Full Page',
        hidden: false,
        style: { ...baseStyle, paddingY: 'sm' },
        content: {
          heading: 'Halaman Embedded',
          iframeUrl: '',
          iframeTitle: 'Halaman Embedded',
          iframeHeight: 'full',
          iframeCustomHeight: 720,
          iframeFullBleed: true,
          iframeAllowFullscreen: true,
        },
      };
    case 'custom':
    default:
      return {
        id,
        type: 'custom',
        label: 'Section Kustom',
        hidden: false,
        style: baseStyle,
        content: {
          heading: 'Section Kustom',
          blocks: [
            {
              id: uid('blk'),
              type: 'text',
              props: {
                text: 'Tambahkan komponen seperti Heading, Image, Button, Video, Card, Gallery, atau Custom HTML dari panel kiri.',
              },
            },
          ],
        },
      };
  }
}

function createDefaultBlock(type: BlockType): PageBlock {
  const id = uid('blk');
  switch (type) {
    case 'heading':
      return { id, type, props: { text: 'Judul Komponen Baru', level: 'h2', align: 'left' } };
    case 'text':
      return { id, type, props: { text: 'Paragraf teks baru. Klik untuk mengedit isi di panel kanan.', align: 'left' } };
    case 'image':
      return { id, type, props: { src: SEED_MEDIA_URLS.fintechWeb, alt: 'Gambar konten', caption: 'Keterangan gambar' } };
    case 'button':
      return { id, type, props: { text: 'Pelajari Lebih Lanjut', url: '#kontak', variant: 'primary', align: 'left' } };
    case 'video':
      return { id, type, props: { src: '', caption: 'Video Produk / Presentasi' } };
    case 'banner':
      return { id, type, props: { heading: 'Siap memulai bersama kami?', text: 'Hubungi tim untuk penawaran khusus.', caption: 'Hubungi Kami', url: '#kontak', background: '#1d4ed8' } };
    case 'card':
      return { id, type, props: { heading: 'Judul Kartu', text: 'Isi ringkas untuk menjelaskan fitur atau keunggulan.' } };
    case 'gallery':
      return {
        id,
        type,
        props: {
          images: [
            { url: SEED_MEDIA_URLS.fintechWeb, alt: 'Galeri 1' },
            { url: SEED_MEDIA_URLS.brandIdentity, alt: 'Galeri 2' },
            { url: SEED_MEDIA_URLS.mobileProduct, alt: 'Galeri 3' },
          ],
        },
      };
    case 'testimonial':
      return { id, type, props: { text: 'Pengelolaan konten menjadi sangat praktis dan cepat.', author: 'Nama Klien', role: 'Jabatan · Perusahaan' } };
    case 'divider':
      return { id, type, props: {} };
    case 'spacer':
      return { id, type, props: { height: 40 } };
    case 'icon':
      return { id, type, props: { iconName: 'layers', text: 'Fitur unggulan terintegrasi', align: 'left' } };
    case 'contact-form':
      return { id, type, props: { text: 'Kirim Pesan' } };
    case 'iframe':
      return {
        id,
        type,
        props: {
          url: '',
          iframeTitle: 'Iframe Embed',
          iframeHeight: '600px',
          height: 600,
          iframeFullBleed: false,
        },
      };
    case 'custom-html':
      return { id, type, props: { html: '<div class="p-4 border border-slate-300 rounded-lg"><strong>Blok HTML Kustom</strong><p>Script berbahaya dibersihkan otomatis demi keamanan.</p></div>' } };
  }
}

export function VisualPageBuilder({
  pages,
  selectedPageId,
  settings,
  posts,
  media,
  theme,
  onSelectPage,
  onMediaAdded,
  onRefresh,
}: VisualPageBuilderProps) {
  const { showToast } = useToast();
  const activePage = pages.find((p) => p.id === selectedPageId) || pages[0];

  const [sections, setSections] = useState<PageSection[]>(() =>
    activePage ? structuredClone(activePage.sections) : []
  );
  const [history, setHistory] = useState<PageSection[][]>([]);
  const [future, setFuture] = useState<PageSection[][]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    activePage?.sections[0]?.id || null
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'sections' | 'components'>('sections');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [fullPreview, setFullPreview] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<{ kind: 'section' | 'block' | 'slide' | 'item'; index?: number } | null>(null);

  const sectionListRef = useRef<HTMLDivElement>(null);
  const blockListRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef(sections);
  sectionsRef.current = sections;

  useEffect(() => {
    if (!activePage) return;
    const cloned = structuredClone(activePage.sections);
    setSections(cloned);
    setHistory([]);
    setFuture([]);
    setSelectedSectionId(cloned[0]?.id || null);
    setSelectedBlockId(null);
    setDirty(false);
  }, [activePage?.id]);

  function commitSections(next: PageSection[]) {
    setHistory((prev) => [...prev.slice(-24), structuredClone(sectionsRef.current)]);
    setFuture([]);
    setSections(next);
    setDirty(true);
  }

  // SortableJS for Section reordering
  useEffect(() => {
    const el = sectionListRef.current;
    if (!el) return;
    const instance = Sortable.create(el, {
      animation: 180,
      handle: '.section-drag-handle',
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      onEnd: (evt) => {
        const { oldIndex, newIndex } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        const copy = [...sectionsRef.current];
        const [moved] = copy.splice(oldIndex, 1);
        copy.splice(newIndex, 0, moved);
        commitSections(copy);
      },
    });
    return () => instance.destroy();
  }, [sections.length, activePage?.id]);

  const selectedSection = sections.find((s) => s.id === selectedSectionId) || null;
  const selectedBlock =
    selectedSection?.type === 'custom'
      ? (selectedSection.content.blocks || []).find((b) => b.id === selectedBlockId) || null
      : null;

  // SortableJS for inner Block reordering inside selected custom section
  useEffect(() => {
    const el = blockListRef.current;
    if (!el || !selectedSection || selectedSection.type !== 'custom') return;
    const instance = Sortable.create(el, {
      animation: 160,
      handle: '.block-drag-handle',
      ghostClass: 'sortable-ghost',
      onEnd: (evt) => {
        const { oldIndex, newIndex } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        const nextSections = structuredClone(sectionsRef.current);
        const sec = nextSections.find((s) => s.id === selectedSection.id);
        if (!sec || !sec.content.blocks) return;
        const [moved] = sec.content.blocks.splice(oldIndex, 1);
        sec.content.blocks.splice(newIndex, 0, moved);
        commitSections(nextSections);
      },
    });
    return () => instance.destroy();
  }, [selectedSection?.id, selectedSection?.content.blocks?.length]);

  function handleUndo() {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [structuredClone(sections), ...prev.slice(0, 24)]);
    setSections(previous);
    setDirty(true);
  }

  function handleRedo() {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev.slice(-24), structuredClone(sections)]);
    setSections(next);
    setDirty(true);
  }

  function addSection(type: SectionType) {
    const sec = createDefaultSection(type);
    const next = [...sections, sec];
    commitSections(next);
    setSelectedSectionId(sec.id);
    setSelectedBlockId(sec.content.blocks?.[0]?.id || null);
    showToast(`Section "${sec.label}" ditambahkan.`, 'info');
  }

  function addBlock(type: BlockType) {
    const blk = createDefaultBlock(type);
    const next = structuredClone(sections);
    let target = next.find((s) => s.id === selectedSectionId && s.type === 'custom');
    if (!target) {
      target = createDefaultSection('custom');
      target.content.blocks = [blk];
      next.push(target);
    } else {
      target.content.blocks = [...(target.content.blocks || []), blk];
    }
    commitSections(next);
    setSelectedSectionId(target.id);
    setSelectedBlockId(blk.id);
    showToast(`Komponen "${type}" ditambahkan ke "${target.label}".`, 'info');
  }

  function duplicateSection(secId: string) {
    const idx = sections.findIndex((s) => s.id === secId);
    if (idx === -1) return;
    const clone: PageSection = {
      ...structuredClone(sections[idx]),
      id: uid('sec'),
      label: `${sections[idx].label} (Salinan)`,
    };
    const next = [...sections];
    next.splice(idx + 1, 0, clone);
    commitSections(next);
    setSelectedSectionId(clone.id);
  }

  function deleteSection(secId: string) {
    const next = sections.filter((s) => s.id !== secId);
    commitSections(next);
    if (selectedSectionId === secId) {
      setSelectedSectionId(next[0]?.id || null);
      setSelectedBlockId(null);
    }
  }

  function toggleHidden(secId: string) {
    const next = sections.map((s) => (s.id === secId ? { ...s, hidden: !s.hidden } : s));
    commitSections(next);
  }

  function updateSection(secId: string, updater: (sec: PageSection) => PageSection) {
    const next = structuredClone(sections).map((s) => (s.id === secId ? updater(s) : s));
    commitSections(next);
  }

  function updateSelectedBlock(updater: (blk: PageBlock) => PageBlock) {
    if (!selectedSectionId || !selectedBlockId) return;
    updateSection(selectedSectionId, (sec) => ({
      ...sec,
      content: {
        ...sec.content,
        blocks: (sec.content.blocks || []).map((b) => (b.id === selectedBlockId ? updater(b) : b)),
      },
    }));
  }

  function deleteBlock(blkId: string) {
    if (!selectedSectionId) return;
    updateSection(selectedSectionId, (sec) => ({
      ...sec,
      content: {
        ...sec.content,
        blocks: (sec.content.blocks || []).filter((b) => b.id !== blkId),
      },
    }));
    if (selectedBlockId === blkId) setSelectedBlockId(null);
  }

  async function savePage(publish?: boolean) {
    if (!activePage) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/pages/${activePage.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          sections,
          status: publish ? 'published' : activePage.status,
        }),
      });
      setDirty(false);
      await onRefresh();
      showToast(
        publish ? 'Halaman disimpan & dipublikasikan ke frontend!' : 'Perubahan berhasil disimpan ke database JSON.',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan halaman.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (!activePage) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Buat halaman terlebih dahulu di menu Page Manager untuk menggunakan Visual Page Builder.
      </div>
    );
  }

  const canvasMaxWidth =
    device === 'mobile' ? 'max-w-[390px]' : device === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] min-h-[620px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-fade-in">
      {/* Builder Toolbar */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <select
            value={activePage.id}
            onChange={(e) => onSelectPage(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium max-w-[200px] truncate"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {activePage.status === 'published' ? 'Published' : 'Draft'}
            {dirty ? ' · Belum disimpan' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            title="Undo"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={future.length === 0}
            onClick={handleRedo}
            title="Redo"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="hidden sm:flex items-center gap-0.5 p-0.5 mx-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            {(
              [
                ['desktop', Monitor],
                ['tablet', Tablet],
                ['mobile', Smartphone],
              ] as const
            ).map(([mode, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDevice(mode)}
                title={`Pratinjau ${mode}`}
                className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                  device === mode
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFullPreview(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePage(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePage(true)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md rt-btn-lime text-xs font-bold cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT PALETTE: Sections & Components */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 bg-slate-50/50 dark:bg-slate-950/30 max-h-60 lg:max-h-none">
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setLeftTab('sections')}
              className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                leftTab === 'sections'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Section
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('components')}
              className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                leftTab === 'components'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Komponen
            </button>
          </div>
          <div className="flex-1 overflow-y-auto cms-scroll p-3 space-y-2">
            {leftTab === 'sections' ? (
              SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => addSection(tpl.type)}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#132943] p-2.5 hover:border-[#4d7c0f] dark:hover:border-[#c5f06b] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#f5f3ec]">
                      {tpl.label}
                    </span>
                    <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#4d7c0f] dark:group-hover:text-[#c5f06b]" />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{tpl.desc}</p>
                </button>
              ))
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {BLOCK_COMPONENTS.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/karsa-block', type)}
                    onClick={() => addBlock(type)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#132943] p-3 text-center hover:border-[#4d7c0f] dark:hover:border-[#c5f06b] transition-colors cursor-grab active:cursor-grabbing"
                  >
                    <Icon className="w-4 h-4 text-slate-600 dark:text-[#c5f06b]" />
                    <span className="text-[11px] font-medium text-slate-700 dark:text-[#f5f3ec] leading-tight">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER CANVAS (SortableJS Drag & Drop) */}
        <div
          className="flex-1 overflow-y-auto cms-scroll bg-slate-100/80 dark:bg-slate-950 p-4 sm:p-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const blockType = e.dataTransfer.getData('text/karsa-block') as BlockType;
            if (blockType) addBlock(blockType);
          }}
        >
          <div className={`${canvasMaxWidth} mx-auto transition-all duration-200 space-y-4`}>
            {sections.length === 0 ? (
              <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-16 text-center bg-white/60 dark:bg-slate-900/50">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Kanvas halaman masih kosong
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Klik section atau seret komponen dari panel kiri untuk mulai menyusun halaman.
                </p>
              </div>
            ) : (
              <div ref={sectionListRef} className="space-y-4">
                {sections.map((sec) => {
                  const isSelected = sec.id === selectedSectionId;
                  return (
                    <div
                      key={sec.id}
                      onClick={() => {
                        setSelectedSectionId(sec.id);
                        setSelectedBlockId(null);
                      }}
                      className={`group rounded-xl overflow-hidden border transition-all cursor-pointer bg-white dark:bg-[#0f2137] ${
                        isSelected
                          ? 'border-[#4d7c0f] dark:border-[#c5f06b] ring-2 ring-[#4d7c0f]/25 dark:ring-[#c5f06b]/25'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {/* Section Control Strip */}
                      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="section-drag-handle cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            title="Seret untuk ubah urutan"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                            {sec.label}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {sec.type}
                          </span>
                          {sec.hidden && (
                            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                              Tersembunyi
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => toggleHidden(sec.id)}
                            title={sec.hidden ? 'Tampilkan' : 'Sembunyikan'}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                          >
                            {sec.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateSection(sec.id)}
                            title="Gandakan section"
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSection(sec.id)}
                            title="Hapus section"
                            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Scaled WYSIWYG Preview */}
                      <div className="pointer-events-none select-none overflow-hidden">
                        <SectionRenderer
                          section={sec}
                          settings={settings}
                          posts={posts}
                          theme={theme}
                          onNavigate={() => {}}
                          isBuilderPreview
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT INSPECTOR PANEL */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col shrink-0 max-h-72 lg:max-h-none">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {selectedBlock
                ? `Properti Blok: ${selectedBlock.type}`
                : selectedSection
                  ? `Properti: ${selectedSection.label}`
                  : 'Inspector Properti'}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto cms-scroll p-4 space-y-4 text-xs">
            {!selectedSection ? (
              <p className="text-slate-500 py-8 text-center">
                Klik salah satu section pada kanvas untuk mengedit isi, warna, gambar, dan tata letaknya.
              </p>
            ) : selectedBlock ? (
              /* BLOCK INSPECTOR */
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setSelectedBlockId(null)}
                  className="text-[#4d7c0f] dark:text-[#c5f06b] font-semibold cursor-pointer"
                >
                  ← Kembali ke Properti Section
                </button>

                {selectedBlock.type === 'heading' && (
                  <>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Teks Heading</label>
                      <input
                        type="text"
                        value={selectedBlock.props.text || ''}
                        onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, text: e.target.value } }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={selectedBlock.props.level || 'h2'}
                        onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, level: e.target.value as 'h1' | 'h2' | 'h3' } }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5"
                      >
                        <option value="h1">H1</option>
                        <option value="h2">H2</option>
                        <option value="h3">H3</option>
                      </select>
                      <select
                        value={selectedBlock.props.align || 'left'}
                        onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, align: e.target.value as 'left' | 'center' | 'right' } }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5"
                      >
                        <option value="left">Kiri</option>
                        <option value="center">Tengah</option>
                        <option value="right">Kanan</option>
                      </select>
                    </div>
                  </>
                )}

                {(selectedBlock.type === 'text' || selectedBlock.type === 'card' || selectedBlock.type === 'banner' || selectedBlock.type === 'testimonial') && (
                  <>
                    {(selectedBlock.type === 'card' || selectedBlock.type === 'banner') && (
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Judul</label>
                        <input
                          type="text"
                          value={selectedBlock.props.heading || ''}
                          onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, heading: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Teks</label>
                      <textarea
                        rows={4}
                        value={selectedBlock.props.text || ''}
                        onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, text: e.target.value } }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    {selectedBlock.type === 'testimonial' && (
                      <>
                        <input
                          type="text"
                          placeholder="Nama penulis"
                          value={selectedBlock.props.author || ''}
                          onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, author: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                        <input
                          type="text"
                          placeholder="Jabatan / Perusahaan"
                          value={selectedBlock.props.role || ''}
                          onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, role: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </>
                    )}
                    {selectedBlock.type === 'banner' && (
                      <>
                        <input
                          type="text"
                          placeholder="Teks Tombol"
                          value={selectedBlock.props.caption || ''}
                          onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, caption: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                        <input
                          type="text"
                          placeholder="URL Tombol"
                          value={selectedBlock.props.url || ''}
                          onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, url: e.target.value } }))}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono"
                        />
                        <label className="flex items-center justify-between gap-2">
                          <span>Warna Latar Banner</span>
                          <input
                            type="color"
                            value={selectedBlock.props.background || '#1d4ed8'}
                            onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, background: e.target.value } }))}
                            className="w-8 h-7 rounded cursor-pointer border-0"
                          />
                        </label>
                      </>
                    )}
                  </>
                )}

                {selectedBlock.type === 'button' && (
                  <>
                    <input
                      type="text"
                      placeholder="Label Tombol"
                      value={selectedBlock.props.text || ''}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, text: e.target.value } }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                    />
                    <input
                      type="text"
                      placeholder="URL Tujuan"
                      value={selectedBlock.props.url || ''}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, url: e.target.value } }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono"
                    />
                    <select
                      value={selectedBlock.props.variant || 'primary'}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, variant: e.target.value as 'primary' | 'secondary' | 'outline' } }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                    >
                      <option value="primary">Primary</option>
                      <option value="secondary">Secondary</option>
                      <option value="outline">Outline</option>
                    </select>
                  </>
                )}

                {(selectedBlock.type === 'image' || selectedBlock.type === 'video') && (
                  <>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="URL media"
                        value={selectedBlock.props.src || ''}
                        onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, src: e.target.value } }))}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaTarget({ kind: 'block' })}
                        className="px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Keterangan / Caption"
                      value={selectedBlock.props.caption || ''}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, caption: e.target.value } }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                    />
                  </>
                )}

                {selectedBlock.type === 'spacer' && (
                  <div>
                    <label className="block mb-1 font-medium">Tinggi Jarak: {selectedBlock.props.height || 40}px</label>
                    <input
                      type="range"
                      min={12}
                      max={160}
                      value={selectedBlock.props.height || 40}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, height: Number(e.target.value) } }))}
                      className="w-full"
                    />
                  </div>
                )}

                {selectedBlock.type === 'iframe' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        URL Iframe (https:// atau /path)
                      </label>
                      <input
                        type="url"
                        placeholder="https://contoh.com/embed"
                        value={selectedBlock.props.url || ''}
                        onChange={(e) =>
                          updateSelectedBlock((b) => ({ ...b, props: { ...b.props, url: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        Judul Iframe
                      </label>
                      <input
                        type="text"
                        placeholder="Judul halaman embed"
                        value={selectedBlock.props.iframeTitle || ''}
                        onChange={(e) =>
                          updateSelectedBlock((b) => ({ ...b, props: { ...b.props, iframeTitle: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        Tinggi Iframe
                      </label>
                      <select
                        value={selectedBlock.props.iframeHeight || '600px'}
                        onChange={(e) =>
                          updateSelectedBlock((b) => ({
                            ...b,
                            props: {
                              ...b.props,
                              iframeHeight: e.target.value as 'full' | '75vh' | '600px' | '480px' | 'custom',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      >
                        <option value="full">Layar Penuh (Full Height)</option>
                        <option value="75vh">75% Layar (75vh)</option>
                        <option value="600px">600px</option>
                        <option value="480px">480px</option>
                        <option value="custom">Kustom (px)</option>
                      </select>
                    </div>
                    {selectedBlock.props.iframeHeight === 'custom' && (
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                          Tinggi Kustom (px)
                        </label>
                        <input
                          type="number"
                          min={200}
                          max={2400}
                          value={selectedBlock.props.height || 600}
                          onChange={(e) =>
                            updateSelectedBlock((b) => ({
                              ...b,
                              props: { ...b.props, height: Number(e.target.value) || 600 },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </div>
                    )}
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedBlock.props.iframeFullBleed)}
                        onChange={(e) =>
                          updateSelectedBlock((b) => ({
                            ...b,
                            props: { ...b.props, iframeFullBleed: e.target.checked },
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Full-bleed (tanpa header bar)</span>
                    </label>
                  </div>
                )}

                {selectedBlock.type === 'custom-html' && (
                  <div>
                    <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                      HTML Kustom (disanitasi otomatis)
                    </label>
                    <textarea
                      rows={6}
                      value={selectedBlock.props.html || ''}
                      onChange={(e) => updateSelectedBlock((b) => ({ ...b, props: { ...b.props, html: e.target.value } }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-[11px]"
                    />
                  </div>
                )}
              </div>
            ) : (
              /* SECTION INSPECTOR */
              <div className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Nama Section</label>
                  <input
                    type="text"
                    value={selectedSection.label}
                    onChange={(e) => updateSection(selectedSection.id, (s) => ({ ...s, label: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                  />
                </div>

                {/* Common Content Fields */}
                {selectedSection.type !== 'slider' && (
                  <>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Kicker / Sub-label</label>
                      <input
                        type="text"
                        value={selectedSection.content.kicker || ''}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, kicker: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Heading Utama</label>
                      <textarea
                        rows={2}
                        value={selectedSection.content.heading || ''}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, heading: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    {selectedSection.type !== 'custom' && (
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Deskripsi</label>
                        <textarea
                          rows={3}
                          value={selectedSection.content.description || ''}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, description: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </div>
                    )}
                  </>
                )}

                {/* Iframe Full Page Section Controls */}
                {selectedSection.type === 'iframe' && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p className="font-semibold text-slate-900 dark:text-[#f5f3ec]">Pengaturan Iframe Full Page</p>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        URL Halaman / Embed
                      </label>
                      <input
                        type="url"
                        placeholder="https://contoh.com/halaman"
                        value={selectedSection.content.iframeUrl || ''}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, iframeUrl: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-[11px]"
                      />
                      <p className="mt-1 text-[10px] text-slate-500">
                        Hanya mendukung tautan https://, http://, atau path relatif /.
                      </p>
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        Judul Iframe
                      </label>
                      <input
                        type="text"
                        placeholder="Laporan Kas RT 05"
                        value={selectedSection.content.iframeTitle || ''}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, iframeTitle: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        Tinggi Area Iframe
                      </label>
                      <select
                        value={selectedSection.content.iframeHeight || 'full'}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: {
                              ...s.content,
                              iframeHeight: e.target.value as 'full' | '75vh' | '600px' | '480px' | 'custom',
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      >
                        <option value="full">Full Page (100% Tinggi Layar)</option>
                        <option value="75vh">75% Tinggi Layar (75vh)</option>
                        <option value="600px">600px</option>
                        <option value="480px">480px</option>
                        <option value="custom">Kustom (px)</option>
                      </select>
                    </div>
                    {selectedSection.content.iframeHeight === 'custom' && (
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                          Tinggi Kustom (px)
                        </label>
                        <input
                          type="number"
                          min={240}
                          max={2400}
                          value={selectedSection.content.iframeCustomHeight || 720}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, iframeCustomHeight: Number(e.target.value) || 720 },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </div>
                    )}
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedSection.content.iframeFullBleed ?? true}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, iframeFullBleed: e.target.checked },
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Full Page Edge-to-Edge (tanpa header bar & padding)</span>
                    </label>
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedSection.content.iframeAllowFullscreen ?? true}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            content: { ...s.content, iframeAllowFullscreen: e.target.checked },
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Izinkan mode layar penuh (Fullscreen)</span>
                    </label>
                  </div>
                )}

                {(selectedSection.type === 'hero' || selectedSection.type === 'about') && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {selectedSection.type === 'hero' && (
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                          Baris Aksen Lime (Heading ke-2)
                        </label>
                        <input
                          type="text"
                          placeholder="satu tujuan."
                          value={selectedSection.content.headingAccent || ''}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, headingAccent: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">
                        Gambar {selectedSection.type === 'hero' ? 'Kartu (Opsional)' : 'Section'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={selectedSection.content.image || ''}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, image: e.target.value },
                            }))
                          }
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() => setMediaTarget({ kind: 'section' })}
                          className="px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Pilih dari Media Library"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Teks Tombol 1</label>
                        <input
                          type="text"
                          value={selectedSection.content.buttonText || ''}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, buttonText: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">URL Tombol 1</label>
                        <input
                          type="text"
                          value={selectedSection.content.buttonUrl || ''}
                          onChange={(e) =>
                            updateSection(selectedSection.id, (s) => ({
                              ...s,
                              content: { ...s.content, buttonUrl: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono"
                        />
                      </div>
                    </div>
                    {selectedSection.type === 'hero' && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Teks Tombol 2</label>
                            <input
                              type="text"
                              value={selectedSection.content.secondaryButtonText || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, secondaryButtonText: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">URL Tombol 2</label>
                            <input
                              type="text"
                              value={selectedSection.content.secondaryButtonUrl || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, secondaryButtonUrl: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Tombol 3 (Outline)</label>
                            <input
                              type="text"
                              value={selectedSection.content.thirdButtonText || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, thirdButtonText: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">URL Tombol 3</label>
                            <input
                              type="text"
                              value={selectedSection.content.thirdButtonUrl || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, thirdButtonUrl: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono"
                            />
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <p className="font-semibold text-slate-900 dark:text-[#f5f3ec]">Kartu Kanan (Commitment)</p>
                          <input
                            type="text"
                            placeholder="OUR COMMITMENT"
                            value={selectedSection.content.cardKicker || ''}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                content: { ...s.content, cardKicker: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                          />
                          <input
                            type="text"
                            placeholder="Guyub & Rukun."
                            value={selectedSection.content.cardTitle || ''}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                content: { ...s.content, cardTitle: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                          />
                          <input
                            type="text"
                            placeholder="Strategi · Inovasi · Kolaborasi"
                            value={selectedSection.content.cardFooter || ''}
                            onChange={(e) =>
                              updateSection(selectedSection.id, (s) => ({
                                ...s,
                                content: { ...s.content, cardFooter: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Label Bawah Kiri</label>
                            <input
                              type="text"
                              placeholder="01 / COMPANY RT05"
                              value={selectedSection.content.bottomLeftLabel || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, bottomLeftLabel: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 font-medium text-slate-600 dark:text-slate-400">Label Bawah Kanan</label>
                            <input
                              type="text"
                              placeholder="klik ↓"
                              value={selectedSection.content.bottomRightLabel || ''}
                              onChange={(e) =>
                                updateSection(selectedSection.id, (s) => ({
                                  ...s,
                                  content: { ...s.content, bottomRightLabel: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Inner Blocks Manager for Custom Sections */}
                {selectedSection.type === 'custom' && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Daftar Komponen ({selectedSection.content.blocks?.length || 0})
                      </span>
                      <button
                        type="button"
                        onClick={() => setLeftTab('components')}
                        className="text-[#4d7c0f] dark:text-[#c5f06b] font-semibold cursor-pointer"
                      >
                        + Tambah
                      </button>
                    </div>
                    <div ref={blockListRef} className="space-y-1.5">
                      {(selectedSection.content.blocks || []).map((blk) => (
                        <div
                          key={blk.id}
                          onClick={() => setSelectedBlockId(blk.id)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-2 hover:border-[#4d7c0f] dark:hover:border-[#c5f06b] cursor-pointer bg-slate-50 dark:bg-slate-950/50"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <GripVertical className="block-drag-handle w-3.5 h-3.5 text-slate-400 cursor-grab shrink-0" />
                            <span className="font-medium truncate capitalize">{blk.type}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteBlock(blk.id);
                            }}
                            className="text-red-600 hover:opacity-80 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Styling Controls */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="font-semibold text-slate-900 dark:text-white">Tampilan & Warna</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-slate-500">Latar (Terang)</span>
                      <input
                        type="color"
                        value={selectedSection.style.background || '#ffffff'}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            style: { ...s.style, background: e.target.value },
                          }))
                        }
                        className="w-full h-8 rounded cursor-pointer border border-slate-200"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-slate-500">Latar (Gelap)</span>
                      <input
                        type="color"
                        value={selectedSection.style.backgroundDark || '#020617'}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            style: { ...s.style, backgroundDark: e.target.value },
                          }))
                        }
                        className="w-full h-8 rounded cursor-pointer border border-slate-700"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-slate-500">Teks (Terang)</span>
                      <input
                        type="color"
                        value={selectedSection.style.textColor || '#0f172a'}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            style: { ...s.style, textColor: e.target.value },
                          }))
                        }
                        className="w-full h-8 rounded cursor-pointer border border-slate-200"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-slate-500">Teks (Gelap)</span>
                      <input
                        type="color"
                        value={selectedSection.style.textColorDark || '#f8fafc'}
                        onChange={(e) =>
                          updateSection(selectedSection.id, (s) => ({
                            ...s,
                            style: { ...s.style, textColorDark: e.target.value },
                          }))
                        }
                        className="w-full h-8 rounded cursor-pointer border border-slate-700"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block mb-1 text-slate-500">Spasi Vertikal</label>
                    <select
                      value={selectedSection.style.paddingY || 'md'}
                      onChange={(e) =>
                        updateSection(selectedSection.id, (s) => ({
                          ...s,
                          style: { ...s.style, paddingY: e.target.value as 'sm' | 'md' | 'lg' | 'xl' },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
                    >
                      <option value="sm">Ringkas (Small)</option>
                      <option value="md">Sedang (Medium)</option>
                      <option value="lg">Lega (Large)</option>
                      <option value="xl">Ekstra (XL)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Fullscreen Live Preview Modal */}
      {fullPreview && (
        <div className="fixed inset-0 z-[85] flex flex-col bg-white dark:bg-slate-950">
          <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
            <p className="text-sm font-medium">
              Pratinjau Halaman: <span className="font-semibold">{activePage.title}</span>
              <span className="ml-2 text-xs text-slate-500 font-mono">{activePage.slug}</span>
            </p>
            <button
              type="button"
              onClick={() => setFullPreview(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Tutup Pratinjau
            </button>
          </div>
          <div className="flex-1 overflow-y-auto cms-scroll">
            {sections.map((sec) => (
              <SectionRenderer
                key={sec.id}
                section={sec}
                settings={settings}
                posts={posts}
                theme={theme}
                onNavigate={() => {}}
              />
            ))}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        media={media}
        acceptVideo={selectedBlock?.type === 'video'}
        onMediaAdded={onMediaAdded}
        onSelect={(url) => {
          if (mediaTarget?.kind === 'section' && selectedSection) {
            updateSection(selectedSection.id, (s) => ({
              ...s,
              content: { ...s.content, image: url },
            }));
          } else if (mediaTarget?.kind === 'block' && selectedBlock) {
            updateSelectedBlock((b) => ({ ...b, props: { ...b.props, src: url } }));
          }
          setMediaTarget(null);
        }}
        onClose={() => setMediaTarget(null)}
      />
    </div>
  );
}
