import type { Dictionary } from '../lib/i18n';
import type { ActiveView, Locale } from '../types';

interface FooterProps {
  onNavigate: (view: ActiveView) => void;
  onPublishClick: () => void;
  t: Dictionary;
  locale: Locale;
}

export function Footer({ onNavigate, onPublishClick, t, locale }: FooterProps) {
  const km = locale === 'km';
  const platformLinks: Array<{ label: string; view: ActiveView }> = [
    { label: t.navCourses, view: 'course' },
    { label: t.navLessons, view: 'lesson' },
    { label: t.navDocuments, view: 'document' },
    { label: t.navArticles, view: 'article' },
    { label: t.navVideos, view: 'video' },
    { label: t.navGallery, view: 'photo' },
  ];

  const topicLabels = km
    ? ['អប់រំ', 'វប្បធម៌', 'បច្ចេកវិទ្យា', 'សហគមន៍', 'ឯកសារ', 'វីដេអូ']
    : ['Education', 'Culture', 'Technology', 'Community', 'Documents', 'Video'];

  const informationLinks = km
    ? ['អំពីយើង', 'ប្រូហ្វាល់', 'ជំនួយ', 'ឯកជនភាព', 'លក្ខខណ្ឌ']
    : ['About', 'Profile', 'Help', 'Privacy', 'Terms'];

  return (
    <footer className="mt-10 sm:mt-16 px-2.5 sm:px-5 md:px-10 pb-24 md:pb-10">
      <div className="max-w-[1280px] mx-auto overflow-hidden rounded-[28px] sm:rounded-[32px] surface-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 px-5 py-8 sm:px-8 sm:py-10 md:px-10 md:py-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <img
                src="/pwa-192x192.png"
                alt="Mindly"
                className="w-12 h-12 rounded-[14px] border border-blue-100 shadow-[0_8px_24px_-12px_rgba(30,64,175,0.65)] group-hover:scale-[1.03] transition-transform"
              />
              <span>
                <span className="editorial-display block text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-800 bg-clip-text text-transparent">
                  {t.brand}
                </span>
                <span className="block mt-0.5 text-[10.5px] font-semibold tracking-wide text-[var(--color-ink-muted)]">
                  {t.brandSub}
                </span>
              </span>
            </button>

            <p className="mt-5 text-sm text-[var(--color-ink-secondary)] max-w-md leading-relaxed">
              {t.footerAbout}
            </p>

            <button
              type="button"
              onClick={onPublishClick}
              className="mt-5 btn-hd-primary px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              {t.footerContribute}
            </button>
          </div>

          <nav aria-label="Platform navigation" className="lg:col-span-3">
            <h2 className="editorial-display text-sm font-bold text-[var(--color-ink)] mb-4">
              {t.navHome}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-3 text-sm">
              {platformLinks.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className="text-left text-[var(--color-ink-secondary)] hover:text-[var(--color-lapis)] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>

          <nav aria-label="Mindly information" className="lg:col-span-2">
            <h2 className="editorial-display text-sm font-bold text-[var(--color-ink)] mb-4">
              {t.brand}
            </h2>
            <div className="space-y-3 text-sm text-[var(--color-ink-secondary)]">
              {informationLinks.map((label, index) =>
                index === 1 ? (
                  <button
                    key={label}
                    type="button"
                    onClick={() => onNavigate('my-space')}
                    className="block hover:text-[var(--color-lapis)] cursor-pointer"
                  >
                    {label}
                  </button>
                ) : (
                  <span key={label} className="block">
                    {label}
                  </span>
                ),
              )}
            </div>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="editorial-display text-sm font-bold text-[var(--color-ink)] mb-4">
              {t.brandSub}
            </h2>
            <div className="flex flex-wrap gap-2">
              {topicLabels.map((label) => (
                <span
                  key={label}
                  className="px-2.5 py-1.5 rounded-full border border-[var(--color-line)] bg-[var(--color-paper)] text-[10.5px] font-semibold text-[var(--color-ink-secondary)]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 sm:px-8 md:px-10 py-5 bg-slate-50/80 border-t border-[var(--color-line)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
          <span>{t.footerRights}</span>
          <span>© {new Date().getFullYear()} Mindly</span>
        </div>
      </div>
    </footer>
  );
}
