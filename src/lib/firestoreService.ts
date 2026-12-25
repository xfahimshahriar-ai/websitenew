import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  ArticleItem,
  CareGuideItem,
  ContactFormInput,
  ContactMessage,
  ContactTopicKey,
  FaqItem,
  GalleryItem,
  Language,
  LikeTargetType,
  MilestoneItem,
  PostItem,
  SiteProfile,
  SiteSettingsDoc,
  ResourceAttachment,
  StudyResourceItem,
  VideoItem,
  VisitorLocationItem,
} from '../types/portfolio';
import {
  DEFAULT_PROFILE,
  INITIAL_ARTICLES,
  INITIAL_CARE_GUIDES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_MILESTONES,
  INITIAL_POSTS,
  INITIAL_RESOURCES,
  INITIAL_VIDEOS,
} from '../data/seedData';
import { sanitizeSiteTextMap, type SiteTextsDoc } from '../data/siteTexts';
import {
  DEFAULT_SITE_SETTINGS,
  formatDateLabel,
  isBangladeshCoords,
  searchDatabaseRecords,
} from '../utils/portfolioLogic';

export interface PublicSiteData {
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
  hasDatabaseContent: boolean;
}

export type ContentCollectionName =
  | 'posts'
  | 'gallery'
  | 'videos'
  | 'articles'
  | 'milestones'
  | 'faqs'
  | 'care_guides'
  | 'resources';

const MAX_IMAGE_FIELD_LENGTH = 250000;

function sanitizeImageField(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) {
    return trimmed.length <= MAX_IMAGE_FIELD_LENGTH ? trimmed : '';
  }
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed.slice(0, 600);
  }
  return `https://${trimmed}`.slice(0, 600);
}

export function normalizeOptionalUrl(raw: string | undefined, maxLen = 400): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed.slice(0, maxLen);
  }
  return `https://${trimmed}`.slice(0, maxLen);
}

function requireDb() {
  if (!db) {
    throw new Error('Firebase database is not configured. Add VITE_FIREBASE_* environment variables.');
  }
  return db;
}

export async function setItemPublishedInDb(
  colName: ContentCollectionName,
  id: string,
  published: boolean
): Promise<void> {
  try {
    await updateDoc(doc(requireDb(), colName, id), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${colName}/${id}`);
  }
}

function formatCreatedAt(raw: unknown): string {
  if (raw && typeof raw === 'object' && 'toDate' in raw && typeof (raw as { toDate: () => Date }).toDate === 'function') {
    const d = (raw as { toDate: () => Date }).toDate();
    return formatDateLabel(d, 'bn');
  }
  return formatDateLabel(new Date(), 'bn');
}

export async function fetchPublicProfile(): Promise<SiteProfile | null> {
  if (!db) return null;
  const path = 'site_profile/main';
  try {
    const snap = await getDoc(doc(db, 'site_profile', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      nameBn: String(data.nameBn ?? DEFAULT_PROFILE.nameBn),
      nameEn: String(data.nameEn ?? DEFAULT_PROFILE.nameEn),
      roleBn: String(data.roleBn ?? DEFAULT_PROFILE.roleBn),
      roleEn: String(data.roleEn ?? DEFAULT_PROFILE.roleEn),
      shortBioBn: String(data.shortBioBn ?? DEFAULT_PROFILE.shortBioBn),
      shortBioEn: String(data.shortBioEn ?? DEFAULT_PROFILE.shortBioEn),
      fullBioBn: String(data.fullBioBn ?? ''),
      fullBioEn: String(data.fullBioEn ?? ''),
      locationBn: String(data.locationBn ?? DEFAULT_PROFILE.locationBn),
      locationEn: String(data.locationEn ?? DEFAULT_PROFILE.locationEn),
      availabilityBn: String(data.availabilityBn ?? DEFAULT_PROFILE.availabilityBn),
      availabilityEn: String(data.availabilityEn ?? DEFAULT_PROFILE.availabilityEn),
      email: String(data.email ?? DEFAULT_PROFILE.email),
      avatarUrl: String(data.avatarUrl ?? DEFAULT_PROFILE.avatarUrl),
      facebookUrl: String(data.facebookUrl ?? DEFAULT_PROFILE.facebookUrl),
      instagramUrl: String(data.instagramUrl ?? DEFAULT_PROFILE.instagramUrl),
      linkedinUrl: String(data.linkedinUrl ?? DEFAULT_PROFILE.linkedinUrl),
      tiktokUrl: String(data.tiktokUrl ?? DEFAULT_PROFILE.tiktokUrl),
      youtubeUrl: String(data.youtubeUrl ?? DEFAULT_PROFILE.youtubeUrl),
      xUrl: String(data.xUrl ?? DEFAULT_PROFILE.xUrl),
      messengerUrl:
        typeof data.messengerUrl === 'string' ? data.messengerUrl : DEFAULT_PROFILE.messengerUrl,
      whatsappUrl:
        typeof data.whatsappUrl === 'string' ? data.whatsappUrl : DEFAULT_PROFILE.whatsappUrl,
      telegramUrl:
        typeof data.telegramUrl === 'string' ? data.telegramUrl : DEFAULT_PROFILE.telegramUrl,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchSiteTexts(): Promise<SiteTextsDoc | null> {
  if (!db) return null;
  const path = 'site_content/main';
  try {
    const snap = await getDoc(doc(db, 'site_content', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      bn: sanitizeSiteTextMap(data.bn),
      en: sanitizeSiteTextMap(data.en),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteTextsToDb(texts: SiteTextsDoc): Promise<void> {
  const path = 'site_content/main';
  try {
    await setDoc(doc(requireDb(), 'site_content', 'main'), {
      bn: sanitizeSiteTextMap(texts.bn),
      en: sanitizeSiteTextMap(texts.en),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCollection<T>(
  name: ContentCollectionName,
  includeDrafts = false
): Promise<T[]> {
  if (!db) return [];
  try {
    const ref = collection(db, name);
    const q = includeDrafts
      ? query(ref, limit(200))
      : query(ref, where('published', '==', true), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, name);
  }
}

export async function loadPublicSiteData(): Promise<PublicSiteData> {
  if (!db) {
    return {
      profile: null,
      siteTexts: null,
      siteSettings: null,
      posts: [],
      gallery: [],
      videos: [],
      articles: [],
      milestones: [],
      faqs: [],
      guides: [],
      resources: [],
      hasDatabaseContent: false,
    };
  }
  const [
    profileRes,
    textsRes,
    settingsRes,
    postsRes,
    galleryRes,
    videosRes,
    articlesRes,
    milestonesRes,
    faqsRes,
    guidesRes,
    resourcesRes,
  ] = await Promise.allSettled([
    fetchPublicProfile(),
    fetchSiteTexts(),
    fetchSiteSettings(),
    fetchCollection<PostItem>('posts', false),
    fetchCollection<GalleryItem>('gallery', false),
    fetchCollection<VideoItem>('videos', false),
    fetchCollection<ArticleItem>('articles', false),
    fetchCollection<MilestoneItem>('milestones', false),
    fetchCollection<FaqItem>('faqs', false),
    fetchCollection<CareGuideItem>('care_guides', false),
    fetchCollection<StudyResourceItem>('resources', false),
  ]);

  const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
  const siteTexts = textsRes.status === 'fulfilled' ? textsRes.value : null;
  const siteSettings = settingsRes.status === 'fulfilled' ? settingsRes.value : null;
  const posts = postsRes.status === 'fulfilled' ? postsRes.value : [];
  const gallery = galleryRes.status === 'fulfilled' ? galleryRes.value : [];
  const videos = videosRes.status === 'fulfilled' ? videosRes.value : [];
  const articles = articlesRes.status === 'fulfilled' ? articlesRes.value : [];
  const milestones =
    milestonesRes.status === 'fulfilled'
      ? [...milestonesRes.value].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      : [];
  const faqs =
    faqsRes.status === 'fulfilled'
      ? [...faqsRes.value].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      : [];
  const guides =
    guidesRes.status === 'fulfilled'
      ? [...guidesRes.value].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      : [];
  const resources =
    resourcesRes.status === 'fulfilled'
      ? [...resourcesRes.value].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      : [];

  const hasDatabaseContent = Boolean(
    profile ||
      siteTexts ||
      posts.length > 0 ||
      gallery.length > 0 ||
      videos.length > 0 ||
      articles.length > 0 ||
      milestones.length > 0 ||
      faqs.length > 0 ||
      guides.length > 0 ||
      resources.length > 0
  );

  return {
    profile,
    siteTexts,
    siteSettings,
    posts,
    gallery,
    videos,
    articles,
    milestones,
    faqs,
    guides,
    resources,
    hasDatabaseContent,
  };
}

export async function searchFirestoreDatabase(queryText: string, lang: Language) {
  if (!db) {
    return {
      results: [],
      source: 'empty' as const,
      counts: { posts: 0, gallery: 0, videos: 0, articles: 0, milestones: 0, faqs: 0, guides: 0, resources: 0 },
    };
  }
  const [postsRes, galleryRes, videosRes, articlesRes, milestonesRes, faqsRes, guidesRes, resourcesRes] =
    await Promise.allSettled([
      fetchCollection<PostItem>('posts', false),
      fetchCollection<GalleryItem>('gallery', false),
      fetchCollection<VideoItem>('videos', false),
      fetchCollection<ArticleItem>('articles', false),
      fetchCollection<MilestoneItem>('milestones', false),
      fetchCollection<FaqItem>('faqs', false),
      fetchCollection<CareGuideItem>('care_guides', false),
      fetchCollection<StudyResourceItem>('resources', false),
    ]);

  const posts = postsRes.status === 'fulfilled' ? postsRes.value : [];
  const gallery = galleryRes.status === 'fulfilled' ? galleryRes.value : [];
  const videos = videosRes.status === 'fulfilled' ? videosRes.value : [];
  const articles = articlesRes.status === 'fulfilled' ? articlesRes.value : [];
  const milestones = milestonesRes.status === 'fulfilled' ? milestonesRes.value : [];
  const faqs = faqsRes.status === 'fulfilled' ? faqsRes.value : [];
  const guides = guidesRes.status === 'fulfilled' ? guidesRes.value : [];
  const resources = resourcesRes.status === 'fulfilled' ? resourcesRes.value : [];

  const hasAny =
    posts.length > 0 ||
    gallery.length > 0 ||
    videos.length > 0 ||
    articles.length > 0 ||
    milestones.length > 0 ||
    faqs.length > 0 ||
    guides.length > 0 ||
    resources.length > 0;

  return {
    results: searchDatabaseRecords(queryText, lang, {
      posts,
      gallery,
      videos,
      articles,
      milestones,
      faqs,
      guides,
      resources,
    }),
    source: hasAny ? ('database' as const) : ('empty' as const),
    counts: {
      posts: posts.length,
      gallery: gallery.length,
      videos: videos.length,
      articles: articles.length,
      milestones: milestones.length,
      faqs: faqs.length,
      guides: guides.length,
      resources: resources.length,
    },
  };
}

export async function saveSiteProfileToDb(profile: SiteProfile): Promise<void> {
  const path = 'site_profile/main';
  try {
    await setDoc(doc(requireDb(), 'site_profile', 'main'), {
      nameBn: profile.nameBn.trim().slice(0, 120),
      nameEn: profile.nameEn.trim().slice(0, 120),
      roleBn: profile.roleBn.trim().slice(0, 200),
      roleEn: profile.roleEn.trim().slice(0, 200),
      shortBioBn: profile.shortBioBn.trim().slice(0, 600),
      shortBioEn: profile.shortBioEn.trim().slice(0, 600),
      fullBioBn: profile.fullBioBn.trim().slice(0, 1200),
      fullBioEn: profile.fullBioEn.trim().slice(0, 1200),
      locationBn: profile.locationBn.trim().slice(0, 160),
      locationEn: profile.locationEn.trim().slice(0, 160),
      availabilityBn: profile.availabilityBn.trim().slice(0, 200),
      availabilityEn: profile.availabilityEn.trim().slice(0, 200),
      email: (profile.email.trim() || DEFAULT_PROFILE.email).slice(0, 160),
      avatarUrl: sanitizeImageField(profile.avatarUrl),
      facebookUrl: normalizeOptionalUrl(profile.facebookUrl, 300),
      instagramUrl: normalizeOptionalUrl(profile.instagramUrl, 300),
      linkedinUrl: normalizeOptionalUrl(profile.linkedinUrl, 300),
      tiktokUrl: normalizeOptionalUrl(profile.tiktokUrl, 300),
      youtubeUrl: normalizeOptionalUrl(profile.youtubeUrl, 300),
      xUrl: normalizeOptionalUrl(profile.xUrl, 300),
      messengerUrl: normalizeOptionalUrl(profile.messengerUrl, 300),
      whatsappUrl: normalizeOptionalUrl(profile.whatsappUrl, 300),
      telegramUrl: normalizeOptionalUrl(profile.telegramUrl, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePostToDb(
  authorUid: string,
  post: Omit<PostItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    category: post.category,
    titleBn: post.titleBn.trim().slice(0, 240),
    titleEn: post.titleEn.trim().slice(0, 240),
    contentBn: post.contentBn.trim().slice(0, 4000),
    contentEn: post.contentEn.trim().slice(0, 4000),
    dateLabelBn: post.dateLabelBn.trim().slice(0, 80),
    dateLabelEn: post.dateLabelEn.trim().slice(0, 80),
    imageUrl: sanitizeImageField(post.imageUrl),
    published: Boolean(post.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'posts', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'posts'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'posts');
  }
}

export async function saveGalleryToDb(
  authorUid: string,
  item: Omit<GalleryItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    category: item.category,
    titleBn: item.titleBn.trim().slice(0, 200),
    titleEn: item.titleEn.trim().slice(0, 200),
    locationBn: item.locationBn.trim().slice(0, 160),
    locationEn: item.locationEn.trim().slice(0, 160),
    captionBn: item.captionBn.trim().slice(0, 800),
    captionEn: item.captionEn.trim().slice(0, 800),
    dateLabelBn: item.dateLabelBn.trim().slice(0, 80),
    dateLabelEn: item.dateLabelEn.trim().slice(0, 80),
    exif: item.exif.trim().slice(0, 200),
    imageUrl: sanitizeImageField(item.imageUrl),
    featured: Boolean(item.featured),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'gallery', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'gallery'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'gallery');
  }
}

export async function saveVideoToDb(
  authorUid: string,
  video: Omit<VideoItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    category: video.category,
    titleBn: video.titleBn.trim().slice(0, 240),
    titleEn: video.titleEn.trim().slice(0, 240),
    descriptionBn: video.descriptionBn.trim().slice(0, 1500),
    descriptionEn: video.descriptionEn.trim().slice(0, 1500),
    duration: video.duration.trim().slice(0, 20) || '05:00',
    dateLabelBn: video.dateLabelBn.trim().slice(0, 80),
    dateLabelEn: video.dateLabelEn.trim().slice(0, 80),
    thumbnailUrl: sanitizeImageField(video.thumbnailUrl),
    youtubeUrl: normalizeOptionalUrl(video.youtubeUrl, 400),
    published: Boolean(video.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'videos', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'videos'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'videos');
  }
}

export async function saveArticleToDb(
  authorUid: string,
  article: Omit<ArticleItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    category: article.category,
    titleBn: article.titleBn.trim().slice(0, 240),
    titleEn: article.titleEn.trim().slice(0, 240),
    subtitleBn: article.subtitleBn.trim().slice(0, 500),
    subtitleEn: article.subtitleEn.trim().slice(0, 500),
    bodyBn: article.bodyBn.trim().slice(0, 20000),
    bodyEn: article.bodyEn.trim().slice(0, 20000),
    takeawaysBn: article.takeawaysBn.trim().slice(0, 2000),
    takeawaysEn: article.takeawaysEn.trim().slice(0, 2000),
    dateLabelBn: article.dateLabelBn.trim().slice(0, 80),
    dateLabelEn: article.dateLabelEn.trim().slice(0, 80),
    readMinutes: Math.max(1, Math.min(180, Math.floor(article.readMinutes || 4))),
    coverUrl: sanitizeImageField(article.coverUrl),
    published: Boolean(article.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'articles', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'articles'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'articles');
  }
}

export async function saveMilestoneToDb(
  authorUid: string,
  item: Omit<MilestoneItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    category: item.category,
    periodBn: item.periodBn.trim().slice(0, 80),
    periodEn: item.periodEn.trim().slice(0, 80),
    titleBn: item.titleBn.trim().slice(0, 200),
    titleEn: item.titleEn.trim().slice(0, 200),
    institutionBn: item.institutionBn.trim().slice(0, 200),
    institutionEn: item.institutionEn.trim().slice(0, 200),
    descriptionBn: item.descriptionBn.trim().slice(0, 1200),
    descriptionEn: item.descriptionEn.trim().slice(0, 1200),
    sortOrder: Math.max(0, Math.min(999, Math.floor(item.sortOrder || 1))),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'milestones', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'milestones'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'milestones');
  }
}

export async function saveFaqToDb(
  authorUid: string,
  item: Omit<FaqItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    questionBn: item.questionBn.trim().slice(0, 300),
    questionEn: item.questionEn.trim().slice(0, 300),
    answerBn: item.answerBn.trim().slice(0, 2000),
    answerEn: item.answerEn.trim().slice(0, 2000),
    sortOrder: Math.max(0, Math.min(999, Math.floor(item.sortOrder || 1))),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'faqs', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'faqs'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'faqs');
  }
}

export async function saveCareGuideToDb(
  authorUid: string,
  item: Omit<CareGuideItem, 'id'>,
  existingId?: string
): Promise<string> {
  const payload = {
    urgency: item.urgency,
    titleBn: item.titleBn.trim().slice(0, 200),
    titleEn: item.titleEn.trim().slice(0, 200),
    summaryBn: item.summaryBn.trim().slice(0, 600),
    summaryEn: item.summaryEn.trim().slice(0, 600),
    homeStepsBn: item.homeStepsBn.trim().slice(0, 2500),
    homeStepsEn: item.homeStepsEn.trim().slice(0, 2500),
    seeDentistBn: item.seeDentistBn.trim().slice(0, 800),
    seeDentistEn: item.seeDentistEn.trim().slice(0, 800),
    sortOrder: Math.max(0, Math.min(999, Math.floor(item.sortOrder || 1))),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'care_guides', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'care_guides'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'care_guides');
  }
}

function sanitizeResourceUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:application/pdf;base64,')) {
    return trimmed.length <= 700000 ? trimmed : '';
  }
  return normalizeOptionalUrl(trimmed, 1000);
}

function sanitizeResourceAttachments(raw: unknown): ResourceAttachment[] {
  if (!Array.isArray(raw)) return [];
  const allowedKinds = new Set(['pdf', 'slides', 'notes', 'link', 'software']);
  return raw
    .slice(0, 50)
    .map((entry, idx): ResourceAttachment | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const url = sanitizeResourceUrl(obj.url);
      const downloadUrl = sanitizeResourceUrl(obj.downloadUrl);
      if (!url && !downloadUrl) return null;
      const kind =
        typeof obj.kind === 'string' && allowedKinds.has(obj.kind)
          ? (obj.kind as ResourceAttachment['kind'])
          : 'link';
      const nameBn = String(obj.nameBn ?? obj.nameEn ?? '').trim().slice(0, 200);
      const nameEn = String(obj.nameEn ?? obj.nameBn ?? '').trim().slice(0, 200);
      if (!nameBn && !nameEn) return null;
      const sizeLabel = String(obj.sizeLabel ?? '').trim().slice(0, 60);
      return {
        id: String(obj.id ?? `att-${idx + 1}`).trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || `att-${idx + 1}`,
        nameBn: nameBn || nameEn,
        nameEn: nameEn || nameBn,
        kind,
        url,
        ...(downloadUrl ? { downloadUrl } : {}),
        ...(sizeLabel ? { sizeLabel } : {}),
      };
    })
    .filter((item): item is ResourceAttachment => item !== null);
}

export async function saveResourceToDb(
  authorUid: string,
  item: Omit<StudyResourceItem, 'id'>,
  existingId?: string
): Promise<string> {
  const cleanAttachments = sanitizeResourceAttachments(item.attachments);
  const cleanDownloadUrl = sanitizeResourceUrl(item.downloadUrl);
  const cleanFileName = (item.fileName ?? '').trim().slice(0, 200);
  const cleanSizeLabel = (item.fileSizeLabel ?? '').trim().slice(0, 60);

  const payload = {
    subject: item.subject,
    resourceType: item.resourceType,
    titleBn: item.titleBn.trim().slice(0, 240),
    titleEn: item.titleEn.trim().slice(0, 240),
    descriptionBn: item.descriptionBn.trim().slice(0, 1200),
    descriptionEn: item.descriptionEn.trim().slice(0, 1200),
    url: sanitizeResourceUrl(item.url),
    downloadUrl: cleanDownloadUrl,
    fileName: cleanFileName,
    fileSizeLabel: cleanSizeLabel,
    attachments: cleanAttachments,
    sortOrder: Math.max(0, Math.min(999, Math.floor(item.sortOrder || 1))),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(requireDb(), 'resources', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(requireDb(), 'resources'), {
      ...payload,
      authorUid,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'resources');
  }
}

export async function deleteDocumentFromDb(
  colName: ContentCollectionName | 'messages',
  id: string
): Promise<void> {
  try {
    await deleteDoc(doc(requireDb(), colName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function submitContactMessageToDb(input: ContactFormInput): Promise<string> {
  try {
    const validTopics: ContactTopicKey[] = ['general', 'student', 'collaboration', 'other'];
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      subject: input.subject.trim().slice(0, 200),
      message: input.message.trim().slice(0, 4000),
      read: false,
      createdAt: serverTimestamp(),
    };
    if (input.topic && validTopics.includes(input.topic)) {
      payload.topic = input.topic;
    }
    const created = await addDoc(collection(requireDb(), 'messages'), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'messages');
  }
}

export async function fetchMessagesForAdmin(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(requireDb(), 'messages'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawTopic = typeof data.topic === 'string' ? data.topic : undefined;
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        topic:
          rawTopic === 'general' || rawTopic === 'student' || rawTopic === 'collaboration' || rawTopic === 'other'
            ? rawTopic
            : undefined,
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        read: Boolean(data.read),
        createdAtLabel: formatCreatedAt(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  }
}

export async function toggleMessageReadInDb(id: string, read: boolean): Promise<void> {
  try {
    await updateDoc(doc(requireDb(), 'messages', id), { read });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
  }
}

export async function seedInitialContentToDb(authorUid: string): Promise<void> {
  try {
    const batch = writeBatch(requireDb());

    batch.set(doc(requireDb(), 'site_profile', 'main'), {
      ...DEFAULT_PROFILE,
      updatedAt: serverTimestamp(),
    });

    for (const post of INITIAL_POSTS) {
      batch.set(doc(requireDb(), 'posts', post.id), {
        category: post.category,
        titleBn: post.titleBn,
        titleEn: post.titleEn,
        contentBn: post.contentBn,
        contentEn: post.contentEn,
        dateLabelBn: post.dateLabelBn,
        dateLabelEn: post.dateLabelEn,
        imageUrl: post.imageUrl ?? '',
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of INITIAL_GALLERY) {
      batch.set(doc(requireDb(), 'gallery', item.id), {
        category: item.category,
        titleBn: item.titleBn,
        titleEn: item.titleEn,
        locationBn: item.locationBn,
        locationEn: item.locationEn,
        captionBn: item.captionBn,
        captionEn: item.captionEn,
        dateLabelBn: item.dateLabelBn,
        dateLabelEn: item.dateLabelEn,
        exif: item.exif,
        imageUrl: item.imageUrl ?? '',
        featured: Boolean(item.featured),
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const video of INITIAL_VIDEOS) {
      batch.set(doc(requireDb(), 'videos', video.id), {
        category: video.category,
        titleBn: video.titleBn,
        titleEn: video.titleEn,
        descriptionBn: video.descriptionBn,
        descriptionEn: video.descriptionEn,
        duration: video.duration,
        dateLabelBn: video.dateLabelBn,
        dateLabelEn: video.dateLabelEn,
        thumbnailUrl: video.thumbnailUrl ?? '',
        youtubeUrl: video.youtubeUrl ?? '',
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const article of INITIAL_ARTICLES) {
      batch.set(doc(requireDb(), 'articles', article.id), {
        category: article.category,
        titleBn: article.titleBn,
        titleEn: article.titleEn,
        subtitleBn: article.subtitleBn,
        subtitleEn: article.subtitleEn,
        bodyBn: article.bodyBn,
        bodyEn: article.bodyEn,
        takeawaysBn: article.takeawaysBn,
        takeawaysEn: article.takeawaysEn,
        dateLabelBn: article.dateLabelBn,
        dateLabelEn: article.dateLabelEn,
        readMinutes: article.readMinutes,
        coverUrl: article.coverUrl ?? '',
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const ms of INITIAL_MILESTONES) {
      batch.set(doc(requireDb(), 'milestones', ms.id), {
        category: ms.category,
        periodBn: ms.periodBn,
        periodEn: ms.periodEn,
        titleBn: ms.titleBn,
        titleEn: ms.titleEn,
        institutionBn: ms.institutionBn,
        institutionEn: ms.institutionEn,
        descriptionBn: ms.descriptionBn,
        descriptionEn: ms.descriptionEn,
        sortOrder: ms.sortOrder,
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const faq of INITIAL_FAQS) {
      batch.set(doc(requireDb(), 'faqs', faq.id), {
        questionBn: faq.questionBn,
        questionEn: faq.questionEn,
        answerBn: faq.answerBn,
        answerEn: faq.answerEn,
        sortOrder: faq.sortOrder,
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const guide of INITIAL_CARE_GUIDES) {
      batch.set(doc(requireDb(), 'care_guides', guide.id), {
        urgency: guide.urgency,
        titleBn: guide.titleBn,
        titleEn: guide.titleEn,
        summaryBn: guide.summaryBn,
        summaryEn: guide.summaryEn,
        homeStepsBn: guide.homeStepsBn,
        homeStepsEn: guide.homeStepsEn,
        seeDentistBn: guide.seeDentistBn,
        seeDentistEn: guide.seeDentistEn,
        sortOrder: guide.sortOrder,
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const res of INITIAL_RESOURCES) {
      batch.set(doc(requireDb(), 'resources', res.id), {
        subject: res.subject,
        resourceType: res.resourceType,
        titleBn: res.titleBn,
        titleEn: res.titleEn,
        descriptionBn: res.descriptionBn,
        descriptionEn: res.descriptionEn,
        url: res.url,
        sortOrder: res.sortOrder,
        published: true,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export interface SiteBackupPayload {
  version: 1;
  exportedAt: string;
  profile: SiteProfile;
  siteTexts: SiteTextsDoc;
  posts: PostItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  articles: ArticleItem[];
  milestones: MilestoneItem[];
  faqs: FaqItem[];
  guides: CareGuideItem[];
  resources: StudyResourceItem[];
}

export function buildBackupPayload(data: Omit<SiteBackupPayload, 'version' | 'exportedAt'>): SiteBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };
}

function sanitizeDocId(raw: unknown, prefix: string, index: number): string {
  const s = typeof raw === 'string' ? raw.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
  return s.length >= 1 && s.length <= 120 ? s : `${prefix}-${Date.now()}-${index}`;
}

export async function restoreBackupToDb(authorUid: string, payload: SiteBackupPayload): Promise<number> {
  const database = requireDb();
  let count = 0;

  if (payload.profile) {
    await saveSiteProfileToDb(payload.profile);
    count += 1;
  }
  if (payload.siteTexts) {
    await saveSiteTextsToDb(payload.siteTexts);
    count += 1;
  }

  const batch = writeBatch(database);
  const ts = serverTimestamp();

  (payload.posts ?? []).slice(0, 40).forEach((p, i) => {
    const id = sanitizeDocId(p.id, 'post', i);
    batch.set(
      doc(database, 'posts', id),
      {
        category: p.category,
        titleBn: String(p.titleBn || p.titleEn || '').slice(0, 240),
        titleEn: String(p.titleEn || p.titleBn || '').slice(0, 240),
        contentBn: String(p.contentBn || p.contentEn || '').slice(0, 4000),
        contentEn: String(p.contentEn || p.contentBn || '').slice(0, 4000),
        dateLabelBn: String(p.dateLabelBn ?? '').slice(0, 80),
        dateLabelEn: String(p.dateLabelEn ?? '').slice(0, 80),
        imageUrl: sanitizeImageField(p.imageUrl),
        ...(typeof p.likes === 'number' && Number.isFinite(p.likes) && p.likes >= 0
          ? { likes: Math.min(10000000, Math.floor(p.likes)) }
          : {}),
        published: p.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.gallery ?? []).slice(0, 40).forEach((g, i) => {
    const id = sanitizeDocId(g.id, 'gal', i);
    batch.set(
      doc(database, 'gallery', id),
      {
        category: g.category,
        titleBn: String(g.titleBn || g.titleEn || '').slice(0, 200),
        titleEn: String(g.titleEn || g.titleBn || '').slice(0, 200),
        locationBn: String(g.locationBn ?? '').slice(0, 160),
        locationEn: String(g.locationEn ?? '').slice(0, 160),
        captionBn: String(g.captionBn ?? '').slice(0, 800),
        captionEn: String(g.captionEn ?? '').slice(0, 800),
        dateLabelBn: String(g.dateLabelBn ?? '').slice(0, 80),
        dateLabelEn: String(g.dateLabelEn ?? '').slice(0, 80),
        exif: String(g.exif ?? '').slice(0, 200),
        imageUrl: sanitizeImageField(g.imageUrl),
        ...(g.artworkVariant ? { artworkVariant: String(g.artworkVariant).slice(0, 40) } : {}),
        featured: Boolean(g.featured),
        published: g.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.videos ?? []).slice(0, 40).forEach((v, i) => {
    const id = sanitizeDocId(v.id, 'vid', i);
    batch.set(
      doc(database, 'videos', id),
      {
        category: v.category,
        titleBn: String(v.titleBn || v.titleEn || '').slice(0, 240),
        titleEn: String(v.titleEn || v.titleBn || '').slice(0, 240),
        descriptionBn: String(v.descriptionBn ?? '').slice(0, 1500),
        descriptionEn: String(v.descriptionEn ?? '').slice(0, 1500),
        duration: String(v.duration || '05:00').slice(0, 20),
        dateLabelBn: String(v.dateLabelBn ?? '').slice(0, 80),
        dateLabelEn: String(v.dateLabelEn ?? '').slice(0, 80),
        ...(v.viewsLabelBn ? { viewsLabelBn: String(v.viewsLabelBn).slice(0, 80) } : {}),
        ...(v.viewsLabelEn ? { viewsLabelEn: String(v.viewsLabelEn).slice(0, 80) } : {}),
        ...(v.artworkVariant ? { artworkVariant: String(v.artworkVariant).slice(0, 40) } : {}),
        thumbnailUrl: sanitizeImageField(v.thumbnailUrl),
        youtubeUrl: normalizeOptionalUrl(v.youtubeUrl, 400),
        published: v.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.articles ?? []).slice(0, 40).forEach((a, i) => {
    const id = sanitizeDocId(a.id, 'art', i);
    batch.set(
      doc(database, 'articles', id),
      {
        category: a.category,
        titleBn: String(a.titleBn || a.titleEn || '').slice(0, 240),
        titleEn: String(a.titleEn || a.titleBn || '').slice(0, 240),
        subtitleBn: String(a.subtitleBn ?? '').slice(0, 500),
        subtitleEn: String(a.subtitleEn ?? '').slice(0, 500),
        bodyBn: String(a.bodyBn || a.bodyEn || '').slice(0, 20000),
        bodyEn: String(a.bodyEn || a.bodyBn || '').slice(0, 20000),
        takeawaysBn: String(a.takeawaysBn ?? '').slice(0, 2000),
        takeawaysEn: String(a.takeawaysEn ?? '').slice(0, 2000),
        dateLabelBn: String(a.dateLabelBn ?? '').slice(0, 80),
        dateLabelEn: String(a.dateLabelEn ?? '').slice(0, 80),
        readMinutes: Math.max(1, Math.min(180, Math.floor(a.readMinutes || 4))),
        ...(a.artworkVariant ? { artworkVariant: String(a.artworkVariant).slice(0, 40) } : {}),
        coverUrl: sanitizeImageField(a.coverUrl),
        published: a.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.milestones ?? []).slice(0, 40).forEach((m, i) => {
    const id = sanitizeDocId(m.id, 'ms', i);
    batch.set(
      doc(database, 'milestones', id),
      {
        category: m.category,
        periodBn: String(m.periodBn ?? '').slice(0, 80),
        periodEn: String(m.periodEn ?? '').slice(0, 80),
        titleBn: String(m.titleBn || m.titleEn || '').slice(0, 200),
        titleEn: String(m.titleEn || m.titleBn || '').slice(0, 200),
        institutionBn: String(m.institutionBn ?? '').slice(0, 200),
        institutionEn: String(m.institutionEn ?? '').slice(0, 200),
        descriptionBn: String(m.descriptionBn ?? '').slice(0, 1200),
        descriptionEn: String(m.descriptionEn ?? '').slice(0, 1200),
        sortOrder: Math.max(0, Math.min(999, Math.floor(m.sortOrder ?? i + 1))),
        published: m.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.faqs ?? []).slice(0, 40).forEach((f, i) => {
    const id = sanitizeDocId(f.id, 'faq', i);
    batch.set(
      doc(database, 'faqs', id),
      {
        questionBn: String(f.questionBn || f.questionEn || '').slice(0, 300),
        questionEn: String(f.questionEn || f.questionBn || '').slice(0, 300),
        answerBn: String(f.answerBn || f.answerEn || '').slice(0, 2000),
        answerEn: String(f.answerEn || f.answerBn || '').slice(0, 2000),
        sortOrder: Math.max(0, Math.min(999, Math.floor(f.sortOrder ?? i + 1))),
        published: f.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.guides ?? []).slice(0, 40).forEach((g, i) => {
    const id = sanitizeDocId(g.id, 'guide', i);
    batch.set(
      doc(database, 'care_guides', id),
      {
        urgency: g.urgency,
        titleBn: String(g.titleBn || g.titleEn || '').slice(0, 200),
        titleEn: String(g.titleEn || g.titleBn || '').slice(0, 200),
        summaryBn: String(g.summaryBn ?? '').slice(0, 600),
        summaryEn: String(g.summaryEn ?? '').slice(0, 600),
        homeStepsBn: String(g.homeStepsBn ?? '').slice(0, 2500),
        homeStepsEn: String(g.homeStepsEn ?? '').slice(0, 2500),
        seeDentistBn: String(g.seeDentistBn ?? '').slice(0, 800),
        seeDentistEn: String(g.seeDentistEn ?? '').slice(0, 800),
        sortOrder: Math.max(0, Math.min(999, Math.floor(g.sortOrder ?? i + 1))),
        published: g.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  (payload.resources ?? []).slice(0, 40).forEach((r, i) => {
    const id = sanitizeDocId(r.id, 'res', i);
    batch.set(
      doc(database, 'resources', id),
      {
        subject: r.subject,
        resourceType: r.resourceType,
        titleBn: String(r.titleBn || r.titleEn || '').slice(0, 240),
        titleEn: String(r.titleEn || r.titleBn || '').slice(0, 240),
        descriptionBn: String(r.descriptionBn ?? '').slice(0, 1200),
        descriptionEn: String(r.descriptionEn ?? '').slice(0, 1200),
        url: sanitizeResourceUrl(r.url),
        downloadUrl: sanitizeResourceUrl(r.downloadUrl),
        fileName: String(r.fileName ?? '').trim().slice(0, 200),
        fileSizeLabel: String(r.fileSizeLabel ?? '').trim().slice(0, 60),
        attachments: sanitizeResourceAttachments(r.attachments),
        sortOrder: Math.max(0, Math.min(999, Math.floor(r.sortOrder ?? i + 1))),
        published: r.published !== false,
        authorUid,
        createdAt: ts,
        updatedAt: ts,
      },
      { merge: true }
    );
    count += 1;
  });

  await batch.commit();
  return count;
}

const VALID_ITEM_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function makeLikeKey(targetType: LikeTargetType, targetId: string): string {
  const safeId = targetId.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return `${targetType}_${safeId}`;
}

export async function fetchItemLikesMap(): Promise<Record<string, number>> {
  if (!db) return {};
  try {
    const q = query(collection(db, 'item_likes'), limit(200));
    const snap = await getDocs(q);
    const out: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const rawCount = (d.data() as Record<string, unknown>).count;
      if (typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount >= 0) {
        out[d.id] = Math.floor(rawCount);
      }
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'item_likes');
  }
}

export function subscribeItemLikesMap(
  onUpdate: (counts: Record<string, number>) => void,
  onError?: () => void
): () => void {
  if (!db) return () => {};
  const q = query(collection(db, 'item_likes'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const out: Record<string, number> = {};
      snap.docs.forEach((d) => {
        const rawCount = (d.data() as Record<string, unknown>).count;
        if (typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount >= 0) {
          out[d.id] = Math.floor(rawCount);
        }
      });
      onUpdate(out);
    },
    () => {
      onError?.();
    }
  );
}

export async function toggleItemLikeInDb(
  targetType: LikeTargetType,
  targetId: string,
  shouldLike: boolean,
  baseCount = 0
): Promise<number> {
  const cleanId = targetId.trim();
  if (!VALID_ITEM_ID_RE.test(cleanId)) {
    throw new Error('Invalid item ID for like counter.');
  }
  const database = requireDb();
  const key = makeLikeKey(targetType, cleanId);
  const likeRef = doc(database, 'item_likes', key);

  try {
    return await runTransaction(database, async (tx) => {
      const snap = await tx.get(likeRef);
      if (!snap.exists()) {
        const safeBase = Number.isFinite(baseCount) ? Math.max(0, Math.floor(baseCount)) : 0;
        const initial = shouldLike
          ? Math.min(10000000, safeBase + 1)
          : Math.max(0, safeBase - 1);
        if (initial <= 0) return 0;
        tx.set(likeRef, {
          targetType,
          targetId: cleanId,
          count: initial,
          updatedAt: serverTimestamp(),
        });
        return initial;
      }
      const data = snap.data() as Record<string, unknown>;
      const current =
        typeof data.count === 'number' && Number.isFinite(data.count) && data.count >= 0
          ? Math.floor(data.count)
          : 0;
      const next = shouldLike ? Math.min(10000000, current + 1) : Math.max(0, current - 1);
      if (next === current) return current;
      tx.update(likeRef, {
        count: next,
        updatedAt: serverTimestamp(),
      });
      return next;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `item_likes/${key}`);
  }
}

function sanitizeSafeSettingsUrl(raw: string | undefined): string {
  const normalized = normalizeOptionalUrl(raw, 400);
  if (!normalized) return '';
  if (normalized.startsWith('/')) return normalized;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? normalized : '';
  } catch {
    return '';
  }
}

function parseSiteSettingsData(data: Record<string, unknown>): SiteSettingsDoc {
  return {
    locationPromptEnabled:
      typeof data.locationPromptEnabled === 'boolean'
        ? data.locationPromptEnabled
        : DEFAULT_SITE_SETTINGS.locationPromptEnabled,
    noticeEnabled:
      typeof data.noticeEnabled === 'boolean'
        ? data.noticeEnabled
        : DEFAULT_SITE_SETTINGS.noticeEnabled,
    noticeTitleBn: String(data.noticeTitleBn ?? '').slice(0, 160),
    noticeTitleEn: String(data.noticeTitleEn ?? '').slice(0, 160),
    noticeBodyBn: String(data.noticeBodyBn ?? '').slice(0, 1500),
    noticeBodyEn: String(data.noticeBodyEn ?? '').slice(0, 1500),
    noticeCtaLabelBn: String(data.noticeCtaLabelBn ?? '').slice(0, 80),
    noticeCtaLabelEn: String(data.noticeCtaLabelEn ?? '').slice(0, 80),
    noticeCtaUrl: sanitizeSafeSettingsUrl(
      typeof data.noticeCtaUrl === 'string' ? data.noticeCtaUrl : ''
    ),
    updatedAt: data.updatedAt,
  };
}

export async function fetchSiteSettings(): Promise<SiteSettingsDoc | null> {
  if (!db) return null;
  const path = 'site_settings/main';
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'main'));
    if (!snap.exists()) return null;
    return parseSiteSettingsData(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettingsToDb(settings: SiteSettingsDoc): Promise<void> {
  const path = 'site_settings/main';
  try {
    await setDoc(doc(requireDb(), 'site_settings', 'main'), {
      locationPromptEnabled: Boolean(settings.locationPromptEnabled),
      noticeEnabled: Boolean(settings.noticeEnabled),
      noticeTitleBn: settings.noticeTitleBn.trim().slice(0, 160),
      noticeTitleEn: settings.noticeTitleEn.trim().slice(0, 160),
      noticeBodyBn: settings.noticeBodyBn.trim().slice(0, 1500),
      noticeBodyEn: settings.noticeBodyEn.trim().slice(0, 1500),
      noticeCtaLabelBn: settings.noticeCtaLabelBn.trim().slice(0, 80),
      noticeCtaLabelEn: settings.noticeCtaLabelEn.trim().slice(0, 80),
      noticeCtaUrl: sanitizeSafeSettingsUrl(settings.noticeCtaUrl),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SaveVisitorLocationInput {
  lat: number;
  lng: number;
  accuracy: number;
  deviceType: 'mobile' | 'desktop';
  language: Language;
  userAgentShort: string;
  pagePath: string;
}

export async function saveVisitorLocationToDb(input: SaveVisitorLocationInput): Promise<string> {
  const database = requireDb();
  const safeLat = Math.max(-90, Math.min(90, Number(input.lat)));
  const safeLng = Math.max(-180, Math.min(180, Number(input.lng)));
  const safeAccuracy = Math.max(0, Math.min(100000, Math.round(Number(input.accuracy) || 0)));
  if (!Number.isFinite(safeLat) || !Number.isFinite(safeLng)) {
    throw new Error('Invalid coordinates.');
  }
  const regionCode: 'BD' | 'INTL' = isBangladeshCoords(safeLat, safeLng) ? 'BD' : 'INTL';

  try {
    const created = await addDoc(collection(database, 'visitor_locations'), {
      lat: Number(safeLat.toFixed(6)),
      lng: Number(safeLng.toFixed(6)),
      accuracy: safeAccuracy,
      regionCode,
      deviceType: input.deviceType === 'mobile' ? 'mobile' : 'desktop',
      language: input.language === 'en' ? 'en' : 'bn',
      userAgentShort: input.userAgentShort.trim().slice(0, 160),
      pagePath: (input.pagePath.trim() || '/').slice(0, 200),
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'visitor_locations');
  }
}

function formatVisitorTimestamp(raw: unknown): { label: string; ms: number } {
  if (
    raw &&
    typeof raw === 'object' &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
    const d = (raw as { toDate: () => Date }).toDate();
    return {
      label: d.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      ms: d.getTime(),
    };
  }
  return { label: formatDateLabel(new Date(), 'en'), ms: 0 };
}

export async function fetchVisitorLocationsForAdmin(): Promise<VisitorLocationItem[]> {
  try {
    const q = query(collection(requireDb(), 'visitor_locations'), limit(200));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = formatVisitorTimestamp(data.createdAt);
      return {
        id: d.id,
        lat: Number(data.lat ?? 0),
        lng: Number(data.lng ?? 0),
        accuracy: Number(data.accuracy ?? 0),
        regionCode: (data.regionCode === 'BD' ? 'BD' : 'INTL') as 'BD' | 'INTL',
        deviceType: (data.deviceType === 'mobile' ? 'mobile' : 'desktop') as 'mobile' | 'desktop',
        language: (data.language === 'en' ? 'en' : 'bn') as Language,
        userAgentShort: String(data.userAgentShort ?? ''),
        pagePath: String(data.pagePath ?? '/'),
        createdAtLabel: ts.label,
        createdAtMs: ts.ms,
      };
    });
    return items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'visitor_locations');
  }
}

export async function deleteVisitorLocationFromDb(id: string): Promise<void> {
  try {
    await deleteDoc(doc(requireDb(), 'visitor_locations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `visitor_locations/${id}`);
  }
}

export async function clearAllVisitorLocationsFromDb(): Promise<number> {
  const database = requireDb();
  try {
    const q = query(collection(database, 'visitor_locations'), limit(200));
    const snap = await getDocs(q);
    if (snap.empty) return 0;
    const batch = writeBatch(database);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    return snap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'visitor_locations');
  }
}


