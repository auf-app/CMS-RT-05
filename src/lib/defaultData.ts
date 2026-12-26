import type {
  ActivityEntry,
  BlogPost,
  CmsPage,
  ContactMessage,
  MediaItem,
  MenuItem,
  SiteSettings,
} from '../types/cms.ts';

export const SEED_MEDIA_URLS = {
  heroStudio: '/src/assets/images/hero_studio_workspace_1798291937513.jpg',
  fintechWeb: '/src/assets/images/portfolio_fintech_web_1798291937640.jpg',
  brandIdentity: '/src/assets/images/portfolio_brand_identity_1798291937464.jpg',
  mobileProduct: '/src/assets/images/portfolio_mobile_product_1798291936529.jpg',
  teamCollab: '/src/assets/images/about_team_collaboration_1798291939903.jpg',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'RT 05',
  tagline: 'Satu Lingkungan RT, satu tujuan.',
  description:
    'Portal informasi warga RT 05 yang dikelola dengan transparan, rapi, dan dapat diperbarui kapan saja melalui panel admin visual.',
  logoUrl: '',
  faviconUrl: '',
  primaryColor: '#c5f06b',
  secondaryColor: '#0f2137',
  fontFamily: 'Plus Jakarta Sans',
  containerWidth: 'max-w-7xl',
  headerStyle: 'clean',
  headerCtaText: 'Admin Panel',
  headerCtaUrl: '/admin',
  footerText: '© 2026 Company RT 05. Seluruh hak cipta dilindungi.',
  footerTagline: 'Warga RT 5 selalu dilimpahi keberuntungan, kesehatan, dan rezeki yang berkah di setiap langkah.',
  defaultTheme: 'dark',
  contact: {
    email: 'pengurus@rt05.id',
    phone: '+62 812 8000 0505',
    address: 'Sekretariat RT 05, Balai Warga',
    hours: 'Senin – Sabtu, 08.00 – 20.00 WIB',
  },
  social: {
    instagram: 'https://instagram.com',
    linkedin: '',
    twitter: '',
    youtube: '',
  },
  seo: {
    metaTitle: 'RT 05 — Satu Lingkungan RT, Satu Tujuan',
    metaDescription:
      'Portal resmi lingkungan RT 05 lengkap dengan transparansi kas keuangan, kegiatan warga, dan CMS Visual Page Builder.',
    ogImage: SEED_MEDIA_URLS.heroStudio,
  },
};

export const DEFAULT_MENUS: MenuItem[] = [
  { id: 'menu_1', label: 'Beranda', url: '/', location: 'both', order: 0 },
  { id: 'menu_2', label: 'Tentang', url: '/#tentang', location: 'both', order: 1 },
  { id: 'menu_3', label: 'Layanan', url: '/#layanan', location: 'both', order: 2 },
  { id: 'menu_4', label: 'Kegiatan', url: '/#portofolio', location: 'both', order: 3 },
  { id: 'menu_5', label: 'Kontak', url: '/#kontak', location: 'both', order: 4 },
];

export const DEFAULT_PAGES: CmsPage[] = [
  {
    id: 'page_001',
    title: 'Beranda',
    slug: '/',
    status: 'published',
    isHomepage: true,
    seo: {
      title: 'RT 05 — Satu Lingkungan RT, Satu Tujuan',
      description:
        'Warga RT 5 selalu dilimpahi keberuntungan, kesehatan, dan rezeki yang berkah di setiap langkah.',
      featuredImage: SEED_MEDIA_URLS.heroStudio,
    },
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-20T10:30:00.000Z',
    sections: [
      {
        id: 'sec_hero_01',
        type: 'hero',
        label: 'Hero Utama',
        hidden: false,
        content: {
          kicker: 'PROFESIONAL • TERPERCAYA • BERKUALITAS',
          heading: 'Satu Lingkungan RT,',
          headingAccent: 'satu tujuan.',
          description:
            '"Warga RT 5 selalu dilimpahi keberuntungan, kesehatan, dan rezeki yang berkah di setiap langkah."',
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
          bottomRightLabel: 'klik',
          image: SEED_MEDIA_URLS.heroStudio,
          imageAlt: 'Komitmen Guyub & Rukun RT 05',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f8fafc',
          paddingY: 'lg',
          layout: 'split',
        },
      },
      {
        id: 'sec_slider_01',
        type: 'slider',
        label: 'Banner Sorotan',
        hidden: false,
        content: {
          slides: [
            {
              title: 'Rancang halaman baru dengan drag & drop langsung dari browser.',
              subtitle: 'Susun urutan section, ubah warna latar, dan pratinjau tampilan desktop maupun mobile sebelum dipublikasikan.',
              image: SEED_MEDIA_URLS.fintechWeb,
              buttonText: 'Pelajari Layanan',
              buttonUrl: '#layanan',
            },
            {
              title: 'Sistem identitas visual konsisten untuk setiap titik temu merek.',
              subtitle: 'Mulai dari tipografi, palet warna, hingga panduan penggunaan aset di media digital dan cetak.',
              image: SEED_MEDIA_URLS.brandIdentity,
              buttonText: 'Lihat Studi Kasus',
              buttonUrl: '#portofolio',
            },
            {
              title: 'Performa responsif yang teruji di perangkat desktop hingga smartphone.',
              subtitle: 'Struktur kode bersih memastikan waktu muat singkat serta pengalaman membaca yang nyaman.',
              image: SEED_MEDIA_URLS.mobileProduct,
              buttonText: 'Hubungi Tim',
              buttonUrl: '#kontak',
            },
          ],
        },
        style: {
          background: '#eae7dc',
          backgroundDark: '#091524',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'md',
        },
      },
      {
        id: 'sec_about_01',
        type: 'about',
        label: 'Tentang Kami',
        hidden: false,
        content: {
          kicker: 'Tentang Karsa',
          heading: 'Kejelasan struktur selalu mengalahkan dekorasi berlebihan.',
          description:
            'Tim desainer dan insinyur kami bekerja berdampingan dengan pendiri serta tim pemasaran untuk menyederhanakan alur informasi. Setiap halaman dibangun dengan hierarki tipografi yang tegas, kontras yang ramah mata, dan panel admin yang mudah dioperasikan siapa saja.',
          buttonText: 'Buka Halaman Profil',
          buttonUrl: '/tentang',
          image: SEED_MEDIA_URLS.teamCollab,
          imageAlt: 'Tim Karsa Studio berdiskusi di meja kerja kayu dengan rancangan arsitektur',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
          layout: 'split',
        },
      },
      {
        id: 'sec_services_01',
        type: 'services',
        label: 'Layanan',
        hidden: false,
        content: {
          kicker: 'Layanan Utama',
          heading: 'Pendampingan menyeluruh dari strategi hingga publikasi.',
          description: 'Pilih cakupan kerja sesuai kebutuhan pertumbuhan bisnis Anda saat ini.',
          items: [
            {
              id: 'srv_1',
              title: '01. Landing Page & Konversi',
              description:
                'Arsitektur halaman pemasaran terukur dengan pesan produk yang lugas, formulir tervalidasi, dan struktur SEO rapi.',
              metric: 'Peluncuran dalam 3–4 minggu',
              icon: 'layout',
            },
            {
              id: 'srv_2',
              title: '02. CMS Visual & Page Builder',
              description:
                'Panel pengelolaan konten intuitif dengan fitur drag & drop, pustaka media, blog, serta pengaturan tema terang dan gelap.',
              metric: 'Tanpa edit kode manual',
              icon: 'layers',
            },
            {
              id: 'srv_3',
              title: '03. Sistem Desain & Identitas',
              description:
                'Pedoman warna, tipografi, komponen antarmuka, dan dokumentasi visual agar seluruh materi merek tetap konsisten.',
              metric: 'Komponen siap pakai',
              icon: 'palette',
            },
            {
              id: 'srv_4',
              title: '04. Optimasi Performa & SEO',
              description:
                'Audit kecepatan halaman, struktur heading semantik, meta deskripsi dinamis, dan kompresi media untuk visibilitas pencarian.',
              metric: 'Skor aksesibilitas AA',
              icon: 'gauge',
            },
          ],
        },
        style: {
          background: '#eae7dc',
          backgroundDark: '#091524',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_portfolio_01',
        type: 'portfolio',
        label: 'Portofolio',
        hidden: false,
        content: {
          kicker: 'Karya Terpilih',
          heading: 'Hasil nyata dari proyek yang telah berjalan.',
          description: 'Setiap studi kasus diukur berdasarkan peningkatan keterlibatan pengguna dan efisiensi operasional tim.',
          items: [
            {
              id: 'prt_1',
              category: 'Platform Web',
              title: 'Nusantara Finansial',
              description: 'Perancangan ulang situs korporat dan kalkulator simulasi dengan panel publikasi mandiri.',
              metric: '+140% prospek masuk dalam 6 bulan',
              image: SEED_MEDIA_URLS.fintechWeb,
            },
            {
              id: 'prt_2',
              category: 'Identitas Merek',
              title: 'Bina Ruang Arsitektur',
              description: 'Sistem identitas visual lengkap beserta portofolio interaktif yang dapat diperbarui per kuartal.',
              metric: '3,2× peningkatan waktu baca halaman',
              image: SEED_MEDIA_URLS.brandIdentity,
            },
            {
              id: 'prt_3',
              category: 'Produk Mobile',
              title: 'Surya Mobilitas',
              description: 'Landing page peluncuran armada listrik dan alur reservasi uji kendara yang responsif.',
              metric: '420+ pendaftaran uji coba di bulan pertama',
              image: SEED_MEDIA_URLS.mobileProduct,
            },
          ],
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_testimonials_01',
        type: 'testimonials',
        label: 'Testimoni',
        hidden: false,
        content: {
          kicker: 'Cerita Klien',
          heading: 'Kepercayaan dibangun dari proses yang transparan.',
          items: [
            {
              id: 'tst_1',
              description:
                'Sebelumnya tim kami harus menunggu pengembang dua hari hanya untuk mengganti banner promosi. Setelah memakai CMS ini, perubahan tayang dalam lima menit.',
              author: 'Raka Mahendra',
              role: 'Kepala Pemasaran',
              company: 'Nusantara Finansial',
            },
            {
              id: 'tst_2',
              description:
                'Tampilan website jauh lebih bersih dan fokus pada karya arsitektur kami. Klien lebih mudah menavigasi proyek di ponsel maupun desktop.',
              author: 'Nadia Pramudita',
              role: 'Direktur Kreatif',
              company: 'Bina Ruang Arsitektur',
            },
            {
              id: 'tst_3',
              description:
                'Struktur SEO dan halaman kampanye baru yang kami susun sendiri melalui page builder langsung mendongkrak jumlah pendaftaran uji kendara bulan lalu.',
              author: 'Bima Santoso',
              role: 'Manajer Pertumbuhan',
              company: 'Surya Mobilitas',
            },
          ],
        },
        style: {
          background: '#eae7dc',
          backgroundDark: '#091524',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_blog_01',
        type: 'blog',
        label: 'Artikel Terbaru',
        hidden: false,
        content: {
          kicker: 'Catatan & Wawasan',
          heading: 'Panduan singkat seputar desain, performa, dan pengelolaan konten.',
          description: 'Artikel di bagian ini tersinkronisasi otomatis dengan menu Blog / Artikel di Admin Panel.',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_faq_01',
        type: 'faq',
        label: 'Tanya Jawab',
        hidden: false,
        content: {
          kicker: 'Pertanyaan Umum',
          heading: 'Hal yang sering ditanyakan sebelum memulai.',
          items: [
            {
              id: 'faq_1',
              question: 'Apakah saya perlu memahami HTML atau CSS untuk mengubah isi halaman?',
              answer:
                'Tidak perlu. Seluruh teks, gambar, warna latar, tombol, dan urutan section dapat diubah secara visual melalui Visual Page Builder di halaman /admin.',
            },
            {
              id: 'faq_2',
              question: 'Apakah data halaman akan hilang saat browser ditutup atau direfresh?',
              answer:
                'Semua perubahan yang disimpan melalui panel admin ditulis langsung ke database JSON permanen di server melalui backend Express API.',
            },
            {
              id: 'faq_3',
              question: 'Bagaimana cara membedakan akses antara pemilik situs dan penulis artikel?',
              answer:
                'Sistem dilengkapi tiga level peran: Super Admin (akses penuh termasuk manajemen user dan backup), Admin (mengelola halaman, konten, dan media), serta Editor (fokus pada artikel dan konten).',
            },
            {
              id: 'faq_4',
              question: 'Bisakah seluruh data website dicadangkan dan dipulihkan kembali?',
              answer:
                'Ya. Melalui menu Backup & Restore, Super Admin dapat mengekspor seluruh database JSON dalam satu file dan mengimpornya kembali dengan validasi struktur otomatis.',
            },
          ],
        },
        style: {
          background: '#eae7dc',
          backgroundDark: '#091524',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_contact_01',
        type: 'contact',
        label: 'Kontak',
        hidden: false,
        content: {
          kicker: 'Mulai Diskusi',
          heading: 'Ceritakan kebutuhan website atau kampanye Anda.',
          description: 'Kirim pesan melalui formulir di samping. Tim kami akan membalas dalam satu hari kerja.',
          email: 'halo@karsastudio.id',
          phone: '+62 21 5098 2140',
          address: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
          submitLabel: 'Kirim Pesan',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
    ],
  },
  {
    id: 'page_002',
    title: 'Tentang Kami',
    slug: '/tentang',
    status: 'published',
    isHomepage: false,
    seo: {
      title: 'Tentang Karsa Studio',
      description: 'Profil tim, prinsip kerja, dan pendekatan desain kami dalam membangun website modern.',
      featuredImage: SEED_MEDIA_URLS.teamCollab,
    },
    createdAt: '2026-12-03T09:15:00.000Z',
    updatedAt: '2026-12-18T14:20:00.000Z',
    sections: [
      {
        id: 'sec_about_page_hero',
        type: 'about',
        label: 'Profil Studio',
        hidden: false,
        content: {
          kicker: 'Tentang Kami',
          heading: 'Membangun fondasi digital yang rapi agar bisnis bisa bergerak cepat.',
          description:
            'Didirikan di Jakarta pada 2021, Karsa Studio menggabungkan ketelitian desain editorial dengan arsitektur web modern. Kami percaya setiap tim berhak memiliki kendali penuh atas konten mereka sendiri tanpa bergantung pada antrean teknis.',
          buttonText: 'Hubungi Kami',
          buttonUrl: '/#kontak',
          image: SEED_MEDIA_URLS.teamCollab,
          imageAlt: 'Suasana kerja tim Karsa Studio',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
      {
        id: 'sec_about_page_custom',
        type: 'custom',
        label: 'Prinsip Kerja',
        hidden: false,
        content: {
          heading: 'Tiga prinsip yang memandu setiap proyek',
          blocks: [
            {
              id: 'blk_1',
              type: 'card',
              props: {
                heading: 'Kecepatan & Aksesibilitas',
                text: 'Kontras warna teruji, tipografi proporsional, dan waktu muat ringan di perangkat seluler.',
              },
            },
            {
              id: 'blk_2',
              type: 'card',
              props: {
                heading: 'Kemandirian Konten',
                text: 'Seluruh halaman, artikel, media, dan navigasi dapat diubah langsung dari dashboard visual.',
              },
            },
            {
              id: 'blk_3',
              type: 'button',
              props: {
                text: 'Kembali ke Beranda',
                url: '/',
                variant: 'primary',
                align: 'left',
              },
            },
          ],
        },
        style: {
          background: '#eae7dc',
          backgroundDark: '#091524',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'md',
        },
      },
    ],
  },
  {
    id: 'page_003',
    title: 'Promo Akhir Tahun',
    slug: '/promo-akhir-tahun',
    status: 'draft',
    isHomepage: false,
    seo: {
      title: 'Promo Pembuatan Website Akhir Tahun',
      description: 'Halaman draf kampanye khusus akhir tahun untuk layanan landing page dan CMS.',
      featuredImage: SEED_MEDIA_URLS.fintechWeb,
    },
    createdAt: '2026-12-21T11:00:00.000Z',
    updatedAt: '2026-12-22T09:45:00.000Z',
    sections: [
      {
        id: 'sec_promo_hero',
        type: 'hero',
        label: 'Hero Promo',
        hidden: false,
        content: {
          kicker: 'Draf Kampanye · Desember 2026',
          heading: 'Paket redesign landing page lengkap dengan pelatihan CMS untuk tim.',
          description: 'Halaman ini masih berstatus Draf dan belum tampil ke pengunjung publik sebelum Anda mengubah statusnya menjadi Published.',
          buttonText: 'Ambil Kuota',
          buttonUrl: '/#kontak',
          image: SEED_MEDIA_URLS.fintechWeb,
          imageAlt: 'Pratinjau antarmuka website modern pada laptop',
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'lg',
        },
      },
    ],
  },
  {
    id: 'page_004',
    title: 'Kas RT Iframe (Full Page)',
    slug: '/kas-iframe',
    status: 'draft',
    isHomepage: false,
    seo: {
      title: 'Laporan Kas RT 05 (Iframe Full Page)',
      description: 'Contoh halaman Iframe Full Page yang dapat diisi tautan laporan keuangan eksternal atau dashboard.',
      featuredImage: SEED_MEDIA_URLS.heroStudio,
    },
    createdAt: '2026-12-24T08:00:00.000Z',
    updatedAt: '2026-12-24T08:00:00.000Z',
    sections: [
      {
        id: 'sec_iframe_01',
        type: 'iframe',
        label: 'Iframe Full Page',
        hidden: false,
        content: {
          heading: 'Laporan Kas Keuangan RT 05',
          iframeUrl: '',
          iframeTitle: 'Dashboard Kas RT 05',
          iframeHeight: 'full',
          iframeCustomHeight: 760,
          iframeFullBleed: true,
          iframeAllowFullscreen: true,
        },
        style: {
          background: '#f5f3ec',
          backgroundDark: '#0f2137',
          textColor: '#0f2137',
          textColorDark: '#f5f3ec',
          paddingY: 'sm',
        },
      },
    ],
  },
];

export const DEFAULT_POSTS: BlogPost[] = [
  {
    id: 'post_001',
    title: 'Menyusun Struktur Landing Page yang Jelas dalam Lima Bagian',
    slug: 'struktur-landing-page-lima-bagian',
    excerpt:
      'Alur proposisi nilai, bukti nyata, hingga ajakan bertindak agar pengunjung memahami layanan Anda tanpa kebingungan.',
    content:
      'Sebuah landing page yang efektif jarang membutuhkan puluhan blok yang bersaing menarik perhatian. Mulai dengan proposisi nilai tunggal di bagian hero, lalu jelaskan cara kerja layanan secara ringkas menggunakan penomoran editorial yang mudah dipindai.\n\nSetelah klaim utama tersampaikan, tempatkan bukti nyata berupa studi kasus berangka atau testimoni yang dapat diatribusikan tepat di bawahnya. Jarak yang dekat antara klaim dan bukti membantu pembaca mengambil keputusan dengan tenang.\n\nTutup halaman dengan pertanyaan umum yang menjawab keraguan praktis serta formulir kontak minimalis yang langsung memberikan konfirmasi setelah dikirim.',
    category: 'Desain Web',
    featuredImage: SEED_MEDIA_URLS.fintechWeb,
    author: 'Nadia Pramudita',
    status: 'published',
    readTime: '4 menit baca',
    publishedAt: '2026-12-14T09:00:00.000Z',
    updatedAt: '2026-12-14T09:00:00.000Z',
  },
  {
    id: 'post_002',
    title: 'Panduan Tipografi dan Kontras untuk Tema Terang & Gelap',
    slug: 'panduan-tipografi-kontras-dual-theme',
    excerpt:
      'Cara menjaga keterbacaan teks saat pengguna beralih antara mode terang dan mode gelap di perangkat berbeda.',
    content:
      'Banyak website mengalami penurunan keterbacaan ketika mode gelap diaktifkan secara asal. Kunci utamanya adalah memisahkan permukaan latar belakang dengan perbedaan kecerahan yang lembut—hindari hitam pekat murni jika tidak dibutuhkan, dan gunakan kontras minimal 4.5:1 untuk teks isi.\n\nPada permukaan gelap, teks berwarna terang cenderung terlihat lebih tipis di layar. Sedikit penyesuaian berat huruf dan spasi antarbaris membuat paragraf panjang jauh lebih nyaman dibaca di malam hari.',
    category: 'UI/UX',
    featuredImage: SEED_MEDIA_URLS.brandIdentity,
    author: 'Raka Mahendra',
    status: 'published',
    readTime: '5 menit baca',
    publishedAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
  },
  {
    id: 'post_003',
    title: 'Checklist Teknis Sebelum Mempublikasikan Halaman Kampanye',
    slug: 'checklist-publikasi-halaman-kampanye',
    excerpt:
      'Lima pemeriksaan cepat terkait SEO Title, meta deskripsi, tautan tombol, dan tampilan mobile sebelum tayang.',
    content:
      'Sebelum menekan tombol Publish pada halaman baru, luangkan dua menit untuk memastikan judul SEO dan meta deskripsi mencerminkan tawaran utama halaman tersebut.\n\nPeriksa pula setiap tautan tombol agar mengarah ke slug halaman yang aktif, uji pengiriman formulir kontak, dan gunakan pratinjau ukuran Tablet serta Mobile di Visual Page Builder untuk memastikan tidak ada teks yang terpotong.',
    category: 'Strategi Konten',
    featuredImage: SEED_MEDIA_URLS.mobileProduct,
    author: 'Bima Santoso',
    status: 'published',
    readTime: '3 menit baca',
    publishedAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-02T09:00:00.000Z',
  },
];

export const DEFAULT_MEDIA: MediaItem[] = [
  {
    id: 'med_001',
    name: 'Ruang Kerja Studio Utama',
    filename: 'hero_studio_workspace_1798291937513.jpg',
    url: SEED_MEDIA_URLS.heroStudio,
    mimeType: 'image/jpeg',
    kind: 'image',
    size: 284120,
    category: 'Hero',
    uploadedBy: 'System',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'med_002',
    name: 'Antarmuka Web Finansial',
    filename: 'portfolio_fintech_web_1798291937640.jpg',
    url: SEED_MEDIA_URLS.fintechWeb,
    mimeType: 'image/jpeg',
    kind: 'image',
    size: 196400,
    category: 'Portofolio',
    uploadedBy: 'System',
    createdAt: '2026-12-02T08:00:00.000Z',
  },
  {
    id: 'med_003',
    name: 'Identitas Visual & Stationery',
    filename: 'portfolio_brand_identity_1798291937464.jpg',
    url: SEED_MEDIA_URLS.brandIdentity,
    mimeType: 'image/jpeg',
    kind: 'image',
    size: 215800,
    category: 'Portofolio',
    uploadedBy: 'System',
    createdAt: '2026-12-03T08:00:00.000Z',
  },
  {
    id: 'med_004',
    name: 'Produk Mobile Minimalis',
    filename: 'portfolio_mobile_product_1798291936529.jpg',
    url: SEED_MEDIA_URLS.mobileProduct,
    mimeType: 'image/jpeg',
    kind: 'image',
    size: 182300,
    category: 'Portofolio',
    uploadedBy: 'System',
    createdAt: '2026-12-04T08:00:00.000Z',
  },
  {
    id: 'med_005',
    name: 'Kolaborasi Tim Studio',
    filename: 'about_team_collaboration_1798291939903.jpg',
    url: SEED_MEDIA_URLS.teamCollab,
    mimeType: 'image/jpeg',
    kind: 'image',
    size: 264500,
    category: 'Tim',
    uploadedBy: 'System',
    createdAt: '2026-12-05T08:00:00.000Z',
  },
];

export const DEFAULT_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act_001',
    actor: 'System',
    role: 'super_admin',
    action: 'Membuat halaman default',
    target: 'Beranda (/)',
    category: 'page',
    timestamp: '2026-12-20T10:30:00.000Z',
  },
  {
    id: 'act_002',
    actor: 'System',
    role: 'super_admin',
    action: 'Menerbitkan artikel',
    target: 'Menyusun Struktur Landing Page yang Jelas dalam Lima Bagian',
    category: 'post',
    timestamp: '2026-12-14T09:00:00.000Z',
  },
  {
    id: 'act_003',
    actor: 'System',
    role: 'super_admin',
    action: 'Menyimpan draf halaman',
    target: 'Promo Akhir Tahun (/promo-akhir-tahun)',
    category: 'page',
    timestamp: '2026-12-22T09:45:00.000Z',
  },
];

export const DEFAULT_MESSAGES: ContactMessage[] = [
  {
    id: 'msg_001',
    name: 'Dimas Pratama',
    email: 'dimas@pramatakarya.co.id',
    subject: 'Redesign Landing Page Perusahaan',
    message: 'Halo tim Karsa, kami berencana memperbarui website perusahaan pada kuartal pertama tahun depan agar tim pemasaran bisa mengelola konten sendiri.',
    createdAt: '2026-12-23T07:15:00.000Z',
    read: false,
  },
];
