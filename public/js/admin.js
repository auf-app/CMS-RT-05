/* =====================================================================
   RT 05 CMS — Admin Panel SPA (Pure Vanilla JS + Chart.js + SortableJS)
   Full CMS: Dashboard, Page Manager, Page Builder, Media Library,
   Menu Navigation, Blog/Artikel, Settings, User Management, Backup & Restore.
   ===================================================================== */
(function () {
  'use strict';

  var U = window.CmsUtils;
  var NAV = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'pages', label: 'Page Manager' },
    { id: 'builder', label: 'Visual Page Builder' },
    { id: 'media', label: 'Media Library' },
    { id: 'menus', label: 'Menu Navigation' },
    { id: 'posts', label: 'Blog / Artikel' },
    { id: 'settings', label: 'Pengaturan Website' },
    { id: 'users', label: 'User Management', superOnly: true },
    { id: 'backup', label: 'Backup & Restore', superOnly: true },
  ];

  var state = {
    theme: U.initTheme('dark'),
    authChecked: false,
    needsSetup: false,
    user: null,
    tab: 'dashboard',
    sidebarOpen: false,
    stats: null,
    messages: [],
    pages: [],
    posts: [],
    media: [],
    menus: [],
    settings: null,
    users: [],
    snapshots: [],
    builderPageId: null,
    chart: null,
  };

  function getRoot() {
    return document.getElementById('admin-app');
  }

  function openMediaPicker(onSelect) {
    var modalRoot = document.getElementById('modal-root');
    var overlay = document.createElement('div');
    overlay.className = 'modal-backdrop';
    overlay.innerHTML =
      '<div class="modal-box wide">' +
      '  <div class="flex items-center justify-between" style="margin-bottom:1rem">' +
      '    <h3 style="margin:0;font-size:1rem;font-weight:700">Pilih Media</h3>' +
      '    <button type="button" class="btn btn-ghost btn-icon" data-close>' + U.icon('x') + '</button>' +
      '  </div>' +
      '  <div class="media-grid">' +
      (state.media.map(function (m) {
        return '<button type="button" class="media-tile" style="cursor:pointer;padding:0;text-align:left" data-pick="' + U.esc(m.url) + '">' +
          (m.kind === 'video' ? '<div class="media-tile-video">VIDEO</div>' : '<img src="' + U.esc(U.safeUrl(m.url)) + '" alt="' + U.esc(m.name) + '">') +
          '<div style="padding:0.5rem;font-size:0.74rem;font-weight:600" class="truncate">' + U.esc(m.name) + '</div></button>';
      }).join('') || '<p style="color:var(--text-muted)">Belum ada media.</p>') +
      '  </div>' +
      '</div>';
    overlay.querySelector('[data-close]').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    overlay.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { onSelect(b.getAttribute('data-pick')); overlay.remove(); });
    });
    modalRoot.appendChild(overlay);
  }

  async function loadAllData() {
    try {
      var results = await Promise.all([
        U.apiRequest('/api/admin/dashboard'),
        U.apiRequest('/api/admin/pages'),
        U.apiRequest('/api/admin/posts'),
        U.apiRequest('/api/admin/media'),
        U.apiRequest('/api/admin/menus'),
        U.apiRequest('/api/admin/settings'),
      ]);
      state.stats = results[0];
      state.pages = results[1];
      state.posts = results[2];
      state.media = results[3];
      state.menus = results[4];
      state.settings = results[5];
      if (!state.builderPageId && state.pages[0]) state.builderPageId = state.pages[0].id;

      if (state.user && (state.user.role === 'super_admin' || state.user.role === 'admin')) {
        state.messages = await U.apiRequest('/api/admin/messages').catch(function () { return []; });
      }
      if (state.user && state.user.role === 'super_admin') {
        state.users = await U.apiRequest('/api/admin/users').catch(function () { return []; });
        state.snapshots = await U.apiRequest('/api/admin/backup/snapshots').catch(function () { return []; });
      }
    } catch (err) {
      U.showToast(err.message || 'Gagal memuat data admin.', 'error');
    }
    render();
  }

  function renderAuthGate() {
    var root = getRoot();
    var setup = state.needsSetup;
    var markColor = state.theme === 'dark' ? '#c5f06b' : '#0f2137';

    root.innerHTML =
      '<div class="admin-auth-bg">' +
      '  <div class="hero-orb-1 animate-orb-1" style="position:fixed;top:-80px;right:6%;opacity:0.35"></div>' +
      '  <div class="hero-orb-2 animate-orb-2" style="position:fixed;bottom:-60px;left:-40px;opacity:0.35"></div>' +
      '  <div class="container flex items-center justify-between" style="height:64px;position:relative;z-index:2">' +
      '    <a href="/" class="btn rt-btn-outline btn-sm">← Kembali ke Website</a>' +
      '    <button type="button" class="btn rt-btn-outline btn-icon" data-toggle-theme>' + U.icon(state.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
      '  </div>' +
      '  <div class="admin-auth-card animate-fade-in">' +
      '    <div class="flex items-center gap-3">' + U.icon('brandMark')(markColor) +
      '      <div><div style="font-size:0.7rem;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--accent-ink)">' + (setup ? 'Pengaturan Awal' : 'Admin Panel') + '</div><div style="font-size:0.75rem;color:var(--text-muted)">RT 05 CMS (JSON Database)</div></div>' +
      '    </div>' +
      '    <h1 style="margin:1.25rem 0 0.4rem;font-size:1.5rem;font-weight:800">' + (setup ? 'Buat Super Admin' : 'Masuk Dashboard') + '</h1>' +
      '    <p style="margin:0 0 1.4rem;font-size:0.86rem;color:var(--text-muted)">' + (setup ? 'Tetapkan akun Super Admin pertama Anda (disimpan dengan hash scrypt di users.json).' : 'Kelola halaman, Visual Page Builder, artikel, media, dan pengaturan website.') + '</p>' +
      '    <form class="form-stack" data-auth-form>' +
      '      <div><label class="label">Username</label><input class="input" name="username" required value="' + (setup ? 'admin' : '') + '" placeholder="admin"></div>' +
      (setup
        ? '<div><label class="label">Nama Lengkap</label><input class="input" name="fullName" placeholder="Super Admin"></div>' +
          '<div><label class="label">Email</label><input class="input" type="email" name="email" placeholder="admin@rt05.id"></div>'
        : '') +
      '      <div><label class="label">Password</label><input class="input" type="password" name="password" required placeholder="' + (setup ? 'Minimal 8 karakter' : 'Masukkan password') + '"></div>' +
      (setup ? '<div><label class="label">Konfirmasi Password</label><input class="input" type="password" name="confirmPassword" required placeholder="Ulangi password"></div>' : '') +
      '      <label class="flex items-center gap-2" style="font-size:0.78rem;color:var(--text-muted);cursor:pointer"><input type="checkbox" name="rememberMe" checked> Ingat sesi login saya</label>' +
      '      <div data-auth-err style="color:#ef4444;font-size:0.78rem;font-weight:600" class="hidden"></div>' +
      '      <button type="submit" class="btn rt-btn-lime btn-lg" style="width:100%">' + (setup ? 'Aktifkan & Masuk' : 'Masuk ke Dashboard') + '</button>' +
      '    </form>' +
      '  </div>' +
      '</div>';

    root.querySelector('[data-toggle-theme]').addEventListener('click', function () {
      state.theme = U.toggleTheme();
      renderAuthGate();
    });

    root.querySelector('[data-auth-form]').addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var errEl = root.querySelector('[data-auth-err]');
      errEl.classList.add('hidden');
      try {
        var payload = {
          username: String(fd.get('username') || '').trim(),
          password: String(fd.get('password') || ''),
          rememberMe: fd.get('rememberMe') === 'on',
        };
        if (setup) {
          if (payload.password !== String(fd.get('confirmPassword') || '')) throw new Error('Konfirmasi password tidak cocok.');
          payload.fullName = String(fd.get('fullName') || '').trim();
          payload.email = String(fd.get('email') || '').trim();
        }
        var res = await U.apiRequest(setup ? '/api/auth/setup' : '/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        U.setAuthToken(res.token);
        state.needsSetup = false;
        state.user = res.user;
        U.showToast('Selamat datang, ' + res.user.fullName, 'success');
        await loadAllData();
      } catch (err) {
        errEl.textContent = err.message || 'Gagal autentikasi.';
        errEl.classList.remove('hidden');
      }
    });
  }

  function renderDashboard(el) {
    var s = state.stats || { totalPages: 0, publishedPages: 0, draftPages: 0, totalPosts: 0, publishedPosts: 0, totalUsers: 0, totalMedia: 0, recentActivity: [], weeklySeries: [] };
    var kpis = [
      { label: 'Total Halaman', val: s.totalPages, tab: 'pages' },
      { label: 'Published', val: s.publishedPages, tab: 'pages' },
      { label: 'Draft', val: s.draftPages, tab: 'pages' },
      { label: 'Total Artikel', val: s.totalPosts, tab: 'posts' },
      { label: 'Total User', val: s.totalUsers, tab: state.user.role === 'super_admin' ? 'users' : 'media' },
    ];
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.5rem">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3">' +
      '    <div><h2 style="margin:0;font-size:1.35rem;font-weight:800">Halo, ' + U.esc(state.user.fullName) + '</h2><p style="margin:0.25rem 0 0;font-size:0.86rem;color:var(--text-muted)">Ringkasan database JSON & aktivitas terbaru website Anda.</p></div>' +
      '    <button type="button" class="btn rt-btn-lime" data-goto="builder">Buka Page Builder ' + U.icon('arrowRight') + '</button>' +
      '  </div>' +
      '  <div class="kpi-grid">' +
      kpis.map(function (k) {
        return '<button type="button" class="kpi-card" data-goto="' + U.esc(k.tab) + '"><div style="font-size:0.75rem;color:var(--text-muted);font-weight:600">' + U.esc(k.label) + '</div><div class="kpi-value">' + U.esc(k.val) + '</div></button>';
      }).join('') +
      '  </div>' +
      '  <div class="grid-2">' +
      '    <div class="card"><h3 style="margin:0 0 1rem;font-size:0.95rem">Statistik 7 Hari Terakhir</h3><div style="height:250px;position:relative"><canvas id="cms-chart"></canvas></div></div>' +
      '    <div class="card"><h3 style="margin:0 0 1rem;font-size:0.95rem">Aktivitas Terakhir</h3><div style="max-height:250px;overflow-y:auto;display:flex;flex-direction:column;gap:0.75rem">' +
      ((s.recentActivity || []).map(function (a) {
        return '<div style="padding-bottom:0.65rem;border-bottom:1px solid var(--border);font-size:0.82rem"><strong>' + U.esc(a.actor) + '</strong> ' + U.esc((a.action || '').toLowerCase()) + ' <strong>' + U.esc(a.target) + '</strong><div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px">' + U.esc(U.formatDateTimeId(a.timestamp)) + '</div></div>';
      }).join('') || '<p style="color:var(--text-muted);font-size:0.82rem">Belum ada aktivitas.</p>') +
      '    </div></div>' +
      '  </div>' +
      (state.messages.length
        ? '<div class="card"><h3 style="margin:0 0 1rem;font-size:0.95rem">Pesan Kontak Masuk (' + state.messages.length + ')</h3>' +
          state.messages.slice(0, 6).map(function (m) {
            return '<div class="flex flex-wrap justify-between gap-2" style="padding:0.75rem 0;border-bottom:1px solid var(--border)"><div><strong style="font-size:0.86rem">' + U.esc(m.subject) + '</strong>' + (!m.read ? ' <span style="color:var(--accent-ink);font-size:0.72rem;font-weight:700">BARU</span>' : '') + '<div style="font-size:0.76rem;color:var(--text-muted)">' + U.esc(m.name) + ' · ' + U.esc(m.email) + '</div><p style="margin:0.35rem 0 0;font-size:0.82rem">' + U.esc(m.message) + '</p></div><button type="button" class="btn rt-btn-outline btn-sm" data-del-msg="' + U.esc(m.id) + '">' + U.icon('trash') + '</button></div>';
          }).join('') +
          '</div>'
        : '') +
      '</div>';

    el.querySelectorAll('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-goto'); render(); });
    });
    el.querySelectorAll('[data-del-msg]').forEach(function (b) {
      b.addEventListener('click', async function () {
        await U.apiRequest('/api/admin/messages/' + b.getAttribute('data-del-msg'), { method: 'DELETE' });
        U.showToast('Pesan dihapus.', 'success');
        await loadAllData();
      });
    });

    var canvas = document.getElementById('cms-chart');
    if (state.chart) { state.chart.destroy(); state.chart = null; }
    if (window.Chart && canvas && s.weeklySeries) {
      var isDark = state.theme === 'dark';
      state.chart = new window.Chart(canvas, {
        type: 'bar',
        data: {
          labels: s.weeklySeries.map(function (d) { return d.label; }),
          datasets: [
            { label: 'Halaman', data: s.weeklySeries.map(function (d) { return d.pages; }), backgroundColor: isDark ? '#c5f06b' : '#4d7c0f', borderRadius: 6 },
            { label: 'Artikel', data: s.weeklySeries.map(function (d) { return d.posts; }), backgroundColor: isDark ? '#92ba6b' : '#0f2137', borderRadius: 6 },
            { label: 'Media', data: s.weeklySeries.map(function (d) { return d.media; }), backgroundColor: '#64748b', borderRadius: 6 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
        },
      });
    }
  }

  function renderPages(el) {
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3">' +
      '    <div><h2 style="margin:0;font-size:1.3rem;font-weight:800">Page Manager</h2><p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--text-muted)">Tambah, edit, gandakan, atur slug URL & SEO halaman.</p></div>' +
      '    <button type="button" class="btn rt-btn-lime" data-new-page>' + U.icon('plus') + ' Tambah Halaman</button>' +
      '  </div>' +
      '  <div class="table-wrap"><table class="cms-table"><thead><tr><th>Judul</th><th>Slug</th><th>Status</th><th>Section</th><th>Diperbarui</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
      state.pages.map(function (p) {
        return '<tr><td><strong>' + U.esc(p.title) + '</strong>' + (p.isHomepage ? '<div style="font-size:0.7rem;color:var(--accent-ink);font-weight:700">Homepage</div>' : '') + '</td>' +
          '<td class="mono" style="font-size:0.78rem">' + U.esc(p.slug) + '</td>' +
          '<td><span class="' + (p.status === 'published' ? 'badge-pub' : 'badge-draft') + '">' + (p.status === 'published' ? 'Published' : 'Draft') + '</span></td>' +
          '<td>' + (p.sections || []).length + '</td>' +
          '<td style="font-size:0.78rem;color:var(--text-muted)">' + U.esc(U.formatDateId(p.updatedAt)) + '</td>' +
          '<td style="text-align:right"><div class="flex gap-1" style="justify-content:flex-end">' +
          '<button type="button" class="btn rt-btn-lime btn-sm" data-open-b="' + U.esc(p.id) + '">Builder</button>' +
          '<button type="button" class="btn rt-btn-outline btn-sm" data-edit-p="' + U.esc(p.id) + '">Edit</button>' +
          '<button type="button" class="btn rt-btn-outline btn-icon" title="Duplikasi" data-dup-p="' + U.esc(p.id) + '">' + U.icon('copy') + '</button>' +
          '<button type="button" class="btn rt-btn-outline btn-icon" style="color:var(--danger)" title="Hapus" data-del-p="' + U.esc(p.id) + '">' + U.icon('trash') + '</button>' +
          '</div></td></tr>';
      }).join('') +
      '  </tbody></table></div>' +
      '</div>';

    el.querySelector('[data-new-page]').addEventListener('click', function () { openPageModal(null); });
    el.querySelectorAll('[data-open-b]').forEach(function (b) {
      b.addEventListener('click', function () { state.builderPageId = b.getAttribute('data-open-b'); state.tab = 'builder'; render(); });
    });
    el.querySelectorAll('[data-edit-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        var page = state.pages.find(function (p) { return p.id === b.getAttribute('data-edit-p'); });
        if (page) openPageModal(page);
      });
    });
    el.querySelectorAll('[data-dup-p]').forEach(function (b) {
      b.addEventListener('click', async function () {
        await U.apiRequest('/api/admin/pages/' + b.getAttribute('data-dup-p') + '/duplicate', { method: 'POST' });
        U.showToast('Halaman digandakan.', 'success');
        await loadAllData();
      });
    });
    el.querySelectorAll('[data-del-p]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!(await U.confirmModal({ title: 'Hapus Halaman', message: 'Halaman yang dihapus tidak dapat dikembalikan.', destructive: true, confirmLabel: 'Hapus' }))) return;
        try {
          await U.apiRequest('/api/admin/pages/' + b.getAttribute('data-del-p'), { method: 'DELETE' });
          U.showToast('Halaman dihapus.', 'success');
          await loadAllData();
        } catch (err) { U.showToast(err.message, 'error'); }
      });
    });
  }

  function openPageModal(page) {
    var modalRoot = document.getElementById('modal-root');
    var overlay = document.createElement('div');
    overlay.className = 'modal-backdrop';
    overlay.innerHTML =
      '<div class="modal-box">' +
      '  <h3 style="margin:0 0 1rem;font-size:1.05rem;font-weight:700">' + (page ? 'Edit Halaman' : 'Tambah Halaman Baru') + '</h3>' +
      '  <form class="form-stack" data-pform>' +
      '    <div><label class="label">Judul</label><input class="input" name="title" required value="' + U.esc(page ? page.title : '') + '"></div>' +
      '    <div><label class="label">Slug URL</label><input class="input mono" name="slug" placeholder="/contoh-halaman" value="' + U.esc(page ? page.slug : '') + '"></div>' +
      '    <div class="form-row form-row-2">' +
      '      <div><label class="label">Status</label><select class="select" name="status"><option value="draft"' + (!page || page.status === 'draft' ? ' selected' : '') + '>Draft</option><option value="published"' + (page && page.status === 'published' ? ' selected' : '') + '>Published</option></select></div>' +
      '      <label class="flex items-center gap-2" style="font-size:0.8rem;cursor:pointer;margin-top:1.4rem"><input type="checkbox" name="isHomepage"' + (page && page.isHomepage ? ' checked' : '') + '> Jadikan Homepage</label>' +
      '    </div>' +
      '    <div><label class="label">SEO Title</label><input class="input" name="seoTitle" value="' + U.esc((page && page.seo && page.seo.title) || '') + '"></div>' +
      '    <div><label class="label">Meta Description</label><textarea class="textarea" rows="2" name="seoDesc">' + U.esc((page && page.seo && page.seo.description) || '') + '</textarea></div>' +
      '    <div class="flex gap-2" style="justify-content:flex-end;margin-top:0.5rem"><button type="button" class="btn rt-btn-outline btn-sm" data-cancel>Batal</button><button type="submit" class="btn rt-btn-lime btn-sm">Simpan</button></div>' +
      '  </form>' +
      '</div>';
    overlay.querySelector('[data-cancel]').addEventListener('click', function () { overlay.remove(); });
    overlay.querySelector('[data-pform]').addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var body = {
        title: fd.get('title'),
        slug: fd.get('slug'),
        status: fd.get('status'),
        isHomepage: fd.get('isHomepage') === 'on',
        seo: { title: fd.get('seoTitle'), description: fd.get('seoDesc') },
      };
      try {
        if (page) await U.apiRequest('/api/admin/pages/' + page.id, { method: 'PUT', body: JSON.stringify(body) });
        else await U.apiRequest('/api/admin/pages', { method: 'POST', body: JSON.stringify(body) });
        overlay.remove();
        U.showToast('Halaman disimpan.', 'success');
        await loadAllData();
      } catch (err) { U.showToast(err.message, 'error'); }
    });
    modalRoot.appendChild(overlay);
  }

  function renderMedia(el) {
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3">' +
      '    <div><h2 style="margin:0;font-size:1.3rem;font-weight:800">Media Library</h2><p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--text-muted)">Unggah gambar atau video ke server (/assets/uploads).</p></div>' +
      '    <label class="btn rt-btn-lime" style="cursor:pointer">' + U.icon('plus') + ' Upload Media<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" hidden data-upload-file></label>' +
      '  </div>' +
      '  <div class="media-grid">' +
      state.media.map(function (m) {
        return '<div class="media-tile">' +
          (m.kind === 'video' ? '<div class="media-tile-video">VIDEO</div>' : '<img src="' + U.esc(U.safeUrl(m.url)) + '" alt="' + U.esc(m.name) + '">') +
          '<div style="padding:0.75rem"><div style="font-size:0.82rem;font-weight:700" class="truncate">' + U.esc(m.name) + '</div>' +
          '<div style="font-size:0.72rem;color:var(--text-muted);margin:0.2rem 0 0.6rem">' + U.esc(U.formatBytes(m.size)) + '</div>' +
          '<div class="flex gap-2"><button type="button" class="btn rt-btn-outline btn-sm" style="flex:1" data-copy-url="' + U.esc(m.url) + '">Salin URL</button><button type="button" class="btn rt-btn-outline btn-icon" style="color:var(--danger)" data-del-m="' + U.esc(m.id) + '">' + U.icon('trash') + '</button></div></div></div>';
      }).join('') +
      '  </div>' +
      '</div>';

    el.querySelector('[data-upload-file]').addEventListener('change', async function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var fd = new FormData();
      fd.append('file', file);
      try {
        await U.apiRequest('/api/admin/media/upload', { method: 'POST', body: fd });
        U.showToast('Media berhasil diunggah.', 'success');
        await loadAllData();
      } catch (err) { U.showToast(err.message, 'error'); }
    });
    el.querySelectorAll('[data-copy-url]').forEach(function (b) {
      b.addEventListener('click', function () {
        navigator.clipboard && navigator.clipboard.writeText(b.getAttribute('data-copy-url'));
        U.showToast('URL disalin.', 'info');
      });
    });
    el.querySelectorAll('[data-del-m]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!(await U.confirmModal({ title: 'Hapus Media', message: 'Hapus aset ini secara permanen?', destructive: true }))) return;
        await U.apiRequest('/api/admin/media/' + b.getAttribute('data-del-m'), { method: 'DELETE' });
        U.showToast('Media dihapus.', 'success');
        await loadAllData();
      });
    });
  }

  function renderMenus(el) {
    var list = structuredClone(state.menus || []);
    function draw() {
      el.innerHTML =
        '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
        '  <div class="flex flex-wrap items-center justify-between gap-3">' +
        '    <div><h2 style="margin:0;font-size:1.3rem;font-weight:800">Menu Navigation</h2><p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--text-muted)">Seret untuk mengubah urutan menu header & footer.</p></div>' +
        '    <div class="flex gap-2"><button type="button" class="btn rt-btn-outline" data-add-m>+ Link</button><button type="button" class="btn rt-btn-lime" data-save-m>Simpan Menu</button></div>' +
        '  </div>' +
        '  <div data-mlist class="form-stack">' +
        list.map(function (m, i) {
          return '<div class="card flex flex-wrap items-center gap-2" data-idx="' + i + '" style="padding:0.75rem"><span class="m-handle" style="cursor:grab">' + U.icon('grip') + '</span>' +
            '<input class="input" style="flex:1;min-width:120px" data-ml="label" value="' + U.esc(m.label) + '" placeholder="Label">' +
            '<input class="input mono" style="flex:1;min-width:140px" data-ml="url" value="' + U.esc(m.url) + '" placeholder="/slug">' +
            '<select class="select" style="width:auto" data-ml="location"><option value="both"' + (m.location === 'both' ? ' selected' : '') + '>Header & Footer</option><option value="header"' + (m.location === 'header' ? ' selected' : '') + '>Header</option><option value="footer"' + (m.location === 'footer' ? ' selected' : '') + '>Footer</option></select>' +
            '<button type="button" class="btn btn-ghost btn-icon" style="color:var(--danger)" data-del-m="' + i + '">' + U.icon('trash') + '</button></div>';
        }).join('') +
        '  </div>' +
        '</div>';

      el.querySelectorAll('[data-idx]').forEach(function (row) {
        var idx = Number(row.getAttribute('data-idx'));
        row.querySelectorAll('[data-ml]').forEach(function (inp) {
          inp.addEventListener('input', function () { list[idx][inp.getAttribute('data-ml')] = inp.value; });
        });
      });
      el.querySelectorAll('[data-del-m]').forEach(function (b) {
        b.addEventListener('click', function () { list.splice(Number(b.getAttribute('data-del-m')), 1); draw(); });
      });
      el.querySelector('[data-add-m]').addEventListener('click', function () {
        list.push({ id: U.uid('menu'), label: 'Menu Baru', url: '/', location: 'both', order: list.length });
        draw();
      });
      el.querySelector('[data-save-m]').addEventListener('click', async function () {
        await U.apiRequest('/api/admin/menus', { method: 'PUT', body: JSON.stringify({ menus: list }) });
        U.showToast('Menu disimpan.', 'success');
        await loadAllData();
      });
      if (window.Sortable) {
        window.Sortable.create(el.querySelector('[data-mlist]'), {
          animation: 150, handle: '.m-handle',
          onEnd: function (evt) {
            if (evt.oldIndex === evt.newIndex) return;
            var moved = list.splice(evt.oldIndex, 1)[0];
            list.splice(evt.newIndex, 0, moved);
            draw();
          },
        });
      }
    }
    draw();
  }

  function renderPosts(el) {
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3">' +
      '    <div><h2 style="margin:0;font-size:1.3rem;font-weight:800">Blog / Artikel</h2></div>' +
      '    <button type="button" class="btn rt-btn-lime" data-new-post>' + U.icon('plus') + ' Tulis Artikel</button>' +
      '  </div>' +
      '  <div class="table-wrap"><table class="cms-table"><thead><tr><th>Judul</th><th>Kategori</th><th>Status</th><th>Tanggal</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
      state.posts.map(function (p) {
        return '<tr><td><strong>' + U.esc(p.title) + '</strong></td><td>' + U.esc(p.category) + '</td><td><span class="' + (p.status === 'published' ? 'badge-pub' : 'badge-draft') + '">' + U.esc(p.status) + '</span></td><td>' + U.esc(U.formatDateId(p.publishedAt)) + '</td>' +
          '<td style="text-align:right"><button type="button" class="btn rt-btn-outline btn-sm" data-ep="' + U.esc(p.id) + '">Edit</button> <button type="button" class="btn rt-btn-outline btn-icon" style="color:var(--danger)" data-dp="' + U.esc(p.id) + '">' + U.icon('trash') + '</button></td></tr>';
      }).join('') +
      '  </tbody></table></div>' +
      '</div>';

    function openPostForm(post) {
      var modalRoot = document.getElementById('modal-root');
      var overlay = document.createElement('div');
      overlay.className = 'modal-backdrop';
      overlay.innerHTML =
        '<div class="modal-box wide"><h3 style="margin:0 0 1rem">' + (post ? 'Edit Artikel' : 'Artikel Baru') + '</h3>' +
        '<form class="form-stack" data-pf>' +
        '<div><label class="label">Judul</label><input class="input" name="title" required value="' + U.esc(post ? post.title : '') + '"></div>' +
        '<div class="form-row form-row-2"><div><label class="label">Kategori</label><input class="input" name="category" value="' + U.esc(post ? post.category : 'Umum') + '"></div>' +
        '<div><label class="label">Status</label><select class="select" name="status"><option value="published"' + (!post || post.status === 'published' ? ' selected' : '') + '>Published</option><option value="draft"' + (post && post.status === 'draft' ? ' selected' : '') + '>Draft</option></select></div></div>' +
        '<div><label class="label">Ringkasan</label><input class="input" name="excerpt" value="' + U.esc(post ? post.excerpt : '') + '"></div>' +
        '<div><label class="label">Isi Artikel</label><textarea class="textarea" rows="7" name="content">' + U.esc(post ? post.content : '') + '</textarea></div>' +
        '<div class="flex gap-2" style="justify-content:flex-end"><button type="button" class="btn rt-btn-outline btn-sm" data-cancel>Batal</button><button type="submit" class="btn rt-btn-lime btn-sm">Simpan Artikel</button></div>' +
        '</form></div>';
      overlay.querySelector('[data-cancel]').addEventListener('click', function () { overlay.remove(); });
      overlay.querySelector('[data-pf]').addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var body = { title: fd.get('title'), category: fd.get('category'), status: fd.get('status'), excerpt: fd.get('excerpt'), content: fd.get('content') };
        if (post) await U.apiRequest('/api/admin/posts/' + post.id, { method: 'PUT', body: JSON.stringify(body) });
        else await U.apiRequest('/api/admin/posts', { method: 'POST', body: JSON.stringify(body) });
        overlay.remove();
        U.showToast('Artikel disimpan.', 'success');
        await loadAllData();
      });
      modalRoot.appendChild(overlay);
    }

    el.querySelector('[data-new-post]').addEventListener('click', function () { openPostForm(null); });
    el.querySelectorAll('[data-ep]').forEach(function (b) {
      b.addEventListener('click', function () { openPostForm(state.posts.find(function (x) { return x.id === b.getAttribute('data-ep'); })); });
    });
    el.querySelectorAll('[data-dp]').forEach(function (b) {
      b.addEventListener('click', async function () {
        await U.apiRequest('/api/admin/posts/' + b.getAttribute('data-dp'), { method: 'DELETE' });
        U.showToast('Artikel dihapus.', 'success');
        await loadAllData();
      });
    });
  }

  function renderSettings(el) {
    var s = state.settings || {};
    var ct = s.contact || {};
    el.innerHTML =
      '<form class="form-stack animate-fade-in" data-sf style="gap:1.25rem;max-width:780px">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3"><h2 style="margin:0;font-size:1.3rem;font-weight:800">Pengaturan Website</h2><button type="submit" class="btn rt-btn-lime">Simpan Pengaturan</button></div>' +
      '  <div class="card form-stack">' +
      '    <div class="form-row form-row-2"><div><label class="label">Nama Website</label><input class="input" name="siteName" value="' + U.esc(s.siteName || '') + '"></div><div><label class="label">Default Theme</label><select class="select" name="defaultTheme"><option value="dark"' + (s.defaultTheme === 'dark' ? ' selected' : '') + '>Dark (Midnight Navy)</option><option value="light"' + (s.defaultTheme === 'light' ? ' selected' : '') + '>Light (Warm Ivory)</option></select></div></div>' +
      '    <div><label class="label">Tagline</label><input class="input" name="tagline" value="' + U.esc(s.tagline || '') + '"></div>' +
      '    <div class="form-row form-row-2"><div><label class="label">Warna Aksen (Lime)</label><input type="color" class="input" style="height:38px;padding:2px" name="primaryColor" value="' + U.esc(s.primaryColor || '#c5f06b') + '"></div><div><label class="label">Warna Utama (Navy)</label><input type="color" class="input" style="height:38px;padding:2px" name="secondaryColor" value="' + U.esc(s.secondaryColor || '#0f2137') + '"></div></div>' +
      '    <div class="form-row form-row-2"><div><label class="label">Email Kontak</label><input class="input" name="email" value="' + U.esc(ct.email || '') + '"></div><div><label class="label">Telepon</label><input class="input" name="phone" value="' + U.esc(ct.phone || '') + '"></div></div>' +
      '    <div><label class="label">Alamat</label><input class="input" name="address" value="' + U.esc(ct.address || '') + '"></div>' +
      '    <div><label class="label">Teks Footer</label><input class="input" name="footerText" value="' + U.esc(s.footerText || '') + '"></div>' +
      '  </div>' +
      '</form>';

    el.querySelector('[data-sf]').addEventListener('submit', async function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var payload = Object.assign({}, s, {
        siteName: fd.get('siteName'),
        defaultTheme: fd.get('defaultTheme'),
        tagline: fd.get('tagline'),
        primaryColor: fd.get('primaryColor'),
        secondaryColor: fd.get('secondaryColor'),
        footerText: fd.get('footerText'),
        contact: Object.assign({}, ct, { email: fd.get('email'), phone: fd.get('phone'), address: fd.get('address') }),
      });
      await U.apiRequest('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
      U.showToast('Pengaturan disimpan ke settings.json.', 'success');
      await loadAllData();
    });
  }

  function renderUsers(el) {
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
      '  <div class="flex flex-wrap items-center justify-between gap-3"><h2 style="margin:0;font-size:1.3rem;font-weight:800">User Management</h2><button type="button" class="btn rt-btn-lime" data-new-u>+ Tambah User</button></div>' +
      '  <div class="table-wrap"><table class="cms-table"><thead><tr><th>Username</th><th>Nama</th><th>Role</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
      state.users.map(function (u) {
        return '<tr><td class="mono"><strong>' + U.esc(u.username) + '</strong></td><td>' + U.esc(u.fullName) + '</td><td>' + U.esc(U.roleLabel(u.role)) + '</td><td>' + (u.active ? '<span class="badge-pub">Aktif</span>' : '<span class="badge-draft">Nonaktif</span>') + '</td><td style="text-align:right"><button type="button" class="btn rt-btn-outline btn-icon" style="color:var(--danger)" data-du="' + U.esc(u.id) + '">' + U.icon('trash') + '</button></td></tr>';
      }).join('') +
      '  </tbody></table></div>' +
      '</div>';

    el.querySelector('[data-new-u]').addEventListener('click', function () {
      var modalRoot = document.getElementById('modal-root');
      var overlay = document.createElement('div');
      overlay.className = 'modal-backdrop';
      overlay.innerHTML =
        '<div class="modal-box"><h3 style="margin:0 0 1rem">Tambah User</h3><form class="form-stack" data-uf>' +
        '<input class="input" name="username" required placeholder="Username">' +
        '<input class="input" name="fullName" required placeholder="Nama Lengkap">' +
        '<input class="input" type="email" name="email" placeholder="Email">' +
        '<input class="input" type="password" name="password" required minlength="8" placeholder="Password min 8 karakter">' +
        '<select class="select" name="role"><option value="editor">Editor</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select>' +
        '<div class="flex gap-2" style="justify-content:flex-end"><button type="button" class="btn rt-btn-outline btn-sm" data-cancel>Batal</button><button type="submit" class="btn rt-btn-lime btn-sm">Simpan</button></div>' +
        '</form></div>';
      overlay.querySelector('[data-cancel]').addEventListener('click', function () { overlay.remove(); });
      overlay.querySelector('[data-uf]').addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        try {
          await U.apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
          overlay.remove();
          U.showToast('User ditambahkan.', 'success');
          await loadAllData();
        } catch (err) { U.showToast(err.message, 'error'); }
      });
      modalRoot.appendChild(overlay);
    });
    el.querySelectorAll('[data-du]').forEach(function (b) {
      b.addEventListener('click', async function () {
        try {
          await U.apiRequest('/api/admin/users/' + b.getAttribute('data-du'), { method: 'DELETE' });
          U.showToast('User dihapus.', 'success');
          await loadAllData();
        } catch (err) { U.showToast(err.message, 'error'); }
      });
    });
  }

  function renderBackup(el) {
    el.innerHTML =
      '<div class="form-stack animate-fade-in" style="gap:1.25rem">' +
      '  <h2 style="margin:0;font-size:1.3rem;font-weight:800">Backup & Restore (JSON Database)</h2>' +
      '  <div class="grid-3">' +
      '    <div class="card form-stack"><strong>Export Database JSON</strong><p style="font-size:0.8rem;color:var(--text-muted);margin:0">Unduh seluruh data JSON website.</p><button type="button" class="btn rt-btn-lime btn-sm" data-export>Download JSON</button></div>' +
      '    <div class="card form-stack"><strong>Import Database JSON</strong><p style="font-size:0.8rem;color:var(--text-muted);margin:0">Pulihkan database dari file JSON.</p><label class="btn rt-btn-outline btn-sm" style="cursor:pointer">Pilih File JSON<input type="file" accept=".json" hidden data-import></label></div>' +
      '    <div class="card form-stack"><strong>Buat Snapshot Server</strong><p style="font-size:0.8rem;color:var(--text-muted);margin:0">Simpan cadangan di folder /database/backups.</p><button type="button" class="btn rt-btn-outline btn-sm" data-snap>Simpan Snapshot</button></div>' +
      '  </div>' +
      '  <div class="card"><h3 style="margin:0 0 0.75rem;font-size:0.95rem">Daftar Snapshot</h3>' +
      (state.snapshots.map(function (sn) {
        return '<div class="flex items-center justify-between" style="padding:0.6rem 0;border-bottom:1px solid var(--border);font-size:0.82rem"><span class="mono">' + U.esc(sn.filename) + '</span><button type="button" class="btn rt-btn-outline btn-sm" data-restore="' + U.esc(sn.filename) + '">Restore</button></div>';
      }).join('') || '<p style="font-size:0.82rem;color:var(--text-muted)">Belum ada snapshot.</p>') +
      '  </div>' +
      '</div>';

    el.querySelector('[data-export]').addEventListener('click', async function () {
      var data = await U.apiRequest('/api/admin/backup/export');
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rt05-cms-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
    });
    el.querySelector('[data-snap]').addEventListener('click', async function () {
      await U.apiRequest('/api/admin/backup/snapshot', { method: 'POST', body: JSON.stringify({ label: 'manual' }) });
      U.showToast('Snapshot tersimpan.', 'success');
      await loadAllData();
    });
    el.querySelector('[data-import]').addEventListener('change', async function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        var json = JSON.parse(await file.text());
        await U.apiRequest('/api/admin/backup/import', { method: 'POST', body: JSON.stringify(json) });
        U.showToast('Database dipulihkan.', 'success');
        await loadAllData();
      } catch (err) { U.showToast(err.message, 'error'); }
    });
    el.querySelectorAll('[data-restore]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!(await U.confirmModal({ title: 'Restore Snapshot', message: 'Pulihkan data dari snapshot ini?' }))) return;
        await U.apiRequest('/api/admin/backup/restore/' + b.getAttribute('data-restore'), { method: 'POST' });
        U.showToast('Snapshot dipulihkan.', 'success');
        await loadAllData();
      });
    });
  }

  function render() {
    if (!state.authChecked) return;
    if (!state.user) return renderAuthGate();

    var root = getRoot();
    var tabLabel = (NAV.find(function (n) { return n.id === state.tab; }) || { label: 'Dashboard' }).label;
    var siteName = (state.settings && state.settings.siteName) || 'RT 05';

    root.innerHTML =
      '<div class="admin-shell">' +
      '  <div class="sidebar-backdrop ' + (state.sidebarOpen ? 'open' : '') + '" data-close-sb></div>' +
      '  <aside class="admin-sidebar ' + (state.sidebarOpen ? 'open' : '') + '">' +
      '    <div class="admin-brand-bar"><a href="/" style="font-weight:800;color:var(--accent-ink)">' + U.esc(siteName) + '</a><button type="button" class="btn btn-ghost btn-icon mobile-menu-btn" data-close-sb>' + U.icon('x') + '</button></div>' +
      '    <nav class="admin-nav">' +
      NAV.filter(function (n) { return !n.superOnly || state.user.role === 'super_admin'; }).map(function (n) {
        return '<button type="button" class="admin-nav-btn ' + (state.tab === n.id ? 'active' : '') + '" data-tab="' + U.esc(n.id) + '">' + U.esc(n.label) + '</button>';
      }).join('') +
      '    </nav>' +
      '    <div style="padding:0.85rem;border-top:1px solid var(--border)">' +
      '      <div style="font-size:0.78rem;font-weight:700" class="truncate">' + U.esc(state.user.fullName) + '</div>' +
      '      <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.65rem">@' + U.esc(state.user.username) + ' · ' + U.esc(U.roleLabel(state.user.role)) + '</div>' +
      '      <button type="button" class="btn rt-btn-outline btn-sm" style="width:100%;color:#ef4444" data-logout>Logout</button>' +
      '    </div>' +
      '  </aside>' +
      '  <div class="admin-main">' +
      '    <header class="admin-topbar">' +
      '      <div class="flex items-center gap-3"><button type="button" class="btn rt-btn-outline btn-icon mobile-menu-btn" data-open-sb>' + U.icon('menu') + '</button><div style="font-size:0.86rem;color:var(--text-muted)">Admin / <strong style="color:var(--text)">' + U.esc(tabLabel) + '</strong></div></div>' +
      '      <div class="flex items-center gap-2">' +
      '        <button type="button" class="btn rt-btn-outline btn-icon" data-toggle-theme>' + U.icon(state.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
      '        <a href="/" class="btn rt-btn-outline btn-sm">Lihat Website ' + U.icon('ext') + '</a>' +
      '      </div>' +
      '    </header>' +
      '    <main class="admin-content" id="admin-view"></main>' +
      '  </div>' +
      '</div>';

    root.querySelectorAll('[data-open-sb]').forEach(function (b) { b.addEventListener('click', function () { state.sidebarOpen = true; render(); }); });
    root.querySelectorAll('[data-close-sb]').forEach(function (b) { b.addEventListener('click', function () { state.sidebarOpen = false; render(); }); });
    root.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-tab'); state.sidebarOpen = false; render(); });
    });
    root.querySelector('[data-toggle-theme]').addEventListener('click', function () { state.theme = U.toggleTheme(); render(); });
    root.querySelector('[data-logout]').addEventListener('click', async function () {
      await U.apiRequest('/api/auth/logout', { method: 'POST' }).catch(function () {});
      U.setAuthToken(null);
      state.user = null;
      U.showToast('Anda telah logout.', 'info');
      render();
    });

    var view = document.getElementById('admin-view');
    if (state.tab === 'dashboard') renderDashboard(view);
    else if (state.tab === 'pages') renderPages(view);
    else if (state.tab === 'builder') {
      window.mountPageBuilder(view, {
        pages: state.pages,
        selectedPageId: state.builderPageId,
        settings: state.settings,
        posts: state.posts,
        theme: state.theme,
        onSelectPage: function (id) { state.builderPageId = id; render(); },
        onSaved: loadAllData,
        openMediaPicker: openMediaPicker,
      });
    }
    else if (state.tab === 'media') renderMedia(view);
    else if (state.tab === 'menus') renderMenus(view);
    else if (state.tab === 'posts') renderPosts(view);
    else if (state.tab === 'settings') renderSettings(view);
    else if (state.tab === 'users') renderUsers(view);
    else if (state.tab === 'backup') renderBackup(view);
  }

  async function boot() {
    try {
      var st = await U.apiRequest('/api/auth/status');
      state.needsSetup = st.needsSetup;
      state.user = st.authenticated ? st.user : null;
    } catch {
      state.user = null;
    }
    state.authChecked = true;
    if (state.user) await loadAllData();
    else render();
  }

  boot();
})();
