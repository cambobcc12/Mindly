import { GraduationCap, Home, PlaySquare, Plus, User } from 'lucide-react';
import type { Dictionary } from '../lib/i18n';
import type { ActiveView } from '../types';

interface MobileBottomNavProps {
  activeView: ActiveView;
  isSignedIn: boolean;
  badgeCount: number;
  onNavigate: (view: ActiveView) => void;
  onPublishClick: () => void;
  t: Dictionary;
}

export function MobileBottomNav({
  activeView,
  isSignedIn,
  badgeCount,
  onNavigate,
  onPublishClick,
  t,
}: MobileBottomNavProps) {
  const isHome =
    activeView === 'home' ||
    activeView === 'lesson' ||
    activeView === 'document' ||
    activeView === 'article' ||
    activeView === 'photo';
  const isCourse = activeView === 'course';
  const isVideo = activeView === 'video';
  const isProfile = activeView === 'my-space' || activeView === 'moderation';

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-full bg-white/90 backdrop-blur-2xl border border-white/95 shadow-[0_-6px_30px_-10px_rgba(15,23,42,0.18),0_1px_0_rgba(255,255,255,1)_inset] px-2 h-16 grid grid-cols-5 items-center">
        {/* Home */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl cursor-pointer transition-colors ${
            isHome ? 'text-[var(--color-lapis)] font-bold' : 'text-[var(--color-ink-muted)]'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] leading-none truncate max-w-[60px]">{t.navHome}</span>
        </button>

        {/* Courses */}
        <button
          type="button"
          onClick={() => onNavigate('course')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl cursor-pointer transition-colors ${
            isCourse ? 'text-[var(--color-lapis)] font-bold' : 'text-[var(--color-ink-muted)]'
          }`}
        >
          <GraduationCap className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] leading-none truncate max-w-[60px]">{t.navCourses}</span>
        </button>

        {/* Center HD Publish (+) Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onPublishClick}
            aria-label={t.publishBtn}
            className="btn-hd-primary w-12 h-10 rounded-2xl flex items-center justify-center -mt-1 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Videos */}
        <button
          type="button"
          onClick={() => onNavigate('video')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl cursor-pointer transition-colors ${
            isVideo ? 'text-[var(--color-lapis)] font-bold' : 'text-[var(--color-ink-muted)]'
          }`}
        >
          <PlaySquare className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] leading-none truncate max-w-[60px]">{t.navVideos}</span>
        </button>

        {/* Profile */}
        <button
          type="button"
          onClick={() => onNavigate('my-space')}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-2xl cursor-pointer transition-colors ${
            isProfile ? 'text-[var(--color-lapis)] font-bold' : 'text-[var(--color-ink-muted)]'
          }`}
        >
          <span className="relative">
            <User className="w-5 h-5" aria-hidden="true" />
            {badgeCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {badgeCount > 9 ? '9+' : badgeCount}
              </span>
            )}
          </span>
          <span className="text-[10px] leading-none truncate max-w-[60px]">
            {isSignedIn ? t.profileNav : t.signIn}
          </span>
        </button>
      </div>
    </nav>
  );
}
