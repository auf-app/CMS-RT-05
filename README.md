# Karsa CMS — Landing Page Builder & Content Management System

Website **Landing Page Builder + Mini CMS** modern dengan backend Node.js + Express, database JSON permanen, autentikasi terenkripsi (`scrypt`), manajemen peran (Super Admin, Admin, Editor), Visual Page Builder berbasis Drag & Drop (`SortableJS`), Media Library, Blog/Artikel, serta fitur Backup & Restore.

## Struktur Project

```text
├── server.ts                    # Backend Express + Vite middleware + API CMS & Auth
├── database/                    # Dibuat otomatis saat server dijalankan (tidak terekspos publik)
│   ├── users.json               # Akun admin (password disimpan dalam hash scrypt + salt)
│   ├── pages.json               # Data halaman, slug, SEO, dan daftar section/blok
│   ├── settings.json            # Pengaturan website, warna, font, header, footer, SEO global
│   ├── menus.json               # Item navigasi header dan footer
│   ├── posts.json               # Artikel / blog
│   ├── media.json               # Metadata aset gambar & video
│   ├── activity.json            # Log aktivitas admin dan pesan pengunjung
│   ├── messages.json            # Pesan masuk dari formulir kontak
│   └── backups/                 # Snapshot cadangan server otomatis/manual
├── public/assets/uploads/       # Lokasi file media yang diunggah melalui Media Library
└── src/
    ├── components/
    │   ├── frontend/            # FrontendSite & SectionRenderer dinamis
    │   ├── admin/               # Dashboard, Page Manager, Visual Page Builder, Media, Menu, Blog, Settings, Users, Backup
    │   └── ui/                  # Toast, ConfirmModal, SmartImage, ThemeToggle
    ├── lib/                     # Default seed data, API helper, dan sanitasi HTML
    └── types/cms.ts             # Definisi tipe data TypeScript
```

## Cara Instalasi & Menjalankan

```bash
npm install
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.
Untuk build produksi:

```bash
npm run build
npm start
```

## Login Admin Pertama Kali

1. Buka alamat `/admin` (atau klik tombol **Admin Panel** di footer website).
2. Jika belum ada akun admin dan variabel lingkungan `SUPER_ADMIN_PASSWORD` belum diatur, halaman `/admin` akan menampilkan **Formulir Pengaturan Awal Super Admin**.
3. Isi username, nama lengkap, email, dan password (minimal 8 karakter), lalu klik **Aktifkan Super Admin & Masuk**.
4. *(Opsional untuk produksi)* Anda juga dapat mengatur `SUPER_ADMIN_PASSWORD` pada Secrets/environment variables.

## Cara Membuat & Mengedit Halaman (Drag & Drop)

1. Masuk ke menu **Page Manager** → klik **Tambah Halaman**.
2. Isi Judul Halaman, Slug URL (contoh: `/layanan-kami`), status (**Draft** atau **Published**), serta judul/deskripsi SEO.
3. Klik tombol **Builder** pada halaman tersebut untuk membuka **Visual Page Builder**.
4. Tambahkan **Section** (Hero, Banner/Slider, About, Services, Portfolio, Testimoni, Artikel/Blog, FAQ, Contact, atau Section Kustom) atau seret **Komponen** (Heading, Text, Image, Button, Video, Banner, Card, Gallery, Testimonial, Divider, Spacer, Icon, Contact Form, Custom HTML) dari panel kiri.
5. Seret pegangan titik (`⋮⋮`) untuk mengubah urutan section atau blok.
6. Edit teks, gambar (melalui Media Library), warna latar mode Terang/Gelap, dan jarak vertikal di panel **Inspector** sebelah kanan.
7. Gunakan **Undo / Redo**, **Preview** (Desktop/Tablet/Mobile), **Save**, atau **Publish** untuk menayangkan perubahan ke website utama.

## Cara Backup & Restore Database

1. Masuk sebagai **Super Admin** → buka menu **Backup & Restore**.
2. Klik **Download JSON** untuk mengunduh seluruh database halaman, menu, artikel, media, dan pengaturan (hash password tidak diekspor demi keamanan).
3. Klik **Pilih File JSON** untuk memulihkan database dari file backup. Sistem otomatis memvalidasi struktur JSON dan membuat snapshot cadangan sebelum menimpa data.
4. Gunakan **Buat Snapshot Baru** atau **Reset ke Default** kapan saja sesuai kebutuhan.
