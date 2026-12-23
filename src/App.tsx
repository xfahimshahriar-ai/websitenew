import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check } from 'lucide-react';
import {
  DEFAULT_PROFILE,
  INITIAL_ARTICLES,
  INITIAL_GALLERY,
  INITIAL_POSTS,
  INITIAL_VIDEOS,
} from './data/seedData';
import type {
  ArticleItem,
  ContactFormInput,
  GalleryItem,
  Language,
  PostItem,
  SearchResultItem,
  SiteProfile,
  ThemeMode,
  VideoItem,
} from './types/portfolio';
import {
  pickLocalized,
  safeLoadJson,
  safeSaveJson,
  toggleIdInList,
} from './utils/portfolioLogic';
import { auth } from './lib/firebase';
import { loadPublicSiteData, submitContactMessageToDb } from './lib/firestoreService';
import { getUiCopy } from './i18n/copy';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PostsSection } from './components/PostsSection';
import { GallerySection } from './components/GallerySection';
import { VideosSection } from './components/VideosSection';
import { ArticlesSection } from './components/ArticlesSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { DatabaseSearchModal } from './components/DatabaseSearchModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { InstantMessagingWidget } from './components/InstantMessagingWidget';

const STORAGE_KEYS = {
  theme: 'fs_portfolio_theme',
  lang: 'fs_portfolio_lang',
  likedPosts: 'fs_portfolio_liked_posts_v2',
  bookmarkedPosts: 'fs_portfolio_bookmarked_posts_v2',
  bookmarkedArticles: 'fs_portfolio_bookmarked_articles_v2',
};

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'bn';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.lang);
    return saved === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

export default function App() {
  const storage = typeof window !== 'undefined' ? window.localStorage : null;

  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<Language>(getInitialLang);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [articles, setArticles] = useState<ArticleItem[]>(INITIAL_ARTICLES);

  const [likedPostIds, setLikedPostIds] = useState<string[]>(() =>
    safeLoadJson(storage, STORAGE_KEYS.likedPosts, [])
  );
  const [bookmarkedPostIds, setBookmarkedPostIds] = useState<string[]>(() =>
    safeLoadJson(storage, STORAGE_KEYS.bookmarkedPosts, [])
  );
  const [bookmarkedArticleIds, setBookmarkedArticleIds] = useState<string[]>(() =>
    safeLoadJson(storage, STORAGE_KEYS.bookmarkedArticles, [])
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [focusedGalleryId, setFocusedGalleryId] = useState<string | null>(null);
  const [focusedVideoId, setFocusedVideoId] = useState<string | null>(null);
  const [focusedArticleId, setFocusedArticleId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const copy = getUiCopy(lang);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshFromDatabase = useCallback(async () => {
    try {
      const data = await loadPublicSiteData();
      if (data.profile) setProfile(data.profile);
      if (data.posts.length > 0) setPosts(data.posts);
      if (data.gallery.length > 0) setGallery(data.gallery);
      if (data.videos.length > 0) setVideos(data.videos);
      if (data.articles.length > 0) setArticles(data.articles);
    } catch {
      // Keep clean default preview if database is still empty or unavailable
    }
  }, []);

  useEffect(() => {
    void refreshFromDatabase();
  }, [refreshFromDatabase]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    safeSaveJson(storage, STORAGE_KEYS.likedPosts, likedPostIds);
  }, [storage, likedPostIds]);

  useEffect(() => {
    safeSaveJson(storage, STORAGE_KEYS.bookmarkedPosts, bookmarkedPostIds);
  }, [storage, bookmarkedPostIds]);

  useEffect(() => {
    safeSaveJson(storage, STORAGE_KEYS.bookmarkedArticles, bookmarkedArticleIds);
  }, [storage, bookmarkedArticleIds]);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSetLang = (nextLang: Language) => {
    setLang(nextLang);
  };

  const handleUnconfiguredMessagingClick = (platformLabel: string) => {
    showToast(copy.toasts.messagingNotSet(platformLabel));
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleShare = async (title: string) => {
    const ownerName = pickLocalized(profile.nameBn, profile.nameEn, lang);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(`${title} — ${ownerName}\n${window.location.href}`);
      }
      showToast(copy.toasts.copied);
    } catch {
      showToast(copy.toasts.copied);
    }
  };

  const handleSendMessage = async (input: ContactFormInput) => {
    await submitContactMessageToDb(input);
    showToast(copy.toasts.messageSent);
  };

  const handleSelectSearchResult = (result: SearchResultItem) => {
    if (result.type === 'post') {
      document.getElementById('posts')?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        document
          .getElementById(`item-post-${result.id}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    } else if (result.type === 'gallery') {
      document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedGalleryId(result.id);
    } else if (result.type === 'video') {
      document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedVideoId(result.id);
    } else if (result.type === 'article') {
      document.getElementById('articles')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedArticleId(result.id);
    }
  };

  const displayName = pickLocalized(profile.nameBn, profile.nameEn, lang);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0A0D12] dark:text-slate-100">
      <Header
        name={displayName}
        avatarUrl={profile.avatarUrl}
        theme={theme}
        lang={lang}
        onToggleTheme={handleToggleTheme}
        onSetLang={handleSetLang}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main>
        <HeroSection
          profile={profile}
          lang={lang}
          onOpenSearch={() => setSearchOpen(true)}
          onUnconfiguredMessagingClick={handleUnconfiguredMessagingClick}
        />

        <PostsSection
          posts={posts}
          lang={lang}
          likedPostIds={likedPostIds}
          bookmarkedPostIds={bookmarkedPostIds}
          onToggleLike={(id) => setLikedPostIds((prev) => toggleIdInList(prev, id))}
          onToggleBookmark={(id) => {
            const exists = bookmarkedPostIds.includes(id);
            setBookmarkedPostIds((prev) => toggleIdInList(prev, id));
            showToast(exists ? copy.toasts.unsavedPost : copy.toasts.savedPost);
          }}
          onShare={handleShare}
        />

        <GallerySection
          items={gallery}
          lang={lang}
          focusedId={focusedGalleryId}
          onClearFocus={() => setFocusedGalleryId(null)}
        />

        <VideosSection
          videos={videos}
          lang={lang}
          focusedId={focusedVideoId}
          onClearFocus={() => setFocusedVideoId(null)}
        />

        <ArticlesSection
          articles={articles}
          lang={lang}
          bookmarkedArticleIds={bookmarkedArticleIds}
          onToggleBookmark={(id) => {
            const exists = bookmarkedArticleIds.includes(id);
            setBookmarkedArticleIds((prev) => toggleIdInList(prev, id));
            showToast(exists ? copy.toasts.unsavedArticle : copy.toasts.savedArticle);
          }}
          onShare={handleShare}
          focusedId={focusedArticleId}
          onClearFocus={() => setFocusedArticleId(null)}
        />

        <ContactSection
          profile={profile}
          lang={lang}
          onSendMessage={handleSendMessage}
          onUnconfiguredMessagingClick={handleUnconfiguredMessagingClick}
        />
      </main>

      <Footer
        profile={profile}
        theme={theme}
        lang={lang}
        onToggleTheme={handleToggleTheme}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <InstantMessagingWidget
        profile={profile}
        lang={lang}
        onUnconfiguredClick={handleUnconfiguredMessagingClick}
      />

      <DatabaseSearchModal
        isOpen={searchOpen}
        lang={lang}
        fallbackData={{ posts, gallery, videos, articles }}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSelectSearchResult}
      />

      <AdminPanelModal
        isOpen={adminOpen}
        lang={lang}
        user={user}
        authReady={authReady}
        currentProfile={profile}
        onClose={() => setAdminOpen(false)}
        onDataChanged={refreshFromDatabase}
        onToast={showToast}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl dark:border-slate-600 dark:bg-slate-800"
        >
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
