/* =====================================================================
   RT 05 CMS — Public Frontend Landing Page (Pure Vanilla JS)
   Reads live JSON data from /api/public/bootstrap (never accesses /database directly)
   ===================================================================== */
(function () {
  'use strict';

  var U = window.CmsUtils;
  var state = {
    settings: null,
    menus: [],
    pages: [],
    posts: [],
    activeSlug: window.location.pathname || '/',
    theme: U.initTheme('dark'),
    drawerOpen: false,
    searchOpen: false,
    activePost: null,
  };

  function getActivePage() {
    var pages = state.pages || [];
    if (state.activeSlug === '/' || !state.activeSlug) {
      return pages.find(function (p) { return p.isHomepage; }) || pages.find(function (p) { return p.slug === '/'; }) || pages[0] || null;
    }
    return pages.find(function (p) { return p.slug === state.activeSlug; }) || null;
  }

  function updateSeo(page) {
    var s = state.settings || {};
    var title = (page && page.seo && page.seo.title) || (s.seo && s.seo.metaTitle) || s.siteName || 'RT 05';
    var desc = (page && page.seo && page.seo.description) || (s.seo && s.seo.metaDescription) || s.description || '';
    document.title = title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', desc);
    if (s.primaryColor) document.documentElement.style.setProperty('--accent', s.primaryColor);
  }

  function navigate(url) {
    if (!url || url === '#') return;
    if (/^https?:\/\//i.test(url) || url.startsWith('mailto:') || url.startsWith('tel:')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (url === '/admin' || url.startsWith('/admin/')) {
      window.location.href = url;
      return;
    }
    var parts = url.split('#');
    var targetPath = parts[0] || '/';
    var hash = parts[1] || '';

    state.drawerOpen = false;
    if (targetPath !== state.activeSlug) {
      window.history.pushState({}, '', targetPath);
      state.activeSlug = targetPath;
      render();
    }
    if (hash) {
      setTimeout(function () {
        var el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderHeader() {
    var s = state.settings || {};
    var headerMenus = (state.menus || []).filter(function (m) { return m.location === 'header' || m.location === 'both'; });
    var markColor = state.theme === 'dark' ? (s.primaryColor || '#c5f06b') : '#0f2137';

    return (
      '<header class="site-header">' +
      '  <div class="container">' +
      '    <button type="button" class="brand-btn" data-nav="/">' +
      (s.logoUrl
        ? '<img src="' + U.esc(U.safeUrl(s.logoUrl)) + '" alt="' + U.esc(s.siteName) + '" style="width:28px;height:28px;object-fit:contain;border-radius:4px" />'
        : U.icon('brandMark')(markColor)) +
      '      <span>' + U.esc(s.siteName || 'RT 05') + '</span>' +
      '    </button>' +
      '    <nav class="nav-links" aria-label="Navigasi utama">' +
      headerMenus.map(function (m) {
        return '<button type="button" class="nav-link" data-nav="' + U.esc(m.url) + '">' + U.esc(m.label) + '</button>';
      }).join('') +
      '    </nav>' +
      '    <div class="flex items-center gap-2">' +
      '      <button type="button" class="btn btn-ghost btn-icon" data-toggle-theme aria-label="Ganti tema">' + U.icon(state.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
      '      <button type="button" class="btn btn-ghost btn-icon" data-open-search aria-label="Cari">' + U.icon('search') + '</button>' +
      (s.headerCtaText ? '      <a href="' + U.esc(U.safeUrl(s.headerCtaUrl || '/admin')) + '" class="btn rt-btn-lime btn-sm">' + U.esc(s.headerCtaText) + '</a>' : '') +
      '      <button type="button" class="btn btn-ghost btn-icon" data-toggle-drawer aria-label="Menu">' + U.icon(state.drawerOpen ? 'x' : 'menu') + '</button>' +
      '    </div>' +
      '  </div>' +
      '</header>' +
      (state.drawerOpen
        ? '<div class="drawer-panel"><div class="container flex flex-col gap-2">' +
          headerMenus.map(function (m) {
            return '<button type="button" class="btn btn-ghost" style="justify-content:flex-start" data-nav="' + U.esc(m.url) + '">' + U.esc(m.label) + '</button>';
          }).join('') +
          '<button type="button" class="btn rt-btn-outline btn-sm" style="align-self:flex-start;margin-top:0.5rem" data-toggle-theme>' +
          U.icon(state.theme === 'dark' ? 'sun' : 'moon') + ' <span>Mode ' + (state.theme === 'dark' ? 'Terang' : 'Gelap') + '</span></button>' +
          '</div></div>'
        : '')
    );
  }

  function renderFooter() {
    var s = state.settings || {};
    var footerMenus = (state.menus || []).filter(function (m) { return m.location === 'footer' || m.location === 'both'; });
    var ct = s.contact || {};
    var markColor = state.theme === 'dark' ? (s.primaryColor || '#c5f06b') : '#0f2137';

    return (
      '<footer class="site-footer">' +
      '  <div class="container">' +
      '    <div class="footer-grid">' +
      '      <div>' +
      '        <div class="brand-btn">' + U.icon('brandMark')(markColor) + '<span>' + U.esc(s.siteName || 'RT 05') + '</span></div>' +
      '        <p style="margin:0.85rem 0 0;font-size:0.86rem;color:var(--text-muted);max-width:26rem">' + U.esc(s.footerTagline || s.description || '') + '</p>' +
      '      </div>' +
      '      <div>' +
      '        <h4 style="margin:0 0 0.85rem;font-size:0.78rem;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent-ink)">Navigasi</h4>' +
      '        <div class="flex flex-col gap-2">' +
      footerMenus.map(function (m) {
        return '<button type="button" class="nav-link" style="text-align:left;padding:0" data-nav="' + U.esc(m.url) + '">' + U.esc(m.label) + '</button>';
      }).join('') +
      '        </div>' +
      '      </div>' +
      '      <div>' +
      '        <h4 style="margin:0 0 0.85rem;font-size:0.78rem;text-transform:uppercase;letter-spacing:0.14em;color:var(--accent-ink)">Kontak</h4>' +
      '        <div style="font-size:0.84rem;color:var(--text-muted);display:flex;flex-direction:column;gap:0.4rem">' +
      '          <span>' + U.esc(ct.email || '') + '</span>' +
      '          <span>' + U.esc(ct.phone || '') + '</span>' +
      '          <span>' + U.esc(ct.address || '') + '</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="footer-bottom">' +
      '      <span>' + U.esc(s.footerText || '© 2026 RT 05') + '</span>' +
      '      <a href="/admin" style="color:var(--accent-ink);font-weight:600">Masuk Admin Panel →</a>' +
      '    </div>' +
      '  </div>' +
      '</footer>'
    );
  }

  function observeReveals() {
    var els = document.querySelectorAll('.reveal-hidden');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('reveal-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  function bindEvents(root) {
    root.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var href = el.getAttribute('data-nav');
        if (href) {
          e.preventDefault();
          navigate(href);
        }
      });
    });

    root.querySelectorAll('[data-toggle-theme]').forEach(function (el) {
      el.addEventListener('click', function () {
        state.theme = U.toggleTheme();
        render();
      });
    });

    root.querySelectorAll('[data-toggle-drawer]').forEach(function (el) {
      el.addEventListener('click', function () {
        state.drawerOpen = !state.drawerOpen;
        render();
      });
    });

    root.querySelectorAll('[data-open-search]').forEach(function (el) {
      el.addEventListener('click', openSearchModal);
    });

    root.querySelectorAll('[data-scroll-next]').forEach(function (el) {
      el.addEventListener('click', function () {
        var hero = el.closest('section');
        if (hero && hero.nextElementSibling) {
          hero.nextElementSibling.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    root.querySelectorAll('[data-faq-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var body = btn.nextElementSibling;
        var chev = btn.querySelector('[data-faq-chev]');
        if (!body) return;
        var closed = body.classList.toggle('hidden');
        if (chev) chev.style.transform = closed ? '' : 'rotate(180deg)';
      });
    });

    root.querySelectorAll('[data-slider-id]').forEach(function (sec) {
      var card = sec.querySelector('[data-slides]');
      if (!card) return;
      var slides = [];
      try { slides = JSON.parse(card.getAttribute('data-slides') || '[]'); } catch { slides = []; }
      if (slides.length <= 1) return;
      var idx = 0;
      function show(i) {
        idx = (i + slides.length) % slides.length;
        var s = slides[idx];
        var t = sec.querySelector('[data-slide-title]');
        var sub = sec.querySelector('[data-slide-sub]');
        var img = sec.querySelector('[data-slide-img]');
        var b = sec.querySelector('[data-slide-btn]');
        if (t) t.textContent = s.title || '';
        if (sub) sub.textContent = s.subtitle || '';
        if (img && s.image) img.src = U.safeUrl(s.image);
        if (b && s.buttonText) { b.textContent = s.buttonText; b.setAttribute('data-nav', s.buttonUrl || '#'); }
        sec.querySelectorAll('[data-slide-dot]').forEach(function (d, di) {
          d.classList.toggle('active', di === idx);
        });
      }
      var prev = sec.querySelector('[data-slide-prev]');
      var next = sec.querySelector('[data-slide-next]');
      if (prev) prev.addEventListener('click', function () { show(idx - 1); });
      if (next) next.addEventListener('click', function () { show(idx + 1); });
      sec.querySelectorAll('[data-slide-dot]').forEach(function (d) {
        d.addEventListener('click', function () { show(Number(d.getAttribute('data-slide-dot'))); });
      });
    });

    root.querySelectorAll('[data-open-post]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-open-post');
        var post = (state.posts || []).find(function (p) { return p.id === id; });
        if (post) openPostModal(post);
      });
    });

    root.querySelectorAll('[data-contact-form]').forEach(function (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = form.querySelector('button[type="submit"]');
        var origText = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = 'Mengirim...'; }
        var fd = new FormData(form);
        try {
          await U.apiRequest('/api/public/contact', {
            method: 'POST',
            body: JSON.stringify({
              name: fd.get('name'),
              email: fd.get('email'),
              subject: fd.get('subject') || 'Pesan dari Website',
              message: fd.get('message'),
            }),
          });
          form.reset();
          U.showToast('Pesan Anda berhasil dikirim!', 'success');
        } catch (err) {
          U.showToast(err.message || 'Gagal mengirim pesan.', 'error');
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = origText; }
        }
      });
    });
  }

  function openSearchModal() {
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    var overlay = document.createElement('div');
    overlay.className = 'modal-backdrop';
    overlay.innerHTML =
      '<div class="modal-box">' +
      '  <div class="flex items-center justify-between gap-2" style="margin-bottom:1rem">' +
      '    <h3 style="margin:0;font-size:1rem;font-weight:700">Cari Halaman & Artikel</h3>' +
      '    <button type="button" class="btn btn-ghost btn-icon" data-close>' + U.icon('x') + '</button>' +
      '  </div>' +
      '  <input type="text" class="input" placeholder="Ketik kata kunci..." data-q autofocus />' +
      '  <div data-results style="margin-top:1rem;display:flex;flex-direction:column;gap:0.5rem"></div>' +
      '</div>';
    function renderRes(q) {
      var kw = (q || '').trim().toLowerCase();
      var pages = (state.pages || []).filter(function (p) { return !kw || p.title.toLowerCase().includes(kw) || p.slug.toLowerCase().includes(kw); });
      var posts = (state.posts || []).filter(function (p) { return !kw || p.title.toLowerCase().includes(kw) || (p.excerpt || '').toLowerCase().includes(kw); });
      var resEl = overlay.querySelector('[data-results]');
      resEl.innerHTML =
        pages.map(function (p) {
          return '<button type="button" class="palette-item" data-pick-page="' + U.esc(p.slug) + '"><strong>' + U.esc(p.title) + '</strong> <span class="mono" style="font-size:0.75rem;color:var(--text-muted)">' + U.esc(p.slug) + '</span></button>';
        }).join('') +
        posts.map(function (p) {
          return '<button type="button" class="palette-item" data-pick-post="' + U.esc(p.id) + '"><strong>' + U.esc(p.title) + '</strong> <span style="font-size:0.72rem;color:var(--accent-ink)">Artikel</span></button>';
        }).join('') || '<p style="font-size:0.85rem;color:var(--text-muted);text-align:center">Tidak ditemukan hasil.</p>';

      resEl.querySelectorAll('[data-pick-page]').forEach(function (b) {
        b.addEventListener('click', function () { overlay.remove(); navigate(b.getAttribute('data-pick-page')); });
      });
      resEl.querySelectorAll('[data-pick-post]').forEach(function (b) {
        b.addEventListener('click', function () {
          var post = state.posts.find(function (x) { return x.id === b.getAttribute('data-pick-post'); });
          overlay.remove();
          if (post) openPostModal(post);
        });
      });
    }
    overlay.querySelector('[data-close]').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    overlay.querySelector('[data-q]').addEventListener('input', function (e) { renderRes(e.target.value); });
    modalRoot.appendChild(overlay);
    renderRes('');
  }

  function openPostModal(post) {
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    var overlay = document.createElement('div');
    overlay.className = 'modal-backdrop';
    var paragraphs = String(post.content || '').split(/\n{2,}/).filter(Boolean).map(function (par) {
      return '<p style="margin:0 0 1rem;line-height:1.75;color:var(--text-muted)">' + U.esc(par) + '</p>';
    }).join('');
    overlay.innerHTML =
      '<div class="modal-box wide">' +
      '  <div class="flex items-center justify-between gap-3" style="margin-bottom:1rem">' +
      '    <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--accent-ink)">' + U.esc(post.category || 'Artikel') + ' · ' + U.esc(post.readTime || '3 menit') + '</span>' +
      '    <button type="button" class="btn btn-ghost btn-icon" data-close>' + U.icon('x') + '</button>' +
      '  </div>' +
      '  <h2 style="margin:0 0 0.5rem;font-size:1.55rem;font-weight:800">' + U.esc(post.title) + '</h2>' +
      '  <p style="margin:0 0 1.25rem;font-size:0.8rem;color:var(--text-muted)">Oleh ' + U.esc(post.author || 'Admin') + ' · ' + U.esc(U.formatDateId(post.publishedAt)) + '</p>' +
      (post.featuredImage ? '<img src="' + U.esc(U.safeUrl(post.featuredImage)) + '" alt="' + U.esc(post.title) + '" style="width:100%;max-height:320px;object-fit:cover;border-radius:10px;margin-bottom:1.25rem" />' : '') +
      paragraphs +
      '</div>';
    overlay.querySelector('[data-close]').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    modalRoot.appendChild(overlay);
  }

  function render() {
    var root = document.getElementById('app');
    if (!root) return;
    var page = getActivePage();
    updateSeo(page);

    var visibleSections = page
      ? (page.sections || []).filter(function (s) { return !s.hidden; })
      : [];
    var isPureIframe =
      visibleSections.length === 1 &&
      visibleSections[0].type === 'iframe' &&
      visibleSections[0].content &&
      visibleSections[0].content.iframeFullBleed !== false;

    var mainHtml = !page
      ? '<main class="cms-section" style="min-height:60vh;display:flex;align-items:center"><div class="container" style="text-align:center"><h1 class="sec-heading">Halaman tidak ditemukan</h1><p class="sec-desc" style="margin:0.75rem auto">URL yang Anda buka belum dipublikasikan.</p><div style="margin-top:1.5rem"><button type="button" class="btn rt-btn-lime" data-nav="/">Kembali ke Beranda</button></div></div></main>'
      : '<main>' + visibleSections.map(function (s) {
          return U.renderSectionHtml(s, state.settings, state.posts, state.theme, false);
        }).join('') + '</main>';

    root.innerHTML = renderHeader() + mainHtml + (isPureIframe ? '' : renderFooter());
    bindEvents(root);
    observeReveals();
  }

  async function boot() {
    try {
      var data = await U.apiRequest('/api/public/bootstrap');
      state.settings = data.settings;
      state.menus = data.menus || [];
      state.pages = data.pages || [];
      state.posts = data.posts || [];
      if (!U.getStoredTheme() && data.settings && data.settings.defaultTheme) {
        state.theme = U.applyTheme(data.settings.defaultTheme);
      }
    } catch {
      U.showToast('Gagal memuat data website.', 'error');
    }
    render();
  }

  window.addEventListener('popstate', function () {
    state.activeSlug = window.location.pathname || '/';
    render();
  });

  boot();
})();
