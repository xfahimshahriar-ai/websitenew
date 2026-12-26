import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowUp, Check } from 'lucide-react';
import { EMPTY_SITE_TEXTS, type SiteTextsDoc } from './data/siteTexts';
import type {
  ArticleItem,
  CareGuideItem,
  ContactFormInput,
  FaqItem,
  GalleryItem,
  Language,
  MilestoneItem,
  PostItem,
  SearchResultItem,
  SiteProfile,
  SiteSettingsDoc,
  StudyResourceItem,
  ThemeMode,
  VideoItem,
} from './types/portfolio';
import {
  buildCompactDeviceInfo,
  buildNoticeSignature,
  DEFAULT_SITE_SETTINGS,
  detectInitialLanguageFromTimezone,
  isBangladeshCoords,
  pickLocalized,
} from './utils/portfolioLogic';
import { auth, isFirebaseConfigured } from './lib/firebase';
import { sendContactEmailToGmail } from './lib/contactEmail';
import {
  loadPublicSiteData,
  saveVisitorLocationToDb,
  submitContactMessageToDb,
} from './lib/firestoreService';
import { getUiCopy } from './i18n/copy';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CareGuidesSection } from './components/CareGuidesSection';
import { ResourcesSection } from './components/ResourcesSection';
import { EducationSection } from './components/EducationSection';
import { PostsSection } from './components/PostsSection';
import { GallerySection } from './components/GallerySection';
import { VideosSection } from './components/VideosSection';
import { ArticlesSection } from './components/ArticlesSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { VisitorNoticeModal } from './components/VisitorNoticeModal';
import { useItemLikes } from './hooks/useItemLikes';
import { loadCachedSiteSnapshot, saveCachedSiteSnapshot } from './utils/siteCache';

const EMPTY_PROFILE: SiteProfile = {
  nameBn: '',
  nameEn: '',
  roleBn: '',
  roleEn: '',
  shortBioBn: '',
  shortBioEn: '',
  fullBioBn: '',
  fullBioEn: '',
  locationBn: '',
  locationEn: '',
  availabilityBn: '',
  availabilityEn: '',
  email: 'fahim.shahriar@mail.com',
  avatarUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  xUrl: '',
  messengerUrl: '',
  whatsappUrl: '',
  telegramUrl: '',
};

const DatabaseSearchModal = lazy(() =>
  import('./components/DatabaseSearchModal').then((m) => ({
    default: m.DatabaseSearchModal,
  }))
);

const AdminPanelModal = lazy(() =>
  import('./components/AdminPanelModal').then((m) => ({
    default: m.AdminPanelModal,
  }))
);

const STORAGE_KEYS = {
  theme: 'fs_portfolio_theme',
  lang: 'fs_portfolio_lang',
  locationPromptedSession: 'fs_portfolio_loc_prompted',
  noticeDismissedSession: 'fs_portfolio_notice_dismissed',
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

function getSavedManualLang(): Language | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === 'bn' || saved === 'en') return saved;
    return null;
  } catch {
    return null;
  }
}

function getInitialLang(): Language {
  const manual = getSavedManualLang();
  if (manual) return manual;
  return detectInitialLanguageFromTimezone();
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<Language>(getInitialLang);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const initialCache = useMemo(() => loadCachedSiteSnapshot(), []);
  const [contentReady, setContentReady] = useState<boolean>(() => Boolean(initialCache));

  const [profile, setProfile] = useState<SiteProfile>(() => initialCache?.profile ?? EMPTY_PROFILE);
  const [siteTexts, setSiteTexts] = useState<SiteTextsDoc>(
    () => initialCache?.siteTexts ?? EMPTY_SITE_TEXTS
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettingsDoc>(
    () => initialCache?.siteSettings ?? DEFAULT_SITE_SETTINGS
  );
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const hasManualLangRef = useRef<boolean>(getSavedManualLang() !== null);
  const [posts, setPosts] = useState<PostItem[]>(() => initialCache?.posts ?? []);
  const [gallery, setGallery] = useState<GalleryItem[]>(() => initialCache?.gallery ?? []);
  const [videos, setVideos] = useState<VideoItem[]>(() => initialCache?.videos ?? []);
  const [articles, setArticles] = useState<ArticleItem[]>(() => initialCache?.articles ?? []);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(() => initialCache?.milestones ?? []);
  const [faqs, setFaqs] = useState<FaqItem[]>(() => initialCache?.faqs ?? []);
  const [guides, setGuides] = useState<CareGuideItem[]>(() => initialCache?.guides ?? []);
  const [resources, setResources] = useState<StudyResourceItem[]>(() => initialCache?.resources ?? []);

  const [searchOpen, setSearchOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [focusedPostId, setFocusedPostId] = useState<string | null>(null);
  const [focusedGalleryId, setFocusedGalleryId] = useState<string | null>(null);
  const [focusedVideoId, setFocusedVideoId] = useState<string | null>(null);
  const [focusedArticleId, setFocusedArticleId] = useState<string | null>(null);
  const [focusedGuideId, setFocusedGuideId] = useState<string | null>(null);
  const [focusedResourceId, setFocusedResourceId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  const handleLikeSyncError = useCallback(() => {
    setToast(
      langRef.current === 'en'
        ? 'Saved locally (publish updated Firebase Rules to sync across devices).'
        : 'এই ডিভাইসে সেভ হয়েছে (সব ডিভাইসে সিংক করতে Firebase Rules আপডেট করুন)।'
    );
  }, []);

  const itemLikes = useItemLikes(posts, handleLikeSyncError);

  const copy = useMemo(() => getUiCopy(lang, siteTexts), [lang, siteTexts]);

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
    let rafId = 0;
    const updateScrollTop = () => {
      rafId = 0;
      const next = window.scrollY > 420;
      setShowScrollTop((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollTop);
      }
    };
    updateScrollTop();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const refreshFromDatabase = useCallback(async () => {
    try {
      const data = await loadPublicSiteData();
      if (data.profile) setProfile(data.profile);
      if (data.siteTexts) setSiteTexts(data.siteTexts);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      if (isFirebaseConfigured) {
        setPosts(data.posts);
        setGallery(data.gallery);
        setVideos(data.videos);
        setArticles(data.articles);
        setMilestones(data.milestones);
        setFaqs(data.faqs);
        setGuides(data.guides);
        setResources(data.resources);
        if (data.hasDatabaseContent) {
          saveCachedSiteSnapshot({
            profile: data.profile,
            siteTexts: data.siteTexts,
            siteSettings: data.siteSettings,
            posts: data.posts,
            gallery: data.gallery,
            videos: data.videos,
            articles: data.articles,
            milestones: data.milestones,
            faqs: data.faqs,
            guides: data.guides,
            resources: data.resources,
          });
        }
      }
    } catch {
      // Keep cached real content if temporarily offline
    } finally {
      setSettingsLoaded(true);
      setContentReady(true);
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
    if (hasManualLangRef.current) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.lang, lang);
      } catch {
        // ignore storage errors
      }
    }
  }, [lang]);

  // Show admin-configured centered visitor notice popup once per notice version per session
  const noticeSignature = useMemo(() => buildNoticeSignature(siteSettings), [siteSettings]);
  const hasNoticeContent = Boolean(
    siteSettings.noticeTitleBn.trim() ||
      siteSettings.noticeTitleEn.trim() ||
      siteSettings.noticeBodyBn.trim() ||
      siteSettings.noticeBodyEn.trim()
  );

  useEffect(() => {
    if (!settingsLoaded || !siteSettings.noticeEnabled || !hasNoticeContent) {
      setNoticeOpen(false);
      return;
    }
    try {
      const dismissedSig = window.sessionStorage.getItem(STORAGE_KEYS.noticeDismissedSession);
      if (dismissedSig === noticeSignature) return;
    } catch {
      // ignore storage errors
    }
    setNoticeOpen(true);
  }, [settingsLoaded, siteSettings.noticeEnabled, hasNoticeContent, noticeSignature]);

  const handleCloseNotice = useCallback(() => {
    setNoticeOpen(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEYS.noticeDismissedSession, noticeSignature);
    } catch {
      // ignore storage errors
    }
  }, [noticeSignature]);

  // Request visitor location once per session when admin toggle is enabled
  useEffect(() => {
    if (!settingsLoaded || !siteSettings.locationPromptEnabled) return;
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return;
    try {
      if (window.sessionStorage.getItem(STORAGE_KEYS.locationPromptedSession) === '1') {
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEYS.locationPromptedSession, '1');
    } catch {
      // proceed even if sessionStorage is unavailable
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const detectedLang: Language = isBangladeshCoords(latitude, longitude) ? 'bn' : 'en';
        if (!hasManualLangRef.current) {
          setLang(detectedLang);
        }
        if (isFirebaseConfigured) {
          void (async () => {
            const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
            const navAny = navigator as Navigator & {
              userAgentData?: {
                mobile?: boolean;
                getHighEntropyValues?: (hints: string[]) => Promise<{
                  model?: string;
                  platform?: string;
                  platformVersion?: string;
                  fullVersionList?: Array<{ brand: string; version: string }>;
                }>;
              };
              deviceMemory?: number;
              connection?: { effectiveType?: string };
            };

            let model = '';
            let platform = '';
            let platformVersion = '';
            let browser = '';
            let isMobile = /android|iphone|ipad|ipod|mobile/i.test(ua);

            if (typeof navAny.userAgentData?.mobile === 'boolean') {
              isMobile = isMobile || navAny.userAgentData.mobile;
            }
            if (typeof navAny.userAgentData?.getHighEntropyValues === 'function') {
              try {
                const hints = await navAny.userAgentData.getHighEntropyValues([
                  'model',
                  'platform',
                  'platformVersion',
                  'fullVersionList',
                ]);
                model = hints.model ?? '';
                platform = hints.platform ?? '';
                platformVersion = hints.platformVersion ?? '';
                if (Array.isArray(hints.fullVersionList)) {
                  const brandMatch = hints.fullVersionList.find(
                    (b) =>
                      !/not.?a.?brand|chromium/i.test(b.brand) &&
                      /chrome|edge|opera|brave|firefox|safari|samsung/i.test(b.brand)
                  );
                  if (brandMatch) {
                    const major = brandMatch.version.split('.')[0] || '';
                    const cleanBrand = brandMatch.brand
                      .replace(/^Google\s+/i, '')
                      .replace(/^Microsoft\s+/i, '');
                    browser = `${cleanBrand} ${major}`.trim();
                  }
                }
              } catch {
                // Ignore client-hints denials/errors and fall back to standard UA summary
              }
            }

            let timezone = '';
            try {
              timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            } catch {
              timezone = '';
            }

            const deviceSummary = buildCompactDeviceInfo({
              userAgent: ua,
              platform,
              platformVersion,
              model,
              browser,
              screenWidth: typeof window !== 'undefined' ? window.screen?.width : undefined,
              screenHeight: typeof window !== 'undefined' ? window.screen?.height : undefined,
              timezone,
              networkType: navAny.connection?.effectiveType,
              cpuCores: navigator.hardwareConcurrency,
              deviceMemoryGb: navAny.deviceMemory,
            });

            await saveVisitorLocationToDb({
              lat: latitude,
              lng: longitude,
              accuracy: Number.isFinite(accuracy) ? accuracy : 0,
              deviceType: isMobile ? 'mobile' : 'desktop',
              language: hasManualLangRef.current ? langRef.current : detectedLang,
              userAgentShort: deviceSummary,
              pagePath: `${window.location.pathname}${window.location.search}`.slice(0, 200) || '/',
            });
          })().catch(() => {
            // Silently ignore if visitor_locations rules are not yet published or offline
          });
        }
      },
      () => {
        // Visitor declined or location unavailable; keep timezone-based language cleanly
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  }, [settingsLoaded, siteSettings.locationPromptEnabled]);

  useEffect(() => {
    document.title = copy.siteTitle || 'Fahim Shahriar | Dental Student | Chattogram Medical College';
  }, [copy.siteTitle]);

  useEffect(() => {
    const raw = (profile.avatarUrl ?? '').trim();
    if (!raw) return;
    let faviconHref = raw;
    let appleHref = raw;
    if (raw.includes('res.cloudinary.com/') && raw.includes('/upload/')) {
      const hasTransform = /\/upload\/[^/]*c_fill/.test(raw);
      if (!hasTransform) {
        faviconHref = raw.replace(
          '/upload/',
          '/upload/c_fill,g_face,w_64,h_64,b_rgb:F5F2EB/r_max/f_png/'
        );
        appleHref = raw.replace(
          '/upload/',
          '/upload/c_fill,g_face,w_180,h_180,b_rgb:F5F2EB/f_png/'
        );
      }
    }
    const updateIconLink = (selector: string, href: string) => {
      const nodes = document.querySelectorAll<HTMLLinkElement>(selector);
      nodes.forEach((link) => {
        link.href = href;
      });
    };
    updateIconLink('link[rel="icon"]', faviconHref);
    updateIconLink('link[rel="shortcut icon"]', faviconHref);
    updateIconLink('link[rel="apple-touch-icon"]', appleHref);
  }, [profile.avatarUrl]);

  useEffect(() => {
    const timers: number[] = [];
    const checkRouteParams = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (window.location.hash === '#admin' || params.get('admin') === '1') {
          setAdminOpen(true);
        }
        const deepArticle = params.get('article');
        if (deepArticle) {
          setFocusedArticleId(deepArticle);
          timers.push(
            window.setTimeout(() => {
              document.getElementById('articles')?.scrollIntoView({ behavior: 'smooth' });
            }, 150)
          );
        }
        const deepPost = params.get('post');
        if (deepPost) {
          setFocusedPostId(deepPost);
        }
        const deepGallery = params.get('gallery') || params.get('photo');
        if (deepGallery) {
          setFocusedGalleryId(deepGallery);
          timers.push(
            window.setTimeout(() => {
              document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
            }, 150)
          );
        }
        const deepResource = params.get('resource');
        if (deepResource) {
          setFocusedResourceId(deepResource);
        }
        const deepVideo = params.get('video');
        if (deepVideo) {
          setFocusedVideoId(deepVideo);
          timers.push(
            window.setTimeout(() => {
              document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' });
            }, 150)
          );
        }
      } catch {
        // ignore URL parse errors
      }
    };
    checkRouteParams();
    window.addEventListener('hashchange', checkRouteParams);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('hashchange', checkRouteParams);
    };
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
        hasManualLangRef.current = true;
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

  const showToast = useCallback((message: string) => setToast(message), []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleSetLang = useCallback((nextLang: Language) => {
    hasManualLangRef.current = true;
    setLang(nextLang);
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleOpenSearch = useCallback(() => setSearchOpen(true), []);
  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleOpenAdmin = useCallback(() => setAdminOpen(true), []);
  const handleCloseAdmin = useCallback(() => {
    setAdminOpen(false);
    try {
      if (window.location.hash === '#admin') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {
      // ignore history errors
    }
  }, []);
  const handleClearPostFocus = useCallback(() => setFocusedPostId(null), []);
  const handleClearGalleryFocus = useCallback(() => setFocusedGalleryId(null), []);
  const handleClearVideoFocus = useCallback(() => setFocusedVideoId(null), []);
  const handleClearArticleFocus = useCallback(() => setFocusedArticleId(null), []);
  const handleClearGuideFocus = useCallback(() => setFocusedGuideId(null), []);
  const handleClearResourceFocus = useCallback(() => setFocusedResourceId(null), []);

  const handleUnconfiguredMessagingClick = useCallback(
    (platformLabel: string) => {
      showToast(copy.toasts.messagingNotSet(platformLabel));
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    },
    [copy.toasts, showToast]
  );

  const handleSendMessage = useCallback(
    async (input: ContactFormInput) => {
      const dbPromise = submitContactMessageToDb(input);
      const emailPromise = sendContactEmailToGmail(input).then((res) => {
        if (!res.sent) {
          throw new Error(
            res.needsActivation
              ? 'Email service requires activation.'
              : res.message || 'Email delivery failed.'
          );
        }
        return res;
      });

      // Keep background rejections handled safely once either succeeds
      dbPromise.catch(() => undefined);
      emailPromise.catch(() => undefined);

      await Promise.any([dbPromise, emailPromise]);
      showToast(copy.toasts.messageSent);
    },
    [copy.toasts.messageSent, showToast]
  );

  const handleSelectSearchResult = (result: SearchResultItem) => {
    if (result.type === 'post') {
      document.getElementById('posts')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedPostId(result.id);
    } else if (result.type === 'gallery') {
      document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedGalleryId(result.id);
    } else if (result.type === 'video') {
      document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedVideoId(result.id);
    } else if (result.type === 'article') {
      document.getElementById('articles')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedArticleId(result.id);
    } else if (result.type === 'milestone') {
      document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' });
    } else if (result.type === 'faq') {
      document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
    } else if (result.type === 'guide') {
      document.getElementById('guides')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedGuideId(result.id);
    } else if (result.type === 'resource') {
      document.getElementById('resources')?.scrollIntoView({ behavior: 'smooth' });
      setFocusedResourceId(result.id);
    }
  };

  const searchFallbackData = useMemo(
    () => ({ posts, gallery, videos, articles, milestones, faqs, guides, resources }),
    [posts, gallery, videos, articles, milestones, faqs, guides, resources]
  );

  const displayName = pickLocalized(profile.nameBn, profile.nameEn, lang);

  return (
    <div className="water-bg min-h-screen text-slate-900 dark:text-slate-100">
      <Header
        name={displayName}
        avatarUrl={profile.avatarUrl}
        theme={theme}
        lang={lang}
        siteTexts={siteTexts}
        isLoading={!contentReady}
        onToggleTheme={handleToggleTheme}
        onSetLang={handleSetLang}
        onOpenSearch={handleOpenSearch}
      />

      <main>
        <HeroSection
          profile={profile}
          lang={lang}
          siteTexts={siteTexts}
          isLoading={!contentReady}
          onOpenSearch={handleOpenSearch}
        />

        {!contentReady ? (
          <section
            aria-busy="true"
            aria-label={lang === 'en' ? 'Loading content' : 'কন্টেন্ট লোড হচ্ছে'}
            className="glass-section py-12 sm:py-16"
          >
            <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
              <div className="mx-auto h-7 w-48 animate-pulse rounded-lg bg-slate-900/10 dark:bg-white/10" />
              <div className="grid gap-6 md:grid-cols-2">
                {[0, 1].map((idx) => (
                  <div key={idx} className="glass-panel overflow-hidden rounded-2xl">
                    <div className="aspect-[16/9] w-full animate-pulse bg-[#ECE7DC] bg-[url('/placeholder-image.svg')] bg-cover bg-center dark:bg-slate-800/70" />
                    <div className="space-y-3 p-6">
                      <div className="h-3.5 w-24 animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                      <div className="h-5 w-4/5 animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                      <div className="h-3.5 w-full animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                      <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <>
            <PostsSection
              posts={posts}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedPostId}
              onClearFocus={handleClearPostFocus}
              onToast={showToast}
              likes={itemLikes}
            />

            <GallerySection
              items={gallery}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedGalleryId}
              onClearFocus={handleClearGalleryFocus}
              onToast={showToast}
              likes={itemLikes}
            />

            <VideosSection
              videos={videos}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedVideoId}
              onClearFocus={handleClearVideoFocus}
              onToast={showToast}
              likes={itemLikes}
            />

            <ArticlesSection
              articles={articles}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedArticleId}
              onClearFocus={handleClearArticleFocus}
              onToast={showToast}
              likes={itemLikes}
            />

            <CareGuidesSection
              guides={guides}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedGuideId}
              onClearFocus={handleClearGuideFocus}
            />

            <ResourcesSection
              resources={resources}
              lang={lang}
              siteTexts={siteTexts}
              focusedId={focusedResourceId}
              dbLoaded={settingsLoaded}
              onClearFocus={handleClearResourceFocus}
              onToast={showToast}
            />

            <EducationSection
              milestones={milestones}
              lang={lang}
              siteTexts={siteTexts}
            />

            <FaqSection
              faqs={faqs}
              lang={lang}
              siteTexts={siteTexts}
            />
          </>
        )}

        <ContactSection
          profile={profile}
          lang={lang}
          siteTexts={siteTexts}
          onSendMessage={handleSendMessage}
          onUnconfiguredMessagingClick={handleUnconfiguredMessagingClick}
        />
      </main>

      <Footer
        profile={profile}
        lang={lang}
        siteTexts={siteTexts}
        isLoading={!contentReady}
        onOpenAdmin={handleOpenAdmin}
      />

      {searchOpen && (
        <Suspense fallback={null}>
          <DatabaseSearchModal
            isOpen={searchOpen}
            lang={lang}
            siteTexts={siteTexts}
            fallbackData={searchFallbackData}
            onClose={handleCloseSearch}
            onSelectResult={handleSelectSearchResult}
          />
        </Suspense>
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminPanelModal
            isOpen={adminOpen}
            lang={lang}
            theme={theme}
            user={user}
            authReady={authReady}
            currentProfile={profile}
            currentSiteTexts={siteTexts}
            currentSiteSettings={siteSettings}
            onToggleTheme={handleToggleTheme}
            onSetLang={handleSetLang}
            onClose={handleCloseAdmin}
            onDataChanged={refreshFromDatabase}
            onToast={showToast}
          />
        </Suspense>
      )}

      {noticeOpen && !adminOpen && (
        <VisitorNoticeModal
          settings={siteSettings}
          lang={lang}
          onClose={handleCloseNotice}
        />
      )}

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={copy.scrollToTop}
          title={copy.scrollToTop}
          className="btn-glass animate-toast-in fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      <OfflineIndicator lang={lang} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-modal animate-toast-in fixed bottom-20 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-white"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
