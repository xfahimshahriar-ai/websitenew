import { useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { Language, ThemeMode } from '../types/portfolio';
import { getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  name: string;
  avatarUrl: string;
  theme: ThemeMode;
  lang: Language;
  onToggleTheme: () => void;
  onSetLang: (lang: Language) => void;
  onOpenSearch: () => void;
}

export function Header({
  name,
  avatarUrl,
  theme,
  lang,
  onToggleTheme,
  onSetLang,
  onOpenSearch,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = getUiCopy(lang).nav;

  const navLinks = [
    { href: '#posts', label: copy.posts },
    { href: '#gallery', label: copy.gallery },
    { href: '#videos', label: copy.videos },
    { href: '#articles', label: copy.articles },
    { href: '#contact', label: copy.contact },
  ];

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
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent transition-colors hover:border-blue-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:border-blue-400 dark:hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={copy.search}
            title={copy.search}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-10 sm:w-10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            role="group"
            aria-label={lang === 'en' ? 'Language selector' : 'ভাষা নির্বাচন'}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:h-10 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => onSetLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`h-full whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-2.5 ${
                lang === 'bn'
                  ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              BN
            </button>
            <button
              type="button"
              onClick={() => onSetLang('en')}
              aria-pressed={lang === 'en'}
              className={`h-full whitespace-nowrap rounded-md px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-2.5 ${
                lang === 'en'
                  ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              EN
            </button>
          </div>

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
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
