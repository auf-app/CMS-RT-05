# RT 05 CMS — Landing Page Builder & Admin Panel (HTML, CSS, JS, JSON)

Website **Landing Page + Visual Page Builder + Mini CMS** menggunakan **HTML5, CSS3, Vanilla JavaScript, dan JSON sebagai database**.

## Struktur File
- `index.html` — Halaman utama (public frontend).
- `admin.html` — Panel Admin & Visual Page Builder (`/admin`).
- `server.js` — Server Express (Node.js) untuk melayani file HTML/CSS/JS, autentikasi admin, upload media, dan baca/tulis database JSON.
- `public/css/style.css` — Styling lengkap tema Midnight Navy, Electric Lime, dan Warm Ivory (Dark & Light Mode + animasi).
- `public/js/utils.js` — Utilitas bersama (sanitasi HTML, API helper, toast, modal, icon SVG, renderer section).
- `public/js/app.js` — Logika tampilan depan (navigasi, hero, slider, FAQ, blog modal, pencarian, form kontak, iframe full page).
- `public/js/builder.js` — Visual Page Builder (drag & drop SortableJS, Undo/Redo, Preview, Save, Publish, Iframe Full Page).
- `public/js/admin.js` — Panel Admin (Dashboard + Chart.js, Page Manager, Media Library, Menu Navigation, Blog/Artikel, Pengaturan, User Management, Backup & Restore).
- `public/vendor/` — Salinan lokal SortableJS, Chart.js, dan DOMPurify (bekerja offline).
- `database/` — File JSON permanen (`settings.json`, `menus.json`, `pages.json`, `posts.json`, `media.json`, `activity.json`, `messages.json`, `users.json`, `backups/`).

## Menjalankan Aplikasi
```bash
node server.js
```
Buka `http://localhost:3000` untuk website utama dan `http://localhost:3000/admin` untuk Admin Panel.
