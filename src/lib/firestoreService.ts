import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  ArticleItem,
  ContactFormInput,
  ContactMessage,
  FaqItem,
  GalleryItem,
  Language,
  MilestoneItem,
  PostItem,
  SiteProfile,
  VideoItem,
} from '../types/portfolio';
import {
  DEFAULT_PROFILE,
  INITIAL_ARTICLES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_MILESTONES,
  INITIAL_POSTS,
  INITIAL_VIDEOS,
} from '../data/seedData';
import { formatDateLabel, searchDatabaseRecords } from '../utils/portfolioLogic';

export interface PublicSiteData {
  profile: SiteProfile | null;
  posts: PostItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  articles: ArticleItem[];
  milestones: MilestoneItem[];
  faqs: FaqItem[];
  hasDatabaseContent: boolean;
}

const MAX_IMAGE_FIELD_LENGTH = 250000;

function sanitizeImageField(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) {
    return trimmed.length <= MAX_IMAGE_FIELD_LENGTH ? trimmed : '';
  }
  return trimmed.slice(0, 600);
}

function requireDb() {
  if (!db) {
    throw new Error('Firebase database is not configured. Add VITE_FIREBASE_* environment variables.');
  }
  return db;
}

export async function setItemPublishedInDb(
  colName: 'posts' | 'gallery' | 'videos' | 'articles' | 'milestones' | 'faqs',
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
      messengerUrl: String(data.messengerUrl || DEFAULT_PROFILE.messengerUrl),
      whatsappUrl: String(data.whatsappUrl || DEFAULT_PROFILE.whatsappUrl),
      telegramUrl: String(data.telegramUrl || DEFAULT_PROFILE.telegramUrl),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchCollection<T>(
  name: 'posts' | 'gallery' | 'videos' | 'articles' | 'milestones' | 'faqs',
  includeDrafts = false
): Promise<T[]> {
  if (!db) return [];
  try {
    const ref = collection(db, name);
    const q = includeDrafts
      ? query(ref, limit(50))
      : query(ref, where('published', '==', true), limit(50));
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
      posts: [],
      gallery: [],
      videos: [],
      articles: [],
      milestones: [],
      faqs: [],
      hasDatabaseContent: false,
    };
  }
  const [profileRes, postsRes, galleryRes, videosRes, articlesRes, milestonesRes, faqsRes] =
    await Promise.allSettled([
      fetchPublicProfile(),
      fetchCollection<PostItem>('posts', false),
      fetchCollection<GalleryItem>('gallery', false),
      fetchCollection<VideoItem>('videos', false),
      fetchCollection<ArticleItem>('articles', false),
      fetchCollection<MilestoneItem>('milestones', false),
      fetchCollection<FaqItem>('faqs', false),
    ]);

  const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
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

  const hasDatabaseContent = Boolean(
    profile ||
      posts.length > 0 ||
      gallery.length > 0 ||
      videos.length > 0 ||
      articles.length > 0 ||
      milestones.length > 0 ||
      faqs.length > 0
  );

  return {
    profile,
    posts,
    gallery,
    videos,
    articles,
    milestones,
    faqs,
    hasDatabaseContent,
  };
}

export async function searchFirestoreDatabase(queryText: string, lang: Language) {
  if (!db) {
    return {
      results: [],
      source: 'empty' as const,
      counts: { posts: 0, gallery: 0, videos: 0, articles: 0 },
    };
  }
  const [postsRes, galleryRes, videosRes, articlesRes] = await Promise.allSettled([
    fetchCollection<PostItem>('posts', false),
    fetchCollection<GalleryItem>('gallery', false),
    fetchCollection<VideoItem>('videos', false),
    fetchCollection<ArticleItem>('articles', false),
  ]);

  const posts = postsRes.status === 'fulfilled' ? postsRes.value : [];
  const gallery = galleryRes.status === 'fulfilled' ? galleryRes.value : [];
  const videos = videosRes.status === 'fulfilled' ? videosRes.value : [];
  const articles = articlesRes.status === 'fulfilled' ? articlesRes.value : [];

  const hasAny =
    posts.length > 0 || gallery.length > 0 || videos.length > 0 || articles.length > 0;

  return {
    results: searchDatabaseRecords(queryText, lang, {
      posts,
      gallery,
      videos,
      articles,
    }),
    source: hasAny ? ('database' as const) : ('empty' as const),
    counts: {
      posts: posts.length,
      gallery: gallery.length,
      videos: videos.length,
      articles: articles.length,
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
      email: profile.email.trim().slice(0, 160),
      avatarUrl: sanitizeImageField(profile.avatarUrl),
      facebookUrl: profile.facebookUrl.trim().slice(0, 300),
      instagramUrl: profile.instagramUrl.trim().slice(0, 300),
      linkedinUrl: profile.linkedinUrl.trim().slice(0, 300),
      tiktokUrl: profile.tiktokUrl.trim().slice(0, 300),
      youtubeUrl: profile.youtubeUrl.trim().slice(0, 300),
      xUrl: profile.xUrl.trim().slice(0, 300),
      messengerUrl: (profile.messengerUrl ?? '').trim().slice(0, 300),
      whatsappUrl: (profile.whatsappUrl ?? '').trim().slice(0, 300),
      telegramUrl: (profile.telegramUrl ?? '').trim().slice(0, 300),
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
    likes: Math.max(0, Math.floor(post.likes || 0)),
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
    viewsLabelBn: video.viewsLabelBn.trim().slice(0, 80),
    viewsLabelEn: video.viewsLabelEn.trim().slice(0, 80),
    thumbnailUrl: sanitizeImageField(video.thumbnailUrl),
    youtubeUrl: (video.youtubeUrl ?? '').trim().slice(0, 400),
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

export async function deleteDocumentFromDb(
  colName: 'posts' | 'gallery' | 'videos' | 'articles' | 'milestones' | 'faqs' | 'messages',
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
    const created = await addDoc(collection(requireDb(), 'messages'), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      subject: input.subject.trim().slice(0, 200),
      message: input.message.trim().slice(0, 4000),
      read: false,
      createdAt: serverTimestamp(),
    });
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
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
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
        likes: post.likes,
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
        viewsLabelBn: video.viewsLabelBn,
        viewsLabelEn: video.viewsLabelEn,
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

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
