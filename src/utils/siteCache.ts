import type {
  ArticleItem,
  CareGuideItem,
  FaqItem,
  GalleryItem,
  MilestoneItem,
  PostItem,
  SiteProfile,
  SiteSettingsDoc,
  StudyResourceItem,
  VideoItem,
} from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';

export interface CachedSiteSnapshot {
  version: 1;
  savedAt: number;
  profile: SiteProfile | null;
  siteTexts: SiteTextsDoc | null;
  siteSettings: SiteSettingsDoc | null;
  posts: PostItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  articles: ArticleItem[];
  milestones: MilestoneItem[];
  faqs: FaqItem[];
  guides: CareGuideItem[];
  resources: StudyResourceItem[];
}

const CACHE_KEY = 'fs_portfolio_live_cache_v1';
const MAX_DATA_URL_LEN = 25000;

function stripLargeDataUrl(url: string | undefined): string {
  const raw = typeof url === 'string' ? url : '';
  if (raw.startsWith('data:') && raw.length > MAX_DATA_URL_LEN) {
    return '';
  }
  return raw;
}

function sanitizeForCache(snapshot: Omit<CachedSiteSnapshot, 'version' | 'savedAt'>): CachedSiteSnapshot {
  return {
    version: 1,
    savedAt: Date.now(),
    profile: snapshot.profile
      ? {
          ...snapshot.profile,
          avatarUrl: stripLargeDataUrl(snapshot.profile.avatarUrl),
        }
      : null,
    siteTexts: snapshot.siteTexts,
    siteSettings: snapshot.siteSettings,
    posts: snapshot.posts.map((p) => ({
      ...p,
      imageUrl: p.imageUrl ? stripLargeDataUrl(p.imageUrl) : p.imageUrl,
    })),
    gallery: snapshot.gallery.map((g) => ({
      ...g,
      imageUrl: stripLargeDataUrl(g.imageUrl),
    })),
    videos: snapshot.videos.map((v) => ({
      ...v,
      thumbnailUrl: v.thumbnailUrl ? stripLargeDataUrl(v.thumbnailUrl) : v.thumbnailUrl,
    })),
    articles: snapshot.articles.map((a) => ({
      ...a,
      coverUrl: a.coverUrl ? stripLargeDataUrl(a.coverUrl) : a.coverUrl,
    })),
    milestones: snapshot.milestones,
    faqs: snapshot.faqs,
    guides: snapshot.guides,
    resources: snapshot.resources.map((r) => ({
      ...r,
      url: stripLargeDataUrl(r.url),
      downloadUrl: r.downloadUrl ? stripLargeDataUrl(r.downloadUrl) : r.downloadUrl,
      attachments: r.attachments?.map((att) => ({
        ...att,
        url: stripLargeDataUrl(att.url),
        downloadUrl: att.downloadUrl ? stripLargeDataUrl(att.downloadUrl) : att.downloadUrl,
      })),
    })),
  };
}

export function loadCachedSiteSnapshot(): CachedSiteSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedSiteSnapshot>;
    if (!parsed || parsed.version !== 1) return null;
    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
      profile: parsed.profile ?? null,
      siteTexts: parsed.siteTexts ?? null,
      siteSettings: parsed.siteSettings ?? null,
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      videos: Array.isArray(parsed.videos) ? parsed.videos : [],
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
      guides: Array.isArray(parsed.guides) ? parsed.guides : [],
      resources: Array.isArray(parsed.resources) ? parsed.resources : [],
    };
  } catch {
    return null;
  }
}

export function saveCachedSiteSnapshot(
  snapshot: Omit<CachedSiteSnapshot, 'version' | 'savedAt'>
): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = sanitizeForCache(snapshot);
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
