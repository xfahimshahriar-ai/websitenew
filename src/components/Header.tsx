import { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { Language, ThemeMode } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  name: string;
  avatarUrl: string;
  theme: ThemeMode;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  onToggleTheme: () => void;
  onSetLang: (lang: Language) => void;
  onOpenSearch: () => void;
}

const SECTION_IDS = ['posts', 'gallery', 'videos', 'articles', 'contact'] as const;

export function Header({
  name,
  avatarUrl,
  theme,
  lang,
  siteTexts,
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
    { id: 'contact', href: '#contact', label: copy.contact },
  ];

  useEffect(() => {
    const updateActive = () => {
      const scrollMarker = window.scrollY + 140;
      let current = '';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0A0D12]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap text-base font-bold tracking-tight text-slate-900 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-lg dark:text-slate-100 dark:hover:text-blue-400"
        >
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-gradient-to-br from-slate-100 to-blue-50 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
            <SafeImage
              src={avatarUrl}
              alt={name}
              fallbackTitle={name}
              fallbackVariant="monolith"
              loading="eager"
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="truncate">{name}</span>
        </a>

        <nav
          aria-label={lang === 'en' ? 'Primary navigation' : 'প্রধান নেভিগেশন'}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'border-blue-600 text-slate-950 dark:border-blue-400 dark:text-white'
                    : 'border-transparent hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-600 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton lang={lang} variant="header" />

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={copy.search}
            title={copy.search}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-10 sm:w-10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSetLang(lang === 'bn' ? 'en' : 'bn')}
            aria-label={copy.langAria}
            title={copy.langAria}
            className="inline-flex h-9 min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold tracking-wide text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800"
          >
            {lang === 'bn' ? 'BN' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? copy.toLight : copy.toDark}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-10 sm:w-10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 md:hidden sm:h-10 sm:w-10 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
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
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0D1117]"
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
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white'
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
