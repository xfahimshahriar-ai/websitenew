import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Keyboard,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  MessageSquareText,
  Moon,
  Package,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  Tag,
  Trash2,
  Type,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  buildBackupPayload,
  clearAllVisitorLocationsFromDb,
  deleteDocumentFromDb,
  deleteVisitorLocationFromDb,
  fetchCollection,
  fetchMessagesForAdmin,
  fetchSiteSettings,
  fetchSiteTexts,
  fetchVisitorLocationsForAdmin,
  restoreBackupToDb,
  saveArticleToDb,
  saveCareGuideToDb,
  saveFaqToDb,
  saveGalleryToDb,
  saveMilestoneToDb,
  savePostToDb,
  saveResourceToDb,
  saveSiteProfileToDb,
  saveSiteSettingsToDb,
  saveSiteTextsToDb,
  saveVideoToDb,
  seedInitialContentToDb,
  setItemPublishedInDb,
  toggleMessageReadInDb,
  type ContentCollectionName,
  type SiteBackupPayload,
} from '../lib/firestoreService';
import {
  buildFullSiteTextsDoc,
  EMPTY_SITE_TEXTS,
  SITE_TEXT_FIELDS,
  SITE_TEXT_GROUPS,
  type SiteTextKey,
  type SiteTextsDoc,
} from '../data/siteTexts';
import type {
  ArticleItem,
  CareGuideItem,
  ContactMessage,
  FaqItem,
  GalleryItem,
  GuideUrgency,
  Language,
  MilestoneCategory,
  MilestoneItem,
  PostItem,
  ResourceAttachment,
  ResourceSubjectKey,
  ResourceTypeKey,
  SiteProfile,
  SiteSettingsDoc,
  StudyResourceItem,
  ThemeMode,
  VideoItem,
  VisitorLocationItem,
} from '../types/portfolio';
import {
  DEFAULT_SITE_SETTINGS,
  estimateReadingMinutes,
  formatBytesLabel,
  formatDateLabel,
  formatNumberForLang,
  isPdfDataUrl,
  isValidImageSource,
} from '../utils/portfolioLogic';
import {
  addCustomCategory,
  applyCustomTagAssignment,
  materializeDefaultCategoriesInSiteTexts,
  preserveCustomCategoryKeys,
  removeItemTagAssignment,
  resolveItemCategoryId,
  resolveItemCategoryLabel,
  toSafeFirestoreCategory,
  type CustomizableSection,
} from '../utils/customCategories';
import { CATEGORY_LABELS } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { AdminCategoriesTab } from './AdminCategoriesTab';
import { AdminVisitorsTab } from './AdminVisitorsTab';
import { CategoryTagField } from './CategoryTagField';
import { ImageUploadField } from './ImageUploadField';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'texts'
  | 'categories'
  | 'posts'
  | 'gallery'
  | 'videos'
  | 'articles'
  | 'guides'
  | 'resources'
  | 'milestones'
  | 'faqs'
  | 'messages'
  | 'visitors';

interface AdminPanelModalProps {
  isOpen: boolean;
  lang: Language;
  theme: ThemeMode;
  user: User | null;
  authReady: boolean;
  currentProfile: SiteProfile;
  currentSiteTexts?: SiteTextsDoc;
  currentSiteSettings?: SiteSettingsDoc;
  onToggleTheme: () => void;
  onSetLang: (lang: Language) => void;
  onClose: () => void;
  onDataChanged: () => Promise<void>;
  onToast: (message: string) => void;
}

function formatAdminError(err: unknown, isEn: boolean, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  let detail = raw;
  let contextLabel = '';
  try {
    const parsed = JSON.parse(raw) as {
      error?: string;
      operationType?: string;
      path?: string;
    };
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
    }
    if (parsed?.path || parsed?.operationType) {
      const parts = [parsed.operationType, parsed.path].filter(Boolean);
      contextLabel = ` [${parts.join(': ')}]`;
    }
  } catch {
    // plain error message
  }
  const lower = detail.toLowerCase();
  if (lower.includes('not configured') || lower.includes('vite_firebase')) {
    return isEn
      ? 'Firebase is not configured. Add VITE_FIREBASE_* environment variables in your host and rebuild.'
      : 'Firebase এখনো কনফিগার করা হয়নি। হোস্টিংয়ে VITE_FIREBASE_* ভ্যারিয়েবল যুক্ত করে পুনরায় ডিপ্লয় করুন।';
  }
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return isEn
      ? `Permission denied while saving${contextLabel}. Make sure the latest firestore.rules are published in Firebase Console and you are signed in with verified ${ADMIN_EMAIL}.`
      : `সেভ করার অনুমতি মেলেনি${contextLabel}। অনুগ্রহ করে Firebase Console → Firestore Database → Rules-এ সর্বশেষ firestore.rules পেস্ট করে Publish করুন এবং ${ADMIN_EMAIL} দিয়ে আবার লগইন করুন।`;
  }
  if (lower.includes('no document to update') || lower.includes('not-found')) {
    return isEn
      ? `Record not found in database${contextLabel}. Click "Seed Initial Data" in Overview first, or add it as a new item.`
      : `ডাটাবেসে এই রেকর্ডটি পাওয়া যায়নি${contextLabel}। আগে Overview ট্যাব থেকে প্রাথমিক ডেটা সেভ করুন অথবা নতুন হিসেবে যোগ করুন।`;
  }
  if (lower.includes('unauthenticated') || lower.includes('requires-recent-login')) {
    return isEn
      ? 'Your session expired. Please sign out and sign in again with Google.'
      : 'আপনার লগইন সেশন শেষ হয়েছে। অনুগ্রহ করে লগ আউট করে আবার Google দিয়ে লগইন করুন।';
  }
  if (lower.includes('invalid') && lower.includes('email')) {
    return isEn
      ? 'Please enter a valid email address.'
      : 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা দিন।';
  }
  if (lower.includes('popup-closed')) {
    return isEn ? 'Google sign-in popup was closed.' : 'Google লগইন পপআপটি বন্ধ হয়ে গেছে।';
  }
  return `${detail || fallback}${contextLabel}`;
}

export function AdminPanelModal({
  isOpen,
  lang,
  theme,
  user,
  authReady,
  currentProfile,
  currentSiteTexts,
  currentSiteSettings,
  onToggleTheme,
  onSetLang,
  onClose,
  onDataChanged,
  onToast,
}: AdminPanelModalProps) {
  const isEn = lang === 'en';
  const isAuthorized = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useBodyScrollLock(isOpen);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [categorySection, setCategorySection] = useState<CustomizableSection>('post');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const lastFieldRef = useRef<{
    el: HTMLInputElement | HTMLTextAreaElement;
    start: number;
    end: number;
  } | null>(null);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkLabelInput, setLinkLabelInput] = useState('');
  const [linkUrlInput, setLinkUrlInput] = useState('');
  const [linkError, setLinkError] = useState('');

  const captureActiveField = (target: EventTarget | null) => {
    if (
      !(target instanceof HTMLTextAreaElement) &&
      !(target instanceof HTMLInputElement)
    ) {
      return;
    }
    if (target instanceof HTMLInputElement) {
      const allowedTypes = new Set(['text', 'search', '']);
      if (!allowedTypes.has(target.type)) return;
    }
    lastFieldRef.current = {
      el: target,
      start: target.selectionStart ?? target.value.length,
      end: target.selectionEnd ?? target.value.length,
    };
  };

  const handleOpenLinkInserter = () => {
    const active = lastFieldRef.current;
    let selectedText = '';
    if (active && document.contains(active.el) && active.end > active.start) {
      selectedText = active.el.value.slice(active.start, active.end).trim();
    }
    setLinkLabelInput(selectedText);
    setLinkUrlInput('');
    setLinkError('');
    setLinkModalOpen(true);
  };

  const handleInsertHyperlink = async (e: FormEvent) => {
    e.preventDefault();
    const rawUrl = linkUrlInput.trim();
    if (!rawUrl) {
      setLinkError(isEn ? 'Please enter a URL.' : 'অনুগ্রহ করে একটি লিংক (URL) দিন।');
      return;
    }
    const candidate =
      rawUrl.startsWith('#') ||
      rawUrl.startsWith('/') ||
      /^mailto:/i.test(rawUrl) ||
      /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`;
    let validUrl: string | null = null;
    try {
      if (candidate.startsWith('#') || candidate.startsWith('/')) {
        validUrl = candidate;
      } else if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(candidate)) {
        validUrl = candidate;
      } else {
        const parsed = new URL(candidate);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          validUrl = parsed.toString();
        }
      }
    } catch {
      validUrl = null;
    }
    if (!validUrl) {
      setLinkError(
        isEn
          ? 'Please enter a valid link (e.g., https://example.com).'
          : 'সঠিক লিংক দিন (যেমন: https://example.com)।'
      );
      return;
    }

    const label = linkLabelInput.trim() || rawUrl.replace(/^https?:\/\//i, '');
    const markdown = `[${label}](${validUrl})`;
    const active = lastFieldRef.current;

    if (active && document.contains(active.el)) {
      const el = active.el;
      const before = el.value.slice(0, active.start);
      const after = el.value.slice(active.end);
      const nextValue = `${before}${markdown}${after}`;
      const prototype =
        el instanceof HTMLTextAreaElement
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
      if (valueSetter) {
        valueSetter.call(el, nextValue);
      } else {
        el.value = nextValue;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      const caret = active.start + markdown.length;
      el.focus();
      try {
        el.setSelectionRange(caret, caret);
      } catch {
        // ignore selection range errors on unsupported types
      }
      lastFieldRef.current = { el, start: caret, end: caret };
      setStatusNote(
        isEn
          ? `Inserted link "${label}". Don't forget to save!`
          : `"${label}" হাইপারলিংক যুক্ত হয়েছে—পরিবর্তন রাখতে Save চাপুন!`
      );
    } else {
      try {
        await navigator.clipboard.writeText(markdown);
        setStatusNote(
          isEn
            ? `Copied link code: ${markdown} — paste it into any text field.`
            : `লিংক কোড কপি হয়েছে: ${markdown} — যেকোনো লেখার ঘরে পেস্ট করুন।`
        );
      } catch {
        setStatusNote(`${markdown}`);
      }
    }

    setLinkModalOpen(false);
  };

  const [profileDraft, setProfileDraft] = useState<SiteProfile>(currentProfile);
  const [siteTextsDraft, setSiteTextsDraft] = useState<SiteTextsDoc>(
    currentSiteTexts ?? EMPTY_SITE_TEXTS
  );
  const [siteSettingsDraft, setSiteSettingsDraft] = useState<SiteSettingsDoc>(
    currentSiteSettings ?? DEFAULT_SITE_SETTINGS
  );
  const [visitorLocations, setVisitorLocations] = useState<VisitorLocationItem[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [guides, setGuides] = useState<CareGuideItem[]>([]);
  const [resources, setResources] = useState<StudyResourceItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState({
    category: 'dental' as string,
    titleBn: '',
    titleEn: '',
    contentBn: '',
    contentEn: '',
    imageUrl: '',
    published: true,
  });

  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    category: 'campus' as string,
    titleBn: '',
    titleEn: '',
    locationBn: '',
    locationEn: '',
    captionBn: '',
    captionEn: '',
    exif: '',
    imageUrl: '',
    featured: false,
    published: true,
  });

  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoForm, setVideoForm] = useState({
    category: 'dental' as string,
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    duration: '08:00',
    thumbnailUrl: '',
    youtubeUrl: '',
    published: true,
  });

  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState({
    category: 'dentistry' as string,
    titleBn: '',
    titleEn: '',
    subtitleBn: '',
    subtitleEn: '',
    bodyBn: '',
    bodyEn: '',
    takeawaysBn: '',
    takeawaysEn: '',
    coverUrl: '',
    published: true,
  });

  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [milestoneForm, setMilestoneForm] = useState({
    category: 'education' as MilestoneCategory,
    periodBn: '',
    periodEn: '',
    titleBn: '',
    titleEn: '',
    institutionBn: '',
    institutionEn: '',
    descriptionBn: '',
    descriptionEn: '',
    sortOrder: 1,
    published: true,
  });

  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({
    questionBn: '',
    questionEn: '',
    answerBn: '',
    answerEn: '',
    sortOrder: 1,
    published: true,
  });

  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [guideForm, setGuideForm] = useState({
    urgency: 'routine' as GuideUrgency,
    titleBn: '',
    titleEn: '',
    summaryBn: '',
    summaryEn: '',
    homeStepsBn: '',
    homeStepsEn: '',
    seeDentistBn: '',
    seeDentistEn: '',
    sortOrder: 1,
    published: true,
  });

  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [resourceForm, setResourceForm] = useState({
    subject: 'general' as Exclude<ResourceSubjectKey, 'all'>,
    resourceType: 'notes' as ResourceTypeKey,
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    url: '',
    downloadUrl: '',
    fileName: '',
    fileSizeLabel: '',
    attachments: [] as ResourceAttachment[],
    sortOrder: 1,
    published: true,
  });

  const loadAdminRecords = useCallback(async () => {
    if (!isAuthorized) return;
    setBusy(true);
    setError('');
    try {
      const [p, g, v, a, ms, fq, cg, rs, m, st, ss, vl] = await Promise.all([
        fetchCollection<PostItem>('posts', true),
        fetchCollection<GalleryItem>('gallery', true),
        fetchCollection<VideoItem>('videos', true),
        fetchCollection<ArticleItem>('articles', true),
        fetchCollection<MilestoneItem>('milestones', true),
        fetchCollection<FaqItem>('faqs', true),
        fetchCollection<CareGuideItem>('care_guides', true),
        fetchCollection<StudyResourceItem>('resources', true),
        fetchMessagesForAdmin(),
        fetchSiteTexts().catch(() => null),
        fetchSiteSettings().catch(() => null),
        fetchVisitorLocationsForAdmin().catch(() => [] as VisitorLocationItem[]),
      ]);
      setPosts(p);
      setGallery(g);
      setVideos(v);
      setArticles(a);
      setMilestones([...ms].sort((x, y) => (x.sortOrder ?? 99) - (y.sortOrder ?? 99)));
      setFaqs([...fq].sort((x, y) => (x.sortOrder ?? 99) - (y.sortOrder ?? 99)));
      setGuides([...cg].sort((x, y) => (x.sortOrder ?? 99) - (y.sortOrder ?? 99)));
      setResources([...rs].sort((x, y) => (x.sortOrder ?? 99) - (y.sortOrder ?? 99)));
      setMessages(m);
      if (st) setSiteTextsDraft(st);
      if (ss) setSiteSettingsDraft(ss);
      setVisitorLocations(vl);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to load database records.'));
    } finally {
      setBusy(false);
    }
  }, [isAuthorized, isEn]);

  useEffect(() => {
    if (!isOpen) return;
    setProfileDraft(currentProfile);
    setSiteTextsDraft(currentSiteTexts ?? EMPTY_SITE_TEXTS);
    setSiteSettingsDraft(currentSiteSettings ?? DEFAULT_SITE_SETTINGS);
    setError('');
    setStatusNote('');
    setConfirmDeleteKey(null);
    if (isAuthorized) {
      void loadAdminRecords();
    }
  }, [isOpen, isAuthorized, currentProfile, currentSiteTexts, currentSiteSettings, loadAdminRecords]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    if (!auth) {
      setError(
        isEn
          ? 'Firebase is not configured yet. Add VITE_FIREBASE_* environment variables in your host.'
          : 'Firebase এখনো কনফিগার করা হয়নি। হোস্টিংয়ে VITE_FIREBASE_* ভ্যারিয়েবল যুক্ত করুন।'
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Sign-in cancelled.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  const handleSeed = async () => {
    if (!user) return;
    setBusy(true);
    setError('');
    try {
      await seedInitialContentToDb(user.uid);
      await loadAdminRecords();
      await onDataChanged();
      setStatusNote(
        isEn
          ? 'Initial bilingual profile and content saved to Firestore!'
          : 'প্রোফাইল ও প্রাথমিক ডেটা সফলভাবে ডাটাবেসে সেভ হয়েছে!'
      );
      onToast(isEn ? 'Database seeded successfully.' : 'ডাটাবেস সফলভাবে প্রস্তুত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to seed database.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (profileDraft.avatarUrl.trim() && !isValidImageSource(profileDraft.avatarUrl)) {
      setError(
        isEn
          ? 'Invalid profile image. Upload an image (WebP/JPEG/PNG under 250 KB) or paste a valid URL.'
          : 'প্রোফাইল ছবিটি সঠিক নয়। সরাসরি ইমেজ আপলোড করুন (২৫০ KB এর মধ্যে) অথবা সঠিক লিংক দিন।'
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveSiteProfileToDb(profileDraft);
      await onDataChanged();
      onToast(isEn ? 'Profile updated in database.' : 'প্রোফাইল ডাটাবেসে আপডেট হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to update profile.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSiteTexts = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setError('');
    try {
      await saveSiteTextsToDb(siteTextsDraft);
      await onDataChanged();
      const note = isEn
        ? 'All website texts saved successfully.'
        : 'ওয়েবসাইটের সকল লেখা সফলভাবে সংরক্ষিত হয়েছে।';
      setStatusNote(note);
      onToast(note);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save site texts.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSyncAllTextsToFirebase = async () => {
    if (!user) return;
    const fullTexts = materializeDefaultCategoriesInSiteTexts(
      buildFullSiteTextsDoc(siteTextsDraft)
    );
    setBusy(true);
    setError('');
    try {
      await saveSiteTextsToDb(fullTexts);
      setSiteTextsDraft(fullTexts);
      await onDataChanged();
      const note = isEn
        ? 'All current texts, search tags, and category tags synced to Firebase.'
        : 'বর্তমান সকল লেখা, সার্চ ট্যাগ ও ক্যাটাগরি ট্যাগ Firebase-এ সেভ হয়েছে।';
      setStatusNote(note);
      onToast(note);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to sync all site texts.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSiteTextChange = (langKey: 'bn' | 'en', fieldKey: SiteTextKey, value: string) => {
    setSiteTextsDraft((prev) => ({
      ...prev,
      [langKey]: {
        ...prev[langKey],
        [fieldKey]: value,
      },
    }));
  };

  const handleResetSiteTexts = () => {
    setSiteTextsDraft((prev) => preserveCustomCategoryKeys(prev, EMPTY_SITE_TEXTS));
    setStatusNote(
      isEn
        ? 'Fields cleared to defaults (custom tags preserved). Click Save All Texts to publish.'
        : 'ডিফল্ট লেখায় রিসেট করা হয়েছে (কাস্টম ট্যাগ অক্ষুণ্ণ থাকবে)। লাইভ করতে সংরক্ষণ বাটনে ক্লিক করুন।'
    );
  };

  const handleSaveCategories = async (nextTexts: SiteTextsDoc) => {
    if (!user) return;
    const materialized = materializeDefaultCategoriesInSiteTexts(nextTexts);
    setBusy(true);
    setError('');
    try {
      await saveSiteTextsToDb(materialized);
      setSiteTextsDraft(materialized);
      await onDataChanged();
      const note = isEn
        ? 'All default & custom categories/tags saved to Firebase!'
        : 'সকল ডিফল্ট ও কাস্টম ক্যাটাগরি ও ট্যাগ Firebase-এ সংরক্ষিত হয়েছে!';
      setStatusNote(note);
      onToast(note);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save categories.'));
    } finally {
      setBusy(false);
    }
  };

  const handleQuickAddTag = async (
    section: CustomizableSection,
    labelBn: string,
    labelEn: string
  ): Promise<string | null> => {
    if (!user) return null;
    const created = addCustomCategory(siteTextsDraft, section, labelBn, labelEn);
    if (!created) {
      setError(
        isEn
          ? 'Could not add tag. Maximum limit reached or invalid name.'
          : 'ট্যাগ যোগ করা যায়নি। সঠিক নাম দিন।'
      );
      return null;
    }
    setError('');
    try {
      await saveSiteTextsToDb(created.nextSiteTexts);
      setSiteTextsDraft(created.nextSiteTexts);
      await onDataChanged();
      onToast(
        isEn
          ? `Added tag "${created.created.en}"`
          : `"${created.created.bn}" ট্যাগটি যোগ হয়েছে!`
      );
      return created.created.id;
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to add custom tag.'));
      return null;
    }
  };

  const handleManageTagsForSection = (section: CustomizableSection) => {
    setCategorySection(section);
    setActiveTab('categories');
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!postForm.titleBn.trim() && !postForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a title.' : 'অনুগ্রহ করে শিরোনাম লিখুন।');
      return;
    }
    if (postForm.imageUrl.trim() && !isValidImageSource(postForm.imageUrl)) {
      setError(isEn ? 'Invalid post image.' : 'পোস্টের ছবিটি সঠিক নয় বা সাইজ সীমার বাইরে।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const titleBn = postForm.titleBn.trim() || postForm.titleEn.trim();
      const titleEn = postForm.titleEn.trim() || postForm.titleBn.trim();
      const contentBn = postForm.contentBn.trim() || postForm.contentEn.trim();
      const contentEn = postForm.contentEn.trim() || postForm.contentBn.trim();
      const savedId = await savePostToDb(
        user.uid,
        {
          category: toSafeFirestoreCategory('post', postForm.category),
          titleBn,
          titleEn,
          contentBn,
          contentEn,
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          imageUrl: postForm.imageUrl,
          published: postForm.published,
        },
        editingPostId ?? undefined
      );
      const tagUpdate = applyCustomTagAssignment(siteTextsDraft, 'post', savedId, postForm.category);
      if (tagUpdate.changed) {
        await saveSiteTextsToDb(tagUpdate.nextSiteTexts);
        setSiteTextsDraft(tagUpdate.nextSiteTexts);
      }
      setEditingPostId(null);
      setPostForm({
        category: 'dental',
        titleBn: '',
        titleEn: '',
        contentBn: '',
        contentEn: '',
        imageUrl: '',
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Post saved to database.' : 'পোস্ট ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save post.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!galleryForm.titleBn.trim() && !galleryForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a title.' : 'অনুগ্রহ করে শিরোনাম লিখুন।');
      return;
    }
    if (galleryForm.imageUrl.trim() && !isValidImageSource(galleryForm.imageUrl)) {
      setError(isEn ? 'Invalid gallery image.' : 'গ্যালারি ছবিটি সঠিক নয় বা সাইজ সীমার বাইরে।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const savedId = await saveGalleryToDb(
        user.uid,
        {
          category: toSafeFirestoreCategory('gallery', galleryForm.category),
          titleBn: galleryForm.titleBn.trim() || galleryForm.titleEn.trim(),
          titleEn: galleryForm.titleEn.trim() || galleryForm.titleBn.trim(),
          locationBn: galleryForm.locationBn.trim() || galleryForm.locationEn.trim(),
          locationEn: galleryForm.locationEn.trim() || galleryForm.locationBn.trim(),
          captionBn: galleryForm.captionBn.trim() || galleryForm.captionEn.trim(),
          captionEn: galleryForm.captionEn.trim() || galleryForm.captionBn.trim(),
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          exif: galleryForm.exif.trim() || 'Digital Photo',
          imageUrl: galleryForm.imageUrl,
          featured: galleryForm.featured,
          published: galleryForm.published,
        },
        editingGalleryId ?? undefined
      );
      const tagUpdate = applyCustomTagAssignment(
        siteTextsDraft,
        'gallery',
        savedId,
        galleryForm.category
      );
      if (tagUpdate.changed) {
        await saveSiteTextsToDb(tagUpdate.nextSiteTexts);
        setSiteTextsDraft(tagUpdate.nextSiteTexts);
      }
      setEditingGalleryId(null);
      setGalleryForm({
        category: 'campus',
        titleBn: '',
        titleEn: '',
        locationBn: '',
        locationEn: '',
        captionBn: '',
        captionEn: '',
        exif: '',
        imageUrl: '',
        featured: false,
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Gallery item saved.' : 'ছবি ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save photo.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!videoForm.titleBn.trim() && !videoForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a title.' : 'অনুগ্রহ করে ভিডিওর শিরোনাম লিখুন।');
      return;
    }
    if (videoForm.thumbnailUrl.trim() && !isValidImageSource(videoForm.thumbnailUrl)) {
      setError(isEn ? 'Invalid thumbnail image.' : 'থাম্বনেইল ছবিটি সঠিক নয় বা সাইজ সীমার বাইরে।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const savedId = await saveVideoToDb(
        user.uid,
        {
          category: toSafeFirestoreCategory('video', videoForm.category),
          titleBn: videoForm.titleBn.trim() || videoForm.titleEn.trim(),
          titleEn: videoForm.titleEn.trim() || videoForm.titleBn.trim(),
          descriptionBn: videoForm.descriptionBn.trim() || videoForm.descriptionEn.trim(),
          descriptionEn: videoForm.descriptionEn.trim() || videoForm.descriptionBn.trim(),
          duration: videoForm.duration.trim() || '08:00',
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          thumbnailUrl: videoForm.thumbnailUrl,
          youtubeUrl: videoForm.youtubeUrl,
          published: videoForm.published,
        },
        editingVideoId ?? undefined
      );
      const tagUpdate = applyCustomTagAssignment(
        siteTextsDraft,
        'video',
        savedId,
        videoForm.category
      );
      if (tagUpdate.changed) {
        await saveSiteTextsToDb(tagUpdate.nextSiteTexts);
        setSiteTextsDraft(tagUpdate.nextSiteTexts);
      }
      setEditingVideoId(null);
      setVideoForm({
        category: 'dental',
        titleBn: '',
        titleEn: '',
        descriptionBn: '',
        descriptionEn: '',
        duration: '08:00',
        thumbnailUrl: '',
        youtubeUrl: '',
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Video saved to database.' : 'ভিডিও ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save video.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!articleForm.titleBn.trim() && !articleForm.titleEn.trim()) {
      setError(isEn ? 'Please enter an article title.' : 'অনুগ্রহ করে আর্টিকেলের শিরোনাম লিখুন।');
      return;
    }
    if (articleForm.coverUrl.trim() && !isValidImageSource(articleForm.coverUrl)) {
      setError(isEn ? 'Invalid cover image.' : 'কভার ছবিটি সঠিক নয় বা সাইজ সীমার বাইরে।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const bodyBn = articleForm.bodyBn.trim() || articleForm.bodyEn.trim();
      const bodyEn = articleForm.bodyEn.trim() || articleForm.bodyBn.trim();
      const savedId = await saveArticleToDb(
        user.uid,
        {
          category: toSafeFirestoreCategory('article', articleForm.category),
          titleBn: articleForm.titleBn.trim() || articleForm.titleEn.trim(),
          titleEn: articleForm.titleEn.trim() || articleForm.titleBn.trim(),
          subtitleBn: articleForm.subtitleBn.trim() || articleForm.subtitleEn.trim(),
          subtitleEn: articleForm.subtitleEn.trim() || articleForm.subtitleBn.trim(),
          bodyBn,
          bodyEn,
          takeawaysBn: articleForm.takeawaysBn.trim(),
          takeawaysEn: articleForm.takeawaysEn.trim(),
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          readMinutes: estimateReadingMinutes(bodyEn || bodyBn),
          coverUrl: articleForm.coverUrl,
          published: articleForm.published,
        },
        editingArticleId ?? undefined
      );
      const tagUpdate = applyCustomTagAssignment(
        siteTextsDraft,
        'article',
        savedId,
        articleForm.category
      );
      if (tagUpdate.changed) {
        await saveSiteTextsToDb(tagUpdate.nextSiteTexts);
        setSiteTextsDraft(tagUpdate.nextSiteTexts);
      }
      setEditingArticleId(null);
      setArticleForm({
        category: 'dentistry',
        titleBn: '',
        titleEn: '',
        subtitleBn: '',
        subtitleEn: '',
        bodyBn: '',
        bodyEn: '',
        takeawaysBn: '',
        takeawaysEn: '',
        coverUrl: '',
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Article saved to database.' : 'আর্টিকেল ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save article.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMilestone = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!milestoneForm.titleBn.trim() && !milestoneForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a milestone title.' : 'অনুগ্রহ করে শিরোনাম লিখুন।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveMilestoneToDb(
        user.uid,
        {
          category: milestoneForm.category,
          periodBn: milestoneForm.periodBn.trim() || milestoneForm.periodEn.trim(),
          periodEn: milestoneForm.periodEn.trim() || milestoneForm.periodBn.trim(),
          titleBn: milestoneForm.titleBn.trim() || milestoneForm.titleEn.trim(),
          titleEn: milestoneForm.titleEn.trim() || milestoneForm.titleBn.trim(),
          institutionBn: milestoneForm.institutionBn.trim() || milestoneForm.institutionEn.trim(),
          institutionEn: milestoneForm.institutionEn.trim() || milestoneForm.institutionBn.trim(),
          descriptionBn: milestoneForm.descriptionBn.trim() || milestoneForm.descriptionEn.trim(),
          descriptionEn: milestoneForm.descriptionEn.trim() || milestoneForm.descriptionBn.trim(),
          sortOrder: Number(milestoneForm.sortOrder) || 1,
          published: milestoneForm.published,
        },
        editingMilestoneId ?? undefined
      );
      setEditingMilestoneId(null);
      setMilestoneForm({
        category: 'education',
        periodBn: '',
        periodEn: '',
        titleBn: '',
        titleEn: '',
        institutionBn: '',
        institutionEn: '',
        descriptionBn: '',
        descriptionEn: '',
        sortOrder: milestones.length + 1,
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Milestone saved.' : 'শিক্ষা ও অর্জন সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save milestone.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!faqForm.questionBn.trim() && !faqForm.questionEn.trim()) {
      setError(isEn ? 'Please enter a question.' : 'অনুগ্রহ করে প্রশ্ন লিখুন।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveFaqToDb(
        user.uid,
        {
          questionBn: faqForm.questionBn.trim() || faqForm.questionEn.trim(),
          questionEn: faqForm.questionEn.trim() || faqForm.questionBn.trim(),
          answerBn: faqForm.answerBn.trim() || faqForm.answerEn.trim(),
          answerEn: faqForm.answerEn.trim() || faqForm.answerBn.trim(),
          sortOrder: Number(faqForm.sortOrder) || 1,
          published: faqForm.published,
        },
        editingFaqId ?? undefined
      );
      setEditingFaqId(null);
      setFaqForm({
        questionBn: '',
        questionEn: '',
        answerBn: '',
        answerEn: '',
        sortOrder: faqs.length + 1,
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'FAQ saved.' : 'প্রশ্নোত্তর সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save FAQ.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCareGuide = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!guideForm.titleBn.trim() && !guideForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a guide title.' : 'অনুগ্রহ করে গাইডের শিরোনাম লিখুন।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveCareGuideToDb(
        user.uid,
        {
          urgency: guideForm.urgency,
          titleBn: guideForm.titleBn.trim() || guideForm.titleEn.trim(),
          titleEn: guideForm.titleEn.trim() || guideForm.titleBn.trim(),
          summaryBn: guideForm.summaryBn.trim() || guideForm.summaryEn.trim(),
          summaryEn: guideForm.summaryEn.trim() || guideForm.summaryBn.trim(),
          homeStepsBn: guideForm.homeStepsBn.trim() || guideForm.homeStepsEn.trim(),
          homeStepsEn: guideForm.homeStepsEn.trim() || guideForm.homeStepsBn.trim(),
          seeDentistBn: guideForm.seeDentistBn.trim() || guideForm.seeDentistEn.trim(),
          seeDentistEn: guideForm.seeDentistEn.trim() || guideForm.seeDentistBn.trim(),
          sortOrder: Number(guideForm.sortOrder) || 1,
          published: guideForm.published,
        },
        editingGuideId ?? undefined
      );
      setEditingGuideId(null);
      setGuideForm({
        urgency: 'routine',
        titleBn: '',
        titleEn: '',
        summaryBn: '',
        summaryEn: '',
        homeStepsBn: '',
        homeStepsEn: '',
        seeDentistBn: '',
        seeDentistEn: '',
        sortOrder: guides.length + 1,
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Care guide saved.' : 'যত্ন গাইড সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save care guide.'));
    } finally {
      setBusy(false);
    }
  };

  const MAX_PDF_UPLOAD_BYTES = 500 * 1024;
  const MAX_PDF_DATA_URL_CHARS = 700000;
  const MAX_COMBINED_PDF_CHARS = 750000;
  const MAX_RESOURCE_ATTACHMENTS = 50;

  const resetResourceForm = (nextOrder = resources.length + 1) => {
    setEditingResourceId(null);
    setResourceForm({
      subject: 'general',
      resourceType: 'notes',
      titleBn: '',
      titleEn: '',
      descriptionBn: '',
      descriptionEn: '',
      url: '',
      downloadUrl: '',
      fileName: '',
      fileSizeLabel: '',
      attachments: [],
      sortOrder: nextOrder,
      published: true,
    });
  };

  const readPdfAsDataUrl = (file: File, existingPdfChars: number): Promise<{ dataUrl: string; sizeLabel: string } | null> => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError(isEn ? 'Please select a valid PDF (.pdf) file.' : 'অনুগ্রহ করে একটি সঠিক PDF (.pdf) ফাইল নির্বাচন করুন।');
      return Promise.resolve(null);
    }
    if (file.size > MAX_PDF_UPLOAD_BYTES) {
      setError(
        isEn
          ? 'Direct PDF upload is limited to 500 KB (database limit). Upload larger PDFs to Google Drive and paste the link.'
          : 'সরাসরি PDF আপলোডের সীমা ৫০০ KB (ডাটাবেজ সীমার কারণে)। এর বড় PDF Google Drive-এ আপলোড করে লিংক দিন।'
      );
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!isPdfDataUrl(result) || result.length > MAX_PDF_DATA_URL_CHARS) {
          setError(
            isEn
              ? 'This PDF exceeds the direct upload size limit. Please use a Google Drive link instead.'
              : 'এই PDF-টি সরাসরি আপলোডের সীমা অতিক্রম করেছে। অনুগ্রহ করে Google Drive লিংক ব্যবহার করুন।'
          );
          resolve(null);
          return;
        }
        if (existingPdfChars + result.length > MAX_COMBINED_PDF_CHARS) {
          setError(
            isEn
              ? 'Combined uploaded PDFs in one resource cannot exceed ~550 KB. Use Google Drive links for additional files.'
              : 'একটি রিসোর্সে সব আপলোডকৃত PDF মিলিয়ে প্রায় ৫৫০ KB-এর বেশি রাখা যাবে না। অতিরিক্ত ফাইলের জন্য Google Drive লিংক দিন।'
          );
          resolve(null);
          return;
        }
        resolve({ dataUrl: result, sizeLabel: formatBytesLabel(file.size) });
      };
      reader.onerror = () => {
        setError(isEn ? 'Could not read the selected PDF file.' : 'নির্বাচিত PDF ফাইলটি পড়া যায়নি।');
        resolve(null);
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePrimaryPdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    const attachmentsChars = resourceForm.attachments.reduce(
      (sum, att) => sum + (isPdfDataUrl(att.url) ? att.url.length : 0),
      0
    );
    const parsed = await readPdfAsDataUrl(file, attachmentsChars);
    if (!parsed) return;
    setResourceForm((prev) => ({
      ...prev,
      resourceType: 'pdf',
      url: parsed.dataUrl,
      fileName: file.name,
      fileSizeLabel: parsed.sizeLabel,
    }));
    onToast(isEn ? `PDF ready: ${file.name}` : `PDF প্রস্তুত: ${file.name}`);
  };

  const handleAttachmentPdfUpload = async (attId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    const existingChars =
      (isPdfDataUrl(resourceForm.url) ? resourceForm.url.length : 0) +
      resourceForm.attachments.reduce(
        (sum, att) => (att.id !== attId && isPdfDataUrl(att.url) ? sum + att.url.length : sum),
        0
      );
    const parsed = await readPdfAsDataUrl(file, existingChars);
    if (!parsed) return;
    const baseName = file.name.replace(/\.pdf$/i, '');
    setResourceForm((prev) => ({
      ...prev,
      attachments: prev.attachments.map((att) =>
        att.id === attId
          ? {
              ...att,
              kind: 'pdf',
              url: parsed.dataUrl,
              nameBn: att.nameBn.trim() || baseName,
              nameEn: att.nameEn.trim() || baseName,
              sizeLabel: parsed.sizeLabel,
            }
          : att
      ),
    }));
    onToast(isEn ? `PDF ready: ${file.name}` : `PDF প্রস্তুত: ${file.name}`);
  };

  const handleAddAttachmentRow = () => {
    if (resourceForm.attachments.length >= MAX_RESOURCE_ATTACHMENTS) {
      setError(
        isEn
          ? `Maximum ${MAX_RESOURCE_ATTACHMENTS} sub-resources allowed per resource.`
          : `প্রতিটি মেইন রিসোর্সে সর্বোচ্চ ${formatNumberForLang(MAX_RESOURCE_ATTACHMENTS, lang)}টি সাব-রিসোর্স যুক্ত করা যাবে।`
      );
      return;
    }
    const newId = `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setResourceForm((prev) => ({
      ...prev,
      attachments: [
        ...prev.attachments,
        {
          id: newId,
          nameBn: '',
          nameEn: '',
          kind: prev.resourceType === 'software' ? 'software' : 'pdf',
          url: '',
          downloadUrl: '',
          sizeLabel: '',
        },
      ],
    }));
  };

  const handleMoveAttachment = (index: number, delta: -1 | 1) => {
    setResourceForm((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.attachments.length) return prev;
      const next = [...prev.attachments];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, attachments: next };
    });
  };

  const handleSaveResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!resourceForm.titleBn.trim() && !resourceForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a resource title.' : 'অনুগ্রহ করে রিসোর্সের শিরোনাম লিখুন।');
      return;
    }

    const cleanedAttachments: ResourceAttachment[] = resourceForm.attachments
      .filter((att) => att.url.trim() || (att.downloadUrl ?? '').trim())
      .map((att, idx) => {
        const nameBn = att.nameBn.trim() || att.nameEn.trim() || `ফাইল ${idx + 1}`;
        const nameEn = att.nameEn.trim() || att.nameBn.trim() || `File ${idx + 1}`;
        return {
          id: att.id || `att-${idx + 1}`,
          nameBn,
          nameEn,
          kind: att.kind,
          url: att.url.trim(),
          ...(att.downloadUrl?.trim() ? { downloadUrl: att.downloadUrl.trim() } : {}),
          ...(att.sizeLabel?.trim() ? { sizeLabel: att.sizeLabel.trim() } : {}),
        };
      });

    setBusy(true);
    setError('');
    try {
      await saveResourceToDb(
        user.uid,
        {
          subject: resourceForm.subject,
          resourceType: resourceForm.resourceType,
          titleBn: resourceForm.titleBn.trim() || resourceForm.titleEn.trim(),
          titleEn: resourceForm.titleEn.trim() || resourceForm.titleBn.trim(),
          descriptionBn: resourceForm.descriptionBn.trim() || resourceForm.descriptionEn.trim(),
          descriptionEn: resourceForm.descriptionEn.trim() || resourceForm.descriptionBn.trim(),
          url: resourceForm.url.trim(),
          downloadUrl: resourceForm.downloadUrl.trim(),
          fileName: resourceForm.fileName.trim(),
          fileSizeLabel: resourceForm.fileSizeLabel.trim(),
          attachments: cleanedAttachments,
          sortOrder: Number(resourceForm.sortOrder) || 1,
          published: resourceForm.published,
        },
        editingResourceId ?? undefined
      );
      resetResourceForm(resources.length + 1);
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Study resource saved.' : 'স্টাডি রিসোর্স সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save resource.'));
    } finally {
      setBusy(false);
    }
  };

  const handleExportBackup = () => {
    try {
      const payload = buildBackupPayload({
        profile: profileDraft,
        siteTexts: siteTextsDraft,
        posts,
        gallery,
        videos,
        articles,
        milestones,
        faqs,
        guides,
        resources,
      });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `fahim-site-backup-${dateStr}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      onToast(isEn ? 'Backup downloaded as JSON.' : 'ব্যাকআপ JSON ফাইল ডাউনলোড হয়েছে।');
    } catch {
      setError(isEn ? 'Could not export backup file.' : 'ব্যাকআপ ফাইল তৈরি করা যায়নি।');
    }
  };

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    setBusy(true);
    setError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SiteBackupPayload>;
      if (!parsed || parsed.version !== 1) {
        throw new Error(
          isEn
            ? 'Invalid backup file format. Expected version 1 JSON export.'
            : 'ব্যাকআপ ফাইলটি সঠিক নয়। এই প্যানেল থেকে ডাউনলোড করা JSON ফাইল নির্বাচন করুন।'
        );
      }
      const restoredCount = await restoreBackupToDb(user.uid, parsed as SiteBackupPayload);
      await loadAdminRecords();
      await onDataChanged();
      const note = isEn
        ? `Restored ${restoredCount} records from backup.`
        : `ব্যাকআপ থেকে ${formatNumberForLang(restoredCount, 'bn')}টি রেকর্ড পুনরুদ্ধার হয়েছে।`;
      setStatusNote(note);
      onToast(note);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to restore backup.'));
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublished = async (
    col: ContentCollectionName,
    id: string,
    currentPublished: boolean
  ) => {
    setBusy(true);
    setError('');
    try {
      await setItemPublishedInDb(col, id, !currentPublished);
      await loadAdminRecords();
      await onDataChanged();
      onToast(
        !currentPublished
          ? isEn ? 'Published on website.' : 'ওয়েবসাইটে প্রকাশিত হয়েছে।'
          : isEn ? 'Moved to draft.' : 'খসড়ায় সরানো হয়েছে।'
      );
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to update publish status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (
    col: ContentCollectionName | 'messages',
    id: string
  ) => {
    const key = `${col}:${id}`;
    if (confirmDeleteKey !== key) {
      setConfirmDeleteKey(key);
      return;
    }
    setConfirmDeleteKey(null);
    setBusy(true);
    setError('');
    try {
      await deleteDocumentFromDb(col, id);
      const sectionByCol: Partial<Record<ContentCollectionName | 'messages', CustomizableSection>> = {
        posts: 'post',
        gallery: 'gallery',
        videos: 'video',
        articles: 'article',
      };
      const tagSection = sectionByCol[col];
      if (tagSection) {
        const cleaned = removeItemTagAssignment(siteTextsDraft, tagSection, id);
        if (cleaned.changed) {
          await saveSiteTextsToDb(cleaned.nextSiteTexts);
          setSiteTextsDraft(cleaned.nextSiteTexts);
        }
      }
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Deleted from database.' : 'ডাটাবেস থেকে মুছে ফেলা হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to delete item.'));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMsgRead = async (msg: ContactMessage) => {
    setBusy(true);
    try {
      await toggleMessageReadInDb(msg.id, !msg.read);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m))
      );
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to update message.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSiteSettings = async (next: SiteSettingsDoc) => {
    if (!user) return;
    setBusy(true);
    setError('');
    try {
      await saveSiteSettingsToDb(next);
      setSiteSettingsDraft(next);
      await onDataChanged();
      onToast(isEn ? 'Visitor & notice settings saved.' : 'ভিজিটর ও নোটিশ সেটিংস সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to save visitor settings.'));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVisitorLocations = async () => {
    if (!isAuthorized) return;
    setBusy(true);
    setError('');
    try {
      const vl = await fetchVisitorLocationsForAdmin();
      setVisitorLocations(vl);
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to load visitor locations.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVisitorLocation = async (id: string) => {
    setBusy(true);
    setError('');
    try {
      await deleteVisitorLocationFromDb(id);
      setVisitorLocations((prev) => prev.filter((item) => item.id !== id));
      onToast(isEn ? 'Location deleted.' : 'লোকেশন রেকর্ড মুছে ফেলা হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to delete location.'));
    } finally {
      setBusy(false);
    }
  };

  const handleClearAllVisitorLocations = async () => {
    setBusy(true);
    setError('');
    try {
      await clearAllVisitorLocationsFromDb();
      setVisitorLocations([]);
      onToast(isEn ? 'All visitor locations cleared.' : 'সব ভিজিটর লোকেশন মুছে ফেলা হয়েছে।');
    } catch (err) {
      setError(formatAdminError(err, isEn, 'Failed to clear locations.'));
    } finally {
      setBusy(false);
    }
  };

  const normalizedFilter = filterQuery.trim().toLowerCase();
  const filteredPosts = posts.filter((p) => {
    if (!normalizedFilter) return true;
    const tagLabel = resolveItemCategoryLabel('post', p.id, p.category, siteTextsDraft, lang);
    return `${p.titleBn} ${p.titleEn} ${p.contentBn} ${p.contentEn} ${p.category} ${tagLabel}`
      .toLowerCase()
      .includes(normalizedFilter);
  });
  const filteredGallery = gallery.filter((g) => {
    if (!normalizedFilter) return true;
    const tagLabel = resolveItemCategoryLabel('gallery', g.id, g.category, siteTextsDraft, lang);
    return `${g.titleBn} ${g.titleEn} ${g.locationBn} ${g.locationEn} ${g.category} ${tagLabel}`
      .toLowerCase()
      .includes(normalizedFilter);
  });
  const filteredVideos = videos.filter((v) => {
    if (!normalizedFilter) return true;
    const tagLabel = resolveItemCategoryLabel('video', v.id, v.category, siteTextsDraft, lang);
    return `${v.titleBn} ${v.titleEn} ${v.descriptionBn} ${v.descriptionEn} ${v.category} ${tagLabel}`
      .toLowerCase()
      .includes(normalizedFilter);
  });
  const filteredArticles = articles.filter((a) => {
    if (!normalizedFilter) return true;
    const tagLabel = resolveItemCategoryLabel('article', a.id, a.category, siteTextsDraft, lang);
    return `${a.titleBn} ${a.titleEn} ${a.subtitleBn} ${a.subtitleEn} ${a.category} ${tagLabel}`
      .toLowerCase()
      .includes(normalizedFilter);
  });
  const filteredMessages = messages.filter((m) =>
    !normalizedFilter
      ? true
      : `${m.name} ${m.email} ${m.subject} ${m.message}`
          .toLowerCase()
          .includes(normalizedFilter)
  );

  const filteredMilestones = milestones.filter((m) =>
    !normalizedFilter
      ? true
      : `${m.titleBn} ${m.titleEn} ${m.institutionBn} ${m.institutionEn} ${m.category}`
          .toLowerCase()
          .includes(normalizedFilter)
  );
  const filteredFaqs = faqs.filter((f) =>
    !normalizedFilter
      ? true
      : `${f.questionBn} ${f.questionEn} ${f.answerBn} ${f.answerEn}`
          .toLowerCase()
          .includes(normalizedFilter)
  );
  const filteredGuides = guides.filter((g) =>
    !normalizedFilter
      ? true
      : `${g.titleBn} ${g.titleEn} ${g.summaryBn} ${g.summaryEn} ${g.urgency}`
          .toLowerCase()
          .includes(normalizedFilter)
  );
  const filteredResources = resources.filter((r) =>
    !normalizedFilter
      ? true
      : `${r.titleBn} ${r.titleEn} ${r.descriptionBn} ${r.descriptionEn} ${r.subject} ${r.resourceType}`
          .toLowerCase()
          .includes(normalizedFilter)
  );

  const tabs: { id: AdminTab; label: string; icon: typeof UserIcon; count?: number }[] = [
    { id: 'overview', label: isEn ? 'Overview' : 'সারাংশ', icon: Database },
    { id: 'profile', label: isEn ? 'Profile & Socials' : 'প্রোফাইল ও সোশ্যাল', icon: UserIcon },
    { id: 'texts', label: isEn ? 'Site Texts' : 'ওয়েবসাইটের লেখা', icon: Type },
    { id: 'categories', label: isEn ? 'Categories & Tags' : 'ক্যাটাগরি ও ট্যাগ', icon: Tag },
    { id: 'posts', label: isEn ? 'Posts' : 'পোস্ট', icon: MessageSquareText, count: posts.length },
    { id: 'gallery', label: isEn ? 'Gallery' : 'গ্যালারি', icon: ImageIcon, count: gallery.length },
    { id: 'videos', label: isEn ? 'Videos' : 'ভিডিও', icon: Play, count: videos.length },
    { id: 'articles', label: isEn ? 'Articles' : 'আর্টিকেল', icon: FileText, count: articles.length },
    { id: 'guides', label: isEn ? 'Care Guides' : 'যত্ন গাইড', icon: HeartPulse, count: guides.length },
    { id: 'resources', label: isEn ? 'Study Notes' : 'স্টাডি নোটস', icon: BookOpen, count: resources.length },
    { id: 'milestones', label: isEn ? 'Education' : 'শিক্ষা ও অর্জন', icon: GraduationCap, count: milestones.length },
    { id: 'faqs', label: isEn ? 'FAQ' : 'প্রশ্নোত্তর', icon: HelpCircle, count: faqs.length },
    {
      id: 'messages',
      label: isEn ? 'Messages' : 'বার্তা',
      icon: Inbox,
      count: messages.filter((m) => !m.read).length,
    },
    {
      id: 'visitors',
      label: isEn ? 'Visitors & Notice' : 'ভিজিটর ও নোটিশ',
      icon: MapPin,
      count: visitorLocations.length,
    },
  ];

  const inputClass =
    'glass-input h-10 w-full rounded-lg px-3 text-sm text-slate-900 focus:outline-none dark:text-slate-100';
  const textareaClass =
    'glass-input w-full rounded-lg p-3 text-sm text-slate-900 focus:outline-none dark:text-slate-100';

  const renderFilterBar = (placeholder: string) => (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={filterQuery}
        onChange={(e) => setFilterQuery(e.target.value)}
        placeholder={placeholder}
        className="glass-input h-9 w-full rounded-lg pl-9 pr-3 text-xs text-slate-900 focus:outline-none dark:text-slate-100 [&::-webkit-search-cancel-button]:hidden"
      />
    </div>
  );

  const renderRowActions = (
    col: ContentCollectionName,
    id: string,
    published: boolean,
    onEdit: () => void
  ) => {
    const deleteKey = `${col}:${id}`;
    const confirming = confirmDeleteKey === deleteKey;
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleTogglePublished(col, id, published)}
          aria-label={published ? 'Unpublish' : 'Publish'}
          title={published ? (isEn ? 'Move to Draft' : 'খসড়া করুন') : (isEn ? 'Publish' : 'প্রকাশ করুন')}
          className={`flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium ${
            published
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'btn-glass text-slate-700 dark:text-slate-300'
          }`}
        >
          {published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">
            {published ? (isEn ? 'Live' : 'প্রকাশিত') : (isEn ? 'Draft' : 'খসড়া')}
          </span>
        </button>
        <button
          type="button"
          aria-label={isEn ? 'Edit item' : 'এডিট করুন'}
          onClick={onEdit}
          className="btn-glass flex h-8 w-8 items-center justify-center rounded-lg text-slate-800 dark:text-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={confirming ? (isEn ? 'Confirm delete' : 'মুছে ফেলা নিশ্চিত করুন') : (isEn ? 'Delete item' : 'মুছুন')}
          onClick={() => handleDelete(col, id)}
          className={`flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition-colors ${
            confirming
              ? 'border border-red-600 bg-red-600 text-white'
              : 'btn-glass text-red-600 dark:text-red-400'
          }`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {confirming && <span>{isEn ? 'Confirm' : 'নিশ্চিত?'}</span>}
        </button>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Admin Panel' : 'এডমিন প্যানেল'}
      className="water-bg fixed inset-0 z-50 flex h-dvh max-h-dvh w-screen flex-col overflow-hidden text-slate-900 dark:text-slate-100"
    >
      {/* Top Full-Screen Command Header */}
      <header className="glass-header flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="glass-avatar-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold sm:text-base">
              {isEn ? 'Full-Screen Admin Workspace' : 'এডমিন প্যানেল (ফুল-স্ক্রিন ওয়ার্কস্পেস)'}
            </h2>
            <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
              {user ? user.email : isEn ? 'Protected Owner Access' : 'সংরক্ষিত এডমিন অ্যাক্সেস'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onSetLang(lang === 'bn' ? 'en' : 'bn')}
            aria-label={isEn ? 'Switch language to Bangla' : 'ভাষা ইংরেজিতে পরিবর্তন করুন'}
            className="btn-glass inline-flex h-8 min-w-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2.5 text-[11px] font-bold tracking-wide text-slate-900 dark:text-slate-100"
          >
            {lang === 'bn' ? 'BN' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? (isEn ? 'Light mode' : 'লাইট মোড') : (isEn ? 'Dark mode' : 'ডার্ক মোড')}
            className="btn-glass flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 dark:text-slate-200"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {user && isAuthorized && (
            <button
              type="button"
              onClick={handleOpenLinkInserter}
              aria-label={isEn ? 'Insert Hyperlink' : 'হাইপারলিংক যুক্ত করুন'}
              title={isEn ? 'Insert Hyperlink into active field' : 'যেকোনো লেখায় হাইপারলিংক যুক্ত করুন'}
              className="btn-glass inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isEn ? 'Add Link' : 'লিংক যোগ'}</span>
            </button>
          )}

          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              aria-label={isEn ? 'Sign Out' : 'লগ আউট'}
              title={isEn ? 'Sign Out' : 'লগ আউট'}
              className="btn-glass inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-800 sm:px-3 dark:text-slate-200"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isEn ? 'Sign Out' : 'লগ আউট'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close admin panel' : 'এডমিন প্যানেল বন্ধ করুন'}
            className="btn-glass-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
          >
            <ExternalLink className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
            <span className="hidden sm:inline">{isEn ? 'View Site' : 'সাইট দেখুন'}</span>
            <X className="h-4 w-4 sm:hidden" aria-hidden="true" />
          </button>
        </div>
      </header>

      {!authReady ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-slate-900 dark:text-slate-100" aria-hidden="true" />
        </div>
      ) : !isAuthorized ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="glass-panel flex h-14 w-14 items-center justify-center rounded-2xl text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="text-2xl font-bold">
            {user
              ? isEn ? 'Access Restricted' : 'অনুমতি নেই'
              : isEn ? 'Admin Sign-In Required' : 'এডমিন লগইন প্রয়োজন'}
          </h3>
          <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
            {user
              ? isEn
                ? `Signed in as ${user.email}, which is not authorized for admin edits. Please sign in with ${ADMIN_EMAIL}.`
                : `আপনি ${user.email} দিয়ে লগইন করেছেন, কিন্তু এডমিন অ্যাক্সেসের জন্য ${ADMIN_EMAIL} প্রয়োজন।`
              : isEn
              ? `Sign in with Google using ${ADMIN_EMAIL} to upload/resize images, manage database content, and review messages.`
              : `ইমেজ আপলোড ও রিসাইজ, সকল কনটেন্ট ব্যবস্থাপনা এবং বার্তা দেখতে ${ADMIN_EMAIL} গুগল অ্যাকাউন্ট দিয়ে লগইন করুন।`}
          </p>
          {!auth && (
            <div className="max-w-md rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              {isEn
                ? 'Firebase is not connected yet. Add your VITE_FIREBASE_* environment variables in your hosting settings (e.g. Vercel / Netlify / local .env) to enable admin login and live saving.'
                : 'Firebase এখনো যুক্ত করা হয়নি। এডমিন লগইন ও লাইভ সেভ চালু করতে হোস্টিং সেটিংসে (যেমন Vercel / Netlify বা লোকাল .env ফাইলে) VITE_FIREBASE_* ভ্যারিয়েবলগুলো যুক্ত করুন।'}
            </div>
          )}
          {error && (
            <p className="max-w-md rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSignIn}
              className="btn-glass-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isEn ? 'Sign in with Google' : 'Google দিয়ে লগইন করুন'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-glass inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              {isEn ? 'Back to Site' : 'ফিরে যান'}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            {isEn ? 'Press Esc to return to the public site' : 'পাবলিক সাইটে ফিরতে Esc চাপুন'}
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/60 bg-[#f4efe4]/55 p-3 md:w-60 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r dark:border-white/10 dark:bg-white/[0.03]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFilterQuery('');
                    setConfirmDeleteKey(null);
                    setError('');
                  }}
                  className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'btn-glass-tab-active'
                      : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {tab.label}
                  </span>
                  {typeof tab.count === 'number' && (
                    <span className="tabular-nums opacity-75">
                      {formatNumberForLang(tab.count, lang)}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="glass-panel mt-auto hidden rounded-xl p-3 text-[11px] text-slate-700 md:block dark:text-slate-300">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-200">
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? 'Shortcuts' : 'শর্টকাট'}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between gap-2">
                  <span>{isEn ? 'Admin' : 'এডমিন'}</span>
                  <kbd className="font-mono text-[10px] opacity-80">Ctrl+Shift+A</kbd>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{isEn ? 'Search' : 'সার্চ'}</span>
                  <kbd className="font-mono text-[10px] opacity-80">Ctrl+K</kbd>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{isEn ? 'BN / EN' : 'ভাষা'}</span>
                  <kbd className="font-mono text-[10px] opacity-80">Ctrl+Shift+L</kbd>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{isEn ? 'Theme' : 'থিম'}</span>
                  <kbd className="font-mono text-[10px] opacity-80">Ctrl+Shift+D</kbd>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{isEn ? 'Close' : 'বন্ধ'}</span>
                  <kbd className="font-mono text-[10px] opacity-80">Esc</kbd>
                </div>
              </div>
            </div>
          </aside>

          <main
            onFocusCapture={(e) => captureActiveField(e.target)}
            onMouseUpCapture={(e) => captureActiveField(e.target)}
            onKeyUpCapture={(e) => captureActiveField(e.target)}
            className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-4 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4rem))] sm:p-6 sm:pb-8 lg:p-8"
          >
            <div className="mx-auto max-w-5xl space-y-6">
              {error && (
                <div className="sticky top-0 z-20 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 shadow-sm dark:border-red-900/60 dark:bg-red-950/95 dark:text-red-200">
                  {error}
                </div>
              )}
              {statusNote && (
                <div className="sticky top-0 z-20 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/95 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusNote}</span>
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-6">
                    <h3 className="text-lg font-bold">
                      {isEn ? 'Quick Actions' : 'দ্রুত অ্যাকশন'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Jump directly to upload images, edit profile details, or publish new content.'
                        : 'এক ক্লিকেই প্রোফাইল এডিট করুন, ছবি আপলোড ও রিসাইজ করুন বা নতুন কনটেন্ট প্রকাশ করুন।'}
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {(
                        [
                          { id: 'profile', label: isEn ? 'Edit Profile & Avatar' : 'প্রোফাইল ও ছবি এডিট', icon: UserIcon },
                          { id: 'texts', label: isEn ? 'Edit All Website Texts' : 'ওয়েবসাইটের সকল লেখা এডিট', icon: Type },
                          { id: 'posts', label: isEn ? 'Create / Manage Posts' : 'পোস্ট তৈরি ও পরিচালনা', icon: MessageSquareText },
                          { id: 'gallery', label: isEn ? 'Upload Gallery Photos' : 'গ্যালারি ছবি আপলোড', icon: ImageIcon },
                          { id: 'videos', label: isEn ? 'Add Videos & Thumbnails' : 'ভিডিও ও থাম্বনেইল যোগ', icon: Play },
                          { id: 'articles', label: isEn ? 'Write New Article' : 'নতুন আর্টিকেল লিখুন', icon: FileText },
                          { id: 'guides', label: isEn ? 'Oral Care & Emergency Guides' : 'জরুরি দাঁতের যত্ন গাইড', icon: HeartPulse },
                          { id: 'resources', label: isEn ? 'Study Notes & Resources' : 'স্টাডি নোটস ও রিসোর্স', icon: BookOpen },
                          { id: 'milestones', label: isEn ? 'Education & Milestones' : 'শিক্ষা ও অর্জন পরিচালনা', icon: GraduationCap },
                          { id: 'faqs', label: isEn ? 'Manage Dental FAQs' : 'সাধারণ জিজ্ঞাসা (FAQ)', icon: HelpCircle },
                          { id: 'messages', label: isEn ? 'Read Inbox Messages' : 'প্রাপ্ত বার্তা দেখুন', icon: Inbox },
                        ] as const
                      ).map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.id}
                            type="button"
                            onClick={() => setActiveTab(action.id)}
                            className="btn-glass flex items-center gap-3 rounded-xl px-4 py-3.5 text-left text-xs font-semibold text-slate-900 dark:text-slate-100"
                          >
                            <Icon className="h-4 w-4 text-slate-900 dark:text-slate-100" aria-hidden="true" />
                            <span>{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl p-6">
                    <h3 className="text-base font-bold">
                      {isEn ? 'Database Setup' : 'ডাটাবেস প্রাথমিক সেটআপ'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Save the default bilingual dental student profile, social media links, and sample records directly into Firestore.'
                        : 'এক ক্লিকেই আপনার ডেন্টাল স্টুডেন্ট প্রোফাইল, সঠিক ৬টি সোশ্যাল লিংক এবং নমুনা পোস্ট, গ্যালারি, ভিডিও, আর্টিকেল, যত্ন গাইড ও স্টাডি নোটগুলো Firestore ডাটাবেসে সেভ করুন।'}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSeed}
                      className="btn-glass-primary mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <Database className="h-4 w-4" aria-hidden="true" />
                      {isEn ? 'Save Initial Content to Database' : 'প্রাথমিক ডেটা ডাটাবেসে সেভ করুন'}
                    </button>
                  </div>

                  <div className="glass-panel rounded-2xl p-6">
                    <h3 className="text-base font-bold">
                      {isEn ? 'Backup & Restore (JSON)' : 'ব্যাকআপ ও রিস্টোর (JSON)'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Download a full backup of your profile, texts, and all published/draft items, or restore from an exported JSON file.'
                        : 'আপনার প্রোফাইল, ওয়েবসাইটের সকল লেখা এবং সব কনটেন্ট এক ক্লিকে JSON ফাইলে ব্যাকআপ নিন অথবা আগের ব্যাকআপ থেকে রিস্টোর করুন।'}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleExportBackup}
                        className="btn-glass inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60 dark:text-slate-100"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        {isEn ? 'Export JSON Backup' : 'JSON ব্যাকআপ ডাউনলোড'}
                      </button>

                      <input
                        ref={backupInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportBackup}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => backupInputRef.current?.click()}
                        className="btn-glass inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60 dark:text-slate-100"
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        {isEn ? 'Import & Restore JSON' : 'JSON ব্যাকআপ রিস্টোর'}
                      </button>
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl p-6">
                    <h3 className="flex items-center gap-2 text-base font-bold">
                      <Keyboard className="h-4 w-4 text-slate-900 dark:text-slate-100" aria-hidden="true" />
                      {isEn ? 'Hidden Access & Keyboard Shortcuts' : 'হাইড করা এডমিন অ্যাক্সেস ও শর্টকাট'}
                    </h3>
                    <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-400">
                      <p>• <strong>Ctrl / Cmd + Shift + A</strong> — {isEn ? 'Open / close Admin Panel' : 'এডমিন প্যানেল খুলুন / বন্ধ করুন'}</p>
                      <p>• <strong>Ctrl / Cmd + K</strong> — {isEn ? 'Search live database' : 'ডাটাবেস সার্চ খুলুন'}</p>
                      <p>• <strong>Ctrl / Cmd + Shift + L</strong> — {isEn ? 'Toggle Bangla / English' : 'বাংলা / ইংরেজি পরিবর্তন'}</p>
                      <p>• <strong>Ctrl / Cmd + Shift + D</strong> — {isEn ? 'Toggle Dark / Light mode' : 'ডার্ক / লাইট মোড পরিবর্তন'}</p>
                      <p>• <strong>/#admin</strong> {isEn ? 'or' : 'অথবা'} <strong>/?admin=1</strong> — {isEn ? 'Direct admin URL' : 'সরাসরি এডমিন লিংক'}</p>
                      <p>• <strong>{isEn ? '5 rapid taps' : '৫ বার দ্রুত ক্লিক'}</strong> — {isEn ? 'On footer copyright line' : 'ফুটার কপিরাইট লেখায়'}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-6 glass-panel rounded-2xl p-6"
                >
                  <ImageUploadField
                    label={isEn ? 'Profile Image (1:1 Ratio — Upload, Crop & Encode)' : 'প্রোফাইল ছবি (১:১ সাইজ — আপলোড, ক্রপ ও কোড)'}
                    value={profileDraft.avatarUrl}
                    onChange={(val) => setProfileDraft((p) => ({ ...p, avatarUrl: val }))}
                    defaultAspect="1:1"
                    defaultWidth={400}
                    previewShape="circle"
                    lang={lang}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">নাম (বাংলা)</label>
                      <input type="text" value={profileDraft.nameBn} onChange={(e) => setProfileDraft((p) => ({ ...p, nameBn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Name (English)</label>
                      <input type="text" value={profileDraft.nameEn} onChange={(e) => setProfileDraft((p) => ({ ...p, nameEn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">পরিচয় (বাংলা)</label>
                      <input type="text" value={profileDraft.roleBn} onChange={(e) => setProfileDraft((p) => ({ ...p, roleBn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Role (English)</label>
                      <input type="text" value={profileDraft.roleEn} onChange={(e) => setProfileDraft((p) => ({ ...p, roleEn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">অবস্থান (বাংলা)</label>
                      <input type="text" value={profileDraft.locationBn} onChange={(e) => setProfileDraft((p) => ({ ...p, locationBn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Location (English)</label>
                      <input type="text" value={profileDraft.locationEn} onChange={(e) => setProfileDraft((p) => ({ ...p, locationEn: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                      <textarea rows={3} value={profileDraft.shortBioBn} onChange={(e) => setProfileDraft((p) => ({ ...p, shortBioBn: e.target.value }))} className={textareaClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Short Bio (English)</label>
                      <textarea rows={3} value={profileDraft.shortBioEn} onChange={(e) => setProfileDraft((p) => ({ ...p, shortBioEn: e.target.value }))} className={textareaClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">বিস্তারিত বিবরণ (বাংলা)</label>
                      <textarea rows={3} value={profileDraft.fullBioBn} onChange={(e) => setProfileDraft((p) => ({ ...p, fullBioBn: e.target.value }))} className={textareaClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Full Bio (English)</label>
                      <textarea rows={3} value={profileDraft.fullBioEn} onChange={(e) => setProfileDraft((p) => ({ ...p, fullBioEn: e.target.value }))} className={textareaClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium">Contact Email</label>
                      <input type="email" value={profileDraft.email} onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))} className={inputClass} />
                    </div>
                    {(['facebookUrl', 'instagramUrl', 'linkedinUrl', 'tiktokUrl', 'youtubeUrl', 'xUrl'] as const).map((field) => (
                      <div key={field} className="space-y-1.5">
                        <label className="block text-xs font-medium capitalize">
                          {field.replace('Url', '')} URL
                        </label>
                        <input type="text" inputMode="url" value={profileDraft[field]} onChange={(e) => setProfileDraft((p) => ({ ...p, [field]: e.target.value }))} className={inputClass} />
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-3 dark:border-slate-800">
                    <div className="space-y-1.5 sm:col-span-3">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {isEn ? 'Instant Messaging Links' : 'ইনস্ট্যান্ট মেসেজিং লিংক'}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Messenger URL</label>
                      <input type="text" inputMode="url" placeholder="https://m.me/username" value={profileDraft.messengerUrl ?? ''} onChange={(e) => setProfileDraft((p) => ({ ...p, messengerUrl: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">WhatsApp URL</label>
                      <input type="text" inputMode="url" placeholder="https://wa.me/8801XXXXXXXXX" value={profileDraft.whatsappUrl ?? ''} onChange={(e) => setProfileDraft((p) => ({ ...p, whatsappUrl: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Telegram URL</label>
                      <input type="text" inputMode="url" placeholder="https://t.me/username" value={profileDraft.telegramUrl ?? ''} onChange={(e) => setProfileDraft((p) => ({ ...p, telegramUrl: e.target.value }))} className={inputClass} />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-glass-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-6 py-2 text-sm font-semibold disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {isEn ? 'Save Profile' : 'প্রোফাইল সংরক্ষণ করুন'}
                  </button>
                </form>
              )}

              {activeTab === 'texts' && (
                <form onSubmit={handleSaveSiteTexts} className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 glass-panel rounded-2xl p-5">
                    <div>
                      <h3 className="text-lg font-bold">
                        {isEn ? 'All Website Texts (Bangla & English)' : 'ওয়েবসাইটের সকল লেখা (বাংলা ও ইংরেজি)'}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {isEn
                          ? 'Edit any heading, menu label, button text, disclaimer, or footer line. Leave a box blank to use the default wording.'
                          : 'মেনু, বাটন, সেকশন শিরোনাম, মেডিকেল ডিসক্লেইমার ও ফুটারসহ যেকোনো লেখা পরিবর্তন করুন। ফাঁকা রাখলে ডিফল্ট লেখা দেখাবে।'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetSiteTexts}
                        className="btn-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        {isEn ? 'Reset Defaults' : 'ডিফল্টে রিসেট'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSyncAllTextsToFirebase()}
                        className="btn-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 disabled:opacity-60 dark:text-slate-200"
                      >
                        {isEn ? 'Sync All Texts to Firebase' : 'সকল লেখা Firebase-এ সিংক করুন'}
                      </button>
                      <button
                        type="submit"
                        disabled={busy}
                        className="btn-glass-primary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60"
                      >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                        {isEn ? 'Save All Texts' : 'সকল লেখা সংরক্ষণ করুন'}
                      </button>
                    </div>
                  </div>

                  {SITE_TEXT_GROUPS.map((group) => {
                    const fields = SITE_TEXT_FIELDS.filter((f) => f.group === group.id);
                    return (
                      <div
                        key={group.id}
                        className="space-y-4 glass-panel rounded-2xl p-5"
                      >
                        <h4 className="border-b border-slate-200 pb-2.5 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-slate-100">
                          {isEn ? group.labelEn : group.labelBn}
                        </h4>
                        <div className="space-y-4">
                          {fields.map((field) => {
                            const bnValue = siteTextsDraft.bn[field.key] ?? '';
                            const enValue = siteTextsDraft.en[field.key] ?? '';
                            return (
                              <div key={field.key} className="space-y-1.5">
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                  {isEn ? field.labelEn : field.labelBn}
                                </p>
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                  {field.multiline ? (
                                    <>
                                      <textarea
                                        rows={2}
                                        aria-label={`${field.labelBn} (বাংলা)`}
                                        placeholder={field.defaultBn}
                                        value={bnValue}
                                        onChange={(e) => handleSiteTextChange('bn', field.key, e.target.value)}
                                        className={textareaClass}
                                      />
                                      <textarea
                                        rows={2}
                                        aria-label={`${field.labelEn} (English)`}
                                        placeholder={field.defaultEn}
                                        value={enValue}
                                        onChange={(e) => handleSiteTextChange('en', field.key, e.target.value)}
                                        className={textareaClass}
                                      />
                                    </>
                                  ) : (
                                    <>
                                      <input
                                        type="text"
                                        aria-label={`${field.labelBn} (বাংলা)`}
                                        placeholder={field.defaultBn}
                                        value={bnValue}
                                        onChange={(e) => handleSiteTextChange('bn', field.key, e.target.value)}
                                        className={inputClass}
                                      />
                                      <input
                                        type="text"
                                        aria-label={`${field.labelEn} (English)`}
                                        placeholder={field.defaultEn}
                                        value={enValue}
                                        onChange={(e) => handleSiteTextChange('en', field.key, e.target.value)}
                                        className={inputClass}
                                      />
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="btn-glass-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      {isEn ? 'Save All Texts' : 'সকল লেখা সংরক্ষণ করুন'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'categories' && (
                <AdminCategoriesTab
                  siteTextsDraft={siteTextsDraft}
                  lang={lang}
                  busy={busy}
                  activeSection={categorySection}
                  onChangeSection={setCategorySection}
                  onUpdateSiteTexts={setSiteTextsDraft}
                  onSaveSiteTexts={handleSaveCategories}
                />
              )}

              {activeTab === 'posts' && (
                <div className="space-y-6">
                  <form onSubmit={handleSavePost} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingPostId ? (isEn ? 'Edit Post' : 'পোস্ট এডিট করুন') : (isEn ? 'Add New Post' : 'নতুন পোস্ট যোগ করুন')}
                      </h3>
                      {editingPostId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setPostForm({
                              category: 'dental', titleBn: '', titleEn: '',
                              contentBn: '', contentEn: '', imageUrl: '', published: true,
                            });
                          }}
                          className="text-xs text-slate-500 hover:underline"
                        >
                          {isEn ? 'Cancel Edit' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={postForm.titleBn} onChange={(e) => setPostForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={postForm.titleEn} onChange={(e) => setPostForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <textarea rows={3} placeholder="বিস্তারিত (বাংলা)" value={postForm.contentBn} onChange={(e) => setPostForm((p) => ({ ...p, contentBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={3} placeholder="Content (English)" value={postForm.contentEn} onChange={(e) => setPostForm((p) => ({ ...p, contentEn: e.target.value }))} className={textareaClass} />
                      <CategoryTagField
                        section="post"
                        value={postForm.category}
                        onChange={(nextTagId) => setPostForm((p) => ({ ...p, category: nextTagId }))}
                        siteTexts={siteTextsDraft}
                        lang={lang}
                        disabled={busy}
                        onQuickAddTag={handleQuickAddTag}
                        onManageTags={handleManageTagsForSection}
                      />
                    </div>
                    <ImageUploadField
                      label={isEn ? 'Post Image (optional)' : 'পোস্টের ছবি (ঐচ্ছিক)'}
                      value={postForm.imageUrl}
                      onChange={(val) => setPostForm((p) => ({ ...p, imageUrl: val }))}
                      defaultAspect="16:9"
                      defaultWidth={800}
                      lang={lang}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={postForm.published} onChange={(e) => setPostForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published (visible on website)' : 'প্রকাশিত (ওয়েবসাইটে দেখাবে)'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingPostId ? (isEn ? 'Update Post' : 'আপডেট করুন') : (isEn ? 'Add Post' : 'পোস্ট যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter posts...' : 'পোস্ট খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredPosts.map((post) => (
                      <div key={post.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? post.titleEn : post.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {resolveItemCategoryLabel('post', post.id, post.category, siteTextsDraft, lang)}
                          </p>
                        </div>
                        {renderRowActions('posts', post.id, post.published, () => {
                          setEditingPostId(post.id);
                          setPostForm({
                            category: resolveItemCategoryId('post', post.id, post.category, siteTextsDraft),
                            titleBn: post.titleBn,
                            titleEn: post.titleEn,
                            contentBn: post.contentBn,
                            contentEn: post.contentEn,
                            imageUrl: post.imageUrl ?? '',
                            published: post.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveGallery} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingGalleryId ? (isEn ? 'Edit Photo' : 'ছবি এডিট করুন') : (isEn ? 'Add Photo' : 'নতুন ছবি যোগ করুন')}
                      </h3>
                      {editingGalleryId && (
                        <button type="button" onClick={() => setEditingGalleryId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={galleryForm.titleBn} onChange={(e) => setGalleryForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={galleryForm.titleEn} onChange={(e) => setGalleryForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="অবস্থান (বাংলা)" value={galleryForm.locationBn} onChange={(e) => setGalleryForm((p) => ({ ...p, locationBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Location (English)" value={galleryForm.locationEn} onChange={(e) => setGalleryForm((p) => ({ ...p, locationEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="ক্যাপশন (বাংলা)" value={galleryForm.captionBn} onChange={(e) => setGalleryForm((p) => ({ ...p, captionBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Caption (English)" value={galleryForm.captionEn} onChange={(e) => setGalleryForm((p) => ({ ...p, captionEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="EXIF / Camera note" value={galleryForm.exif} onChange={(e) => setGalleryForm((p) => ({ ...p, exif: e.target.value }))} className={`${inputClass} sm:col-span-2`} />
                      <CategoryTagField
                        section="gallery"
                        value={galleryForm.category}
                        onChange={(nextTagId) => setGalleryForm((p) => ({ ...p, category: nextTagId }))}
                        siteTexts={siteTextsDraft}
                        lang={lang}
                        disabled={busy}
                        onQuickAddTag={handleQuickAddTag}
                        onManageTags={handleManageTagsForSection}
                      />
                    </div>
                    <ImageUploadField
                      label={isEn ? 'Gallery Photo (4:3 Ratio recommended)' : 'গ্যালারির ছবি (৪:৩ অনুপাত)'}
                      value={galleryForm.imageUrl}
                      onChange={(val) => setGalleryForm((p) => ({ ...p, imageUrl: val }))}
                      defaultAspect="4:3"
                      defaultWidth={900}
                      lang={lang}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4 text-xs font-medium">
                        <label className="inline-flex items-center gap-2">
                          <input type="checkbox" checked={galleryForm.featured} onChange={(e) => setGalleryForm((p) => ({ ...p, featured: e.target.checked }))} />
                          {isEn ? 'Featured' : 'ফিচার্ড'}
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input type="checkbox" checked={galleryForm.published} onChange={(e) => setGalleryForm((p) => ({ ...p, published: e.target.checked }))} />
                          {isEn ? 'Published' : 'প্রকাশিত'}
                        </label>
                      </div>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingGalleryId ? (isEn ? 'Update Photo' : 'আপডেট করুন') : (isEn ? 'Add Photo' : 'ছবি যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter gallery photos...' : 'ছবি খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredGallery.map((item) => (
                      <div key={item.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? item.titleEn : item.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {resolveItemCategoryLabel('gallery', item.id, item.category, siteTextsDraft, lang)}
                          </p>
                        </div>
                        {renderRowActions('gallery', item.id, item.published, () => {
                          setEditingGalleryId(item.id);
                          setGalleryForm({
                            category: resolveItemCategoryId('gallery', item.id, item.category, siteTextsDraft),
                            titleBn: item.titleBn,
                            titleEn: item.titleEn,
                            locationBn: item.locationBn,
                            locationEn: item.locationEn,
                            captionBn: item.captionBn,
                            captionEn: item.captionEn,
                            exif: item.exif,
                            imageUrl: item.imageUrl ?? '',
                            featured: Boolean(item.featured),
                            published: item.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'videos' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveVideo} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingVideoId ? (isEn ? 'Edit Video' : 'ভিডিও এডিট করুন') : (isEn ? 'Add Video' : 'নতুন ভিডিও যোগ করুন')}
                      </h3>
                      {editingVideoId && (
                        <button type="button" onClick={() => setEditingVideoId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={videoForm.titleBn} onChange={(e) => setVideoForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={videoForm.titleEn} onChange={(e) => setVideoForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <textarea rows={2} placeholder="বিবরণ (বাংলা)" value={videoForm.descriptionBn} onChange={(e) => setVideoForm((p) => ({ ...p, descriptionBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="Description (English)" value={videoForm.descriptionEn} onChange={(e) => setVideoForm((p) => ({ ...p, descriptionEn: e.target.value }))} className={textareaClass} />
                      <input type="text" placeholder="Duration (e.g. 08:30)" value={videoForm.duration} onChange={(e) => setVideoForm((p) => ({ ...p, duration: e.target.value }))} className={inputClass} />
                      <input type="text" inputMode="url" placeholder="YouTube URL (optional)" value={videoForm.youtubeUrl} onChange={(e) => setVideoForm((p) => ({ ...p, youtubeUrl: e.target.value }))} className={inputClass} />
                      <CategoryTagField
                        section="video"
                        value={videoForm.category}
                        onChange={(nextTagId) => setVideoForm((p) => ({ ...p, category: nextTagId }))}
                        siteTexts={siteTextsDraft}
                        lang={lang}
                        disabled={busy}
                        onQuickAddTag={handleQuickAddTag}
                        onManageTags={handleManageTagsForSection}
                      />
                    </div>
                    <ImageUploadField
                      label={isEn ? 'Video Thumbnail (16:9 Ratio)' : 'ভিডিও থাম্বনেইল (১৬:৯ অনুপাত)'}
                      value={videoForm.thumbnailUrl}
                      onChange={(val) => setVideoForm((p) => ({ ...p, thumbnailUrl: val }))}
                      defaultAspect="16:9"
                      defaultWidth={720}
                      lang={lang}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={videoForm.published} onChange={(e) => setVideoForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingVideoId ? (isEn ? 'Update Video' : 'আপডেট করুন') : (isEn ? 'Add Video' : 'ভিডিও যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter videos...' : 'ভিডিও খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredVideos.map((video) => (
                      <div key={video.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? video.titleEn : video.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {resolveItemCategoryLabel('video', video.id, video.category, siteTextsDraft, lang)} · {video.duration}
                          </p>
                        </div>
                        {renderRowActions('videos', video.id, video.published, () => {
                          setEditingVideoId(video.id);
                          setVideoForm({
                            category: resolveItemCategoryId('video', video.id, video.category, siteTextsDraft),
                            titleBn: video.titleBn,
                            titleEn: video.titleEn,
                            descriptionBn: video.descriptionBn,
                            descriptionEn: video.descriptionEn,
                            duration: video.duration,
                            thumbnailUrl: video.thumbnailUrl ?? '',
                            youtubeUrl: video.youtubeUrl ?? '',
                            published: video.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'articles' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveArticle} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingArticleId ? (isEn ? 'Edit Article' : 'আর্টিকেল এডিট করুন') : (isEn ? 'Add Article' : 'নতুন আর্টিকেল যোগ করুন')}
                      </h3>
                      {editingArticleId && (
                        <button type="button" onClick={() => setEditingArticleId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={articleForm.titleBn} onChange={(e) => setArticleForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={articleForm.titleEn} onChange={(e) => setArticleForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="উপ-শিরোনাম (বাংলা)" value={articleForm.subtitleBn} onChange={(e) => setArticleForm((p) => ({ ...p, subtitleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Subtitle (English)" value={articleForm.subtitleEn} onChange={(e) => setArticleForm((p) => ({ ...p, subtitleEn: e.target.value }))} className={inputClass} />
                      <p className="text-[11px] text-slate-500 sm:col-span-2 dark:text-slate-400">
                        {isEn
                          ? 'Formatting tips: start a line with "## " for subheading, "- " for bullet list, and wrap words in **bold**.'
                          : 'ফরম্যাটিং টিপস: উপ-শিরোনামের জন্য "## ", বুলেট পয়েন্টের জন্য "- " এবং মোটা লেখার জন্য **শব্দ** ব্যবহার করুন।'}
                      </p>
                      <textarea rows={4} placeholder="মূল লেখা (বাংলা)" value={articleForm.bodyBn} onChange={(e) => setArticleForm((p) => ({ ...p, bodyBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={4} placeholder="Article body (English)" value={articleForm.bodyEn} onChange={(e) => setArticleForm((p) => ({ ...p, bodyEn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="সারসংক্ষেপ (বাংলা, প্রতি লাইনে একটি)" value={articleForm.takeawaysBn} onChange={(e) => setArticleForm((p) => ({ ...p, takeawaysBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="Takeaways (English, one per line)" value={articleForm.takeawaysEn} onChange={(e) => setArticleForm((p) => ({ ...p, takeawaysEn: e.target.value }))} className={textareaClass} />
                      <CategoryTagField
                        section="article"
                        value={articleForm.category}
                        onChange={(nextTagId) => setArticleForm((p) => ({ ...p, category: nextTagId }))}
                        siteTexts={siteTextsDraft}
                        lang={lang}
                        disabled={busy}
                        onQuickAddTag={handleQuickAddTag}
                        onManageTags={handleManageTagsForSection}
                      />
                    </div>
                    <ImageUploadField
                      label={isEn ? 'Article Cover Image (16:9 Ratio)' : 'আর্টিকেল কভার ছবি (১৬:৯ অনুপাত)'}
                      value={articleForm.coverUrl}
                      onChange={(val) => setArticleForm((p) => ({ ...p, coverUrl: val }))}
                      defaultAspect="16:9"
                      defaultWidth={800}
                      lang={lang}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={articleForm.published} onChange={(e) => setArticleForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingArticleId ? (isEn ? 'Update Article' : 'আপডেট করুন') : (isEn ? 'Add Article' : 'আর্টিকেল যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter articles...' : 'আর্টিকেল খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredArticles.map((article) => (
                      <div key={article.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? article.titleEn : article.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {resolveItemCategoryLabel('article', article.id, article.category, siteTextsDraft, lang)} · {formatNumberForLang(article.readMinutes, lang)} {isEn ? 'min' : 'মি.'}
                          </p>
                        </div>
                        {renderRowActions('articles', article.id, article.published, () => {
                          setEditingArticleId(article.id);
                          setArticleForm({
                            category: resolveItemCategoryId('article', article.id, article.category, siteTextsDraft),
                            titleBn: article.titleBn,
                            titleEn: article.titleEn,
                            subtitleBn: article.subtitleBn,
                            subtitleEn: article.subtitleEn,
                            bodyBn: article.bodyBn,
                            bodyEn: article.bodyEn,
                            takeawaysBn: article.takeawaysBn,
                            takeawaysEn: article.takeawaysEn,
                            coverUrl: article.coverUrl ?? '',
                            published: article.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'guides' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveCareGuide} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingGuideId
                          ? isEn ? 'Edit Care Guide' : 'যত্ন গাইড এডিট করুন'
                          : isEn ? 'Add Care Guide' : 'নতুন যত্ন গাইড যোগ করুন'}
                      </h3>
                      {editingGuideId && (
                        <button type="button" onClick={() => setEditingGuideId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={guideForm.titleBn} onChange={(e) => setGuideForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={guideForm.titleEn} onChange={(e) => setGuideForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="সংক্ষিপ্ত পরিচিতি (বাংলা)" value={guideForm.summaryBn} onChange={(e) => setGuideForm((p) => ({ ...p, summaryBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Summary (English)" value={guideForm.summaryEn} onChange={(e) => setGuideForm((p) => ({ ...p, summaryEn: e.target.value }))} className={inputClass} />
                      <textarea rows={3} placeholder="তাৎক্ষণিক করণীয় (বাংলা, প্রতি লাইনে একটি)" value={guideForm.homeStepsBn} onChange={(e) => setGuideForm((p) => ({ ...p, homeStepsBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={3} placeholder="Home steps (English, one per line)" value={guideForm.homeStepsEn} onChange={(e) => setGuideForm((p) => ({ ...p, homeStepsEn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="কখন ডেন্টিস্ট দেখাবেন (বাংলা, প্রতি লাইনে একটি)" value={guideForm.seeDentistBn} onChange={(e) => setGuideForm((p) => ({ ...p, seeDentistBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="When to see a dentist (English, one per line)" value={guideForm.seeDentistEn} onChange={(e) => setGuideForm((p) => ({ ...p, seeDentistEn: e.target.value }))} className={textareaClass} />
                      <select value={guideForm.urgency} onChange={(e) => setGuideForm((p) => ({ ...p, urgency: e.target.value as GuideUrgency }))} className={inputClass}>
                        <option value="routine">Routine Care / সাধারণ যত্ন</option>
                        <option value="soon">Consult Soon / দ্রুত পরামর্শ নিন</option>
                        <option value="urgent">Urgent / জরুরি সতর্কতা</option>
                      </select>
                      <input type="number" min={1} max={999} placeholder="Order (1, 2, 3...)" value={guideForm.sortOrder} onChange={(e) => setGuideForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={guideForm.published} onChange={(e) => setGuideForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingGuideId ? (isEn ? 'Update Guide' : 'আপডেট করুন') : (isEn ? 'Add Guide' : 'গাইড যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter care guides...' : 'যত্ন গাইড খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredGuides.map((guide) => (
                      <div key={guide.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? guide.titleEn : guide.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {CATEGORY_LABELS.guideUrgency[guide.urgency][lang]}
                          </p>
                        </div>
                        {renderRowActions('care_guides', guide.id, guide.published, () => {
                          setEditingGuideId(guide.id);
                          setGuideForm({
                            urgency: guide.urgency,
                            titleBn: guide.titleBn,
                            titleEn: guide.titleEn,
                            summaryBn: guide.summaryBn,
                            summaryEn: guide.summaryEn,
                            homeStepsBn: guide.homeStepsBn,
                            homeStepsEn: guide.homeStepsEn,
                            seeDentistBn: guide.seeDentistBn,
                            seeDentistEn: guide.seeDentistEn,
                            sortOrder: guide.sortOrder ?? 1,
                            published: guide.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'resources' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveResource} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingResourceId
                          ? isEn ? 'Edit Study Resource' : 'স্টাডি রিসোর্স এডিট করুন'
                          : isEn ? 'Add Study Resource' : 'নতুন স্টাডি রিসোর্স যোগ করুন'}
                      </h3>
                      {editingResourceId && (
                        <button type="button" onClick={() => resetResourceForm()} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={resourceForm.titleBn} onChange={(e) => setResourceForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={resourceForm.titleEn} onChange={(e) => setResourceForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <textarea rows={2} placeholder="বিবরণ (বাংলা)" value={resourceForm.descriptionBn} onChange={(e) => setResourceForm((p) => ({ ...p, descriptionBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="Description (English)" value={resourceForm.descriptionEn} onChange={(e) => setResourceForm((p) => ({ ...p, descriptionEn: e.target.value }))} className={textareaClass} />
                      <select value={resourceForm.subject} onChange={(e) => setResourceForm((p) => ({ ...p, subject: e.target.value as Exclude<ResourceSubjectKey, 'all'> }))} className={inputClass}>
                        <option value="anatomy">Anatomy / অ্যানাটমি</option>
                        <option value="pathology">Pathology / প্যাথলজি</option>
                        <option value="pharmacology">Pharmacology / ফার্মাকোলজি</option>
                        <option value="clinical">Clinical / ক্লিনিক্যাল</option>
                        <option value="general">General / সাধারণ</option>
                      </select>
                      <select value={resourceForm.resourceType} onChange={(e) => setResourceForm((p) => ({ ...p, resourceType: e.target.value as ResourceTypeKey }))} className={inputClass}>
                        <option value="notes">Notes / নোটস</option>
                        <option value="pdf">PDF</option>
                        <option value="software">Software / সফটওয়্যার</option>
                        <option value="slides">Slides / স্লাইড</option>
                        <option value="link">Reference Link / লিংক</option>
                      </select>
                    </div>

                    {/* Primary File / Link & PDF Upload */}
                    <div className="glass-row space-y-3 rounded-xl p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {isEn ? 'Primary File / Link' : 'মূল ফাইল / লিংক'}
                        </span>
                        <label className="btn-glass inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Upload PDF (max 500 KB)' : 'PDF আপলোড (সর্বোচ্চ ৫০০ KB)'}</span>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={handlePrimaryPdfUpload}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {isPdfDataUrl(resourceForm.url) ? (
                        <div className="glass-row flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs">
                          <div className="flex min-w-0 items-center gap-2 text-slate-900 dark:text-slate-100">
                            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate font-medium">
                              {resourceForm.fileName || (isEn ? 'Uploaded PDF file' : 'আপলোডকৃত PDF ফাইল')}
                            </span>
                            {resourceForm.fileSizeLabel && (
                              <span className="shrink-0 text-slate-500 dark:text-slate-400">
                                ({resourceForm.fileSizeLabel})
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setResourceForm((p) => ({ ...p, url: '', fileName: '', fileSizeLabel: '' }))}
                            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-black dark:text-slate-300 dark:hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Remove' : 'মুছুন'}</span>
                          </button>
                        </div>
                      ) : (
                        <input
                          type="text"
                          inputMode="url"
                          placeholder={
                            resourceForm.resourceType === 'software'
                              ? 'https://... (Software Info / Preview URL — optional)'
                              : 'https://drive.google.com/... বা PDF / ওয়েব লিংক'
                          }
                          value={resourceForm.url}
                          onChange={(e) => setResourceForm((p) => ({ ...p, url: e.target.value }))}
                          className={inputClass}
                        />
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          inputMode="url"
                          placeholder={
                            resourceForm.resourceType === 'software'
                              ? 'https://... (Direct Software Download Link)'
                              : 'Direct Download URL (ঐচ্ছিক)'
                          }
                          value={resourceForm.downloadUrl}
                          onChange={(e) => setResourceForm((p) => ({ ...p, downloadUrl: e.target.value }))}
                          className={inputClass}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder={isEn ? 'File / App name' : 'ফাইলের নাম'}
                            value={resourceForm.fileName}
                            onChange={(e) => setResourceForm((p) => ({ ...p, fileName: e.target.value }))}
                            className={inputClass}
                          />
                          <input
                            type="text"
                            placeholder={isEn ? 'Size / Ver.' : 'সাইজ / ভার্সন'}
                            value={resourceForm.fileSizeLabel}
                            onChange={(e) => setResourceForm((p) => ({ ...p, fileSizeLabel: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {isEn
                          ? 'Tip: Google Drive links automatically support in-popup Preview & Download. For PDFs larger than 500 KB or software installers, upload to Google Drive / GitHub Releases and paste the link.'
                          : 'টিপস: Google Drive লিংক দিলে পপ-আপে স্বয়ংক্রিয়ভাবে প্রিভিউ ও ডাউনলোড কাজ করবে। ৫০০ KB-এর বড় PDF বা সফটওয়্যার ইনস্টলার Google Drive / GitHub Releases-এ রেখে লিংক যুক্ত করুন।'}
                      </p>
                    </div>

                    {/* Sub-resources inside the same popup */}
                    <div className="glass-row space-y-3 rounded-xl p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {isEn
                              ? `Sub-resources (${resourceForm.attachments.length}/${MAX_RESOURCE_ATTACHMENTS})`
                              : `সাব-রিসোর্স তালিকা (${formatNumberForLang(resourceForm.attachments.length, lang)}/${formatNumberForLang(MAX_RESOURCE_ATTACHMENTS, lang)})`}
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {isEn
                              ? 'Each sub-resource appears in one row: Name | View | Download.'
                              : 'প্রতিটি সাব-রিসোর্স পপ-আপে একই সারিতে নাম | ভিউ | ডাউনলোড আকারে দেখাবে।'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddAttachmentRow}
                          className="btn-glass inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Add Sub-resource' : 'সাব-রিসোর্স যোগ করুন'}</span>
                        </button>
                      </div>

                      {resourceForm.attachments.length > 0 && (
                        <div className="space-y-3">
                          {resourceForm.attachments.map((att, idx) => (
                            <div
                              key={att.id}
                              className="glass-row space-y-2.5 rounded-xl p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                  #{formatNumberForLang(idx + 1, lang)}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    aria-label={isEn ? 'Move up' : 'উপরে নিন'}
                                    onClick={() => handleMoveAttachment(idx, -1)}
                                    className="btn-glass inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 disabled:opacity-35 dark:text-slate-300"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === resourceForm.attachments.length - 1}
                                    aria-label={isEn ? 'Move down' : 'নিচে নিন'}
                                    onClick={() => handleMoveAttachment(idx, 1)}
                                    className="btn-glass inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 disabled:opacity-35 dark:text-slate-300"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <label className="btn-glass inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-900 dark:text-slate-100">
                                    <Upload className="h-3 w-3" aria-hidden="true" />
                                    <span>{isEn ? 'PDF' : 'PDF আপলোড'}</span>
                                    <input
                                      type="file"
                                      accept="application/pdf,.pdf"
                                      onChange={(e) => handleAttachmentPdfUpload(att.id, e)}
                                      className="sr-only"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    aria-label={isEn ? 'Remove sub-resource' : 'সাব-রিসোর্স মুছুন'}
                                    onClick={() =>
                                      setResourceForm((p) => ({
                                        ...p,
                                        attachments: p.attachments.filter((item) => item.id !== att.id),
                                      }))
                                    }
                                    className="btn-glass inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 dark:text-slate-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid gap-2 sm:grid-cols-2">
                                <input
                                  type="text"
                                  placeholder="নাম (বাংলা)"
                                  value={att.nameBn}
                                  onChange={(e) =>
                                    setResourceForm((p) => ({
                                      ...p,
                                      attachments: p.attachments.map((item) =>
                                        item.id === att.id ? { ...item, nameBn: e.target.value } : item
                                      ),
                                    }))
                                  }
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  placeholder="Name (English)"
                                  value={att.nameEn}
                                  onChange={(e) =>
                                    setResourceForm((p) => ({
                                      ...p,
                                      attachments: p.attachments.map((item) =>
                                        item.id === att.id ? { ...item, nameEn: e.target.value } : item
                                      ),
                                    }))
                                  }
                                  className={inputClass}
                                />
                                <select
                                  value={att.kind}
                                  onChange={(e) =>
                                    setResourceForm((p) => ({
                                      ...p,
                                      attachments: p.attachments.map((item) =>
                                        item.id === att.id
                                          ? { ...item, kind: e.target.value as ResourceTypeKey }
                                          : item
                                      ),
                                    }))
                                  }
                                  className={inputClass}
                                >
                                  <option value="pdf">PDF</option>
                                  <option value="software">Software / সফটওয়্যার</option>
                                  <option value="notes">Notes / নোটস</option>
                                  <option value="slides">Slides / স্লাইড</option>
                                  <option value="link">Link / লিংক</option>
                                </select>
                                <input
                                  type="text"
                                  placeholder={isEn ? 'Size / Version (e.g. 2.1 MB)' : 'সাইজ / ভার্সন (যেমন: 2.1 MB)'}
                                  value={att.sizeLabel ?? ''}
                                  onChange={(e) =>
                                    setResourceForm((p) => ({
                                      ...p,
                                      attachments: p.attachments.map((item) =>
                                        item.id === att.id ? { ...item, sizeLabel: e.target.value } : item
                                      ),
                                    }))
                                  }
                                  className={inputClass}
                                />
                              </div>

                              {isPdfDataUrl(att.url) ? (
                                <div className="glass-row flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs">
                                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                    {isEn ? 'Uploaded PDF attached' : 'আপলোডকৃত PDF যুক্ত আছে'}
                                    {att.sizeLabel ? ` (${att.sizeLabel})` : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setResourceForm((p) => ({
                                        ...p,
                                        attachments: p.attachments.map((item) =>
                                          item.id === att.id ? { ...item, url: '' } : item
                                        ),
                                      }))
                                    }
                                    className="font-medium text-slate-600 hover:text-black dark:text-slate-400 dark:hover:text-white"
                                  >
                                    {isEn ? 'Clear' : 'সরিয়ে ফেলুন'}
                                  </button>
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  inputMode="url"
                                  placeholder={isEn ? 'View / Preview URL (optional for software)' : 'ভিউ / প্রিভিউ লিংক'}
                                  value={att.url}
                                  onChange={(e) =>
                                    setResourceForm((p) => ({
                                      ...p,
                                      attachments: p.attachments.map((item) =>
                                        item.id === att.id ? { ...item, url: e.target.value } : item
                                      ),
                                    }))
                                  }
                                  className={inputClass}
                                />
                              )}

                              <input
                                type="text"
                                inputMode="url"
                                placeholder={isEn ? 'Download URL (optional / direct installer link)' : 'ডাউনলোড লিংক (ঐচ্ছিক / সফটওয়্যার লিংক)'}
                                value={att.downloadUrl ?? ''}
                                onChange={(e) =>
                                  setResourceForm((p) => ({
                                    ...p,
                                    attachments: p.attachments.map((item) =>
                                      item.id === att.id ? { ...item, downloadUrl: e.target.value } : item
                                    ),
                                  }))
                                }
                                className={inputClass}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-medium">
                          <input type="checkbox" checked={resourceForm.published} onChange={(e) => setResourceForm((p) => ({ ...p, published: e.target.checked }))} />
                          {isEn ? 'Published' : 'প্রকাশিত'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={999}
                          aria-label={isEn ? 'Display order' : 'ক্রম নম্বর'}
                          placeholder="Order"
                          value={resourceForm.sortOrder}
                          onChange={(e) => setResourceForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))}
                          className="glass-input w-24 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none dark:text-slate-100"
                        />
                      </div>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingResourceId ? (isEn ? 'Update Resource' : 'আপডেট করুন') : (isEn ? 'Add Resource' : 'রিসোর্স যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter study resources...' : 'স্টাডি রিসোর্স খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredResources.map((res) => {
                      const extraCount = Array.isArray(res.attachments) ? res.attachments.length : 0;
                      const totalItems = (res.url || res.downloadUrl ? 1 : 0) + extraCount;
                      return (
                        <div key={res.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{isEn ? res.titleEn : res.titleBn}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                                {res.resourceType === 'software' && <Package className="h-3 w-3" aria-hidden="true" />}
                                {CATEGORY_LABELS.resourceType[res.resourceType][lang]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{CATEGORY_LABELS.resourceSubject[res.subject][lang]}</span>
                              {isPdfDataUrl(res.url) && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{isEn ? 'Uploaded PDF' : 'আপলোডকৃত PDF'}</span>
                                </>
                              )}
                              {totalItems > 1 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {formatNumberForLang(totalItems, lang)} {isEn ? 'items' : 'টি ফাইল/লিংক'}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                          {renderRowActions('resources', res.id, res.published, () => {
                            setEditingResourceId(res.id);
                            setResourceForm({
                              subject: res.subject,
                              resourceType: res.resourceType,
                              titleBn: res.titleBn,
                              titleEn: res.titleEn,
                              descriptionBn: res.descriptionBn,
                              descriptionEn: res.descriptionEn,
                              url: res.url,
                              downloadUrl: res.downloadUrl ?? '',
                              fileName: res.fileName ?? '',
                              fileSizeLabel: res.fileSizeLabel ?? '',
                              attachments: Array.isArray(res.attachments) ? res.attachments.map((a) => ({ ...a })) : [],
                              sortOrder: res.sortOrder ?? 1,
                              published: res.published,
                            });
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'milestones' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveMilestone} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingMilestoneId
                          ? isEn ? 'Edit Milestone' : 'শিক্ষা / অর্জন এডিট করুন'
                          : isEn ? 'Add Milestone' : 'নতুন শিক্ষা / অর্জন যোগ করুন'}
                      </h3>
                      {editingMilestoneId && (
                        <button type="button" onClick={() => setEditingMilestoneId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={milestoneForm.titleBn} onChange={(e) => setMilestoneForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={milestoneForm.titleEn} onChange={(e) => setMilestoneForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="সময়কাল (বাংলা, যেমন: বর্তমান)" value={milestoneForm.periodBn} onChange={(e) => setMilestoneForm((p) => ({ ...p, periodBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Period (English, e.g. Present)" value={milestoneForm.periodEn} onChange={(e) => setMilestoneForm((p) => ({ ...p, periodEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="প্রতিষ্ঠান (বাংলা)" value={milestoneForm.institutionBn} onChange={(e) => setMilestoneForm((p) => ({ ...p, institutionBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Institution (English)" value={milestoneForm.institutionEn} onChange={(e) => setMilestoneForm((p) => ({ ...p, institutionEn: e.target.value }))} className={inputClass} />
                      <textarea rows={3} placeholder="সংক্ষিপ্ত বিবরণ (বাংলা)" value={milestoneForm.descriptionBn} onChange={(e) => setMilestoneForm((p) => ({ ...p, descriptionBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={3} placeholder="Description (English)" value={milestoneForm.descriptionEn} onChange={(e) => setMilestoneForm((p) => ({ ...p, descriptionEn: e.target.value }))} className={textareaClass} />
                      <select value={milestoneForm.category} onChange={(e) => setMilestoneForm((p) => ({ ...p, category: e.target.value as MilestoneCategory }))} className={inputClass}>
                        <option value="education">Education / শিক্ষা</option>
                        <option value="clinical">Clinical / ক্লিনিক্যাল</option>
                        <option value="community">Community / সচেতনতা</option>
                        <option value="achievement">Milestone / অর্জন</option>
                      </select>
                      <input type="number" min={1} max={999} placeholder="Order (1, 2, 3...)" value={milestoneForm.sortOrder} onChange={(e) => setMilestoneForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={milestoneForm.published} onChange={(e) => setMilestoneForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingMilestoneId ? (isEn ? 'Update Milestone' : 'আপডেট করুন') : (isEn ? 'Add Milestone' : 'যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter milestones...' : 'শিক্ষা ও অর্জন খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredMilestones.map((item) => (
                      <div key={item.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? item.titleEn : item.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {isEn ? item.periodEn : item.periodBn} · {item.category}
                          </p>
                        </div>
                        {renderRowActions('milestones', item.id, item.published, () => {
                          setEditingMilestoneId(item.id);
                          setMilestoneForm({
                            category: item.category,
                            periodBn: item.periodBn,
                            periodEn: item.periodEn,
                            titleBn: item.titleBn,
                            titleEn: item.titleEn,
                            institutionBn: item.institutionBn,
                            institutionEn: item.institutionEn,
                            descriptionBn: item.descriptionBn,
                            descriptionEn: item.descriptionEn,
                            sortOrder: item.sortOrder ?? 1,
                            published: item.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'faqs' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveFaq} className="space-y-4 glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingFaqId ? (isEn ? 'Edit FAQ' : 'প্রশ্নোত্তর এডিট করুন') : (isEn ? 'Add FAQ' : 'নতুন প্রশ্নোত্তর যোগ করুন')}
                      </h3>
                      {editingFaqId && (
                        <button type="button" onClick={() => setEditingFaqId(null)} className="text-xs text-slate-500 hover:underline">
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="প্রশ্ন (বাংলা)" value={faqForm.questionBn} onChange={(e) => setFaqForm((p) => ({ ...p, questionBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Question (English)" value={faqForm.questionEn} onChange={(e) => setFaqForm((p) => ({ ...p, questionEn: e.target.value }))} className={inputClass} />
                      <textarea rows={3} placeholder="উত্তর (বাংলা)" value={faqForm.answerBn} onChange={(e) => setFaqForm((p) => ({ ...p, answerBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={3} placeholder="Answer (English)" value={faqForm.answerEn} onChange={(e) => setFaqForm((p) => ({ ...p, answerEn: e.target.value }))} className={textareaClass} />
                      <input type="number" min={1} max={999} placeholder="Order (1, 2, 3...)" value={faqForm.sortOrder} onChange={(e) => setFaqForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={faqForm.published} onChange={(e) => setFaqForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="btn-glass-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingFaqId ? (isEn ? 'Update FAQ' : 'আপডেট করুন') : (isEn ? 'Add FAQ' : 'যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  {renderFilterBar(isEn ? 'Filter FAQs...' : 'প্রশ্নোত্তর খুঁজুন...')}

                  <div className="space-y-2">
                    {filteredFaqs.map((faq) => (
                      <div key={faq.id} className="glass-row flex items-center justify-between gap-3 rounded-xl p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? faq.questionEn : faq.questionBn}</p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {isEn ? faq.answerEn : faq.answerBn}
                          </p>
                        </div>
                        {renderRowActions('faqs', faq.id, faq.published, () => {
                          setEditingFaqId(faq.id);
                          setFaqForm({
                            questionBn: faq.questionBn,
                            questionEn: faq.questionEn,
                            answerBn: faq.answerBn,
                            answerEn: faq.answerEn,
                            sortOrder: faq.sortOrder ?? 1,
                            published: faq.published,
                          });
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="space-y-4">
                  {renderFilterBar(isEn ? 'Filter messages...' : 'বার্তা খুঁজুন...')}

                  {filteredMessages.length === 0 ? (
                    <div className="glass-panel rounded-2xl border-dashed p-12 text-center text-sm text-slate-600 dark:text-slate-400">
                      {isEn ? 'No contact messages yet.' : 'এখনো কোনো বার্তা আসেনি।'}
                    </div>
                  ) : (
                    filteredMessages.map((msg) => {
                      const confirming = confirmDeleteKey === `messages:${msg.id}`;
                      return (
                        <div
                          key={msg.id}
                          className={`glass-panel rounded-2xl p-5 ${
                            msg.read
                              ? 'opacity-90'
                              : 'ring-1 ring-slate-900/20 dark:ring-white/25'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold">{msg.subject}</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {msg.topic ? `${CATEGORY_LABELS.contactTopic[msg.topic][lang]} · ` : ''}
                                {msg.name} ({msg.email}) · {msg.createdAtLabel}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleMsgRead(msg)}
                                className="btn-glass inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs"
                              >
                                {msg.read ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                {msg.read ? (isEn ? 'Unread' : 'অপঠিত') : (isEn ? 'Mark Read' : 'পড়া হয়েছে')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete('messages', msg.id)}
                                aria-label="Delete message"
                                className={`flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold ${
                                  confirming
                                    ? 'border border-red-600 bg-red-600 text-white'
                                    : 'btn-glass text-red-600 dark:text-red-400'
                                }`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                {confirming && <span>{isEn ? 'Confirm' : 'নিশ্চিত?'}</span>}
                              </button>
                            </div>
                          </div>
                          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {msg.message}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'visitors' && (
                <AdminVisitorsTab
                  lang={lang}
                  busy={busy}
                  settingsDraft={siteSettingsDraft}
                  visitorLocations={visitorLocations}
                  onChangeSettings={setSiteSettingsDraft}
                  onSaveSettings={handleSaveSiteSettings}
                  onRefreshLocations={handleRefreshVisitorLocations}
                  onDeleteLocation={handleDeleteVisitorLocation}
                  onClearAllLocations={handleClearAllVisitorLocations}
                  onError={setError}
                />
              )}
            </div>
          </main>
        </div>
      )}

      {linkModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Insert Hyperlink' : 'হাইপারলিংক যুক্ত করুন'}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 md:backdrop-blur-sm"
          onClick={() => setLinkModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleInsertHyperlink(e)}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal animate-modal-in w-full max-w-md space-y-4 rounded-2xl p-6 text-slate-900 dark:text-slate-100"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold">
                  <Link2 className="h-4 w-4 text-slate-900 dark:text-slate-100" aria-hidden="true" />
                  {isEn ? 'Insert Hyperlink' : 'হাইপারলিংক যুক্ত করুন'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {isEn
                    ? 'The text will become a bold underlined clickable link anywhere on your site.'
                    : 'এই লেখাটি ওয়েবসাইটে আন্ডারলাইনসহ ক্লিকেবল হাইপারলিংক হিসেবে দেখাবে।'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                aria-label={isEn ? 'Close' : 'বন্ধ করুন'}
                className="btn-glass flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 dark:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-link-label"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isEn ? 'Clickable Text' : 'যে লেখায় লিংক হবে'}
              </label>
              <input
                id="admin-link-label"
                type="text"
                value={linkLabelInput}
                onChange={(e) => setLinkLabelInput(e.target.value)}
                placeholder={isEn ? 'e.g., Read full guideline' : 'যেমন: বিস্তারিত দেখুন'}
                className="glass-input h-10 w-full rounded-lg px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-link-url"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isEn ? 'Link URL' : 'লিংক ঠিকানা (URL)'}
              </label>
              <input
                id="admin-link-url"
                type="text"
                autoFocus
                value={linkUrlInput}
                onChange={(e) => {
                  setLinkUrlInput(e.target.value);
                  if (linkError) setLinkError('');
                }}
                placeholder="https://example.com"
                className="glass-input h-10 w-full rounded-lg px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
              />
              {linkError && (
                <p className="text-xs text-red-600 dark:text-red-400">{linkError}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="btn-glass inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                {isEn ? 'Cancel' : 'বাতিল'}
              </button>
              <button
                type="submit"
                className="btn-glass-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? 'Insert Link' : 'ইনসার্ট করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
