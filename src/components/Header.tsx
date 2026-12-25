import { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { Language, ThemeMode } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { getUiCopy } from '../i18n/copy';
import { optimizeCloudinaryUrl, SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  name: string;
  avatarUrl: string;
  theme: ThemeMode;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  isLoading?: boolean;
  onToggleTheme: () => void;
  onSetLang: (lang: Language) => void;
  onOpenSearch: () => void;
}

const SECTION_IDS = [
  'posts',
  'gallery',
  'videos',
  'articles',
  'guides',
  'resources',
  'education',
  'faq',
  'contact',
] as const;

export function Header({
  name,
  avatarUrl,
  theme,
  lang,
  siteTexts,
  isLoading = false,
  onToggleTheme,
  onSetLang,
  onOpenSearch,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const copy = getUiCopy(lang, siteTexts).nav;

  const navLinks = [
    { id: 'posts', href: '#posts', label: copy.posts },
    { id: 'gallery', href: '#gallery', label: copy.gallery },
    { id: 'videos', href: '#videos', label: copy.videos },
    { id: 'articles', href: '#articles', label: copy.articles },
    { id: 'guides', href: '#guides', label: copy.guides },
    { id: 'resources', href: '#resources', label: copy.resources },
    { id: 'education', href: '#education', label: copy.education },
    { id: 'faq', href: '#faq', label: copy.faq },
    { id: 'contact', href: '#contact', label: copy.contact },
  ].filter((item) => item.label.trim().length > 0);

  useEffect(() => {
    let rafId = 0;
    let offsets: { id: string; top: number }[] = [];
    let lastScrollHeight = 0;

    const measureOffsets = () => {
      lastScrollHeight = document.documentElement.scrollHeight;
      offsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.offsetTop : Number.POSITIVE_INFINITY };
      });
    };

    const updateActive = () => {
      rafId = 0;
      if (document.documentElement.scrollHeight !== lastScrollHeight) {
        measureOffsets();
      }
      const scrollMarker = window.scrollY + 140;
      let current = '';
      for (const item of offsets) {
        if (item.top <= scrollMarker) {
          current = item.id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    const onResize = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    updateActive();
    const refreshTimer = window.setTimeout(() => {
      measureOffsets();
      updateActive();
    }, 600);

    const mainEl = document.querySelector('main');
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && mainEl
        ? new ResizeObserver(() => {
            onScroll();
          })
        : null;
    if (resizeObserver && mainEl) {
      resizeObserver.observe(mainEl);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(refreshTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="glass-header sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-w-0 shrink items-center gap-2 whitespace-nowrap text-[15px] font-semibold tracking-tight text-slate-900 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 sm:gap-2.5 sm:text-lg dark:text-slate-100 dark:hover:text-white dark:focus-visible:ring-slate-200"
        >
          <span className="glass-avatar-ring h-9 w-9 shrink-0 overflow-hidden rounded-full !border-[1.5px]">
            <SafeImage
              src={optimizeCloudinaryUrl(avatarUrl, 96, true)}
              alt={name}
              fallbackTitle={name}
              fallbackVariant="monolith"
              loading="eager"
              disablePlaceholderBg
              className="h-full w-full object-cover object-top"
            />
          </span>
          {isLoading && !name ? (
            <span
              aria-hidden="true"
              className="h-4 w-28 animate-pulse rounded-md bg-slate-900/10 sm:w-32 dark:bg-white/15"
            />
          ) : (
            <span className="truncate">{name}</span>
          )}
        </a>

        <nav
          aria-label={lang === 'en' ? 'Primary navigation' : 'প্রধান নেভিগেশন'}
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13.5px] xl:text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 ${
                  isActive
                    ? 'border-slate-900 text-slate-950 dark:border-slate-100 dark:text-white'
                    : 'border-transparent hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-600 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:flex">
            <PWAInstallButton lang={lang} variant="header" />
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={copy.search}
            title={copy.search}
            className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSetLang(lang === 'bn' ? 'en' : 'bn')}
            aria-label={copy.langAria}
            title={copy.langAria}
            className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-xl text-xs font-semibold tracking-wide sm:h-10 sm:w-10"
          >
            {lang === 'bn' ? 'BN' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? copy.toLight : copy.toDark}
            className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
            className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label={lang === 'en' ? 'Mobile navigation' : 'মোবাইল নেভিগেশন'}
          className="border-t border-white/70 bg-[#f6f2e9]/90 px-4 py-3 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-[#0A0F16]/90"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'btn-glass-tab-active'
                      : 'text-slate-700 hover:bg-[#fffdf8]/65 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <PWAInstallButton lang={lang} variant="mobile" />
          </div>
        </nav>
      )}
    </header>
  );
}
