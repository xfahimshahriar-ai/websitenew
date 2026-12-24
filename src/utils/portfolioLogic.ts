import type {
  ArticleItem,
  ContactFormInput,
  ContactValidationErrors,
  GalleryItem,
  Language,
  MessagingLink,
  PostItem,
  SearchResultItem,
  SiteProfile,
  SocialLink,
  VideoItem,
} from '../types/portfolio';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  input: ContactFormInput,
  lang: Language = 'bn'
): {
  isValid: boolean;
  errors: ContactValidationErrors;
} {
  const errors: ContactValidationErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name =
      lang === 'en'
        ? 'Please enter your full name (at least 2 characters).'
        : 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন (কমপক্ষে ২টি অক্ষর)।';
  }

  if (!email) {
    errors.email =
      lang === 'en'
        ? 'Email address is required.'
        : 'ইমেইল ঠিকানা দেওয়া বাধ্যতামূলক।';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email =
      lang === 'en'
        ? 'Please enter a valid email address (e.g., name@example.com).'
        : 'সঠিক একটি ইমেইল ঠিকানা লিখুন (যেমন: name@example.com)।';
  }

  if (subject.length < 3) {
    errors.subject =
      lang === 'en'
        ? 'Please enter a brief subject (at least 3 characters).'
        : 'বার্তার একটি সংক্ষিপ্ত বিষয় লিখুন (কমপক্ষে ৩টি অক্ষর)।';
  }

  if (message.length < 10) {
    errors.message =
      lang === 'en'
        ? 'Please write a message of at least 10 characters.'
        : 'অনুগ্রহ করে কমপক্ষে ১০টি অক্ষরের একটি বিস্তারিত বার্তা লিখুন।';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function estimateReadingMinutes(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 1;
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 160));
}

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = parsed.pathname.split('/').filter(Boolean);
      if ((segments[0] === 'embed' || segments[0] === 'shorts') && segments[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(segments[1]) ? segments[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const MAX_ENCODED_IMAGE_CHARS = 250000;

export function isEncodedImageDataUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/png;base64,') ||
    trimmed.startsWith('data:image/gif;base64,')
  );
}

export function isValidImageSource(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:')) {
    return isEncodedImageDataUrl(trimmed) && trimmed.length <= MAX_ENCODED_IMAGE_CHARS;
  }
  if (trimmed.startsWith('/')) return trimmed.length <= 600;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && trimmed.length <= 600;
  } catch {
    return false;
  }
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const trimmed = dataUrl.trim();
  const commaIdx = trimmed.indexOf(',');
  if (!trimmed.startsWith('data:') || commaIdx === -1) return 0;
  const payload = trimmed.slice(commaIdx + 1);
  if (!payload) return 0;
  let padding = 0;
  if (payload.endsWith('==')) padding = 2;
  else if (payload.endsWith('=')) padding = 1;
  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
}

export function formatBytesLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function computeCropRect(
  imgW: number,
  imgH: number,
  aspectRatio: number | null,
  zoom: number,
  offsetX = 0,
  offsetY = 0
): { sx: number; sy: number; sw: number; sh: number } {
  const safeW = Math.max(1, imgW);
  const safeH = Math.max(1, imgH);
  const safeZoom = Math.max(1, Math.min(4, zoom));
  const targetRatio = aspectRatio && aspectRatio > 0 ? aspectRatio : safeW / safeH;

  let baseW = safeW;
  let baseH = safeW / targetRatio;
  if (baseH > safeH) {
    baseH = safeH;
    baseW = safeH * targetRatio;
  }

  const sw = Math.max(1, baseW / safeZoom);
  const sh = Math.max(1, baseH / safeZoom);
  const maxShiftX = Math.max(0, (safeW - sw) / 2);
  const maxShiftY = Math.max(0, (safeH - sh) / 2);
  const clampedX = Math.max(-1, Math.min(1, offsetX));
  const clampedY = Math.max(-1, Math.min(1, offsetY));

  const sx = Math.max(0, Math.min(safeW - sw, (safeW - sw) / 2 + clampedX * maxShiftX));
  const sy = Math.max(0, Math.min(safeH - sh, (safeH - sh) / 2 + clampedY * maxShiftY));

  return {
    sx: Math.round(sx),
    sy: Math.round(sy),
    sw: Math.round(sw),
    sh: Math.round(sh),
  };
}

export function buildSocialLinks(profile: SiteProfile): SocialLink[] {
  const list: SocialLink[] = [
    { id: 'facebook', platform: 'facebook', label: 'Facebook', url: profile.facebookUrl },
    { id: 'instagram', platform: 'instagram', label: 'Instagram', url: profile.instagramUrl },
    { id: 'linkedin', platform: 'linkedin', label: 'LinkedIn', url: profile.linkedinUrl },
    { id: 'tiktok', platform: 'tiktok', label: 'TikTok', url: profile.tiktokUrl },
    { id: 'youtube', platform: 'youtube', label: 'YouTube', url: profile.youtubeUrl },
    { id: 'x', platform: 'x', label: 'X', url: profile.xUrl },
  ];
  return list.filter((s) => Boolean(s.url && s.url.trim()));
}

export function buildMessagingLinks(profile: SiteProfile): MessagingLink[] {
  return [
    {
      id: 'messenger',
      platform: 'messenger',
      label: 'Messenger',
      url: (profile.messengerUrl ?? '').trim(),
    },
    {
      id: 'whatsapp',
      platform: 'whatsapp',
      label: 'WhatsApp',
      url: (profile.whatsappUrl ?? '').trim(),
    },
    {
      id: 'telegram',
      platform: 'telegram',
      label: 'Telegram',
      url: (profile.telegramUrl ?? '').trim(),
    },
  ];
}

export function pickLocalized(bn: string | undefined, en: string | undefined, lang: Language): string {
  if (lang === 'en') {
    return (en && en.trim()) || (bn && bn.trim()) || '';
  }
  return (bn && bn.trim()) || (en && en.trim()) || '';
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function filterByCategoryAndQuery<T extends { category: string }>(
  items: T[],
  activeCategory: string,
  query: string,
  getSearchText: (item: T) => string
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory =
      activeCategory === 'all' || activeCategory === 'সব' || item.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return getSearchText(item).toLowerCase().includes(normalizedQuery);
  });
}

export function searchDatabaseRecords(
  query: string,
  lang: Language,
  data: {
    posts: PostItem[];
    gallery: GalleryItem[];
    videos: VideoItem[];
    articles: ArticleItem[];
  }
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  for (const post of data.posts) {
    const hay = `${post.titleBn} ${post.titleEn} ${post.contentBn} ${post.contentEn} ${post.category}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: post.id,
        type: 'post',
        title: pickLocalized(post.titleBn, post.titleEn, lang),
        snippet: pickLocalized(post.contentBn, post.contentEn, lang).slice(0, 120),
        categoryLabel: post.category,
        dateLabel: pickLocalized(post.dateLabelBn, post.dateLabelEn, lang),
      });
    }
  }

  for (const item of data.gallery) {
    const hay = `${item.titleBn} ${item.titleEn} ${item.locationBn} ${item.locationEn} ${item.captionBn} ${item.captionEn} ${item.exif} ${item.category}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: item.id,
        type: 'gallery',
        title: pickLocalized(item.titleBn, item.titleEn, lang),
        snippet: pickLocalized(item.captionBn, item.captionEn, lang).slice(0, 120),
        categoryLabel: item.category,
        dateLabel: pickLocalized(item.dateLabelBn, item.dateLabelEn, lang),
      });
    }
  }

  for (const video of data.videos) {
    const hay = `${video.titleBn} ${video.titleEn} ${video.descriptionBn} ${video.descriptionEn} ${video.category}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: video.id,
        type: 'video',
        title: pickLocalized(video.titleBn, video.titleEn, lang),
        snippet: pickLocalized(video.descriptionBn, video.descriptionEn, lang).slice(0, 120),
        categoryLabel: video.category,
        dateLabel: pickLocalized(video.dateLabelBn, video.dateLabelEn, lang),
      });
    }
  }

  for (const article of data.articles) {
    const hay = `${article.titleBn} ${article.titleEn} ${article.subtitleBn} ${article.subtitleEn} ${article.bodyBn} ${article.bodyEn} ${article.category}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: article.id,
        type: 'article',
        title: pickLocalized(article.titleBn, article.titleEn, lang),
        snippet: pickLocalized(article.subtitleBn, article.subtitleEn, lang).slice(0, 120),
        categoryLabel: article.category,
        dateLabel: pickLocalized(article.dateLabelBn, article.dateLabelEn, lang),
      });
    }
  }

  return results;
}

export function toggleIdInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function safeLoadJson<T>(storage: Pick<Storage, 'getItem'> | null, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSaveJson<T>(storage: Pick<Storage, 'setItem'> | null, key: string, value: T): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function formatDateLabel(date: Date = new Date(), lang: Language = 'bn'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function formatNumberForLang(value: number | string, lang: Language): string {
  if (lang === 'en') return String(value);
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}
