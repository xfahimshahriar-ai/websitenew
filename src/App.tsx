import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowUp, Check } from 'lucide-react';
import {
  DEFAULT_PROFILE,
  INITIAL_ARTICLES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_MILESTONES,
  INITIAL_POSTS,
  INITIAL_VIDEOS,
} from './data/seedData';
import type {
  ArticleItem,
  ContactFormInput,
  FaqItem,
  GalleryItem,
  Language,
  MilestoneItem,
  PostItem,
  SearchResultItem,
  SiteProfile,
  ThemeMode,
  VideoItem,
} from './types/portfolio';
import {
  pickLocalized,
} from './utils/portfolioLogic';
import { auth } from './lib/firebase';
import { loadPublicSiteData, submitContactMessageToDb } from './lib/firestoreService';
import { getUiCopy } from './i18n/copy';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EducationSection } from './components/EducationSection';
import { PostsSection } from './components/PostsSection';
import { GallerySection } from './components/GallerySection';
import { VideosSection } from './components/VideosSection';
import { ArticlesSection } from './components/ArticlesSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { DatabaseSearchModal } from './components/DatabaseSearchModal';
import { AdminPanelModal } from './components/AdminPanelModal';

const STORAGE_KEYS = {
  theme: 'fs_portfolio_theme',
  lang: 'fs_portfolio_lang',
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
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<Language>(getInitialLang);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_PROFILE);
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [articles, setArticles] = useState<ArticleItem[]>(INITIAL_ARTICLES);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(INITIAL_MILESTONES);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);

  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [focusedGalleryId, setFocusedGalleryId] = useState<string | null>(null);
  const [focusedVideoId, setFocusedVideoId] = useState<string | null>(null);
  const [focusedArticleId, setFocusedArticleId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const copy = getUiCopy(lang);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const refreshFromDatabase = useCallback(async () => {
    try {
      const data = await loadPublicSiteData();
      if (data.profile) setProfile(data.profile);
      if (data.posts.length > 0) setPosts(data.posts);
      if (data.gallery.length > 0) setGallery(data.gallery);
      if (data.videos.length > 0) setVideos(data.videos);
      if (data.articles.length > 0) setArticles(data.articles);
      if (data.milestones.length > 0) setMilestones(data.milestones);
      if (data.faqs.length > 0) setFaqs(data.faqs);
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
    const checkAdminRoute = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (window.location.hash === '#admin' || params.get('admin') === '1') {
          setAdminOpen(true);
        }
      } catch {
        // ignore URL parse errors
      }
    };
    checkAdminRoute();
    window.addEventListener('hashchange', checkAdminRoute);
    return () => window.removeEventListener('hashchange', checkAdminRoute);
  }, []);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === 'k' && !e.shiftKey) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.shiftKey && key === 'a') {
        e.preventDefault();
        setSearchOpen(false);
        setAdminOpen((prev) => !prev);
      } else if (e.shiftKey && key === 'l') {
        e.preventDefault();
        setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
      } else if (e.shiftKey && key === 'd') {
        e.preventDefault();
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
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

  const searchFallbackData = useMemo(
    () => ({ posts, gallery, videos, articles }),
    [posts, gallery, videos, articles]
  );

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
        />

        <PostsSection
          posts={posts}
          lang={lang}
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
          focusedId={focusedArticleId}
          onClearFocus={() => setFocusedArticleId(null)}
        />

        <EducationSection
          milestones={milestones}
          lang={lang}
        />

        <FaqSection
          faqs={faqs}
          lang={lang}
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
        lang={lang}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <DatabaseSearchModal
        isOpen={searchOpen}
        lang={lang}
        fallbackData={searchFallbackData}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSelectSearchResult}
      />

      <AdminPanelModal
        isOpen={adminOpen}
        lang={lang}
        theme={theme}
        user={user}
        authReady={authReady}
        currentProfile={profile}
        onToggleTheme={handleToggleTheme}
        onSetLang={handleSetLang}
        onClose={() => {
          setAdminOpen(false);
          try {
            if (window.location.hash === '#admin') {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
          } catch {
            // ignore history errors
          }
        }}
        onDataChanged={refreshFromDatabase}
        onToast={showToast}
      />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={copy.scrollToTop}
          title={copy.scrollToTop}
          className="animate-toast-in fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-lg backdrop-blur-sm transition-colors hover:border-blue-500 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-[#11161F]/95 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-400"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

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
