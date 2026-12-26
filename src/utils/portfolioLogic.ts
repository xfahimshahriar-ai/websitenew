import type {
  ArticleItem,
  CareGuideItem,
  ContactFormInput,
  ContactValidationErrors,
  FaqItem,
  GalleryItem,
  Language,
  MessagingLink,
  MilestoneItem,
  PostItem,
  SearchResultItem,
  SiteProfile,
  SiteSettingsDoc,
  SocialLink,
  StudyResourceItem,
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

export function isPdfDataUrl(url: string): boolean {
  return url.trim().startsWith('data:application/pdf;base64,');
}

export function isSafeResourceUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (isPdfDataUrl(trimmed)) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isLikelyPdfUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:application/pdf;base64,')) return true;
  try {
    const parsed = new URL(trimmed, 'https://example.com');
    return parsed.pathname.endsWith('.pdf');
  } catch {
    return trimmed.includes('.pdf');
  }
}

function normalizeUrlForParsing(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(drive|docs)\.google\.com\//i.test(trimmed) || /^drive\.usercontent\.google\.com\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function isGoogleDriveFolderUrl(url: string): boolean {
  const normalized = normalizeUrlForParsing(url);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com') return false;
    return /\/drive(?:\/u\/\d+)?\/folders\/[a-zA-Z0-9_-]{10,}/.test(parsed.pathname);
  } catch {
    return false;
  }
}

export function extractGoogleDriveFileId(url: string): string | null {
  const normalized = normalizeUrlForParsing(url);
  if (!normalized || isGoogleDriveFolderUrl(normalized)) return null;
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com' && host !== 'drive.usercontent.google.com') return null;

    const fileMatch = parsed.pathname.match(/\/file(?:\/u\/\d+)?\/d\/([a-zA-Z0-9_-]{10,})/);
    if (fileMatch?.[1]) return fileMatch[1];

    const idParam = parsed.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) return idParam;
  } catch {
    return null;
  }
  return null;
}

export function convertGoogleDriveToDirectDownloadUrl(url: string): string | null {
  const normalized = normalizeUrlForParsing(url);
  if (!normalized || isGoogleDriveFolderUrl(normalized)) return null;

  const driveId = extractGoogleDriveFileId(normalized);
  if (driveId) {
    return `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`;
  }

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'docs.google.com') {
      const docMatch = parsed.pathname.match(/\/document(?:\/u\/\d+)?\/d\/([a-zA-Z0-9_-]{10,})/);
      if (docMatch?.[1]) {
        return `https://docs.google.com/document/d/${docMatch[1]}/export?format=pdf`;
      }
      const slidesMatch = parsed.pathname.match(/\/presentation(?:\/u\/\d+)?\/d\/([a-zA-Z0-9_-]{10,})/);
      if (slidesMatch?.[1]) {
        return `https://docs.google.com/presentation/d/${slidesMatch[1]}/export/pdf`;
      }
      const sheetMatch = parsed.pathname.match(/\/spreadsheets(?:\/u\/\d+)?\/d\/([a-zA-Z0-9_-]{10,})/);
      if (sheetMatch?.[1]) {
        return `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export?format=xlsx`;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getResourcePreviewUrl(url: string): {
  previewUrl: string;
  embeddable: boolean;
} {
  const trimmed = url.trim();
  if (!isSafeResourceUrl(trimmed)) {
    return { previewUrl: '', embeddable: false };
  }
  if (isPdfDataUrl(trimmed)) {
    return { previewUrl: trimmed, embeddable: true };
  }
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return {
      previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      embeddable: true,
    };
  }
  if (isLikelyPdfUrl(trimmed)) {
    return { previewUrl: trimmed, embeddable: true };
  }
  return { previewUrl: trimmed, embeddable: false };
}

export function getResourceDownloadUrl(url: string, explicitDownloadUrl?: string): string {
  const direct = (explicitDownloadUrl ?? '').trim();
  if (direct && isSafeResourceUrl(direct)) {
    const convertedDirect = convertGoogleDriveToDirectDownloadUrl(direct);
    if (convertedDirect) return convertedDirect;
    return direct;
  }
  const primary = url.trim();
  if (!primary || !isSafeResourceUrl(primary)) return '';
  if (isPdfDataUrl(primary)) return primary;
  const convertedPrimary = convertGoogleDriveToDirectDownloadUrl(primary);
  if (convertedPrimary) return convertedPrimary;
  return primary;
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

export type RichBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export function parseRichBlocks(text: string): RichBlock[] {
  const lines = text.split(/\r?\n/);
  const blocks: RichBlock[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith('## ')) {
      flushList();
      const headingText = line.slice(3).trim();
      if (headingText) blocks.push({ type: 'heading', text: headingText });
      continue;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const itemText = line.slice(2).trim();
      if (itemText) listBuffer.push(itemText);
      continue;
    }
    flushList();
    blocks.push({ type: 'paragraph', text: line });
  }
  flushList();
  return blocks;
}

export function parseInlineBold(text: string): { text: string; bold: boolean }[] {
  const parts: { text: string; bold: boolean }[] = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), bold: false });
  }
  return parts.length > 0 ? parts : [{ text, bold: false }];
}

export interface InlineRichToken {
  type: 'text' | 'link';
  text: string;
  url?: string;
  bold?: boolean;
}

export function sanitizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
    } catch {
      return null;
    }
  }
  if (/^www\.[^\s.]+\.[^\s]+/i.test(trimmed)) {
    try {
      return new URL(`https://${trimmed}`).toString();
    } catch {
      return null;
    }
  }
  return null;
}

function parseAutoUrls(segment: string, bold: boolean): InlineRichToken[] {
  const urlRegex = /(https?:\/\/[^\s<>"')]+|www\.[^\s<>"')]+)/gi;
  const tokens: InlineRichToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = urlRegex.exec(segment)) !== null) {
    let rawUrl = match[0];
    let trailing = '';
    while (rawUrl.length > 0 && /[.,!?;:।]/.test(rawUrl[rawUrl.length - 1])) {
      trailing = rawUrl[rawUrl.length - 1] + trailing;
      rawUrl = rawUrl.slice(0, -1);
    }

    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: segment.slice(lastIndex, match.index), bold });
    }

    const safe = sanitizeLinkUrl(rawUrl);
    if (safe) {
      tokens.push({ type: 'link', text: rawUrl, url: safe, bold });
    } else {
      tokens.push({ type: 'text', text: rawUrl, bold });
    }
    if (trailing) {
      tokens.push({ type: 'text', text: trailing, bold });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < segment.length) {
    tokens.push({ type: 'text', text: segment.slice(lastIndex), bold });
  }
  return tokens;
}

function parseLinksInSegment(segment: string, bold: boolean): InlineRichToken[] {
  const mdLinkRegex = /\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)/g;
  const tokens: InlineRichToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = mdLinkRegex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(...parseAutoUrls(segment.slice(lastIndex, match.index), bold));
    }
    const safe = sanitizeLinkUrl(match[2]);
    if (safe) {
      tokens.push({ type: 'link', text: match[1], url: safe, bold });
    } else {
      tokens.push({ type: 'text', text: match[1], bold });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < segment.length) {
    tokens.push(...parseAutoUrls(segment.slice(lastIndex), bold));
  }
  return tokens;
}

export function parseInlineRichText(text: string): InlineRichToken[] {
  if (!text) return [];
  // Matches **bold**, [label](url), or **[label](url)** cleanly (including URLs with balanced parens)
  const combinedRegex = /(\*\*\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)\*\*|\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)|\*\*([^*]+)\*\*)/g;
  const tokens: InlineRichToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = combinedRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(...parseAutoUrls(text.slice(lastIndex, match.index), false));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      // **[label](url)**
      const safe = sanitizeLinkUrl(match[3]);
      if (safe) {
        tokens.push({ type: 'link', text: match[2], url: safe, bold: true });
      } else {
        tokens.push({ type: 'text', text: match[2], bold: true });
      }
    } else if (match[4] !== undefined && match[5] !== undefined) {
      // [label](url)
      const safe = sanitizeLinkUrl(match[5]);
      const innerLabel = match[4];
      const isInnerBold = /^\*\*[^*]+\*\*$/.test(innerLabel);
      const cleanLabel = isInnerBold ? innerLabel.slice(2, -2) : innerLabel;
      if (safe) {
        tokens.push({ type: 'link', text: cleanLabel, url: safe, bold: isInnerBold });
      } else {
        tokens.push({ type: 'text', text: cleanLabel, bold: isInnerBold });
      }
    } else if (match[6] !== undefined) {
      // **bold** (including nested markdown links and auto-URLs)
      tokens.push(...parseLinksInSegment(match[6], true));
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    tokens.push(...parseAutoUrls(text.slice(lastIndex), false));
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', text }];
}

export function buildShareUrl(
  kind: 'article' | 'post' | 'gallery' | 'resource' | 'video',
  id: string
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set(kind, id);
  return url.toString();
}

const BANGLA_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function buildTelHref(raw: string | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  const ascii = trimmed.replace(/[০-৯]/g, (d) => BANGLA_DIGIT_MAP[d] ?? d);
  const hasPlus = ascii.startsWith('+');
  const digits = ascii.replace(/\D/g, '');
  if (digits.length < 5 || digits.length > 20) return null;
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

function legacyCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export async function shareOrCopyUrl(
  title: string,
  url: string
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (!url) return 'failed';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, url });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if share fails for another reason
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return 'copied';
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  return legacyCopyText(url) ? 'copied' : 'failed';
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
    milestones?: MilestoneItem[];
    faqs?: FaqItem[];
    guides?: CareGuideItem[];
    resources?: StudyResourceItem[];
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

  for (const ms of data.milestones ?? []) {
    if (ms.published === false) continue;
    const hay = `${ms.titleBn} ${ms.titleEn} ${ms.institutionBn} ${ms.institutionEn} ${ms.descriptionBn} ${ms.descriptionEn} ${ms.periodBn} ${ms.periodEn} ${ms.category}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: ms.id,
        type: 'milestone',
        title: pickLocalized(ms.titleBn, ms.titleEn, lang),
        snippet: pickLocalized(ms.descriptionBn, ms.descriptionEn, lang).slice(0, 120),
        categoryLabel: ms.category,
        dateLabel: pickLocalized(ms.periodBn, ms.periodEn, lang),
      });
    }
  }

  for (const faq of data.faqs ?? []) {
    if (faq.published === false) continue;
    const hay = `${faq.questionBn} ${faq.questionEn} ${faq.answerBn} ${faq.answerEn}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: faq.id,
        type: 'faq',
        title: pickLocalized(faq.questionBn, faq.questionEn, lang),
        snippet: pickLocalized(faq.answerBn, faq.answerEn, lang).slice(0, 120),
        categoryLabel: 'faq',
        dateLabel: '',
      });
    }
  }

  for (const guide of data.guides ?? []) {
    if (guide.published === false) continue;
    const hay = `${guide.titleBn} ${guide.titleEn} ${guide.summaryBn} ${guide.summaryEn} ${guide.homeStepsBn} ${guide.homeStepsEn} ${guide.seeDentistBn} ${guide.seeDentistEn} ${guide.urgency}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: guide.id,
        type: 'guide',
        title: pickLocalized(guide.titleBn, guide.titleEn, lang),
        snippet: pickLocalized(guide.summaryBn, guide.summaryEn, lang).slice(0, 120),
        categoryLabel: guide.urgency,
        dateLabel: '',
      });
    }
  }

  for (const res of data.resources ?? []) {
    if (res.published === false) continue;
    const hay = `${res.titleBn} ${res.titleEn} ${res.descriptionBn} ${res.descriptionEn} ${res.subject} ${res.resourceType}`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        id: res.id,
        type: 'resource',
        title: pickLocalized(res.titleBn, res.titleEn, lang),
        snippet: pickLocalized(res.descriptionBn, res.descriptionEn, lang).slice(0, 120),
        categoryLabel: res.subject,
        dateLabel: res.resourceType.toUpperCase(),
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

export const DEFAULT_SITE_SETTINGS: SiteSettingsDoc = {
  locationPromptEnabled: true,
  noticeEnabled: false,
  noticeTitleBn: '',
  noticeTitleEn: '',
  noticeBodyBn: '',
  noticeBodyEn: '',
  noticeCtaLabelBn: '',
  noticeCtaLabelEn: '',
  noticeCtaUrl: '',
};

/**
 * Checks whether GPS coordinates fall within Bangladesh's geographic bounding box.
 */
export function isBangladeshCoords(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= 20.5 && lat <= 26.7 && lng >= 88.0 && lng <= 92.8;
}

/**
 * Infers initial site language from browser timezone before geolocation resolves.
 * Bangladesh (Asia/Dhaka) -> 'bn', everywhere else -> 'en'.
 */
export function detectInitialLanguageFromTimezone(): Language {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.toLowerCase() === 'asia/dhaka' || tz.toLowerCase() === 'asia/dacca') {
      return 'bn';
    }
    return 'en';
  } catch {
    return 'bn';
  }
}

export function buildNoticeSignature(settings: SiteSettingsDoc): string {
  return [
    settings.noticeTitleBn.trim(),
    settings.noticeTitleEn.trim(),
    settings.noticeBodyBn.trim(),
    settings.noticeBodyEn.trim(),
    settings.noticeCtaLabelBn.trim(),
    settings.noticeCtaLabelEn.trim(),
    settings.noticeCtaUrl.trim(),
  ].join('|');
}

export interface VisitorDeviceInfoInput {
  userAgent: string;
  platform?: string;
  platformVersion?: string;
  model?: string;
  browser?: string;
  screenWidth?: number;
  screenHeight?: number;
  timezone?: string;
  networkType?: string;
  cpuCores?: number;
  deviceMemoryGb?: number;
}

export function parseUserAgentSummary(rawUa: string): {
  os: string;
  browser: string;
  model: string;
} {
  const ua = rawUa || '';
  let os = '';
  let model = '';
  let browser = '';

  // OS + fallback model detection
  const androidMatch = ua.match(/Android\s*([0-9.]+)?(?:;\s*([^;)]+?))?(?:\s+Build\/|\))/i);
  const iosMatch = ua.match(/(iPhone|iPad|iPod).*?OS\s*([0-9_]+)/i);
  const winMatch = ua.match(/Windows NT\s*([0-9.]+)/i);
  const macMatch = ua.match(/Mac OS X\s*([0-9_]+)/i);

  if (iosMatch) {
    model = iosMatch[1];
    os = `iOS ${(iosMatch[2] || '').replace(/_/g, '.')}`.trim();
  } else if (androidMatch) {
    os = `Android ${androidMatch[1] || ''}`.trim();
    const candidate = (androidMatch[2] || '').trim();
    if (candidate && candidate !== 'K' && !/^wv$/i.test(candidate) && !/^mobile$/i.test(candidate)) {
      model = candidate;
    }
  } else if (winMatch) {
    const ver = winMatch[1];
    os = ver === '10.0' ? 'Windows 10/11' : `Windows ${ver}`;
  } else if (macMatch) {
    os = `macOS ${macMatch[1].replace(/_/g, '.')}`;
  } else if (/CrOS/i.test(ua)) {
    os = 'ChromeOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  // Browser detection (order matters because Chrome/Edge/Opera include Safari/Chrome tokens)
  const edg = ua.match(/EdgA?\/([0-9]+)/i);
  const opr = ua.match(/(?:OPR|Opera)\/([0-9]+)/i);
  const samsung = ua.match(/SamsungBrowser\/([0-9]+)/i);
  const ff = ua.match(/(?:Firefox|FxiOS)\/([0-9]+)/i);
  const chrome = ua.match(/(?:Chrome|CriOS)\/([0-9]+)/i);
  const safari = ua.match(/Version\/([0-9.]+).*Safari/i);

  if (edg) browser = `Edge ${edg[1]}`;
  else if (opr) browser = `Opera ${opr[1]}`;
  else if (samsung) browser = `Samsung ${samsung[1]}`;
  else if (ff) browser = `Firefox ${ff[1]}`;
  else if (chrome) browser = `Chrome ${chrome[1]}`;
  else if (safari) browser = `Safari ${safari[1]}`;

  return { os, browser, model };
}

export function buildCompactDeviceInfo(input: VisitorDeviceInfoInput): string {
  const parsed = parseUserAgentSummary(input.userAgent);

  let osLabel = parsed.os;
  if (input.platform && input.platform.trim()) {
    const plat = input.platform.trim();
    const rawVer = (input.platformVersion || '').trim();
    if (/^windows$/i.test(plat) && rawVer) {
      const major = parseInt(rawVer.split('.')[0] || '0', 10);
      osLabel = major >= 13 ? 'Windows 11' : major >= 1 ? 'Windows 10' : 'Windows';
    } else if (/^android$/i.test(plat) && rawVer) {
      const cleanVer = rawVer.replace(/\.0(?:\.0)?$/, '');
      osLabel = `Android ${cleanVer}`;
    } else {
      const cleanVer = rawVer ? ` ${rawVer.split('.').slice(0, 2).join('.')}` : '';
      osLabel = `${plat}${cleanVer}`.trim();
    }
  }

  const modelLabel = (input.model || parsed.model || '').trim();
  const browserLabel = (input.browser || parsed.browser || '').trim();
  const screenLabel =
    input.screenWidth && input.screenHeight
      ? `${Math.round(input.screenWidth)}x${Math.round(input.screenHeight)}`
      : '';
  const tzLabel = (input.timezone || '').trim();
  const netLabel = (input.networkType || '').trim().toLowerCase();

  const hwParts: string[] = [];
  if (input.cpuCores && Number.isFinite(input.cpuCores) && input.cpuCores > 0) {
    hwParts.push(`${Math.round(input.cpuCores)}c`);
  }
  if (input.deviceMemoryGb && Number.isFinite(input.deviceMemoryGb) && input.deviceMemoryGb > 0) {
    hwParts.push(`${Math.round(input.deviceMemoryGb)}GB`);
  }
  const hwLabel = hwParts.join('/');

  const orderedParts = [osLabel, modelLabel, browserLabel, screenLabel, tzLabel, netLabel, hwLabel]
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  // Pack cleanly within Firestore's 160-character limit without cutting mid-token
  const maxLen = 160;
  let result = '';
  for (const part of orderedParts) {
    const candidate = result ? `${result} · ${part}` : part;
    if (candidate.length <= maxLen) {
      result = candidate;
    }
  }

  return result || input.userAgent.trim().slice(0, maxLen);
}


