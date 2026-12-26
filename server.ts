import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import type {
  ActivityEntry,
  BlogPost,
  CmsPage,
  ContactMessage,
  MediaItem,
  MenuItem,
  PageSection,
  SafeUser,
  SiteSettings,
  UserRole,
} from './src/types/cms.ts';
import {
  DEFAULT_ACTIVITY,
  DEFAULT_MEDIA,
  DEFAULT_MENUS,
  DEFAULT_MESSAGES,
  DEFAULT_PAGES,
  DEFAULT_POSTS,
  DEFAULT_SETTINGS,
} from './src/lib/defaultData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DB_DIR = path.resolve(__dirname, 'database');
const BACKUPS_DIR = path.resolve(DB_DIR, 'backups');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'assets', 'uploads');

// Ensure directories exist
for (const dir of [DB_DIR, BACKUPS_DIR, UPLOADS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

interface StoredUser extends SafeUser {
  passwordHash: string;
  passwordSalt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  username: string;
  fullName: string;
  role: UserRole;
  expiresAt: number;
  viaCookie?: boolean;
}

interface AuthedRequest extends Request {
  sessionUser?: SessionRecord;
}

const SESSION_COOKIE_NAME = 'karsa_session';
const SESSION_TTL_SHORT = 1000 * 60 * 60 * 12; // 12h
const SESSION_TTL_LONG = 1000 * 60 * 60 * 24 * 14; // 14d
const sessions = new Map<string, SessionRecord>();

// Optional ephemeral secret if needed for future signing; never written to .env
const _sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
void _sessionSecret;

function dbFile(name: string): string {
  const resolved = path.resolve(DB_DIR, name);
  if (!resolved.startsWith(DB_DIR + path.sep)) {
    throw new Error('Invalid database path');
  }
  return resolved;
}

function readJson<T>(name: string, fallback: T): T {
  const filePath = dbFile(name);
  if (!fs.existsSync(filePath)) {
    writeJson(name, fallback);
    return structuredClone(fallback);
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return structuredClone(fallback);
  }
}

function writeJson<T>(name: string, data: T): void {
  const filePath = dbFile(name);
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

// Initialize JSON database files on first boot
function initDatabase(): void {
  if (!fs.existsSync(dbFile('settings.json'))) writeJson('settings.json', DEFAULT_SETTINGS);
  if (!fs.existsSync(dbFile('menus.json'))) writeJson('menus.json', DEFAULT_MENUS);
  if (!fs.existsSync(dbFile('pages.json'))) writeJson('pages.json', DEFAULT_PAGES);
  if (!fs.existsSync(dbFile('posts.json'))) writeJson('posts.json', DEFAULT_POSTS);
  if (!fs.existsSync(dbFile('media.json'))) writeJson('media.json', DEFAULT_MEDIA);
  if (!fs.existsSync(dbFile('activity.json'))) writeJson('activity.json', DEFAULT_ACTIVITY);
  if (!fs.existsSync(dbFile('messages.json'))) writeJson('messages.json', DEFAULT_MESSAGES);
  if (!fs.existsSync(dbFile('users.json'))) writeJson('users.json', [] as StoredUser[]);
}
initDatabase();

function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

function toSafeUser(user: StoredUser): SafeUser {
  const { passwordHash: _h, passwordSalt: _s, ...safe } = user;
  void _h;
  void _s;
  return safe;
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(5).toString('hex')}`;
}

function slugify(value: string, allowRoot = false): string {
  const trimmed = value.trim();
  if (allowRoot && (trimmed === '/' || trimmed === '')) return '/';
  const cleaned = trimmed
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9\-\/]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (!cleaned) return allowRoot ? '/' : `item-${Date.now()}`;
  return allowRoot ? `/${cleaned}` : cleaned;
}

function sanitizeHtmlServer(input: string): string {
  if (typeof input !== 'string') return '';
  let out = input;
  // Strip script, style, object, embed, applet, form action javascript
  out = out.replace(/<\s*(script|style|object|embed|applet|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  out = out.replace(/<\s*(script|style|object|embed|applet|meta|link|base|iframe)[^>]*\/?>/gi, '');
  // Strip inline event handlers (on*)
  out = out.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Neutralize javascript:, vbscript:, data: in href/src
  out = out.replace(/(href|src)\s*=\s*("|\')\s*(javascript|vbscript|data):[^"']*(\2)/gi, '$1=$2#$4');
  out = out.replace(/(href|src)\s*=\s*(javascript|vbscript|data):[^\s>]+/gi, '$1="#"');
  return out;
}

function sanitizeUrlServer(url: string | undefined): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./')) return trimmed;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return '#';
}

function sanitizeSections(sections: unknown): PageSection[] {
  if (!Array.isArray(sections)) return [];
  return sections.slice(0, 80).map((sec) => {
    const s = (sec && typeof sec === 'object' ? sec : {}) as PageSection;
    const content = s.content && typeof s.content === 'object' ? { ...s.content } : {};
    if (content.buttonUrl) content.buttonUrl = sanitizeUrlServer(content.buttonUrl);
    if (content.secondaryButtonUrl) content.secondaryButtonUrl = sanitizeUrlServer(content.secondaryButtonUrl);
    if (content.thirdButtonUrl) content.thirdButtonUrl = sanitizeUrlServer(content.thirdButtonUrl);
    if (content.iframeUrl) content.iframeUrl = sanitizeUrlServer(content.iframeUrl);
    if (content.image) content.image = sanitizeUrlServer(content.image);
    if (Array.isArray(content.blocks)) {
      content.blocks = content.blocks.slice(0, 60).map((blk) => {
        const props = blk.props && typeof blk.props === 'object' ? { ...blk.props } : {};
        if (props.url) props.url = sanitizeUrlServer(props.url);
        if (props.src) props.src = sanitizeUrlServer(props.src);
        if (typeof props.html === 'string') props.html = sanitizeHtmlServer(props.html);
        if (Array.isArray(props.images)) {
          props.images = props.images.map((im) => ({
            url: sanitizeUrlServer(im.url),
            alt: String(im.alt || ''),
          }));
        }
        return {
          id: String(blk.id || newId('blk')),
          type: blk.type,
          props,
        };
      });
    }
    return {
      id: String(s.id || newId('sec')),
      type: s.type || 'custom',
      label: String(s.label || 'Section'),
      hidden: Boolean(s.hidden),
      content,
      style: {
        background: String(s.style?.background || '#ffffff'),
        backgroundDark: String(s.style?.backgroundDark || '#020617'),
        textColor: String(s.style?.textColor || '#0f172a'),
        textColorDark: String(s.style?.textColorDark || '#f8fafc'),
        paddingY: s.style?.paddingY || 'md',
        layout: s.style?.layout || 'default',
      },
    };
  });
}

function logActivity(
  actor: string,
  role: string,
  action: string,
  target: string,
  category: ActivityEntry['category']
): void {
  const list = readJson<ActivityEntry[]>('activity.json', []);
  list.unshift({
    id: newId('act'),
    actor,
    role,
    action,
    target,
    category,
    timestamp: new Date().toISOString(),
  });
  writeJson('activity.json', list.slice(0, 120));
}

function isSameOriginForCookie(req: Request): boolean {
  const customHeader = req.get('x-requested-with');
  if (customHeader === 'KarsaCMS') return true;
  const origin = req.get('origin');
  if (!origin) return false;
  try {
    const parsedOrigin = new URL(origin);
    const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || req.get('host') || '';
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

function getSessionFromReq(req: Request): SessionRecord | null {
  let token: string | null = null;
  let viaCookie = false;

  const authHeader = req.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.cookies && typeof req.cookies[SESSION_COOKIE_NAME] === 'string') {
    token = req.cookies[SESSION_COOKIE_NAME];
    viaCookie = true;
  }

  if (!token) return null;
  const rec = sessions.get(token);
  if (!rec) return null;
  if (Date.now() > rec.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { ...rec, viaCookie };
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = getSessionFromReq(req);
  if (!session) {
    res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' });
    return;
  }
  // CSRF check for cookie-authenticated state-changing requests
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  if (session.viaCookie && isMutating && !isSameOriginForCookie(req)) {
    res.status(403).json({ error: 'Permintaan lintas sumber ditolak.' });
    return;
  }
  req.sessionUser = session;
  next();
}

function requireRole(allowed: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.sessionUser) {
      res.status(401).json({ error: 'Autentikasi diperlukan.' });
      return;
    }
    if (!allowed.includes(req.sessionUser.role)) {
      res.status(403).json({ error: 'Anda tidak memiliki izin untuk melakukan tindakan ini.' });
      return;
    }
    next();
  };
}

function createSession(res: Response, user: SafeUser, rememberMe: boolean): string {
  const token = crypto.randomBytes(32).toString('hex');
  const ttl = rememberMe ? SESSION_TTL_LONG : SESSION_TTL_SHORT;
  const record: SessionRecord = {
    token,
    userId: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    expiresAt: Date.now() + ttl,
  };
  sessions.set(token, record);
  if (rememberMe) {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      maxAge: ttl,
      path: '/',
    });
  }
  return token;
}

// Periodically purge expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of sessions.entries()) {
    if (now > v.expiresAt) sessions.delete(k);
  }
}, 1000 * 60 * 30).unref();

// Configure multer upload with strict allowlist & randomized filenames
const ALLOWED_MIME = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME.get(file.mimetype) || '.bin';
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP4, atau WebM.'));
    }
  },
});

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

// Security headers (never set X-Frame-Options because preview runs in an iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve uploaded media files safely (NEVER serve /database)
app.use('/assets/uploads', express.static(UPLOADS_DIR, { dotfiles: 'deny', fallthrough: true }));

// ========================
// PUBLIC API ROUTES
// ========================
app.get('/api/public/bootstrap', (_req, res) => {
  const settings = readJson<SiteSettings>('settings.json', DEFAULT_SETTINGS);
  const menus = readJson<MenuItem[]>('menus.json', DEFAULT_MENUS).sort((a, b) => a.order - b.order);
  const pages = readJson<CmsPage[]>('pages.json', DEFAULT_PAGES).filter((p) => p.status === 'published');
  const posts = readJson<BlogPost[]>('posts.json', DEFAULT_POSTS)
    .filter((p) => p.status === 'published')
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  res.json({ settings, menus, pages, posts });
});

app.get('/api/public/page', (req, res) => {
  const rawSlug = typeof req.query.slug === 'string' ? req.query.slug : '/';
  const targetSlug = slugify(rawSlug, true);
  const pages = readJson<CmsPage[]>('pages.json', DEFAULT_PAGES).filter((p) => p.status === 'published');
  const page =
    targetSlug === '/'
      ? pages.find((p) => p.isHomepage) || pages.find((p) => p.slug === '/') || pages[0]
      : pages.find((p) => p.slug === targetSlug);
  if (!page) {
    res.status(404).json({ error: 'Halaman tidak ditemukan.' });
    return;
  }
  res.json(page);
});

app.post('/api/public/contact', (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 120);
  const email = String(req.body?.email || '').trim().slice(0, 160);
  const subject = String(req.body?.subject || 'Pesan dari Website').trim().slice(0, 160);
  const message = String(req.body?.message || '').trim().slice(0, 3000);

  if (name.length < 2) {
    res.status(400).json({ error: 'Nama lengkap wajib diisi (minimal 2 karakter).' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Format alamat email tidak valid.' });
    return;
  }
  if (message.length < 10) {
    res.status(400).json({ error: 'Pesan terlalu singkat (minimal 10 karakter).' });
    return;
  }

  const messages = readJson<ContactMessage[]>('messages.json', []);
  const entry: ContactMessage = {
    id: newId('msg'),
    name,
    email,
    subject,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  };
  messages.unshift(entry);
  writeJson('messages.json', messages.slice(0, 500));
  logActivity(name, 'visitor', 'Mengirim pesan kontak', subject, 'contact');
  res.status(201).json({ ok: true, id: entry.id });
});

// ========================
// AUTH ROUTES
// ========================
app.get('/api/auth/status', (req, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  const hasEnvAdmin = Boolean(process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim());
  const needsSetup = users.length === 0 && !hasEnvAdmin;
  const session = getSessionFromReq(req);

  let currentUser: SafeUser | null = null;
  if (session) {
    if (session.userId === 'env_super_admin') {
      currentUser = {
        id: 'env_super_admin',
        username: session.username,
        fullName: 'Super Administrator',
        email: 'admin@local',
        role: 'super_admin',
        active: true,
        createdAt: new Date().toISOString(),
      };
    } else {
      const found = users.find((u) => u.id === session.userId && u.active);
      if (found) currentUser = toSafeUser(found);
    }
  }

  res.json({ needsSetup, hasEnvAdmin, authenticated: Boolean(currentUser), user: currentUser });
});

app.post('/api/auth/setup', (req, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  const hasEnvAdmin = Boolean(process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim());
  if (users.length > 0 || hasEnvAdmin) {
    res.status(409).json({ error: 'Pengaturan awal sudah selesai. Silakan login menggunakan akun yang tersedia.' });
    return;
  }

  const username = String(req.body?.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const fullName = String(req.body?.fullName || username || 'Super Admin').trim().slice(0, 80);
  const email = String(req.body?.email || `${username}@karsastudio.id`).trim().slice(0, 120);
  const password = String(req.body?.password || '');
  const rememberMe = Boolean(req.body?.rememberMe);

  if (username.length < 3) {
    res.status(400).json({ error: 'Username minimal 3 karakter (huruf, angka, titik, atau garis bawah).' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password minimal 8 karakter.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const now = new Date().toISOString();
  const newUser: StoredUser = {
    id: newId('usr'),
    username,
    fullName,
    email,
    role: 'super_admin',
    active: true,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    lastLoginAt: now,
  };
  writeJson('users.json', [newUser]);
  const safeUser = toSafeUser(newUser);
  const token = createSession(res, safeUser, rememberMe);
  logActivity(safeUser.username, safeUser.role, 'Membuat akun Super Admin awal', safeUser.username, 'auth');
  res.status(201).json({ token, user: safeUser });
});

app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const rememberMe = Boolean(req.body?.rememberMe);

  if (!username || !password) {
    res.status(400).json({ error: 'Username dan password wajib diisi.' });
    return;
  }

  // Check optional env var override for Super Admin
  const envPass = process.env.SUPER_ADMIN_PASSWORD?.trim();
  if (envPass && username === 'admin') {
    const a = Buffer.from(password);
    const b = Buffer.from(envPass);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      const safeUser: SafeUser = {
        id: 'env_super_admin',
        username: 'admin',
        fullName: 'Super Administrator',
        email: 'admin@karsastudio.id',
        role: 'super_admin',
        active: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      const token = createSession(res, safeUser, rememberMe);
      logActivity(safeUser.username, safeUser.role, 'Login ke dashboard admin', safeUser.username, 'auth');
      res.json({ token, user: safeUser });
      return;
    }
  }

  const users = readJson<StoredUser[]>('users.json', []);
  const found = users.find((u) => u.username.toLowerCase() === username);
  if (!found || !verifyPassword(password, found.passwordHash, found.passwordSalt)) {
    res.status(401).json({ error: 'Username atau password tidak sesuai.' });
    return;
  }
  if (!found.active) {
    res.status(403).json({ error: 'Akun ini sedang dinonaktifkan oleh Super Admin.' });
    return;
  }

  found.lastLoginAt = new Date().toISOString();
  writeJson('users.json', users);

  const safeUser = toSafeUser(found);
  const token = createSession(res, safeUser, rememberMe);
  logActivity(safeUser.username, safeUser.role, 'Login ke dashboard admin', safeUser.username, 'auth');
  res.json({ token, user: safeUser });
});

app.post('/api/auth/logout', (req, res) => {
  const session = getSessionFromReq(req);
  if (session) {
    sessions.delete(session.token);
    logActivity(session.username, session.role, 'Logout dari dashboard admin', session.username, 'auth');
  }
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
  res.json({ ok: true });
});

// ========================
// ADMIN DASHBOARD
// ========================
app.get('/api/admin/dashboard', requireAuth, (_req: AuthedRequest, res) => {
  const pages = readJson<CmsPage[]>('pages.json', []);
  const posts = readJson<BlogPost[]>('posts.json', []);
  const users = readJson<StoredUser[]>('users.json', []);
  const media = readJson<MediaItem[]>('media.json', []);
  const activity = readJson<ActivityEntry[]>('activity.json', []);
  const messages = readJson<ContactMessage[]>('messages.json', []);

  // Build simple weekly activity breakdown from real timestamps
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const weeklySeries: Array<{ label: string; pages: number; posts: number; media: number }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    weeklySeries.push({
      label: dayNames[d.getDay()],
      pages: pages.filter((p) => (p.updatedAt || '').slice(0, 10) === key).length,
      posts: posts.filter((p) => (p.updatedAt || '').slice(0, 10) === key).length,
      media: media.filter((m) => (m.createdAt || '').slice(0, 10) === key).length,
    });
  }

  res.json({
    totalPages: pages.length,
    publishedPages: pages.filter((p) => p.status === 'published').length,
    draftPages: pages.filter((p) => p.status === 'draft').length,
    totalPosts: posts.length,
    publishedPosts: posts.filter((p) => p.status === 'published').length,
    totalUsers: Math.max(users.length, process.env.SUPER_ADMIN_PASSWORD ? 1 : 0),
    totalMedia: media.length,
    totalMessages: messages.length,
    unreadMessages: messages.filter((m) => !m.read).length,
    recentActivity: activity.slice(0, 12),
    weeklySeries,
  });
});

// ========================
// ADMIN CONTACT MESSAGES
// ========================
app.get('/api/admin/messages', requireAuth, requireRole(['super_admin', 'admin']), (_req, res) => {
  res.json(readJson<ContactMessage[]>('messages.json', []));
});

app.patch('/api/admin/messages/:id', requireAuth, requireRole(['super_admin', 'admin']), (req, res) => {
  const messages = readJson<ContactMessage[]>('messages.json', []);
  const item = messages.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Pesan tidak ditemukan.' });
    return;
  }
  item.read = Boolean(req.body?.read);
  writeJson('messages.json', messages);
  res.json(item);
});

app.delete('/api/admin/messages/:id', requireAuth, requireRole(['super_admin', 'admin']), (req, res) => {
  const messages = readJson<ContactMessage[]>('messages.json', []);
  const next = messages.filter((m) => m.id !== req.params.id);
  writeJson('messages.json', next);
  res.json({ ok: true });
});

// ========================
// ADMIN PAGES CRUD
// ========================
app.get('/api/admin/pages', requireAuth, (_req, res) => {
  res.json(readJson<CmsPage[]>('pages.json', []));
});

app.post('/api/admin/pages', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  const pages = readJson<CmsPage[]>('pages.json', []);
  const title = String(req.body?.title || '').trim().slice(0, 120);
  if (!title) {
    res.status(400).json({ error: 'Judul halaman wajib diisi.' });
    return;
  }
  const rawSlug = String(req.body?.slug || title);
  let slug = slugify(rawSlug, true);
  if (pages.some((p) => p.slug === slug)) {
    slug = `${slug === '/' ? '/halaman' : slug}-${Math.floor(10 + Math.random() * 89)}`;
  }

  const now = new Date().toISOString();
  const isHomepage = Boolean(req.body?.isHomepage);
  if (isHomepage) {
    for (const p of pages) p.isHomepage = false;
  }

  const newPage: CmsPage = {
    id: newId('page'),
    title,
    slug,
    status: req.body?.status === 'published' ? 'published' : 'draft',
    isHomepage,
    seo: {
      title: String(req.body?.seo?.title || title).slice(0, 120),
      description: String(req.body?.seo?.description || '').slice(0, 300),
      featuredImage: sanitizeUrlServer(req.body?.seo?.featuredImage),
    },
    sections: Array.isArray(req.body?.sections) ? sanitizeSections(req.body.sections) : [],
    createdAt: now,
    updatedAt: now,
  };

  pages.unshift(newPage);
  writeJson('pages.json', pages);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Membuat halaman baru', `${newPage.title} (${newPage.slug})`, 'page');
  res.status(201).json(newPage);
});

app.put('/api/admin/pages/:id', requireAuth, requireRole(['super_admin', 'admin', 'editor']), (req: AuthedRequest, res) => {
  const pages = readJson<CmsPage[]>('pages.json', []);
  const idx = pages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Halaman tidak ditemukan.' });
    return;
  }

  const current = pages[idx];
  const nextTitle = req.body?.title !== undefined ? String(req.body.title).trim().slice(0, 120) : current.title;
  if (!nextTitle) {
    res.status(400).json({ error: 'Judul halaman tidak boleh kosong.' });
    return;
  }

  let nextSlug = current.slug;
  if (req.body?.slug !== undefined) {
    nextSlug = slugify(String(req.body.slug), true);
    if (pages.some((p) => p.id !== current.id && p.slug === nextSlug)) {
      res.status(409).json({ error: `URL slug "${nextSlug}" sudah digunakan halaman lain.` });
      return;
    }
  }

  const isHomepage = req.body?.isHomepage !== undefined ? Boolean(req.body.isHomepage) : current.isHomepage;
  if (isHomepage) {
    for (const p of pages) {
      if (p.id !== current.id) p.isHomepage = false;
    }
  }

  const updated: CmsPage = {
    ...current,
    title: nextTitle,
    slug: nextSlug,
    status: req.body?.status === 'published' || req.body?.status === 'draft' ? req.body.status : current.status,
    isHomepage,
    seo: req.body?.seo
      ? {
          title: String(req.body.seo.title ?? current.seo.title).slice(0, 120),
          description: String(req.body.seo.description ?? current.seo.description).slice(0, 300),
          featuredImage: sanitizeUrlServer(req.body.seo.featuredImage ?? current.seo.featuredImage),
        }
      : current.seo,
    sections: req.body?.sections !== undefined ? sanitizeSections(req.body.sections) : current.sections,
    updatedAt: new Date().toISOString(),
  };

  pages[idx] = updated;
  writeJson('pages.json', pages);
  logActivity(
    req.sessionUser!.username,
    req.sessionUser!.role,
    updated.status === 'published' ? 'Memperbarui & menerbitkan halaman' : 'Menyimpan perubahan halaman',
    `${updated.title} (${updated.slug})`,
    'page'
  );
  res.json(updated);
});

app.post('/api/admin/pages/:id/duplicate', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  const pages = readJson<CmsPage[]>('pages.json', []);
  const src = pages.find((p) => p.id === req.params.id);
  if (!src) {
    res.status(404).json({ error: 'Halaman tidak ditemukan.' });
    return;
  }
  const now = new Date().toISOString();
  const baseSlug = src.slug === '/' ? '/beranda' : src.slug;
  let newSlug = `${baseSlug}-salinan`;
  let counter = 2;
  while (pages.some((p) => p.slug === newSlug)) {
    newSlug = `${baseSlug}-salinan-${counter++}`;
  }
  const clonedSections = structuredClone(src.sections).map((s) => ({ ...s, id: newId('sec') }));
  const dup: CmsPage = {
    ...structuredClone(src),
    id: newId('page'),
    title: `${src.title} (Salinan)`,
    slug: newSlug,
    status: 'draft',
    isHomepage: false,
    sections: clonedSections,
    createdAt: now,
    updatedAt: now,
  };
  pages.unshift(dup);
  writeJson('pages.json', pages);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menggandakan halaman', dup.title, 'page');
  res.status(201).json(dup);
});

app.delete('/api/admin/pages/:id', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  const pages = readJson<CmsPage[]>('pages.json', []);
  const target = pages.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Halaman tidak ditemukan.' });
    return;
  }
  if (pages.length <= 1) {
    res.status(400).json({ error: 'Tidak dapat menghapus satu-satunya halaman yang tersisa.' });
    return;
  }
  const next = pages.filter((p) => p.id !== req.params.id);
  if (target.isHomepage && next.length > 0) {
    next[0].isHomepage = true;
  }
  writeJson('pages.json', next);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menghapus halaman', `${target.title} (${target.slug})`, 'page');
  res.json({ ok: true });
});

// ========================
// ADMIN BLOG POSTS CRUD
// ========================
app.get('/api/admin/posts', requireAuth, (_req, res) => {
  res.json(readJson<BlogPost[]>('posts.json', []));
});

app.post('/api/admin/posts', requireAuth, requireRole(['super_admin', 'admin', 'editor']), (req: AuthedRequest, res) => {
  const posts = readJson<BlogPost[]>('posts.json', []);
  const title = String(req.body?.title || '').trim().slice(0, 160);
  if (!title) {
    res.status(400).json({ error: 'Judul artikel wajib diisi.' });
    return;
  }
  let slug = slugify(String(req.body?.slug || title), false);
  if (posts.some((p) => p.slug === slug)) {
    slug = `${slug}-${Math.floor(10 + Math.random() * 89)}`;
  }
  const content = String(req.body?.content || '');
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const now = new Date().toISOString();
  const post: BlogPost = {
    id: newId('post'),
    title,
    slug,
    excerpt: String(req.body?.excerpt || content.slice(0, 140)).trim().slice(0, 320),
    content: sanitizeHtmlServer(content),
    category: String(req.body?.category || 'Umum').trim().slice(0, 50),
    featuredImage: sanitizeUrlServer(req.body?.featuredImage),
    author: String(req.body?.author || req.sessionUser!.fullName).slice(0, 80),
    status: req.body?.status === 'published' ? 'published' : 'draft',
    readTime: `${Math.max(1, Math.ceil(words / 200))} menit baca`,
    publishedAt: String(req.body?.publishedAt || now),
    updatedAt: now,
  };
  posts.unshift(post);
  writeJson('posts.json', posts);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Membuat artikel baru', post.title, 'post');
  res.status(201).json(post);
});

app.put('/api/admin/posts/:id', requireAuth, requireRole(['super_admin', 'admin', 'editor']), (req: AuthedRequest, res) => {
  const posts = readJson<BlogPost[]>('posts.json', []);
  const idx = posts.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    return;
  }
  const cur = posts[idx];
  const title = req.body?.title !== undefined ? String(req.body.title).trim().slice(0, 160) : cur.title;
  if (!title) {
    res.status(400).json({ error: 'Judul artikel tidak boleh kosong.' });
    return;
  }
  let slug = cur.slug;
  if (req.body?.slug !== undefined) {
    slug = slugify(String(req.body.slug), false);
    if (posts.some((p) => p.id !== cur.id && p.slug === slug)) {
      res.status(409).json({ error: `Slug "${slug}" sudah digunakan.` });
      return;
    }
  }
  const content = req.body?.content !== undefined ? sanitizeHtmlServer(String(req.body.content)) : cur.content;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const updated: BlogPost = {
    ...cur,
    title,
    slug,
    excerpt: req.body?.excerpt !== undefined ? String(req.body.excerpt).trim().slice(0, 320) : cur.excerpt,
    content,
    category: req.body?.category !== undefined ? String(req.body.category).trim().slice(0, 50) : cur.category,
    featuredImage: req.body?.featuredImage !== undefined ? sanitizeUrlServer(req.body.featuredImage) : cur.featuredImage,
    author: req.body?.author !== undefined ? String(req.body.author).trim().slice(0, 80) : cur.author,
    status: req.body?.status === 'published' || req.body?.status === 'draft' ? req.body.status : cur.status,
    readTime: `${Math.max(1, Math.ceil(words / 200))} menit baca`,
    updatedAt: new Date().toISOString(),
  };
  posts[idx] = updated;
  writeJson('posts.json', posts);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memperbarui artikel', updated.title, 'post');
  res.json(updated);
});

app.delete('/api/admin/posts/:id', requireAuth, requireRole(['super_admin', 'admin', 'editor']), (req: AuthedRequest, res) => {
  const posts = readJson<BlogPost[]>('posts.json', []);
  const target = posts.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Artikel tidak ditemukan.' });
    return;
  }
  writeJson('posts.json', posts.filter((p) => p.id !== req.params.id));
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menghapus artikel', target.title, 'post');
  res.json({ ok: true });
});

// ========================
// ADMIN MEDIA LIBRARY
// ========================
app.get('/api/admin/media', requireAuth, (_req, res) => {
  res.json(readJson<MediaItem[]>('media.json', []));
});

app.post(
  '/api/admin/media/upload',
  requireAuth,
  requireRole(['super_admin', 'admin', 'editor']),
  (req: AuthedRequest, res: Response) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah file.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Tidak ada file yang dipilih.' });
        return;
      }
      const media = readJson<MediaItem[]>('media.json', []);
      const category = String(req.body?.category || 'Umum').trim().slice(0, 40) || 'Umum';
      const baseName = path.basename(req.file.originalname, path.extname(req.file.originalname)).slice(0, 80);
      const customName = String(req.body?.name || baseName).trim().slice(0, 80) || baseName;
      const item: MediaItem = {
        id: newId('med'),
        name: customName,
        filename: req.file.filename,
        url: `/assets/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        kind: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
        size: req.file.size,
        category,
        uploadedBy: req.sessionUser!.username,
        createdAt: new Date().toISOString(),
      };
      media.unshift(item);
      writeJson('media.json', media);
      logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Mengunggah media', item.name, 'media');
      res.status(201).json(item);
    });
  }
);

app.put('/api/admin/media/:id', requireAuth, requireRole(['super_admin', 'admin', 'editor']), (req: AuthedRequest, res) => {
  const media = readJson<MediaItem[]>('media.json', []);
  const item = media.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Media tidak ditemukan.' });
    return;
  }
  if (req.body?.name !== undefined) {
    const clean = String(req.body.name).trim().slice(0, 80);
    if (clean) item.name = clean;
  }
  if (req.body?.category !== undefined) {
    item.category = String(req.body.category).trim().slice(0, 40) || 'Umum';
  }
  writeJson('media.json', media);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memperbarui metadata media', item.name, 'media');
  res.json(item);
});

app.delete('/api/admin/media/:id', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  const media = readJson<MediaItem[]>('media.json', []);
  const item = media.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Media tidak ditemukan.' });
    return;
  }
  // Safely delete only files residing inside UPLOADS_DIR
  if (item.url.startsWith('/assets/uploads/')) {
    const candidate = path.resolve(UPLOADS_DIR, path.basename(item.filename));
    if (candidate.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch {
        // Ignore fs unlink race
      }
    }
  }
  writeJson('media.json', media.filter((m) => m.id !== req.params.id));
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menghapus media', item.name, 'media');
  res.json({ ok: true });
});

// ========================
// ADMIN MENUS
// ========================
app.get('/api/admin/menus', requireAuth, (_req, res) => {
  res.json(readJson<MenuItem[]>('menus.json', []).sort((a, b) => a.order - b.order));
});

app.put('/api/admin/menus', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  if (!Array.isArray(req.body?.menus)) {
    res.status(400).json({ error: 'Format menu tidak valid.' });
    return;
  }
  const cleanMenus: MenuItem[] = req.body.menus.slice(0, 30).map((m: MenuItem, idx: number) => ({
    id: String(m.id || newId('menu')),
    label: String(m.label || 'Menu').trim().slice(0, 40),
    url: sanitizeUrlServer(m.url) || '/',
    location: m.location === 'header' || m.location === 'footer' || m.location === 'both' ? m.location : 'both',
    openInNewTab: Boolean(m.openInNewTab),
    order: idx,
  }));
  writeJson('menus.json', cleanMenus);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memperbarui navigasi menu', `${cleanMenus.length} item`, 'menu');
  res.json(cleanMenus);
});

// ========================
// ADMIN SETTINGS
// ========================
app.get('/api/admin/settings', requireAuth, (_req, res) => {
  res.json(readJson<SiteSettings>('settings.json', DEFAULT_SETTINGS));
});

app.put('/api/admin/settings', requireAuth, requireRole(['super_admin', 'admin']), (req: AuthedRequest, res) => {
  const cur = readJson<SiteSettings>('settings.json', DEFAULT_SETTINGS);
  const b = req.body || {};
  const next: SiteSettings = {
    siteName: String(b.siteName ?? cur.siteName).trim().slice(0, 80) || cur.siteName,
    tagline: String(b.tagline ?? cur.tagline).trim().slice(0, 180),
    description: String(b.description ?? cur.description).trim().slice(0, 400),
    logoUrl: b.logoUrl !== undefined ? sanitizeUrlServer(b.logoUrl) : cur.logoUrl,
    faviconUrl: b.faviconUrl !== undefined ? sanitizeUrlServer(b.faviconUrl) : cur.faviconUrl,
    primaryColor: /^#[0-9a-fA-F]{6}$/.test(b.primaryColor || '') ? b.primaryColor : cur.primaryColor,
    secondaryColor: /^#[0-9a-fA-F]{6}$/.test(b.secondaryColor || '') ? b.secondaryColor : cur.secondaryColor,
    fontFamily: ['Plus Jakarta Sans', 'Manrope', 'DM Sans', 'Outfit'].includes(b.fontFamily)
      ? b.fontFamily
      : cur.fontFamily,
    containerWidth: ['max-w-6xl', 'max-w-7xl', 'max-w-[1440px]'].includes(b.containerWidth)
      ? b.containerWidth
      : cur.containerWidth,
    headerStyle: ['clean', 'bordered', 'glass'].includes(b.headerStyle) ? b.headerStyle : cur.headerStyle,
    headerCtaText: String(b.headerCtaText ?? cur.headerCtaText).trim().slice(0, 32),
    headerCtaUrl: b.headerCtaUrl !== undefined ? sanitizeUrlServer(b.headerCtaUrl) : cur.headerCtaUrl,
    footerText: String(b.footerText ?? cur.footerText).trim().slice(0, 160),
    footerTagline: String(b.footerTagline ?? cur.footerTagline).trim().slice(0, 240),
    defaultTheme: b.defaultTheme === 'dark' ? 'dark' : 'light',
    contact: {
      email: String(b.contact?.email ?? cur.contact.email).trim().slice(0, 120),
      phone: String(b.contact?.phone ?? cur.contact.phone).trim().slice(0, 40),
      address: String(b.contact?.address ?? cur.contact.address).trim().slice(0, 200),
      hours: String(b.contact?.hours ?? cur.contact.hours).trim().slice(0, 80),
    },
    social: {
      instagram: sanitizeUrlServer(b.social?.instagram ?? cur.social.instagram),
      linkedin: sanitizeUrlServer(b.social?.linkedin ?? cur.social.linkedin),
      twitter: sanitizeUrlServer(b.social?.twitter ?? cur.social.twitter),
      youtube: sanitizeUrlServer(b.social?.youtube ?? cur.social.youtube),
    },
    seo: {
      metaTitle: String(b.seo?.metaTitle ?? cur.seo.metaTitle).trim().slice(0, 120),
      metaDescription: String(b.seo?.metaDescription ?? cur.seo.metaDescription).trim().slice(0, 300),
      ogImage: sanitizeUrlServer(b.seo?.ogImage ?? cur.seo.ogImage),
    },
  };
  writeJson('settings.json', next);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memperbarui pengaturan website', next.siteName, 'settings');
  res.json(next);
});

// ========================
// ADMIN USERS (SUPER ADMIN ONLY)
// ========================
app.get('/api/admin/users', requireAuth, requireRole(['super_admin']), (_req, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  res.json(users.map(toSafeUser));
});

app.post('/api/admin/users', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  const username = String(req.body?.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const fullName = String(req.body?.fullName || username).trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().slice(0, 120);
  const password = String(req.body?.password || '');
  const role: UserRole =
    req.body?.role === 'super_admin' || req.body?.role === 'admin' || req.body?.role === 'editor'
      ? req.body.role
      : 'editor';

  if (username.length < 3) {
    res.status(400).json({ error: 'Username minimal 3 karakter.' });
    return;
  }
  if (users.some((u) => u.username.toLowerCase() === username)) {
    res.status(409).json({ error: 'Username sudah terdaftar.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password minimal 8 karakter.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const created: StoredUser = {
    id: newId('usr'),
    username,
    fullName,
    email,
    role,
    active: req.body?.active !== false,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };
  users.push(created);
  writeJson('users.json', users);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menambahkan pengguna baru', `${created.username} (${created.role})`, 'user');
  res.status(201).json(toSafeUser(created));
});

app.put('/api/admin/users/:id', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  const target = users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    return;
  }

  if (req.body?.username !== undefined) {
    const clean = String(req.body.username).trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (clean.length < 3) {
      res.status(400).json({ error: 'Username minimal 3 karakter.' });
      return;
    }
    if (users.some((u) => u.id !== target.id && u.username.toLowerCase() === clean)) {
      res.status(409).json({ error: 'Username sudah digunakan.' });
      return;
    }
    target.username = clean;
  }
  if (req.body?.fullName !== undefined) target.fullName = String(req.body.fullName).trim().slice(0, 80);
  if (req.body?.email !== undefined) target.email = String(req.body.email).trim().slice(0, 120);
  if (req.body?.role === 'super_admin' || req.body?.role === 'admin' || req.body?.role === 'editor') {
    target.role = req.body.role;
  }
  if (req.body?.active !== undefined) {
    if (target.id === req.sessionUser!.userId && req.body.active === false) {
      res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' });
      return;
    }
    target.active = Boolean(req.body.active);
  }
  if (typeof req.body?.password === 'string' && req.body.password.length > 0) {
    if (req.body.password.length < 8) {
      res.status(400).json({ error: 'Password baru minimal 8 karakter.' });
      return;
    }
    const { hash, salt } = hashPassword(req.body.password);
    target.passwordHash = hash;
    target.passwordSalt = salt;
  }

  writeJson('users.json', users);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memperbarui pengguna', target.username, 'user');
  res.json(toSafeUser(target));
});

app.delete('/api/admin/users/:id', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const users = readJson<StoredUser[]>('users.json', []);
  const target = users.find((u) => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    return;
  }
  if (target.id === req.sessionUser!.userId) {
    res.status(400).json({ error: 'Anda tidak dapat menghapus akun yang sedang digunakan.' });
    return;
  }
  const superAdmins = users.filter((u) => u.role === 'super_admin');
  if (target.role === 'super_admin' && superAdmins.length <= 1) {
    res.status(400).json({ error: 'Minimal harus ada satu Super Admin aktif.' });
    return;
  }
  writeJson('users.json', users.filter((u) => u.id !== target.id));
  for (const [k, s] of sessions.entries()) {
    if (s.userId === target.id) sessions.delete(k);
  }
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Menghapus pengguna', target.username, 'user');
  res.json({ ok: true });
});

// ========================
// BACKUP & RESTORE (SUPER ADMIN ONLY)
// ========================
function createServerSnapshot(label: string): string {
  const safeLabel = label.replace(/[^a-z0-9-_]/gi, '-').slice(0, 32);
  const filename = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}-${safeLabel}.json`;
  const target = path.resolve(BACKUPS_DIR, filename);
  if (!target.startsWith(BACKUPS_DIR + path.sep)) throw new Error('Invalid backup path');
  const payload = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    pages: readJson('pages.json', []),
    settings: readJson('settings.json', DEFAULT_SETTINGS),
    menus: readJson('menus.json', []),
    posts: readJson('posts.json', []),
    media: readJson('media.json', []),
    activity: readJson('activity.json', []),
  };
  fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf-8');
  return filename;
}

app.get('/api/admin/backup/export', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const payload = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    pages: readJson('pages.json', []),
    settings: readJson('settings.json', DEFAULT_SETTINGS),
    menus: readJson('menus.json', []),
    posts: readJson('posts.json', []),
    media: readJson('media.json', []),
    activity: readJson('activity.json', []),
  };
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Mengekspor backup JSON', 'database-backup.json', 'backup');
  res.setHeader('Content-Disposition', `attachment; filename="karsa-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(payload, null, 2));
});

app.get('/api/admin/backup/snapshots', requireAuth, requireRole(['super_admin']), (_req, res) => {
  const files = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((filename) => {
      const stat = fs.statSync(path.resolve(BACKUPS_DIR, filename));
      return { filename, size: stat.size, createdAt: stat.mtime.toISOString() };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(files);
});

app.post('/api/admin/backup/snapshot', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const label = String(req.body?.label || 'manual');
  const filename = createServerSnapshot(label);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Membuat snapshot backup', filename, 'backup');
  res.status(201).json({ filename });
});

function validateAndRestorePayload(data: Record<string, unknown>): void {
  if (!Array.isArray(data.pages) || !data.settings || typeof data.settings !== 'object' || !Array.isArray(data.menus)) {
    throw new Error('Struktur JSON backup tidak valid. Pastikan memuat pages, settings, dan menus.');
  }
  const cleanPages = (data.pages as CmsPage[]).map((p) => ({
    ...p,
    sections: sanitizeSections(p.sections),
  }));
  writeJson('pages.json', cleanPages);
  writeJson('settings.json', { ...DEFAULT_SETTINGS, ...(data.settings as Partial<SiteSettings>) });
  writeJson('menus.json', data.menus);
  if (Array.isArray(data.posts)) writeJson('posts.json', data.posts);
  if (Array.isArray(data.media)) writeJson('media.json', data.media);
  if (Array.isArray(data.activity)) writeJson('activity.json', data.activity);
}

app.post('/api/admin/backup/import', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  try {
    createServerSnapshot('auto-pre-restore');
    validateAndRestorePayload((req.body || {}) as Record<string, unknown>);
    logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memulihkan database dari file JSON', 'Import JSON', 'backup');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memulihkan database.' });
  }
});

app.post('/api/admin/backup/restore/:filename', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  const filePath = path.resolve(BACKUPS_DIR, safeName);
  if (!filePath.startsWith(BACKUPS_DIR + path.sep) || !safeName.endsWith('.json') || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'File snapshot tidak ditemukan.' });
    return;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, unknown>;
    createServerSnapshot('auto-pre-snapshot');
    validateAndRestorePayload(raw);
    logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Memulihkan snapshot backup', safeName, 'backup');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Snapshot tidak valid.' });
  }
});

app.post('/api/admin/backup/reset', requireAuth, requireRole(['super_admin']), (req: AuthedRequest, res) => {
  createServerSnapshot('auto-pre-reset');
  writeJson('settings.json', DEFAULT_SETTINGS);
  writeJson('menus.json', DEFAULT_MENUS);
  writeJson('pages.json', DEFAULT_PAGES);
  writeJson('posts.json', DEFAULT_POSTS);
  writeJson('media.json', DEFAULT_MEDIA);
  writeJson('messages.json', DEFAULT_MESSAGES);
  logActivity(req.sessionUser!.username, req.sessionUser!.role, 'Mengembalikan konten ke default', 'Factory reset konten', 'backup');
  res.json({ ok: true });
});

// ========================
// VITE / STATIC SERVING
// ========================
async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Karsa CMS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
