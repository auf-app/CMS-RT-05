/* =====================================================================
   RT 05 CMS — Visual Page Builder (Pure Vanilla JS + SortableJS)
   Supports Drag & Drop Sections/Blocks, Undo/Redo, Preview, Save, Publish,
   Hero Commitment Card Inspector, and Iframe Full Page Section/Block.
   ===================================================================== */
(function (global) {
  'use strict';

  var U = global.CmsUtils;

  var SECTION_TEMPLATES = [
    { type: 'hero', label: 'Hero Section', desc: 'Headline utama + kartu komitmen' },
    { type: 'slider', label: 'Banner / Slider', desc: 'Slide sorotan interaktif' },
    { type: 'about', label: 'About Section', desc: 'Profil & cerita visual' },
    { type: 'services', label: 'Services / Layanan', desc: 'Grid layanan utama' },
    { type: 'portfolio', label: 'Portfolio / Galeri', desc: 'Kartu kegiatan & proyek' },
    { type: 'testimonials', label: 'Testimoni', desc: 'Kutipan warga / klien' },
    { type: 'blog', label: 'Artikel / Blog', desc: 'Otomatis dari menu Artikel' },
    { type: 'faq', label: 'FAQ Accordion', desc: 'Pertanyaan yang sering diajukan' },
    { type: 'contact', label: 'Contact Section', desc: 'Info kontak & formulir' },
    { type: 'iframe', label: 'Iframe Full Page', desc: 'Sematkan halaman web penuh' },
    { type: 'custom', label: 'Section Kustom', desc: 'Kanvas komponen drag & drop' },
  ];

  var BLOCK_COMPONENTS = [
    { type: 'heading', label: 'Heading' },
    { type: 'text', label: 'Paragraph' },
    { type: 'image', label: 'Image' },
    { type: 'button', label: 'Button' },
    { type: 'video', label: 'Video' },
    { type: 'banner', label: 'Banner' },
    { type: 'card', label: 'Card' },
    { type: 'gallery', label: 'Gallery' },
    { type: 'testimonial', label: 'Testimonial' },
    { type: 'divider', label: 'Divider' },
    { type: 'spacer', label: 'Spacer' },
    { type: 'icon', label: 'Icon' },
    { type: 'contact-form', label: 'Contact Form' },
    { type: 'iframe', label: 'Iframe Embed' },
    { type: 'custom-html', label: 'Custom HTML' },
  ];

  function createDefaultSection(type) {
    var id = U.uid('sec');
    var base = {
      background: '#f5f3ec',
      backgroundDark: '#0f2137',
      textColor: '#0f2137',
      textColorDark: '#f5f3ec',
      paddingY: 'md',
    };
    switch (type) {
      case 'hero':
        return {
          id: id, type: type, label: 'Hero Section', hidden: false, style: base,
          content: {
            kicker: 'PROFESIONAL • TERPERCAYA • BERKUALITAS',
            heading: 'Satu Lingkungan RT,',
            headingAccent: 'satu tujuan.',
            description: '"Warga RT 5 selalu dilimpahi keberuntungan, kesehatan, dan rezeki yang berkah di setiap langkah."',
            buttonText: 'Lihat Kas Keuangan v1', buttonUrl: '#layanan',
            secondaryButtonText: 'Lihat Kas Keuangan v2', secondaryButtonUrl: '#portofolio',
            thirdButtonText: 'Lihat Kas Kegiatan', thirdButtonUrl: '#artikel',
            cardKicker: 'OUR COMMITMENT', cardTitle: 'Guyub & Rukun.',
            cardFooter: 'Strategi · Inovasi · Kolaborasi',
            bottomLeftLabel: '01 / COMPANY RT05', bottomRightLabel: 'klik',
          },
        };
      case 'slider':
        return {
          id: id, type: type, label: 'Banner / Slider', hidden: false,
          style: Object.assign({}, base, { background: '#eae7dc', backgroundDark: '#091524' }),
          content: { slides: [{ title: 'Sorotan Utama RT 05', subtitle: 'Tambahkan ringkasan singkat di sini.', image: '/assets/images/portfolio_fintech_web_1798291937640.jpg', buttonText: 'Selengkapnya', buttonUrl: '#layanan' }] },
        };
      case 'about':
        return {
          id: id, type: type, label: 'About Section', hidden: false, style: base,
          content: { kicker: 'Tentang Kami', heading: 'Kebersamaan yang terorganisir.', description: 'Ceritakan profil singkat atau program lingkungan Anda.', buttonText: 'Selengkapnya', buttonUrl: '/tentang', image: '/assets/images/about_team_collaboration_1798291939903.jpg' },
        };
      case 'services':
        return {
          id: id, type: type, label: 'Layanan', hidden: false,
          style: Object.assign({}, base, { background: '#eae7dc', backgroundDark: '#091524' }),
          content: { kicker: 'Layanan', heading: 'Program & layanan utama.', items: [{ id: U.uid('srv'), title: '01. Administrasi Warga', description: 'Pelayanan surat pengantar cepat dan tertib.', metric: 'Aktif', icon: 'layout' }, { id: U.uid('srv'), title: '02. Transparansi Kas', description: 'Laporan pemasukan dan pengeluaran rutin.', metric: 'Terbuka', icon: 'layers' }] },
        };
      case 'portfolio':
        return {
          id: id, type: type, label: 'Kegiatan / Galeri', hidden: false, style: base,
          content: { kicker: 'Kegiatan', heading: 'Dokumentasi kegiatan warga.', items: [{ id: U.uid('prt'), category: 'Kegiatan', title: 'Kerja Bakti Lingkungan', description: 'Gotong royong rutin menjaga kebersihan.', metric: 'Setiap Bulan', image: '/assets/images/portfolio_fintech_web_1798291937640.jpg' }] },
        };
      case 'testimonials':
        return {
          id: id, type: type, label: 'Testimoni', hidden: false,
          style: Object.assign({}, base, { background: '#eae7dc', backgroundDark: '#091524' }),
          content: { kicker: 'Testimoni', heading: 'Suara warga.', items: [{ id: U.uid('tst'), description: 'Pengelolaan kas dan informasi warga kini jauh lebih transparan.', author: 'Siti Rahma', role: 'Warga', company: 'RT 05' }] },
        };
      case 'blog':
        return {
          id: id, type: type, label: 'Artikel Terbaru', hidden: false, style: base,
          content: { kicker: 'Artikel', heading: 'Pengumuman & berita terbaru.', description: 'Diambil otomatis dari menu Blog / Artikel.' },
        };
      case 'faq':
        return {
          id: id, type: type, label: 'FAQ', hidden: false,
          style: Object.assign({}, base, { background: '#eae7dc', backgroundDark: '#091524' }),
          content: { kicker: 'FAQ', heading: 'Pertanyaan yang sering diajukan.', items: [{ id: U.uid('faq'), question: 'Bagaimana cara mengurus surat pengantar?', answer: 'Hubungi pengurus melalui kontak atau formulir yang tersedia.' }] },
        };
      case 'contact':
        return {
          id: id, type: type, label: 'Kontak', hidden: false, style: base,
          content: { kicker: 'Kontak', heading: 'Hubungi pengurus.', description: 'Kirim pertanyaan atau saran melalui formulir berikut.', submitLabel: 'Kirim Pesan' },
        };
      case 'iframe':
        return {
          id: id, type: type, label: 'Iframe Full Page', hidden: false,
          style: Object.assign({}, base, { paddingY: 'sm' }),
          content: { heading: 'Halaman Embedded', iframeUrl: '', iframeTitle: 'Halaman Embedded', iframeHeight: 'full', iframeCustomHeight: 720, iframeFullBleed: true, iframeAllowFullscreen: true },
        };
      default:
        return {
          id: id, type: 'custom', label: 'Section Kustom', hidden: false, style: base,
          content: { heading: 'Section Kustom', blocks: [{ id: U.uid('blk'), type: 'text', props: { text: 'Tambahkan komponen dari panel kiri.' } }] },
        };
    }
  }

  function createDefaultBlock(type) {
    var id = U.uid('blk');
    switch (type) {
      case 'heading': return { id: id, type: type, props: { text: 'Judul Baru', level: 'h2', align: 'left' } };
      case 'text': return { id: id, type: type, props: { text: 'Paragraf teks baru.', align: 'left' } };
      case 'image': return { id: id, type: type, props: { src: '/assets/images/portfolio_fintech_web_1798291937640.jpg', alt: 'Gambar', caption: '' } };
      case 'button': return { id: id, type: type, props: { text: 'Tombol Aksi', url: '#kontak', variant: 'primary', align: 'left' } };
      case 'video': return { id: id, type: type, props: { src: '' } };
      case 'banner': return { id: id, type: type, props: { heading: 'Pengumuman Penting', text: 'Deskripsi singkat banner.', caption: 'Selengkapnya', url: '#kontak', background: '#0f2137' } };
      case 'card': return { id: id, type: type, props: { heading: 'Judul Kartu', text: 'Deskripsi ringkas kartu.' } };
      case 'gallery': return { id: id, type: type, props: { images: [{ url: '/assets/images/portfolio_fintech_web_1798291937640.jpg', alt: '1' }, { url: '/assets/images/portfolio_brand_identity_1798291937464.jpg', alt: '2' }, { url: '/assets/images/portfolio_mobile_product_1798291936529.jpg', alt: '3' }] } };
      case 'testimonial': return { id: id, type: type, props: { text: 'Kutipan positif.', author: 'Nama', role: 'Warga' } };
      case 'divider': return { id: id, type: type, props: {} };
      case 'spacer': return { id: id, type: type, props: { height: 40 } };
      case 'icon': return { id: id, type: type, props: { iconName: 'layers', text: 'Fitur unggulan' } };
      case 'contact-form': return { id: id, type: type, props: { text: 'Kirim Pesan' } };
      case 'iframe': return { id: id, type: type, props: { url: '', iframeTitle: 'Iframe Embed', iframeHeight: '600px', height: 600, iframeFullBleed: false } };
      case 'custom-html': return { id: id, type: type, props: { html: '<div class="card"><strong>Blok HTML Kustom</strong><p>Script berbahaya dibersihkan otomatis.</p></div>' } };
      default: return { id: id, type: 'text', props: { text: '' } };
    }
  }

  global.mountPageBuilder = function (container, ctx) {
    var pages = ctx.pages || [];
    var activePage = pages.find(function (p) { return p.id === ctx.selectedPageId; }) || pages[0];
    if (!activePage) {
      container.innerHTML = '<div class="card" style="text-align:center;padding:3rem;color:var(--text-muted)">Buat halaman terlebih dahulu di menu Page Manager.</div>';
      return;
    }

    var bState = {
      sections: structuredClone(activePage.sections || []),
      history: [],
      future: [],
      selectedSectionId: (activePage.sections && activePage.sections[0] && activePage.sections[0].id) || null,
      selectedBlockId: null,
      leftTab: 'sections',
      device: 'desktop',
      dirty: false,
      saving: false,
    };

    var secSortable = null;
    var blkSortable = null;

    function commit(next) {
      bState.history.push(structuredClone(bState.sections));
      if (bState.history.length > 25) bState.history.shift();
      bState.future = [];
      bState.sections = next;
      bState.dirty = true;
      render();
    }

    function getSec() {
      return bState.sections.find(function (s) { return s.id === bState.selectedSectionId; }) || null;
    }

    function getBlk(sec) {
      if (!sec || sec.type !== 'custom') return null;
      return (sec.content.blocks || []).find(function (b) { return b.id === bState.selectedBlockId; }) || null;
    }

    function updateSec(fn, silent) {
      var next = structuredClone(bState.sections);
      var s = next.find(function (x) { return x.id === bState.selectedSectionId; });
      if (!s) return;
      fn(s);
      if (silent) {
        bState.sections = next;
        bState.dirty = true;
        refreshPreviewCard(s);
      } else {
        commit(next);
      }
    }

    function updateBlk(fn, silent) {
      updateSec(function (s) {
        var b = (s.content.blocks || []).find(function (x) { return x.id === bState.selectedBlockId; });
        if (b) fn(b);
      }, silent);
    }

    function refreshPreviewCard(sec) {
      var el = container.querySelector('[data-sec-preview="' + sec.id + '"]');
      if (el) el.innerHTML = U.renderSectionHtml(sec, ctx.settings, ctx.posts, ctx.theme, true);
      var statusEl = container.querySelector('[data-dirty-label]');
      if (statusEl) statusEl.textContent = (activePage.status === 'published' ? 'Published' : 'Draft') + (bState.dirty ? ' · Belum disimpan' : '');
    }

    function renderInspector() {
      var sec = getSec();
      if (!sec) {
        return '<p style="color:var(--text-muted);text-align:center;padding:2rem 0;font-size:0.8rem">Klik section pada kanvas untuk mengedit.</p>';
      }
      var blk = getBlk(sec);
      if (blk) {
        return (
          '<div class="form-stack">' +
          '  <button type="button" class="btn btn-ghost btn-sm" style="align-self:flex-start;padding:0;color:var(--accent-ink)" data-back-sec>← Kembali ke Section</button>' +
          (blk.type === 'heading'
            ? '<div><label class="label">Teks Heading</label><input class="input" data-bp="text" value="' + U.esc(blk.props.text || '') + '"></div>' +
              '<div class="form-row form-row-2"><select class="select" data-bp="level"><option value="h1"' + (blk.props.level === 'h1' ? ' selected' : '') + '>H1</option><option value="h2"' + (blk.props.level === 'h2' ? ' selected' : '') + '>H2</option><option value="h3"' + (blk.props.level === 'h3' ? ' selected' : '') + '>H3</option></select>' +
              '<select class="select" data-bp="align"><option value="left"' + (blk.props.align === 'left' ? ' selected' : '') + '>Kiri</option><option value="center"' + (blk.props.align === 'center' ? ' selected' : '') + '>Tengah</option><option value="right"' + (blk.props.align === 'right' ? ' selected' : '') + '>Kanan</option></select></div>'
            : '') +
          (['text', 'card', 'banner', 'testimonial'].includes(blk.type)
            ? ((blk.type === 'card' || blk.type === 'banner') ? '<div><label class="label">Judul</label><input class="input" data-bp="heading" value="' + U.esc(blk.props.heading || '') + '"></div>' : '') +
              '<div><label class="label">Teks</label><textarea class="textarea" rows="3" data-bp="text">' + U.esc(blk.props.text || '') + '</textarea></div>' +
              (blk.type === 'testimonial' ? '<div><label class="label">Nama</label><input class="input" data-bp="author" value="' + U.esc(blk.props.author || '') + '"></div><div><label class="label">Peran</label><input class="input" data-bp="role" value="' + U.esc(blk.props.role || '') + '"></div>' : '') +
              (blk.type === 'banner' ? '<div><label class="label">Teks Tombol</label><input class="input" data-bp="caption" value="' + U.esc(blk.props.caption || '') + '"></div><div><label class="label">URL Tombol</label><input class="input mono" data-bp="url" value="' + U.esc(blk.props.url || '') + '"></div><div><label class="label">Warna Latar</label><input type="color" class="input" style="height:36px;padding:2px" data-bp="background" value="' + U.esc(blk.props.background || '#0f2137') + '"></div>' : '')
            : '') +
          (blk.type === 'button'
            ? '<div><label class="label">Label</label><input class="input" data-bp="text" value="' + U.esc(blk.props.text || '') + '"></div><div><label class="label">URL</label><input class="input mono" data-bp="url" value="' + U.esc(blk.props.url || '') + '"></div>'
            : '') +
          ((blk.type === 'image' || blk.type === 'video')
            ? '<div><label class="label">URL Media</label><div class="flex gap-2"><input class="input mono" data-bp="src" value="' + U.esc(blk.props.src || '') + '"><button type="button" class="btn rt-btn-outline btn-sm" data-pick-media="block">Pilih</button></div></div><div><label class="label">Caption</label><input class="input" data-bp="caption" value="' + U.esc(blk.props.caption || '') + '"></div>'
            : '') +
          (blk.type === 'spacer'
            ? '<div><label class="label">Tinggi (px)</label><input type="number" class="input" data-bp="height" min="10" max="200" value="' + U.esc(blk.props.height || 40) + '"></div>'
            : '') +
          (blk.type === 'iframe'
            ? '<div><label class="label">URL Iframe (https:// atau /path)</label><input type="url" class="input mono" data-bp="url" placeholder="https://contoh.com" value="' + U.esc(blk.props.url || '') + '"></div>' +
              '<div><label class="label">Judul Iframe</label><input class="input" data-bp="iframeTitle" value="' + U.esc(blk.props.iframeTitle || '') + '"></div>' +
              '<div><label class="label">Tinggi Iframe</label><select class="select" data-bp="iframeHeight" data-rerender="1"><option value="full"' + (blk.props.iframeHeight === 'full' ? ' selected' : '') + '>Full Page</option><option value="75vh"' + (blk.props.iframeHeight === '75vh' ? ' selected' : '') + '>75vh</option><option value="600px"' + ((blk.props.iframeHeight || '600px') === '600px' ? ' selected' : '') + '>600px</option><option value="480px"' + (blk.props.iframeHeight === '480px' ? ' selected' : '') + '>480px</option><option value="custom"' + (blk.props.iframeHeight === 'custom' ? ' selected' : '') + '>Kustom (px)</option></select></div>' +
              (blk.props.iframeHeight === 'custom' ? '<div><label class="label">Tinggi Kustom (px)</label><input type="number" class="input" data-bp="height" min="200" max="2400" value="' + U.esc(blk.props.height || 600) + '"></div>' : '') +
              '<label class="flex items-center gap-2" style="font-size:0.8rem;cursor:pointer"><input type="checkbox" data-bp-bool="iframeFullBleed"' + (blk.props.iframeFullBleed ? ' checked' : '') + '> Full-bleed (tanpa header bar)</label>'
            : '') +
          (blk.type === 'custom-html'
            ? '<div><label class="label">HTML Kustom (disanitasi otomatis)</label><textarea class="textarea mono" rows="6" data-bp="html">' + U.esc(blk.props.html || '') + '</textarea></div>'
            : '') +
          '</div>'
        );
      }

      var c = sec.content || {};
      var st = sec.style || {};
      var extra = '';

      if (sec.type === 'iframe') {
        extra =
          '<div style="border-top:1px solid var(--border);padding-top:0.75rem" class="form-stack">' +
          '  <strong style="font-size:0.78rem">Pengaturan Iframe Full Page</strong>' +
          '  <div><label class="label">URL Halaman / Embed</label><input type="url" class="input mono" placeholder="https://contoh.com/halaman" data-sc="iframeUrl" value="' + U.esc(c.iframeUrl || '') + '"></div>' +
          '  <div><label class="label">Judul Iframe</label><input class="input" data-sc="iframeTitle" value="' + U.esc(c.iframeTitle || '') + '"></div>' +
          '  <div><label class="label">Tinggi Area</label><select class="select" data-sc="iframeHeight" data-rerender="1"><option value="full"' + ((c.iframeHeight || 'full') === 'full' ? ' selected' : '') + '>Full Page (100%)</option><option value="75vh"' + (c.iframeHeight === '75vh' ? ' selected' : '') + '>75vh</option><option value="600px"' + (c.iframeHeight === '600px' ? ' selected' : '') + '>600px</option><option value="480px"' + (c.iframeHeight === '480px' ? ' selected' : '') + '>480px</option><option value="custom"' + (c.iframeHeight === 'custom' ? ' selected' : '') + '>Kustom (px)</option></select></div>' +
          (c.iframeHeight === 'custom' ? '<div><label class="label">Tinggi Kustom (px)</label><input type="number" class="input" min="240" max="2400" data-sc="iframeCustomHeight" value="' + U.esc(c.iframeCustomHeight || 720) + '"></div>' : '') +
          '  <label class="flex items-center gap-2" style="font-size:0.78rem;cursor:pointer"><input type="checkbox" data-sc-bool="iframeFullBleed"' + (c.iframeFullBleed !== false ? ' checked' : '') + '> Full Page Edge-to-Edge</label>' +
          '  <label class="flex items-center gap-2" style="font-size:0.78rem;cursor:pointer"><input type="checkbox" data-sc-bool="iframeAllowFullscreen"' + (c.iframeAllowFullscreen !== false ? ' checked' : '') + '> Izinkan Fullscreen</label>' +
          '</div>';
      }

      if (sec.type === 'hero' || sec.type === 'about') {
        extra +=
          '<div style="border-top:1px solid var(--border);padding-top:0.75rem" class="form-stack">' +
          (sec.type === 'hero' ? '<div><label class="label">Baris Aksen Lime</label><input class="input" data-sc="headingAccent" value="' + U.esc(c.headingAccent || '') + '"></div>' : '') +
          '  <div><label class="label">Gambar</label><div class="flex gap-2"><input class="input mono" data-sc="image" value="' + U.esc(c.image || '') + '"><button type="button" class="btn rt-btn-outline btn-sm" data-pick-media="section">Pilih</button></div></div>' +
          '  <div class="form-row form-row-2"><div><label class="label">Tombol 1</label><input class="input" data-sc="buttonText" value="' + U.esc(c.buttonText || '') + '"></div><div><label class="label">URL 1</label><input class="input mono" data-sc="buttonUrl" value="' + U.esc(c.buttonUrl || '') + '"></div></div>' +
          (sec.type === 'hero'
            ? '<div class="form-row form-row-2"><div><label class="label">Tombol 2</label><input class="input" data-sc="secondaryButtonText" value="' + U.esc(c.secondaryButtonText || '') + '"></div><div><label class="label">URL 2</label><input class="input mono" data-sc="secondaryButtonUrl" value="' + U.esc(c.secondaryButtonUrl || '') + '"></div></div>' +
              '<div class="form-row form-row-2"><div><label class="label">Tombol 3</label><input class="input" data-sc="thirdButtonText" value="' + U.esc(c.thirdButtonText || '') + '"></div><div><label class="label">URL 3</label><input class="input mono" data-sc="thirdButtonUrl" value="' + U.esc(c.thirdButtonUrl || '') + '"></div></div>' +
              '<strong style="font-size:0.78rem;margin-top:0.25rem">Kartu Kanan (Commitment)</strong>' +
              '<input class="input" placeholder="OUR COMMITMENT" data-sc="cardKicker" value="' + U.esc(c.cardKicker || '') + '">' +
              '<input class="input" placeholder="Guyub & Rukun." data-sc="cardTitle" value="' + U.esc(c.cardTitle || '') + '">' +
              '<input class="input" placeholder="Strategi · Inovasi · Kolaborasi" data-sc="cardFooter" value="' + U.esc(c.cardFooter || '') + '">' +
              '<div class="form-row form-row-2"><input class="input" placeholder="01 / COMPANY RT05" data-sc="bottomLeftLabel" value="' + U.esc(c.bottomLeftLabel || '') + '"><input class="input" placeholder="klik" data-sc="bottomRightLabel" value="' + U.esc(c.bottomRightLabel || '') + '"></div>'
            : '') +
          '</div>';
      }

      if (sec.type === 'custom') {
        extra +=
          '<div style="border-top:1px solid var(--border);padding-top:0.75rem" class="form-stack">' +
          '  <div class="flex items-center justify-between"><strong style="font-size:0.78rem">Komponen (' + (c.blocks || []).length + ')</strong><button type="button" class="btn btn-ghost btn-sm" style="padding:0;color:var(--accent-ink)" data-switch-comp>+ Tambah</button></div>' +
          '  <div data-block-list class="form-stack" style="gap:0.4rem">' +
          (c.blocks || []).map(function (b) {
            return '<div class="flex items-center justify-between" style="padding:0.45rem 0.65rem;border:1px solid var(--border);border-radius:6px;cursor:pointer;background:var(--bg-alt)" data-select-blk="' + U.esc(b.id) + '"><div class="flex items-center gap-2"><span class="blk-handle" style="cursor:grab">' + U.icon('grip') + '</span><span style="font-size:0.78rem;text-transform:capitalize;font-weight:600">' + U.esc(b.type) + '</span></div><button type="button" class="btn btn-ghost btn-icon" style="color:var(--danger)" data-del-blk="' + U.esc(b.id) + '">' + U.icon('trash') + '</button></div>';
          }).join('') +
          '  </div>' +
          '</div>';
      }

      return (
        '<div class="form-stack">' +
        '  <div><label class="label">Nama Section</label><input class="input" data-slabel value="' + U.esc(sec.label || '') + '"></div>' +
        (sec.type !== 'slider'
          ? '<div><label class="label">Kicker</label><input class="input" data-sc="kicker" value="' + U.esc(c.kicker || '') + '"></div>' +
            '<div><label class="label">Heading Utama</label><textarea class="textarea" rows="2" data-sc="heading">' + U.esc(c.heading || '') + '</textarea></div>' +
            (sec.type !== 'custom' && sec.type !== 'iframe' ? '<div><label class="label">Deskripsi</label><textarea class="textarea" rows="3" data-sc="description">' + U.esc(c.description || '') + '</textarea></div>' : '')
          : '') +
        extra +
        '  <div style="border-top:1px solid var(--border);padding-top:0.75rem" class="form-stack">' +
        '    <strong style="font-size:0.78rem">Warna & Spasi</strong>' +
        '    <div class="form-row form-row-2">' +
        '      <div><label class="label">Latar Terang</label><input type="color" class="input" style="height:34px;padding:2px" data-st="background" value="' + U.esc(st.background || '#f5f3ec') + '"></div>' +
        '      <div><label class="label">Latar Gelap</label><input type="color" class="input" style="height:34px;padding:2px" data-st="backgroundDark" value="' + U.esc(st.backgroundDark || '#0f2137') + '"></div>' +
        '      <div><label class="label">Teks Terang</label><input type="color" class="input" style="height:34px;padding:2px" data-st="textColor" value="' + U.esc(st.textColor || '#0f2137') + '"></div>' +
        '      <div><label class="label">Teks Gelap</label><input type="color" class="input" style="height:34px;padding:2px" data-st="textColorDark" value="' + U.esc(st.textColorDark || '#f5f3ec') + '"></div>' +
        '    </div>' +
        '    <div><label class="label">Padding Vertikal</label><select class="select" data-st="paddingY"><option value="sm"' + (st.paddingY === 'sm' ? ' selected' : '') + '>Ringkas</option><option value="md"' + (st.paddingY === 'md' ? ' selected' : '') + '>Sedang</option><option value="lg"' + ((st.paddingY || 'lg') === 'lg' ? ' selected' : '') + '>Lega</option><option value="xl"' + (st.paddingY === 'xl' ? ' selected' : '') + '>Ekstra</option></select></div>' +
        '  </div>' +
        '</div>'
      );
    }

    function openPreviewModal() {
      var modalRoot = document.getElementById('modal-root');
      var overlay = document.createElement('div');
      overlay.className = 'modal-backdrop';
      overlay.style.padding = '0';
      overlay.innerHTML =
        '<div class="modal-box fullscreen">' +
        '  <div class="admin-topbar" style="flex-shrink:0">' +
        '    <div style="font-size:0.88rem;font-weight:700">Pratinjau: ' + U.esc(activePage.title) + ' <span class="mono" style="font-weight:400;color:var(--text-muted)">' + U.esc(activePage.slug) + '</span></div>' +
        '    <button type="button" class="btn rt-btn-outline btn-sm" data-close>' + U.icon('x') + ' Tutup Pratinjau</button>' +
        '  </div>' +
        '  <div style="flex:1;overflow-y:auto">' +
        bState.sections.filter(function (s) { return !s.hidden; }).map(function (s) {
          return U.renderSectionHtml(s, ctx.settings, ctx.posts, ctx.theme, true);
        }).join('') +
        '  </div>' +
        '</div>';
      overlay.querySelector('[data-close]').addEventListener('click', function () { overlay.remove(); });
      modalRoot.appendChild(overlay);
    }

    async function savePage(publish) {
      if (bState.saving) return;
      bState.saving = true;
      try {
        await U.apiRequest('/api/admin/pages/' + activePage.id, {
          method: 'PUT',
          body: JSON.stringify({
            sections: bState.sections,
            status: publish ? 'published' : activePage.status,
          }),
        });
        activePage.sections = structuredClone(bState.sections);
        if (publish) activePage.status = 'published';
        bState.dirty = false;
        U.showToast(publish ? 'Halaman disimpan & dipublikasikan!' : 'Perubahan disimpan ke JSON.', 'success');
        if (ctx.onSaved) await ctx.onSaved();
      } catch (err) {
        U.showToast(err.message || 'Gagal menyimpan.', 'error');
      } finally {
        bState.saving = false;
        render();
      }
    }

    function render() {
      var canvasMax = bState.device === 'mobile' ? '390px' : bState.device === 'tablet' ? '768px' : '100%';
      container.innerHTML =
        '<div class="builder-shell animate-fade-in">' +
        '  <div class="builder-toolbar">' +
        '    <div class="flex items-center gap-2">' +
        '      <select class="select" style="width:auto;max-width:210px;padding:0.4rem 0.6rem;font-size:0.78rem" data-page-switch>' +
        pages.map(function (p) { return '<option value="' + U.esc(p.id) + '"' + (p.id === activePage.id ? ' selected' : '') + '>' + U.esc(p.title) + ' (' + U.esc(p.slug) + ')</option>'; }).join('') +
        '      </select>' +
        '      <span style="font-size:0.74rem;color:var(--text-muted)" data-dirty-label>' + (activePage.status === 'published' ? 'Published' : 'Draft') + (bState.dirty ? ' · Belum disimpan' : '') + '</span>' +
        '    </div>' +
        '    <div class="flex items-center gap-2 flex-wrap">' +
        '      <button type="button" class="btn rt-btn-outline btn-sm" data-undo' + (bState.history.length ? '' : ' disabled') + '>Undo</button>' +
        '      <button type="button" class="btn rt-btn-outline btn-sm" data-redo' + (bState.future.length ? '' : ' disabled') + '>Redo</button>' +
        '      <select class="select" style="width:auto;padding:0.38rem 0.6rem;font-size:0.76rem" data-device><option value="desktop"' + (bState.device === 'desktop' ? ' selected' : '') + '>Desktop</option><option value="tablet"' + (bState.device === 'tablet' ? ' selected' : '') + '>Tablet</option><option value="mobile"' + (bState.device === 'mobile' ? ' selected' : '') + '>Mobile</option></select>' +
        '      <button type="button" class="btn rt-btn-outline btn-sm" data-preview>' + U.icon('eye') + ' Preview</button>' +
        '      <button type="button" class="btn rt-btn-outline btn-sm" data-save>Save</button>' +
        '      <button type="button" class="btn rt-btn-lime btn-sm" data-publish>' + (bState.saving ? 'Menyimpan...' : 'Publish') + '</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="builder-body">' +
        '    <aside class="builder-left">' +
        '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:0.5rem;border-bottom:1px solid var(--border)">' +
        '        <button type="button" class="btn btn-sm ' + (bState.leftTab === 'sections' ? 'rt-btn-lime' : 'btn-ghost') + '" data-ltab="sections">Section</button>' +
        '        <button type="button" class="btn btn-sm ' + (bState.leftTab === 'components' ? 'rt-btn-lime' : 'btn-ghost') + '" data-ltab="components">Komponen</button>' +
        '      </div>' +
        '      <div class="builder-scroll">' +
        (bState.leftTab === 'sections'
          ? SECTION_TEMPLATES.map(function (t) {
              return '<button type="button" class="palette-item" data-add-sec="' + U.esc(t.type) + '"><div class="flex items-center justify-between"><strong style="font-size:0.78rem">' + U.esc(t.label) + '</strong><span style="color:var(--accent-ink)">' + U.icon('plus') + '</span></div><div style="font-size:0.7rem;color:var(--text-muted);margin-top:2px">' + U.esc(t.desc) + '</div></button>';
            }).join('')
          : '<div class="block-grid">' + BLOCK_COMPONENTS.map(function (b) {
              return '<button type="button" draggable="true" class="block-item" data-add-blk="' + U.esc(b.type) + '">' + U.icon(b.type === 'iframe' ? 'globe' : 'layers') + '<span>' + U.esc(b.label) + '</span></button>';
            }).join('') + '</div>') +
        '      </div>' +
        '    </aside>' +
        '    <div class="builder-canvas" data-canvas-drop>' +
        '      <div class="builder-canvas-inner" style="max-width:' + canvasMax + '" data-sec-list>' +
        (bState.sections.length === 0
          ? '<div class="iframe-empty"><strong>Kanvas masih kosong</strong><p style="font-size:0.8rem;color:var(--text-muted)">Tambahkan section dari panel kiri.</p></div>'
          : bState.sections.map(function (s) {
              var sel = s.id === bState.selectedSectionId;
              return (
                '<div class="builder-sec-card ' + (sel ? 'selected' : '') + '" data-sec-card="' + U.esc(s.id) + '">' +
                '  <div class="builder-sec-bar">' +
                '    <div class="flex items-center gap-2 truncate">' +
                '      <span class="sec-handle" style="cursor:grab;color:var(--text-muted)">' + U.icon('grip') + '</span>' +
                '      <strong class="truncate">' + U.esc(s.label) + '</strong>' +
                '      <span class="mono" style="font-size:0.68rem;color:var(--text-muted)">' + U.esc(s.type) + '</span>' +
                (s.hidden ? '<span style="color:var(--warning);font-weight:700">Hidden</span>' : '') +
                '    </div>' +
                '    <div class="flex items-center gap-1">' +
                '      <button type="button" class="btn btn-ghost btn-icon" title="Sembunyikan" data-sec-hide="' + U.esc(s.id) + '">' + U.icon(s.hidden ? 'eye' : 'eyeOff') + '</button>' +
                '      <button type="button" class="btn btn-ghost btn-icon" title="Gandakan" data-sec-dup="' + U.esc(s.id) + '">' + U.icon('copy') + '</button>' +
                '      <button type="button" class="btn btn-ghost btn-icon" style="color:var(--danger)" title="Hapus" data-sec-del="' + U.esc(s.id) + '">' + U.icon('trash') + '</button>' +
                '    </div>' +
                '  </div>' +
                '  <div class="builder-sec-preview" data-sec-preview="' + U.esc(s.id) + '">' + U.renderSectionHtml(s, ctx.settings, ctx.posts, ctx.theme, true) + '</div>' +
                '</div>'
              );
            }).join('')) +
        '      </div>' +
        '    </div>' +
        '    <aside class="builder-right">' +
        '      <div style="padding:0.75rem 0.9rem;border-bottom:1px solid var(--border);font-size:0.78rem;font-weight:700">' +
        (getBlk(getSec()) ? 'Properti Blok: ' + U.esc(getBlk(getSec()).type) : getSec() ? 'Properti: ' + U.esc(getSec().label) : 'Inspector') +
        '      </div>' +
        '      <div class="builder-scroll">' + renderInspector() + '</div>' +
        '    </aside>' +
        '  </div>' +
        '</div>';

      // Events
      container.querySelector('[data-page-switch]').addEventListener('change', function (e) {
        ctx.onSelectPage(e.target.value);
      });
      container.querySelector('[data-device]').addEventListener('change', function (e) {
        bState.device = e.target.value;
        render();
      });
      container.querySelector('[data-undo]').addEventListener('click', function () {
        if (!bState.history.length) return;
        bState.future.unshift(structuredClone(bState.sections));
        bState.sections = bState.history.pop();
        bState.dirty = true;
        render();
      });
      container.querySelector('[data-redo]').addEventListener('click', function () {
        if (!bState.future.length) return;
        bState.history.push(structuredClone(bState.sections));
        bState.sections = bState.future.shift();
        bState.dirty = true;
        render();
      });
      container.querySelector('[data-preview]').addEventListener('click', openPreviewModal);
      container.querySelector('[data-save]').addEventListener('click', function () { savePage(false); });
      container.querySelector('[data-publish]').addEventListener('click', function () { savePage(true); });

      container.querySelectorAll('[data-ltab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bState.leftTab = btn.getAttribute('data-ltab');
          render();
        });
      });

      container.querySelectorAll('[data-add-sec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sec = createDefaultSection(btn.getAttribute('data-add-sec'));
          var next = bState.sections.concat([sec]);
          bState.selectedSectionId = sec.id;
          bState.selectedBlockId = null;
          commit(next);
          U.showToast('Section "' + sec.label + '" ditambahkan.', 'info');
        });
      });

      function addBlock(type) {
        var blk = createDefaultBlock(type);
        var next = structuredClone(bState.sections);
        var target = next.find(function (s) { return s.id === bState.selectedSectionId && s.type === 'custom'; });
        if (!target) {
          target = createDefaultSection('custom');
          target.content.blocks = [blk];
          next.push(target);
        } else {
          target.content.blocks = (target.content.blocks || []).concat([blk]);
        }
        bState.selectedSectionId = target.id;
        bState.selectedBlockId = blk.id;
        commit(next);
        U.showToast('Komponen "' + type + '" ditambahkan.', 'info');
      }

      container.querySelectorAll('[data-add-blk]').forEach(function (btn) {
        btn.addEventListener('click', function () { addBlock(btn.getAttribute('data-add-blk')); });
        btn.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', btn.getAttribute('data-add-blk')); });
      });

      var dropZone = container.querySelector('[data-canvas-drop]');
      if (dropZone) {
        dropZone.addEventListener('dragover', function (e) { e.preventDefault(); });
        dropZone.addEventListener('drop', function (e) {
          e.preventDefault();
          var t = e.dataTransfer.getData('text/plain');
          if (t && BLOCK_COMPONENTS.some(function (b) { return b.type === t; })) addBlock(t);
        });
      }

      container.querySelectorAll('[data-sec-card]').forEach(function (card) {
        card.addEventListener('click', function (e) {
          if (e.target.closest('button')) return;
          bState.selectedSectionId = card.getAttribute('data-sec-card');
          bState.selectedBlockId = null;
          render();
        });
      });

      container.querySelectorAll('[data-sec-hide]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sec-hide');
          commit(bState.sections.map(function (s) { return s.id === id ? Object.assign({}, s, { hidden: !s.hidden }) : s; }));
        });
      });

      container.querySelectorAll('[data-sec-dup]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sec-dup');
          var idx = bState.sections.findIndex(function (s) { return s.id === id; });
          if (idx === -1) return;
          var copy = Object.assign(structuredClone(bState.sections[idx]), { id: U.uid('sec'), label: bState.sections[idx].label + ' (Salinan)' });
          var next = bState.sections.slice();
          next.splice(idx + 1, 0, copy);
          bState.selectedSectionId = copy.id;
          commit(next);
        });
      });

      container.querySelectorAll('[data-sec-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-sec-del');
          var next = bState.sections.filter(function (s) { return s.id !== id; });
          if (bState.selectedSectionId === id) {
            bState.selectedSectionId = (next[0] && next[0].id) || null;
            bState.selectedBlockId = null;
          }
          commit(next);
        });
      });

      // Inspector bindings
      var sLabel = container.querySelector('[data-slabel]');
      if (sLabel) sLabel.addEventListener('input', function (e) { updateSec(function (s) { s.label = e.target.value; }, true); });

      container.querySelectorAll('[data-sc]').forEach(function (inp) {
        var key = inp.getAttribute('data-sc');
        var rerender = inp.getAttribute('data-rerender') === '1';
        inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function (e) {
          var val = inp.type === 'number' ? Number(e.target.value) : e.target.value;
          updateSec(function (s) { s.content[key] = val; }, !rerender);
        });
      });
      container.querySelectorAll('[data-sc-bool]').forEach(function (inp) {
        var key = inp.getAttribute('data-sc-bool');
        inp.addEventListener('change', function (e) { updateSec(function (s) { s.content[key] = e.target.checked; }, false); });
      });
      container.querySelectorAll('[data-st]').forEach(function (inp) {
        var key = inp.getAttribute('data-st');
        inp.addEventListener('input', function (e) { updateSec(function (s) { s.style[key] = e.target.value; }, true); });
      });
      container.querySelectorAll('[data-bp]').forEach(function (inp) {
        var key = inp.getAttribute('data-bp');
        var rerender = inp.getAttribute('data-rerender') === '1';
        inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function (e) {
          var val = inp.type === 'number' ? Number(e.target.value) : e.target.value;
          updateBlk(function (b) { b.props[key] = val; }, !rerender);
        });
      });
      container.querySelectorAll('[data-bp-bool]').forEach(function (inp) {
        var key = inp.getAttribute('data-bp-bool');
        inp.addEventListener('change', function (e) { updateBlk(function (b) { b.props[key] = e.target.checked; }, false); });
      });

      var backSec = container.querySelector('[data-back-sec]');
      if (backSec) backSec.addEventListener('click', function () { bState.selectedBlockId = null; render(); });

      var swComp = container.querySelector('[data-switch-comp]');
      if (swComp) swComp.addEventListener('click', function () { bState.leftTab = 'components'; render(); });

      container.querySelectorAll('[data-select-blk]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          if (e.target.closest('[data-del-blk]')) return;
          bState.selectedBlockId = el.getAttribute('data-select-blk');
          render();
        });
      });
      container.querySelectorAll('[data-del-blk]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var bid = btn.getAttribute('data-del-blk');
          updateSec(function (s) { s.content.blocks = (s.content.blocks || []).filter(function (b) { return b.id !== bid; }); }, false);
        });
      });

      container.querySelectorAll('[data-pick-media]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-pick-media');
          ctx.openMediaPicker(function (url) {
            if (target === 'section') updateSec(function (s) { s.content.image = url; }, false);
            else updateBlk(function (b) { b.props.src = url; }, false);
          });
        });
      });

      // SortableJS
      if (secSortable) secSortable.destroy();
      var secList = container.querySelector('[data-sec-list]');
      if (global.Sortable && secList && bState.sections.length > 0) {
        secSortable = global.Sortable.create(secList, {
          animation: 180,
          handle: '.sec-handle',
          ghostClass: 'sortable-ghost',
          onEnd: function (evt) {
            if (evt.oldIndex === evt.newIndex || evt.oldIndex == null || evt.newIndex == null) return;
            var next = bState.sections.slice();
            var moved = next.splice(evt.oldIndex, 1)[0];
            next.splice(evt.newIndex, 0, moved);
            commit(next);
          },
        });
      }

      if (blkSortable) blkSortable.destroy();
      var blkList = container.querySelector('[data-block-list]');
      if (global.Sortable && blkList) {
        blkSortable = global.Sortable.create(blkList, {
          animation: 150,
          handle: '.blk-handle',
          ghostClass: 'sortable-ghost',
          onEnd: function (evt) {
            if (evt.oldIndex === evt.newIndex || evt.oldIndex == null || evt.newIndex == null) return;
            updateSec(function (s) {
              var arr = s.content.blocks || [];
              var moved = arr.splice(evt.oldIndex, 1)[0];
              arr.splice(evt.newIndex, 0, moved);
            }, false);
          },
        });
      }
    }

    render();
  };
})(window);
