import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Inbox,
  Loader2,
  LogOut,
  MessageSquareText,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  deleteDocumentFromDb,
  fetchCollection,
  fetchMessagesForAdmin,
  saveArticleToDb,
  saveGalleryToDb,
  savePostToDb,
  saveSiteProfileToDb,
  saveVideoToDb,
  seedInitialContentToDb,
  toggleMessageReadInDb,
} from '../lib/firestoreService';
import type {
  ArticleCategoryKey,
  ArticleItem,
  ContactMessage,
  GalleryCategoryKey,
  GalleryItem,
  Language,
  PostCategoryKey,
  PostItem,
  SiteProfile,
  VideoCategoryKey,
  VideoItem,
} from '../types/portfolio';
import { estimateReadingMinutes, formatDateLabel, formatNumberForLang, isSafeHttpUrl } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';

type AdminTab = 'overview' | 'profile' | 'posts' | 'gallery' | 'videos' | 'articles' | 'messages';

interface AdminPanelModalProps {
  isOpen: boolean;
  lang: Language;
  user: User | null;
  authReady: boolean;
  currentProfile: SiteProfile;
  onClose: () => void;
  onDataChanged: () => Promise<void>;
  onToast: (message: string) => void;
}

export function AdminPanelModal({
  isOpen,
  lang,
  user,
  authReady,
  currentProfile,
  onClose,
  onDataChanged,
  onToast,
}: AdminPanelModalProps) {
  const isEn = lang === 'en';
  const isAuthorized = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [statusNote, setStatusNote] = useState('');

  // Admin fetched records (including drafts)
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(currentProfile);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Inline editors
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState({
    category: 'dental' as Exclude<PostCategoryKey, 'all'>,
    titleBn: '',
    titleEn: '',
    contentBn: '',
    contentEn: '',
    imageUrl: '',
    likes: 0,
    published: true,
  });

  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    category: 'campus' as Exclude<GalleryCategoryKey, 'all'>,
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
    category: 'dental' as Exclude<VideoCategoryKey, 'all'>,
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    duration: '08:00',
    viewsLabelBn: '',
    viewsLabelEn: '',
    thumbnailUrl: '',
    youtubeUrl: '',
    published: true,
  });

  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState({
    category: 'dentistry' as Exclude<ArticleCategoryKey, 'all'>,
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

  const loadAdminRecords = useCallback(async () => {
    if (!isAuthorized) return;
    setBusy(true);
    setError('');
    try {
      const [p, g, v, a, m] = await Promise.all([
        fetchCollection<PostItem>('posts', true),
        fetchCollection<GalleryItem>('gallery', true),
        fetchCollection<VideoItem>('videos', true),
        fetchCollection<ArticleItem>('articles', true),
        fetchMessagesForAdmin(),
      ]);
      setPosts(p);
      setGallery(g);
      setVideos(v);
      setArticles(a);
      setMessages(m);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load database records.');
    } finally {
      setBusy(false);
    }
  }, [isAuthorized]);

  useEffect(() => {
    if (!isOpen) return;
    setProfileDraft(currentProfile);
    setError('');
    setStatusNote('');
    if (isAuthorized) {
      void loadAdminRecords();
    }
  }, [isOpen, isAuthorized, currentProfile, loadAdminRecords]);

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
    setBusy(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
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
      setError(err instanceof Error ? err.message : 'Failed to seed database.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafeHttpUrl(profileDraft.avatarUrl)) {
      setError(isEn ? 'Invalid avatar URL.' : 'প্রোফাইল ছবির লিংকটি সঠিক নয়।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveSiteProfileToDb(profileDraft);
      await onDataChanged();
      onToast(isEn ? 'Profile updated in database.' : 'প্রোফাইল ডাটাবেসে আপডেট হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!postForm.titleBn.trim() && !postForm.titleEn.trim()) {
      setError(isEn ? 'Please enter a title.' : 'অনুগ্রহ করে শিরোনাম লিখুন।');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const titleBn = postForm.titleBn.trim() || postForm.titleEn.trim();
      const titleEn = postForm.titleEn.trim() || postForm.titleBn.trim();
      const contentBn = postForm.contentBn.trim() || postForm.contentEn.trim();
      const contentEn = postForm.contentEn.trim() || postForm.contentBn.trim();
      await savePostToDb(
        user.uid,
        {
          category: postForm.category,
          titleBn,
          titleEn,
          contentBn,
          contentEn,
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          imageUrl: postForm.imageUrl,
          likes: postForm.likes,
          published: postForm.published,
        },
        editingPostId ?? undefined
      );
      setEditingPostId(null);
      setPostForm({
        category: 'dental',
        titleBn: '',
        titleEn: '',
        contentBn: '',
        contentEn: '',
        imageUrl: '',
        likes: 0,
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Post saved to database.' : 'পোস্ট ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save post.');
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
    setBusy(true);
    setError('');
    try {
      await saveGalleryToDb(
        user.uid,
        {
          category: galleryForm.category,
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
      setError(err instanceof Error ? err.message : 'Failed to save photo.');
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
    setBusy(true);
    setError('');
    try {
      await saveVideoToDb(
        user.uid,
        {
          category: videoForm.category,
          titleBn: videoForm.titleBn.trim() || videoForm.titleEn.trim(),
          titleEn: videoForm.titleEn.trim() || videoForm.titleBn.trim(),
          descriptionBn: videoForm.descriptionBn.trim() || videoForm.descriptionEn.trim(),
          descriptionEn: videoForm.descriptionEn.trim() || videoForm.descriptionBn.trim(),
          duration: videoForm.duration.trim() || '08:00',
          dateLabelBn: formatDateLabel(new Date(), 'bn'),
          dateLabelEn: formatDateLabel(new Date(), 'en'),
          viewsLabelBn: videoForm.viewsLabelBn.trim() || 'নতুন ভিডিও',
          viewsLabelEn: videoForm.viewsLabelEn.trim() || 'New video',
          thumbnailUrl: videoForm.thumbnailUrl,
          youtubeUrl: videoForm.youtubeUrl,
          published: videoForm.published,
        },
        editingVideoId ?? undefined
      );
      setEditingVideoId(null);
      setVideoForm({
        category: 'dental',
        titleBn: '',
        titleEn: '',
        descriptionBn: '',
        descriptionEn: '',
        duration: '08:00',
        viewsLabelBn: '',
        viewsLabelEn: '',
        thumbnailUrl: '',
        youtubeUrl: '',
        published: true,
      });
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Video saved to database.' : 'ভিডিও ডাটাবেসে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save video.');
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
    setBusy(true);
    setError('');
    try {
      const bodyBn = articleForm.bodyBn.trim() || articleForm.bodyEn.trim();
      const bodyEn = articleForm.bodyEn.trim() || articleForm.bodyBn.trim();
      await saveArticleToDb(
        user.uid,
        {
          category: articleForm.category,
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
      setError(err instanceof Error ? err.message : 'Failed to save article.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (
    col: 'posts' | 'gallery' | 'videos' | 'articles' | 'messages',
    id: string
  ) => {
    setBusy(true);
    setError('');
    try {
      await deleteDocumentFromDb(col, id);
      await loadAdminRecords();
      await onDataChanged();
      onToast(isEn ? 'Deleted from database.' : 'ডাটাবেস থেকে মুছে ফেলা হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item.');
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
      setError(err instanceof Error ? err.message : 'Failed to update message.');
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof UserIcon; count?: number }[] = [
    { id: 'overview', label: isEn ? 'Overview' : 'সারাংশ', icon: Database },
    { id: 'profile', label: isEn ? 'Profile & Socials' : 'প্রোফাইল ও সোশ্যাল', icon: UserIcon },
    { id: 'posts', label: isEn ? 'Posts' : 'পোস্ট', icon: MessageSquareText, count: posts.length },
    { id: 'gallery', label: isEn ? 'Gallery' : 'গ্যালারি', icon: ImageIcon, count: gallery.length },
    { id: 'videos', label: isEn ? 'Videos' : 'ভিডিও', icon: Play, count: videos.length },
    { id: 'articles', label: isEn ? 'Articles' : 'আর্টিকেল', icon: FileText, count: articles.length },
    {
      id: 'messages',
      label: isEn ? 'Messages' : 'বার্তা',
      icon: Inbox,
      count: messages.filter((m) => !m.read).length,
    },
  ];

  const inputClass =
    'h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100';
  const textareaClass =
    'w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Admin Panel' : 'এডমিন প্যানেল'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">
                {isEn ? 'Admin Panel (Firestore Database)' : 'এডমিন প্যানেল (ডাটাবেস ব্যবস্থাপনা)'}
              </h2>
              {user && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? 'Sign Out' : 'লগ আউট'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close admin panel' : 'এডমিন প্যানেল বন্ধ করুন'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {!authReady ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
          </div>
        ) : !isAuthorized ? (
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
            <ShieldCheck className="h-10 w-10 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h3 className="text-xl font-bold">
              {user
                ? isEn
                  ? 'Access Restricted'
                  : 'অনুমতি নেই'
                : isEn
                ? 'Admin Sign-In Required'
                : 'এডমিন লগইন প্রয়োজন'}
            </h3>
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
              {user
                ? isEn
                  ? `Signed in as ${user.email}, which is not authorized for admin edits. Please sign in with ${ADMIN_EMAIL}.`
                  : `আপনি ${user.email} দিয়ে লগইন করেছেন, কিন্তু এডমিন অ্যাক্সেসের জন্য ${ADMIN_EMAIL} প্রয়োজন।`
                : isEn
                ? `Sign in with Google using ${ADMIN_EMAIL} to add, edit, or delete database content and view private messages.`
                : `সব তথ্য যোগ, এডিট ও মুছতে এবং প্রাইভেট বার্তা দেখতে ${ADMIN_EMAIL} গুগল অ্যাকাউন্ট দিয়ে লগইন করুন।`}
            </p>
            {error && (
              <p className="max-w-md rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={handleSignIn}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isEn ? 'Sign in with Google' : 'Google দিয়ে লগইন করুন'}
            </button>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:w-56 md:flex-col md:border-b-0 md:border-r dark:border-slate-800 dark:bg-[#0D1117]">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError('');
                    }}
                    className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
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
            </aside>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}
              {statusNote && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusNote}</span>
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-6">

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#0D1117]">
                    <h3 className="text-base font-bold">
                      {isEn ? 'Database Setup' : 'ডাটাবেস প্রাথমিক সেটআপ'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Save the default bilingual dental student profile, social media links, sample posts, gallery photos, videos, and articles directly into Firestore.'
                        : 'এক ক্লিকেই আপনার ডেন্টাল স্টুডেন্ট প্রোফাইল, সঠিক ৬টি সোশ্যাল লিংক এবং নমুনা পোস্ট, গ্যালারি, ভিডিও ও আর্টিকেলগুলো Firestore ডাটাবেসে সেভ করুন।'}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSeed}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950"
                    >
                      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <Database className="h-4 w-4" aria-hidden="true" />
                      {isEn ? 'Save Initial Content to Database' : 'প্রাথমিক ডেটা ডাটাবেসে সেভ করুন'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                      <SafeImage
                        src={profileDraft.avatarUrl}
                        alt="Avatar Preview"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <label className="block text-xs font-medium">
                        {isEn ? 'Profile Image URL (1:1 Ratio)' : 'প্রোফাইল ছবির লিংক (১:১ সাইজ)'}
                      </label>
                      <input
                        type="url"
                        value={profileDraft.avatarUrl}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, avatarUrl: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">নাম (বাংলা)</label>
                      <input
                        type="text"
                        value={profileDraft.nameBn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, nameBn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Name (English)</label>
                      <input
                        type="text"
                        value={profileDraft.nameEn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, nameEn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">পরিচয় (বাংলা)</label>
                      <input
                        type="text"
                        value={profileDraft.roleBn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, roleBn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Role (English)</label>
                      <input
                        type="text"
                        value={profileDraft.roleEn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, roleEn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">অবস্থান (বাংলা)</label>
                      <input
                        type="text"
                        value={profileDraft.locationBn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, locationBn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Location (English)</label>
                      <input
                        type="text"
                        value={profileDraft.locationEn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, locationEn: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">সংক্ষিপ্ত বিবরণ (বাংলা)</label>
                      <textarea
                        rows={3}
                        value={profileDraft.shortBioBn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, shortBioBn: e.target.value }))}
                        className={textareaClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Short Bio (English)</label>
                      <textarea
                        rows={3}
                        value={profileDraft.shortBioEn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, shortBioEn: e.target.value }))}
                        className={textareaClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">বিস্তারিত বিবরণ (বাংলা)</label>
                      <textarea
                        rows={3}
                        value={profileDraft.fullBioBn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, fullBioBn: e.target.value }))}
                        className={textareaClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Full Bio (English)</label>
                      <textarea
                        rows={3}
                        value={profileDraft.fullBioEn}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, fullBioEn: e.target.value }))}
                        className={textareaClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium">Contact Email</label>
                      <input
                        type="email"
                        value={profileDraft.email}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    {(['facebookUrl', 'instagramUrl', 'linkedinUrl', 'tiktokUrl', 'youtubeUrl', 'xUrl'] as const).map((field) => (
                      <div key={field} className="space-y-1.5">
                        <label className="block text-xs font-medium capitalize">
                          {field.replace('Url', '')} URL
                        </label>
                        <input
                          type="url"
                          value={profileDraft[field]}
                          onChange={(e) => setProfileDraft((p) => ({ ...p, [field]: e.target.value }))}
                          className={inputClass}
                        />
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
                      <input
                        type="url"
                        placeholder="https://m.me/username"
                        value={profileDraft.messengerUrl ?? ''}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, messengerUrl: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">WhatsApp URL</label>
                      <input
                        type="url"
                        placeholder="https://wa.me/8801XXXXXXXXX"
                        value={profileDraft.whatsappUrl ?? ''}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, whatsappUrl: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium">Telegram URL</label>
                      <input
                        type="url"
                        placeholder="https://t.me/username"
                        value={profileDraft.telegramUrl ?? ''}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, telegramUrl: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {isEn ? 'Save Profile' : 'প্রোফাইল সংরক্ষণ করুন'}
                  </button>
                </form>
              )}

              {activeTab === 'posts' && (
                <div className="space-y-6">
                  <form onSubmit={handleSavePost} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0D1117]">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">
                        {editingPostId
                          ? isEn ? 'Edit Post' : 'পোস্ট এডিট করুন'
                          : isEn ? 'Add New Post' : 'নতুন পোস্ট যোগ করুন'}
                      </h3>
                      {editingPostId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setPostForm({
                              category: 'dental', titleBn: '', titleEn: '',
                              contentBn: '', contentEn: '', imageUrl: '', likes: 0, published: true,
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
                      <select value={postForm.category} onChange={(e) => setPostForm((p) => ({ ...p, category: e.target.value as Exclude<PostCategoryKey, 'all'> }))} className={inputClass}>
                        <option value="dental">Dental / ডেন্টাল</option>
                        <option value="tech">Tech / প্রযুক্তি</option>
                        <option value="personal">Personal / ব্যক্তিগত</option>
                      </select>
                      <input type="text" placeholder="Image URL (optional)" value={postForm.imageUrl} onChange={(e) => setPostForm((p) => ({ ...p, imageUrl: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium">
                        <input type="checkbox" checked={postForm.published} onChange={(e) => setPostForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published (visible on website)' : 'প্রকাশিত (ওয়েবসাইটে দেখাবে)'}
                      </label>
                      <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingPostId ? (isEn ? 'Update Post' : 'আপডেট করুন') : (isEn ? 'Add Post' : 'পোস্ট যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {posts.map((post) => (
                      <div key={post.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? post.titleEn : post.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {post.category} · {post.published ? (isEn ? 'Published' : 'প্রকাশিত') : (isEn ? 'Draft' : 'খসড়া')}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Edit post"
                            onClick={() => {
                              setEditingPostId(post.id);
                              setPostForm({
                                category: post.category,
                                titleBn: post.titleBn,
                                titleEn: post.titleEn,
                                contentBn: post.contentBn,
                                contentEn: post.contentEn,
                                imageUrl: post.imageUrl ?? '',
                                likes: post.likes,
                                published: post.published,
                              });
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete post"
                            onClick={() => handleDelete('posts', post.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveGallery} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0D1117]">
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
                      <select value={galleryForm.category} onChange={(e) => setGalleryForm((p) => ({ ...p, category: e.target.value as Exclude<GalleryCategoryKey, 'all'> }))} className={inputClass}>
                        <option value="campus">Campus / ক্যাম্পাস</option>
                        <option value="clinical">Clinical / ক্লিনিক্যাল</option>
                        <option value="city">City / শহর</option>
                        <option value="design">Design / ডিজাইন</option>
                      </select>
                      <input type="text" placeholder="Image URL" value={galleryForm.imageUrl} onChange={(e) => setGalleryForm((p) => ({ ...p, imageUrl: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="EXIF (e.g., 35mm · f/2.0 · ISO 200)" value={galleryForm.exif} onChange={(e) => setGalleryForm((p) => ({ ...p, exif: e.target.value }))} className={`${inputClass} sm:col-span-2`} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4 text-xs">
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={galleryForm.featured} onChange={(e) => setGalleryForm((p) => ({ ...p, featured: e.target.checked }))} />
                          {isEn ? 'Featured' : 'হাইলাইট'}
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={galleryForm.published} onChange={(e) => setGalleryForm((p) => ({ ...p, published: e.target.checked }))} />
                          {isEn ? 'Published' : 'প্রকাশিত'}
                        </label>
                      </div>
                      <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingGalleryId ? (isEn ? 'Update Photo' : 'আপডেট করুন') : (isEn ? 'Add Photo' : 'ছবি যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {gallery.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                            <SafeImage src={item.imageUrl} alt={item.titleEn} className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{isEn ? item.titleEn : item.titleBn}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.category}</p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Edit photo"
                            onClick={() => {
                              setEditingGalleryId(item.id);
                              setGalleryForm({
                                category: item.category,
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
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete photo"
                            onClick={() => handleDelete('gallery', item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'videos' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveVideo} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0D1117]">
                    <h3 className="text-sm font-bold">
                      {editingVideoId ? (isEn ? 'Edit Video' : 'ভিডিও এডিট করুন') : (isEn ? 'Add Video' : 'নতুন ভিডিও যোগ করুন')}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={videoForm.titleBn} onChange={(e) => setVideoForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={videoForm.titleEn} onChange={(e) => setVideoForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <textarea rows={2} placeholder="বিবরণ (বাংলা)" value={videoForm.descriptionBn} onChange={(e) => setVideoForm((p) => ({ ...p, descriptionBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={2} placeholder="Description (English)" value={videoForm.descriptionEn} onChange={(e) => setVideoForm((p) => ({ ...p, descriptionEn: e.target.value }))} className={textareaClass} />
                      <select value={videoForm.category} onChange={(e) => setVideoForm((p) => ({ ...p, category: e.target.value as Exclude<VideoCategoryKey, 'all'> }))} className={inputClass}>
                        <option value="dental">Dental / ডেন্টাল</option>
                        <option value="tutorial">Tutorial / টিউটোরিয়াল</option>
                        <option value="vlog">Vlog / ভ্লগ</option>
                      </select>
                      <input type="text" placeholder="Duration (e.g., 10:25)" value={videoForm.duration} onChange={(e) => setVideoForm((p) => ({ ...p, duration: e.target.value }))} className={inputClass} />
                      <input type="url" placeholder="YouTube URL (optional)" value={videoForm.youtubeUrl} onChange={(e) => setVideoForm((p) => ({ ...p, youtubeUrl: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Thumbnail URL (optional)" value={videoForm.thumbnailUrl} onChange={(e) => setVideoForm((p) => ({ ...p, thumbnailUrl: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <input type="checkbox" checked={videoForm.published} onChange={(e) => setVideoForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingVideoId ? (isEn ? 'Update Video' : 'আপডেট করুন') : (isEn ? 'Add Video' : 'ভিডিও যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {videos.map((vid) => (
                      <div key={vid.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? vid.titleEn : vid.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{vid.category} · {vid.duration}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Edit video"
                            onClick={() => {
                              setEditingVideoId(vid.id);
                              setVideoForm({
                                category: vid.category,
                                titleBn: vid.titleBn,
                                titleEn: vid.titleEn,
                                descriptionBn: vid.descriptionBn,
                                descriptionEn: vid.descriptionEn,
                                duration: vid.duration,
                                viewsLabelBn: vid.viewsLabelBn,
                                viewsLabelEn: vid.viewsLabelEn,
                                thumbnailUrl: vid.thumbnailUrl ?? '',
                                youtubeUrl: vid.youtubeUrl ?? '',
                                published: vid.published,
                              });
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete video"
                            onClick={() => handleDelete('videos', vid.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'articles' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveArticle} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0D1117]">
                    <h3 className="text-sm font-bold">
                      {editingArticleId ? (isEn ? 'Edit Article' : 'আর্টিকেল এডিট করুন') : (isEn ? 'Add Article' : 'নতুন আর্টিকেল যোগ করুন')}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input type="text" placeholder="শিরোনাম (বাংলা)" value={articleForm.titleBn} onChange={(e) => setArticleForm((p) => ({ ...p, titleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Title (English)" value={articleForm.titleEn} onChange={(e) => setArticleForm((p) => ({ ...p, titleEn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="উপশিরোনাম (বাংলা)" value={articleForm.subtitleBn} onChange={(e) => setArticleForm((p) => ({ ...p, subtitleBn: e.target.value }))} className={inputClass} />
                      <input type="text" placeholder="Subtitle (English)" value={articleForm.subtitleEn} onChange={(e) => setArticleForm((p) => ({ ...p, subtitleEn: e.target.value }))} className={inputClass} />
                      <textarea rows={4} placeholder="মূল লেখা (বাংলা)" value={articleForm.bodyBn} onChange={(e) => setArticleForm((p) => ({ ...p, bodyBn: e.target.value }))} className={textareaClass} />
                      <textarea rows={4} placeholder="Body (English)" value={articleForm.bodyEn} onChange={(e) => setArticleForm((p) => ({ ...p, bodyEn: e.target.value }))} className={textareaClass} />
                      <select value={articleForm.category} onChange={(e) => setArticleForm((p) => ({ ...p, category: e.target.value as Exclude<ArticleCategoryKey, 'all'> }))} className={inputClass}>
                        <option value="dentistry">Dentistry / ডেন্টিস্ট্রি</option>
                        <option value="health">Health / স্বাস্থ্য</option>
                        <option value="thoughts">Thoughts / চিন্তাভাবনা</option>
                      </select>
                      <input type="text" placeholder="Cover Image URL (optional)" value={articleForm.coverUrl} onChange={(e) => setArticleForm((p) => ({ ...p, coverUrl: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <input type="checkbox" checked={articleForm.published} onChange={(e) => setArticleForm((p) => ({ ...p, published: e.target.checked }))} />
                        {isEn ? 'Published' : 'প্রকাশিত'}
                      </label>
                      <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        {editingArticleId ? (isEn ? 'Update Article' : 'আপডেট করুন') : (isEn ? 'Add Article' : 'আর্টিকেল যোগ করুন')}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {articles.map((art) => (
                      <div key={art.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{isEn ? art.titleEn : art.titleBn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{art.category}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Edit article"
                            onClick={() => {
                              setEditingArticleId(art.id);
                              setArticleForm({
                                category: art.category,
                                titleBn: art.titleBn,
                                titleEn: art.titleEn,
                                subtitleBn: art.subtitleBn,
                                subtitleEn: art.subtitleEn,
                                bodyBn: art.bodyBn,
                                bodyEn: art.bodyEn,
                                takeawaysBn: art.takeawaysBn,
                                takeawaysEn: art.takeawaysEn,
                                coverUrl: art.coverUrl ?? '',
                                published: art.published,
                              });
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete article"
                            onClick={() => handleDelete('articles', art.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="space-y-3">
                  {messages.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      {isEn ? 'No contact messages yet.' : 'এখনো কোনো বার্তা আসেনি।'}
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-4 ${
                          msg.read
                            ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1117]'
                            : 'border-blue-300 bg-blue-50/50 dark:border-blue-700/70 dark:bg-blue-950/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="text-sm font-bold">{msg.subject}</h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {msg.name} · {msg.email} · {msg.createdAtLabel}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleMsgRead(msg)}
                              aria-label={msg.read ? 'Mark unread' : 'Mark read'}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                              {msg.read ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete('messages', msg.id)}
                              aria-label="Delete message"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {msg.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
