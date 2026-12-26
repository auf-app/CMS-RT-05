export type UserRole = 'super_admin' | 'admin' | 'editor';

export interface SafeUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface PageSeo {
  title: string;
  description: string;
  featuredImage?: string;
}

export type BlockType =
  | 'heading'
  | 'text'
  | 'image'
  | 'button'
  | 'video'
  | 'banner'
  | 'card'
  | 'gallery'
  | 'testimonial'
  | 'divider'
  | 'spacer'
  | 'icon'
  | 'contact-form'
  | 'custom-html'
  | 'iframe';

export interface PageBlock {
  id: string;
  type: BlockType;
  props: {
    text?: string;
    heading?: string;
    subheading?: string;
    level?: 'h1' | 'h2' | 'h3';
    align?: 'left' | 'center' | 'right';
    src?: string;
    alt?: string;
    caption?: string;
    url?: string;
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    iconName?: string;
    height?: number;
    author?: string;
    role?: string;
    images?: Array<{ url: string; alt: string }>;
    html?: string;
    background?: string;
    textColor?: string;
    width?: 'full' | 'contained';
    iframeTitle?: string;
    iframeHeight?: string;
    iframeFullBleed?: boolean;
  };
}

export type SectionType =
  | 'hero'
  | 'slider'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'testimonials'
  | 'blog'
  | 'faq'
  | 'contact'
  | 'custom'
  | 'iframe';

export interface SectionStyle {
  background: string;
  backgroundDark?: string;
  textColor: string;
  textColorDark?: string;
  paddingY?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'default' | 'split' | 'centered' | 'grid';
}

export interface SectionContent {
  kicker?: string;
  heading?: string;
  headingAccent?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  thirdButtonText?: string;
  thirdButtonUrl?: string;
  cardKicker?: string;
  cardTitle?: string;
  cardFooter?: string;
  bottomLeftLabel?: string;
  bottomRightLabel?: string;
  iframeUrl?: string;
  iframeTitle?: string;
  iframeHeight?: 'full' | '75vh' | '600px' | '480px' | 'custom';
  iframeCustomHeight?: number;
  iframeFullBleed?: boolean;
  iframeAllowFullscreen?: boolean;
  image?: string;
  imageAlt?: string;
  stats?: Array<{ label: string; value: string }>;
  slides?: Array<{
    title: string;
    subtitle: string;
    image: string;
    buttonText: string;
    buttonUrl: string;
  }>;
  items?: Array<{
    id: string;
    title?: string;
    description?: string;
    category?: string;
    image?: string;
    metric?: string;
    author?: string;
    role?: string;
    company?: string;
    question?: string;
    answer?: string;
    icon?: string;
    link?: string;
  }>;
  email?: string;
  phone?: string;
  address?: string;
  submitLabel?: string;
  blocks?: PageBlock[];
}

export interface PageSection {
  id: string;
  type: SectionType;
  label: string;
  hidden?: boolean;
  content: SectionContent;
  style: SectionStyle;
}

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'published';
  isHomepage?: boolean;
  seo: PageSeo;
  sections: PageSection[];
  updatedAt: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  featuredImage: string;
  author: string;
  status: 'draft' | 'published';
  readTime: string;
  publishedAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  filename: string;
  url: string;
  mimeType: string;
  kind: 'image' | 'video';
  size: number;
  category: string;
  uploadedBy: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  location: 'header' | 'footer' | 'both';
  openInNewTab?: boolean;
  order: number;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: 'Plus Jakarta Sans' | 'Manrope' | 'DM Sans' | 'Outfit';
  containerWidth: 'max-w-6xl' | 'max-w-7xl' | 'max-w-[1440px]';
  headerStyle: 'clean' | 'bordered' | 'glass';
  headerCtaText: string;
  headerCtaUrl: string;
  footerText: string;
  footerTagline: string;
  defaultTheme: 'light' | 'dark';
  contact: {
    email: string;
    phone: string;
    address: string;
    hours: string;
  };
  social: {
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage: string;
  };
}

export interface ActivityEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  category: 'page' | 'post' | 'media' | 'menu' | 'user' | 'settings' | 'backup' | 'auth' | 'contact';
  timestamp: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface DatabaseBackupPayload {
  exportedAt: string;
  version: string;
  pages: CmsPage[];
  settings: SiteSettings;
  menus: MenuItem[];
  posts: BlogPost[];
  media: MediaItem[];
  activity: ActivityEntry[];
}

export interface AdminDashboardStats {
  totalPages: number;
  publishedPages: number;
  draftPages: number;
  totalPosts: number;
  publishedPosts: number;
  totalUsers: number;
  totalMedia: number;
  totalMessages: number;
  unreadMessages: number;
  recentActivity: ActivityEntry[];
  weeklySeries: Array<{ label: string; pages: number; posts: number; media: number }>;
}

export interface PublicSiteBootstrap {
  settings: SiteSettings;
  menus: MenuItem[];
  pages: CmsPage[];
  posts: BlogPost[];
}
