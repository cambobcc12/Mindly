import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Inbox,
  Menu,
  Newspaper,
  PlayCircle,
  Plus,
  X,
} from 'lucide-react';
import type { Dictionary } from '../lib/i18n';
import type { ActiveView, Locale } from '../types';
import { FlagIcon } from './FlagIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: ActiveView;
  locale: Locale;
  inboxBadge?: number;
  onLocaleChange: (locale: Locale) => void;
  onNavigate: (view: ActiveView) => void;
  onPublishClick: () => void;
  t: Dictionary;
}

const NAV_ITEMS: Array<{
  view: ActiveView;
  key: keyof Dictionary;
  icon: typeof Home;
}> = [
  { view: 'home', key: 'navHome', icon: Home },
  { view: 'course', key: 'navCourses', icon: GraduationCap },
  { view: 'lesson', key: 'navLessons', icon: BookOpen },
  { view: 'document', key: 'navDocuments', icon: FileText },
  { view: 'article', key: 'navArticles', icon: Newspaper },
  { view: 'video', key: 'navVideos', icon: PlayCircle },
  { view: 'photo', key: 'navGallery', icon: ImageIcon },
];

export function Header({
  activeView,
  locale,
  inboxBadge = 0,
  onLocaleChange,
  onNavigate,
  onPublishClick,
  t,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleNav = (view: ActiveView) => {
    setMenuOpen(false);
    onNavigate(view);
  };

  const handlePublish = () => {
    setMenuOpen(false);
    onPublishClick();
  };

  const toggleLocale = () => {
    onLocaleChange(locale === 'km' ? 'en' : 'km');
  };

  return (
    <>
      <header className="sticky top-0 z-40 px-2.5 sm:px-6 pt-2.5 sm:pt-3">
        <div className="max-w-[1280px] mx-auto rounded-full bg-white/85 backdrop-blur-xl border border-white/90 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.16),0_1px_0_rgba(255,255,255,0.95)_inset] px-3.5 sm:px-5 md:px-7 h-14 sm:h-15 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand logo + wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <img
              src="/pwa-192x192.png"
              alt="Mindly"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] border border-blue-100 shadow-sm"
            />
            <span className="editorial-display text-lg sm:text-2xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-blue-700 bg-clip-text text-transparent whitespace-nowrap pl-0.5">
              {t.brand}
            </span>
          </button>

          {/* Zone 2: Desktop rounded navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 lg:gap-1.5 text-sm font-medium text-[var(--color-ink-secondary)]"
          >
            {NAV_ITEMS.map(({ view, key }) => {
              const isActive = activeView === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => handleNav(view)}
                  className={`px-3 lg:px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-[var(--color-lapis)] font-semibold shadow-[inset_0_0_0_1px_rgba(37,99,235,0.18)]'
                      : 'hover:text-[var(--color-ink)] hover:bg-slate-100/80'
                  }`}
                >
                  {t[key]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Real Flag Language Switcher + PWA Download App + Desktop Publish */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Flag Language Toggle — placed right next to actions (mobile & desktop) */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Switch language"
              title={locale === 'km' ? 'Switch to English' : 'ប្ដូរទៅភាសាខ្មែរ'}
              className="btn-hd-soft inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlagIcon country={locale} className="w-5 h-3.5" />
              <span className="hidden sm:inline">{locale === 'km' ? 'ខ្មែរ' : 'EN'}</span>
            </button>

            {/* Download App button (automatically hidden once installed!) */}
            <div className="hidden sm:block">
              <PWAInstallButton t={t} variant="pill" />
            </div>

            {/* Publish button ONLY on desktop (mobile already has the center + button in bottom nav!) */}
            <button
              type="button"
              onClick={handlePublish}
              className="hidden md:inline-flex btn-hd-primary items-center gap-1.5 px-4 lg:px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              <span>{t.publishBtn}</span>
            </button>

            {/* Mobile Inbox shortcut (since bottom nav gives a slot to Courses) */}
            <button
              type="button"
              onClick={() => handleNav('inbox')}
              aria-label={t.inboxNav}
              className={`md:hidden relative w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                activeView === 'inbox'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-[var(--color-ink)] hover:bg-slate-200'
              }`}
            >
              <Inbox className="w-4 h-4" aria-hidden="true" />
              {inboxBadge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {inboxBadge > 9 ? '9+' : inboxBadge}
                </span>
              )}
            </button>

            {/* Mobile Right Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 text-[var(--color-ink)] hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Right-Side Slide-Out Glass Drawer (Mobile) */}
      {menuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/30 backdrop-blur-[2px] animate-fade-backdrop cursor-pointer"
          />

          <aside className="relative z-10 m-3 w-[min(82vw,310px)] rounded-[32px] bg-white/95 backdrop-blur-2xl border border-white/90 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.32),0_1px_0_rgba(255,255,255,0.95)_inset] flex flex-col p-4 animate-slide-in-right">
            <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className="flex items-center gap-2 cursor-pointer"
              >
                <img
                  src="/pwa-192x192.png"
                  alt="Mindly"
                  className="w-9 h-9 rounded-[11px] border border-blue-100 shadow-sm"
                />
                <span className="editorial-display text-xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-blue-700 bg-clip-text text-transparent">
                  {t.brand}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.close}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto py-1">
              {NAV_ITEMS.map(({ view, key, icon: Icon }) => {
                const isActive = activeView === view;
                return (
                  <button
                    key={view}
                    type="button"
                    onClick={() => handleNav(view)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-[var(--color-lapis)] font-semibold shadow-[inset_0_0_0_1px_rgba(37,99,235,0.18)]'
                        : 'text-[var(--color-ink)] hover:bg-slate-100/90'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.55)]'
                            : 'bg-slate-100 text-[var(--color-ink-secondary)]'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span>{t[key]}</span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 ${
                        isActive ? 'text-[var(--color-lapis)]' : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}

              {/* Real Flag Language Switcher row */}
              <div className="pt-2 mt-1 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLocaleChange('km');
                      setMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                      locale === 'km'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-[var(--color-ink-secondary)]'
                    }`}
                  >
                    <FlagIcon country="km" className="w-5 h-3.5" />
                    <span>ខ្មែរ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLocaleChange('en');
                      setMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                      locale === 'en'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-[var(--color-ink-secondary)]'
                    }`}
                  >
                    <FlagIcon country="en" className="w-5 h-3.5" />
                    <span>English</span>
                  </button>
                </div>
              </div>
            </nav>

            <div className="pt-3 mt-2 border-t border-slate-100 space-y-2">
              <PWAInstallButton
                t={t}
                variant="menu-item"
                onAction={() => setMenuOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
