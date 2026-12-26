/* =====================================================================
   RT 05 CMS — Shared Vanilla JS Utilities (Safe HTML, API, Theme, Toast, Modal)
   ===================================================================== */
(function (global) {
  'use strict';

  var _authToken = null;

  function setAuthToken(token) {
    _authToken = token || null;
  }

  function getAuthToken() {
    return _authToken;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    var trimmed = url.trim();
    if (!trimmed) return '#';
    if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./')) return trimmed;
    if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
    return '#';
  }

  function isSafeEmbedUrl(url) {
    if (!url || typeof url !== 'string') return false;
    var trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/')) return true;
    return /^https?:\/\//i.test(trimmed);
  }

  function sanitizeHtml(html) {
    if (typeof html !== 'string') return '';
    if (global.DOMPurify && typeof global.DOMPurify.sanitize === 'function') {
      return global.DOMPurify.sanitize(html, {
        FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
        FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
      });
    }
    return esc(html);
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }

  function formatDateId(iso) {
    if (!iso) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return String(iso).slice(0, 10);
    }
  }

  function formatDateTimeId(iso) {
    if (!iso) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return String(iso).slice(0, 16);
    }
  }

  function formatBytes(bytes) {
    var b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function roleLabel(role) {
    if (role === 'super_admin') return 'Super Admin';
    if (role === 'admin') return 'Admin';
    if (role === 'editor') return 'Editor';
    return role || 'User';
  }

  async function apiRequest(url, options) {
    var opts = Object.assign({}, options || {});
    var headers = Object.assign({ 'X-Requested-With': 'KarsaCMS' }, opts.headers || {});
    if (_authToken) {
      headers['Authorization'] = 'Bearer ' + _authToken;
    }
    if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    opts.headers = headers;
    opts.credentials = 'include';

    var res = await fetch(url, opts);
    var text = await res.text();
    var data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text || 'Respons server tidak valid.' };
    }
    if (!res.ok) {
      throw new Error((data && data.error) || 'Permintaan gagal (' + res.status + ')');
    }
    return data;
  }

  function getStoredTheme() {
    try {
      var val = localStorage.getItem('karsa_theme');
      return val === 'light' || val === 'dark' ? val : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme) {
    var t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', t === 'dark');
    return t;
  }

  function initTheme(fallback) {
    return applyTheme(getStoredTheme() || fallback || 'dark');
  }

  function toggleTheme() {
    var next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('karsa_theme', next);
    } catch {
      // ignore
    }
    return next;
  }

  function showToast(message, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = String(message || '');
    root.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(function () { el.remove(); }, 260);
    }, 3200);
  }

  function confirmModal(opts) {
    return new Promise(function (resolve) {
      var root = document.getElementById('modal-root');
      if (!root) return resolve(false);
      var overlay = document.createElement('div');
      overlay.className = 'modal-backdrop';
      overlay.innerHTML =
        '<div class="modal-box" style="max-width:420px">' +
        '  <h3 style="margin:0;font-size:1.05rem;font-weight:700">' + esc(opts.title || 'Konfirmasi') + '</h3>' +
        '  <p style="margin:0.65rem 0 1.35rem;font-size:0.86rem;color:var(--text-muted)">' + esc(opts.message || '') + '</p>' +
        '  <div class="flex justify-between gap-2" style="justify-content:flex-end">' +
        '    <button type="button" class="btn rt-btn-outline btn-sm" data-cancel>' + esc(opts.cancelLabel || 'Batal') + '</button>' +
        '    <button type="button" class="btn btn-sm ' + (opts.destructive ? 'btn-danger' : 'rt-btn-lime') + '" data-ok>' + esc(opts.confirmLabel || 'Lanjutkan') + '</button>' +
        '  </div>' +
        '</div>';
      function close(val) {
        overlay.remove();
        resolve(val);
      }
      overlay.querySelector('[data-cancel]').addEventListener('click', function () { close(false); });
      overlay.querySelector('[data-ok]').addEventListener('click', function () { close(true); });
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(false); });
      root.appendChild(overlay);
    });
  }

  var ICONS = {
    sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M4 6h16M4 18h16"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arrowUpRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>',
    arrowDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14m-7-7 7 7 7-7"/></svg>',
    chevDown: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    chevLeft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    layout: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 2 10 5-10 5-10-5 10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/></svg>',
    palette: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    gauge: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>',
    grip: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    brandMark: function (color) {
      var c = color || 'currentColor';
      return '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">' +
        '<rect x="2" y="2" width="24" height="24" rx="4" stroke="' + esc(c) + '" stroke-width="2"/>' +
        '<path d="M14 7L21 20H7L14 7Z" fill="' + esc(c) + '"/>' +
        '</svg>';
    },
  };

  function icon(name) {
    return ICONS[name] || ICONS.layers;
  }

  function renderSectionHtml(sec, settings, posts, theme, isPreview) {
    var s = sec || {};
    var c = s.content || {};
    var st = s.style || {};
    var isDark = theme === 'dark';
    var bg = isDark ? (st.backgroundDark || '#0f2137') : (st.background || '#f5f3ec');
    var fg = isDark ? (st.textColorDark || '#f5f3ec') : (st.textColor || '#0f2137');
    var padClass = 'pad-' + (st.paddingY || 'lg');
    var revealClass = isPreview ? '' : 'reveal-hidden';
    var accentColor = (settings && settings.primaryColor) || '#c5f06b';

    if (s.type === 'hero') {
      var cardTitle = String(c.cardTitle || 'Guyub & Rukun.');
      var cardLines = cardTitle.includes('&')
        ? [cardTitle.split('&')[0].trim() + ' &', cardTitle.split('&').slice(1).join('&').trim()]
        : [cardTitle];

      return (
        '<section id="beranda" class="hero-section" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container hero-grid">' +
        '    <div>' +
        (c.kicker ? '      <p class="hero-kicker animate-stagger-1">' + esc(c.kicker) + '</p>' : '') +
        '      <h1 class="hero-title animate-stagger-2">' + esc(c.heading || 'Satu Lingkungan RT,') +
        (c.headingAccent ? '<span class="hero-accent">' + esc(c.headingAccent) + '</span>' : '') +
        '      </h1>' +
        (c.description ? '      <p class="hero-desc animate-stagger-3">' + esc(c.description) + '</p>' : '') +
        '      <div class="hero-actions animate-stagger-4">' +
        '        <div class="hero-actions-row">' +
        (c.buttonText ? '          <a href="' + esc(safeUrl(c.buttonUrl || '#layanan')) + '" data-nav="' + esc(c.buttonUrl || '#layanan') + '" class="btn rt-btn-lime btn-lg">' + esc(c.buttonText) + '</a>' : '') +
        (c.secondaryButtonText ? '          <a href="' + esc(safeUrl(c.secondaryButtonUrl || '#portofolio')) + '" data-nav="' + esc(c.secondaryButtonUrl || '#portofolio') + '" class="btn rt-btn-lime btn-lg">' + esc(c.secondaryButtonText) + '</a>' : '') +
        '        </div>' +
        (c.thirdButtonText ? '        <a href="' + esc(safeUrl(c.thirdButtonUrl || '#artikel')) + '" data-nav="' + esc(c.thirdButtonUrl || '#artikel') + '" class="btn rt-btn-outline">' + esc(c.thirdButtonText) + ' ' + icon('arrowUpRight') + '</a>' : '') +
        '      </div>' +
        '    </div>' +
        '    <div class="hero-visual">' +
        '      <div class="hero-orb-1 animate-orb-1" aria-hidden="true"></div>' +
        '      <div class="hero-orb-2 animate-orb-2" aria-hidden="true"></div>' +
        '      <div class="commit-card-wrap animate-card-enter">' +
        '        <div class="commit-card-slab" aria-hidden="true"></div>' +
        '        <div class="commit-card">' +
        '          <p class="commit-kicker">' + esc(c.cardKicker || 'OUR COMMITMENT') + '</p>' +
        '          <div style="margin:auto 0">' +
        '            <h2 class="commit-title">' + cardLines.map(function (ln) { return '<span style="display:block">' + esc(ln) + '</span>'; }).join('') + '</h2>' +
        '            <div class="commit-bar" style="background:' + esc(accentColor) + '"></div>' +
        '          </div>' +
        '          <p class="commit-footer">' + esc(c.cardFooter || 'Strategi · Inovasi · Kolaborasi') + '</p>' +
        '        </div>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="container hero-bottom-bar">' +
        '    <span>' + esc(c.bottomLeftLabel || '01 / COMPANY RT05') + '</span>' +
        '    <button type="button" class="hero-scroll-btn animate-scroll-cue" data-scroll-next>' +
        '      <span>' + esc(c.bottomRightLabel || 'klik') + '</span> ' + icon('arrowDown') +
        '    </button>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'iframe') {
      var fullBleed = c.iframeFullBleed !== false;
      var hMode = c.iframeHeight || 'full';
      var customH = Math.max(240, Math.min(2000, Number(c.iframeCustomHeight) || 720));
      var hStyle = hMode === 'full' ? 'height:calc(100vh - 64px);min-height:540px'
        : hMode === '75vh' ? 'height:75vh;min-height:420px'
        : hMode === '600px' ? 'height:600px'
        : hMode === '480px' ? 'height:480px'
        : 'height:' + customH + 'px';

      var iframeInner = isSafeEmbedUrl(c.iframeUrl)
        ? '<div class="iframe-wrap ' + (fullBleed ? '' : 'framed') + '">' +
          (!fullBleed
            ? '<div class="iframe-bar"><span class="truncate" style="font-weight:600">' + esc(c.iframeTitle || c.heading || 'Embedded Page') + '</span>' +
              '<a href="' + esc(safeUrl(c.iframeUrl)) + '" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1" style="color:var(--accent-ink);font-weight:600">Buka Tab Baru ' + icon('ext') + '</a></div>'
            : '') +
          '<iframe class="iframe-frame" src="' + esc(safeUrl(c.iframeUrl)) + '" title="' + esc(c.iframeTitle || 'Embedded Content') + '" style="' + hStyle + '"' +
          (c.iframeAllowFullscreen !== false ? ' allowfullscreen' : '') +
          ' sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe></div>'
        : '<div class="iframe-empty"><div style="opacity:0.5">' + icon('globe') + '</div>' +
          '<p style="margin:0.75rem 0 0;font-weight:700">Iframe Full Page belum diisi URL</p>' +
          '<p style="margin:0.35rem 0 0;font-size:0.82rem;opacity:0.7">Isi URL https:// yang valid melalui Visual Page Builder di halaman /admin.</p></div>';

      return (
        '<section class="cms-section ' + (fullBleed ? 'flush' : padClass) + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        (fullBleed ? iframeInner : '<div class="container">' + (c.heading ? '<h2 class="sec-heading" style="margin-bottom:1.25rem">' + esc(c.heading) + '</h2>' : '') + iframeInner + '</div>') +
        '</section>'
      );
    }

    if (s.type === 'slider') {
      var slides = Array.isArray(c.slides) && c.slides.length ? c.slides : [{ title: 'Banner Sorotan', subtitle: '', image: '' }];
      var first = slides[0];
      return (
        '<section class="cms-section ' + padClass + '" data-slider-id="' + esc(s.id) + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container ' + revealClass + '">' +
        '    <div class="slider-card" data-slides="' + esc(JSON.stringify(slides)) + '">' +
        '      <div>' +
        '        <p class="sec-kicker">Sorotan</p>' +
        '        <h2 class="sec-heading" data-slide-title>' + esc(first.title || '') + '</h2>' +
        '        <p class="sec-desc" data-slide-sub>' + esc(first.subtitle || '') + '</p>' +
        (first.buttonText ? '        <div style="margin-top:1.5rem"><a href="' + esc(safeUrl(first.buttonUrl || '#')) + '" data-nav="' + esc(first.buttonUrl || '#') + '" data-slide-btn class="btn rt-btn-lime">' + esc(first.buttonText) + '</a></div>' : '') +
        '        <div class="slider-controls">' +
        '          <div class="slider-dots">' + slides.map(function (_, i) { return '<button type="button" class="slider-dot ' + (i === 0 ? 'active' : '') + '" data-slide-dot="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'; }).join('') + '</div>' +
        '          <div class="flex gap-2">' +
        '            <button type="button" class="btn rt-btn-outline btn-icon" data-slide-prev aria-label="Sebelumnya">' + icon('chevLeft') + '</button>' +
        '            <button type="button" class="btn rt-btn-outline btn-icon" data-slide-next aria-label="Berikutnya">' + icon('chevRight') + '</button>' +
        '          </div>' +
        '        </div>' +
        '      </div>' +
        '      <div class="media-frame">' +
        (first.image ? '<img src="' + esc(safeUrl(first.image)) + '" alt="' + esc(first.title || '') + '" data-slide-img />' : '') +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'about') {
      return (
        '<section id="tentang" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container grid-2 ' + revealClass + '" style="align-items:center">' +
        '    <div>' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '      <h2 class="sec-heading">' + esc(c.heading || 'Tentang Kami') + '</h2>' +
        (c.description ? '<p class="sec-desc">' + esc(c.description) + '</p>' : '') +
        (c.buttonText ? '<div style="margin-top:1.75rem"><a href="' + esc(safeUrl(c.buttonUrl || '/tentang')) + '" data-nav="' + esc(c.buttonUrl || '/tentang') + '" class="btn rt-btn-lime">' + esc(c.buttonText) + ' ' + icon('arrowRight') + '</a></div>' : '') +
        '    </div>' +
        '    <div class="media-frame">' +
        (c.image ? '<img src="' + esc(safeUrl(c.image)) + '" alt="' + esc(c.imageAlt || c.heading || '') + '" />' : '') +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'services') {
      var srvItems = Array.isArray(c.items) ? c.items : [];
      return (
        '<section id="layanan" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container ' + revealClass + '">' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '    <h2 class="sec-heading">' + esc(c.heading || 'Layanan') + '</h2>' +
        (c.description ? '<p class="sec-desc">' + esc(c.description) + '</p>' : '') +
        '    <div class="grid-2" style="margin-top:2.25rem;gap:1.25rem">' +
        srvItems.map(function (it) {
          return (
            '<div class="card">' +
            '  <div style="color:var(--accent-ink);margin-bottom:0.85rem">' + icon(it.icon || 'layers') + '</div>' +
            '  <h3 style="margin:0;font-size:1.1rem;font-weight:700">' + esc(it.title || '') + '</h3>' +
            '  <p style="margin:0.55rem 0 0;font-size:0.88rem;color:var(--text-muted)">' + esc(it.description || '') + '</p>' +
            (it.metric ? '<p style="margin:0.9rem 0 0;font-size:0.75rem;font-weight:700;color:var(--accent-ink)">' + esc(it.metric) + '</p>' : '') +
            '</div>'
          );
        }).join('') +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'portfolio') {
      var prtItems = Array.isArray(c.items) ? c.items : [];
      return (
        '<section id="portofolio" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container ' + revealClass + '">' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '    <h2 class="sec-heading">' + esc(c.heading || 'Portofolio & Kegiatan') + '</h2>' +
        (c.description ? '<p class="sec-desc">' + esc(c.description) + '</p>' : '') +
        '    <div class="grid-3" style="margin-top:2.25rem">' +
        prtItems.map(function (it) {
          return (
            '<article class="card portfolio-card">' +
            (it.image ? '<div style="overflow:hidden"><img src="' + esc(safeUrl(it.image)) + '" alt="' + esc(it.title || '') + '" /></div>' : '') +
            '  <div class="portfolio-card-body">' +
            (it.category ? '<span style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent-ink)">' + esc(it.category) + '</span>' : '') +
            '    <h3 style="margin:0.4rem 0 0;font-size:1.08rem;font-weight:700">' + esc(it.title || '') + '</h3>' +
            '    <p style="margin:0.5rem 0 0;font-size:0.86rem;color:var(--text-muted);flex:1">' + esc(it.description || '') + '</p>' +
            (it.metric ? '<p style="margin:0.9rem 0 0;font-size:0.76rem;font-weight:600;opacity:0.8">' + esc(it.metric) + '</p>' : '') +
            '  </div>' +
            '</article>'
          );
        }).join('') +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'testimonials') {
      var tstItems = Array.isArray(c.items) ? c.items : [];
      return (
        '<section id="testimoni" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container ' + revealClass + '">' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '    <h2 class="sec-heading">' + esc(c.heading || 'Testimoni') + '</h2>' +
        '    <div class="grid-3" style="margin-top:2.25rem">' +
        tstItems.map(function (it) {
          return (
            '<blockquote class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem">' +
            '  <p style="margin:0;font-size:0.92rem;line-height:1.65">“' + esc(it.description || '') + '”</p>' +
            '  <footer>' +
            '    <div style="font-weight:700;font-size:0.88rem">' + esc(it.author || '') + '</div>' +
            '    <div style="font-size:0.76rem;color:var(--text-muted)">' + esc([it.role, it.company].filter(Boolean).join(' · ')) + '</div>' +
            '  </footer>' +
            '</blockquote>'
          );
        }).join('') +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'blog') {
      var list = Array.isArray(posts) ? posts.slice(0, 6) : [];
      return (
        '<section id="artikel" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container ' + revealClass + '">' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '    <h2 class="sec-heading">' + esc(c.heading || 'Artikel Terbaru') + '</h2>' +
        (c.description ? '<p class="sec-desc">' + esc(c.description) + '</p>' : '') +
        '    <div class="grid-3" style="margin-top:2.25rem">' +
        (list.length === 0
          ? '<p style="color:var(--text-muted);font-size:0.9rem">Belum ada artikel yang dipublikasikan.</p>'
          : list.map(function (p) {
              return (
                '<article class="card portfolio-card" style="cursor:pointer" data-open-post="' + esc(p.id) + '">' +
                (p.featuredImage ? '<img src="' + esc(safeUrl(p.featuredImage)) + '" alt="' + esc(p.title) + '" />' : '') +
                '  <div class="portfolio-card-body">' +
                '    <span style="font-size:0.7rem;font-weight:700;color:var(--accent-ink);text-transform:uppercase;letter-spacing:0.1em">' + esc(p.category || 'Artikel') + ' · ' + esc(p.readTime || '3 menit') + '</span>' +
                '    <h3 style="margin:0.45rem 0 0;font-size:1.05rem;font-weight:700">' + esc(p.title) + '</h3>' +
                '    <p style="margin:0.5rem 0 0;font-size:0.84rem;color:var(--text-muted);flex:1">' + esc(p.excerpt || '') + '</p>' +
                '    <div style="margin-top:1rem;font-size:0.75rem;color:var(--text-muted)">' + esc(p.author || 'Admin') + ' · ' + esc(formatDateId(p.publishedAt)) + '</div>' +
                '  </div>' +
                '</article>'
              );
            }).join('')) +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'faq') {
      var faqs = Array.isArray(c.items) ? c.items : [];
      return (
        '<section id="faq" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container container-narrow ' + revealClass + '">' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '    <h2 class="sec-heading">' + esc(c.heading || 'Pertanyaan Umum') + '</h2>' +
        '    <div style="margin-top:2rem;display:flex;flex-direction:column;gap:0.75rem">' +
        faqs.map(function (it, i) {
          return (
            '<div class="faq-item">' +
            '  <button type="button" class="faq-trigger" data-faq-toggle>' +
            '    <span>' + esc(it.question || '') + '</span>' +
            '    <span data-faq-chev style="transition:transform 0.2s">' + icon('chevDown') + '</span>' +
            '  </button>' +
            '  <div class="faq-body ' + (i === 0 ? '' : 'hidden') + '">' + esc(it.answer || '') + '</div>' +
            '</div>'
          );
        }).join('') +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    if (s.type === 'contact') {
      var ct = (settings && settings.contact) || {};
      return (
        '<section id="kontak" class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
        '  <div class="container grid-2 ' + revealClass + '" style="align-items:start">' +
        '    <div>' +
        (c.kicker ? '<p class="sec-kicker">' + esc(c.kicker) + '</p>' : '') +
        '      <h2 class="sec-heading">' + esc(c.heading || 'Hubungi Kami') + '</h2>' +
        (c.description ? '<p class="sec-desc">' + esc(c.description) + '</p>' : '') +
        '      <div style="margin-top:1.75rem;display:flex;flex-direction:column;gap:0.7rem;font-size:0.9rem;color:var(--text-muted)">' +
        '        <div><strong style="color:var(--text)">Email:</strong> ' + esc(c.email || ct.email || '-') + '</div>' +
        '        <div><strong style="color:var(--text)">Telepon:</strong> ' + esc(c.phone || ct.phone || '-') + '</div>' +
        '        <div><strong style="color:var(--text)">Alamat:</strong> ' + esc(c.address || ct.address || '-') + '</div>' +
        '      </div>' +
        '    </div>' +
        '    <form class="card form-stack" data-contact-form>' +
        '      <div class="form-row form-row-2">' +
        '        <div><label class="label">Nama Lengkap</label><input class="input" name="name" required placeholder="Nama Anda" /></div>' +
        '        <div><label class="label">Email</label><input class="input" type="email" name="email" required placeholder="email@contoh.id" /></div>' +
        '      </div>' +
        '      <div><label class="label">Subjek</label><input class="input" name="subject" placeholder="Keperluan atau pertanyaan" /></div>' +
        '      <div><label class="label">Pesan</label><textarea class="textarea" name="message" required rows="4" placeholder="Tuliskan pesan Anda..."></textarea></div>' +
        '      <button type="submit" class="btn rt-btn-lime">' + esc(c.submitLabel || 'Kirim Pesan') + '</button>' +
        '    </form>' +
        '  </div>' +
        '</section>'
      );
    }

    // Custom section with drag-and-drop blocks
    var blocks = Array.isArray(c.blocks) ? c.blocks : [];
    var blocksHtml = blocks.map(function (b) {
      var p = b.props || {};
      switch (b.type) {
        case 'heading': {
          var tag = p.level === 'h1' ? 'h2' : p.level === 'h3' ? 'h4' : 'h3';
          return '<' + tag + ' style="margin:0;text-align:' + esc(p.align || 'left') + ';font-weight:800">' + esc(p.text || '') + '</' + tag + '>';
        }
        case 'text':
          return '<p style="margin:0;text-align:' + esc(p.align || 'left') + ';color:var(--text-muted);line-height:1.7">' + esc(p.text || '') + '</p>';
        case 'image':
          return '<figure style="margin:0"><img src="' + esc(safeUrl(p.src || '')) + '" alt="' + esc(p.alt || '') + '" style="border-radius:10px;width:100%;max-height:520px;object-fit:cover" />' + (p.caption ? '<figcaption style="margin-top:0.5rem;font-size:0.78rem;color:var(--text-muted)">' + esc(p.caption) + '</figcaption>' : '') + '</figure>';
        case 'button':
          return '<div style="text-align:' + esc(p.align || 'left') + '"><a href="' + esc(safeUrl(p.url || '#')) + '" data-nav="' + esc(p.url || '#') + '" class="btn ' + (p.variant === 'outline' ? 'rt-btn-outline' : 'rt-btn-lime') + '">' + esc(p.text || 'Tombol') + '</a></div>';
        case 'video':
          return isSafeEmbedUrl(p.src)
            ? '<video src="' + esc(safeUrl(p.src)) + '" controls style="width:100%;border-radius:10px"></video>'
            : '<div class="iframe-empty" style="min-height:180px">Masukkan URL video di Inspector</div>';
        case 'banner':
          return '<div style="padding:2rem;border-radius:12px;background:' + esc(p.background || '#0f2137') + ';color:#f5f3ec;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem"><div><h3 style="margin:0">' + esc(p.heading || '') + '</h3><p style="margin:0.35rem 0 0;opacity:0.85">' + esc(p.text || '') + '</p></div>' + (p.caption ? '<a href="' + esc(safeUrl(p.url || '#')) + '" class="btn rt-btn-lime">' + esc(p.caption) + '</a>' : '') + '</div>';
        case 'card':
          return '<div class="card"><h3 style="margin:0;font-size:1.05rem;font-weight:700">' + esc(p.heading || '') + '</h3><p style="margin:0.45rem 0 0;font-size:0.88rem;color:var(--text-muted)">' + esc(p.text || '') + '</p></div>';
        case 'gallery':
          return '<div class="grid-3">' + (p.images || []).map(function (im) { return '<img src="' + esc(safeUrl(im.url)) + '" alt="' + esc(im.alt || '') + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px" />'; }).join('') + '</div>';
        case 'testimonial':
          return '<blockquote class="card" style="margin:0"><p style="margin:0">“' + esc(p.text || '') + '”</p><footer style="margin-top:0.8rem;font-size:0.8rem;color:var(--text-muted)"><strong>' + esc(p.author || '') + '</strong> ' + esc(p.role || '') + '</footer></blockquote>';
        case 'divider':
          return '<hr style="border:0;border-top:1px solid var(--border);margin:0.5rem 0" />';
        case 'spacer':
          return '<div style="height:' + (Number(p.height) || 40) + 'px"></div>';
        case 'icon':
          return '<div class="flex items-center gap-3"><span style="color:var(--accent-ink)">' + icon(p.iconName || 'layers') + '</span><span>' + esc(p.text || '') + '</span></div>';
        case 'contact-form':
          return '<form class="card form-stack" data-contact-form><input class="input" name="name" required placeholder="Nama Anda" /><input class="input" type="email" name="email" required placeholder="Email" /><input class="input" name="subject" placeholder="Subjek" /><textarea class="textarea" name="message" required rows="3" placeholder="Pesan"></textarea><button type="submit" class="btn rt-btn-lime">' + esc(p.text || 'Kirim Pesan') + '</button></form>';
        case 'iframe': {
          var bh = p.iframeHeight === 'full' ? 'calc(100vh - 64px)' : p.iframeHeight === '75vh' ? '75vh' : p.iframeHeight === '480px' ? '480px' : p.iframeHeight === 'custom' ? (Number(p.height) || 600) + 'px' : '600px';
          return isSafeEmbedUrl(p.url)
            ? '<div class="iframe-wrap ' + (p.iframeFullBleed ? '' : 'framed') + '">' +
              (!p.iframeFullBleed ? '<div class="iframe-bar"><span style="font-weight:600">' + esc(p.iframeTitle || 'Iframe Embed') + '</span><a href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent-ink);font-weight:600">Buka ' + icon('ext') + '</a></div>' : '') +
              '<iframe class="iframe-frame" src="' + esc(safeUrl(p.url)) + '" title="' + esc(p.iframeTitle || 'Iframe') + '" style="height:' + bh + '" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" allowfullscreen></iframe></div>'
            : '<div class="iframe-empty" style="min-height:180px">Masukkan URL iframe di Inspector</div>';
        }
        case 'custom-html':
          return '<div>' + sanitizeHtml(p.html || '') + '</div>';
        default:
          return '';
      }
    }).join('');

    return (
      '<section class="cms-section ' + padClass + '" style="background:' + esc(bg) + ';color:' + esc(fg) + '">' +
      '  <div class="container ' + revealClass + '" style="display:flex;flex-direction:column;gap:1.25rem">' +
      (c.heading ? '    <h2 class="sec-heading">' + esc(c.heading) + '</h2>' : '') +
      blocksHtml +
      '  </div>' +
      '</section>'
    );
  }

  global.CmsUtils = {
    setAuthToken: setAuthToken,
    getAuthToken: getAuthToken,
    esc: esc,
    safeUrl: safeUrl,
    isSafeEmbedUrl: isSafeEmbedUrl,
    sanitizeHtml: sanitizeHtml,
    uid: uid,
    formatDateId: formatDateId,
    formatDateTimeId: formatDateTimeId,
    formatBytes: formatBytes,
    roleLabel: roleLabel,
    apiRequest: apiRequest,
    getStoredTheme: getStoredTheme,
    applyTheme: applyTheme,
    initTheme: initTheme,
    toggleTheme: toggleTheme,
    showToast: showToast,
    confirmModal: confirmModal,
    icon: icon,
    renderSectionHtml: renderSectionHtml,
  };
})(window);
