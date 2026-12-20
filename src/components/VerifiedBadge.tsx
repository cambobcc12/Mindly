import { useId } from 'react';
import type { Dictionary } from '../lib/i18n';
import type { VerificationTier } from '../types';

export function getBadgeDescription(tier: VerificationTier, t: Dictionary): string {
  switch (tier) {
    case 'owner':
      return t.badgeOwnerDesc;
    case 'team':
      return t.badgeTeamDesc;
    case 'staff':
      return t.badgeStaffDesc;
    case 'creator':
      return t.badgeCreatorDesc;
    default:
      return '';
  }
}

export function getBadgeLabel(tier: VerificationTier, t: Dictionary): string {
  switch (tier) {
    case 'owner':
      return t.badgeOwnerLabel;
    case 'team':
      return t.badgeTeamLabel;
    case 'staff':
      return t.badgeStaffLabel;
    case 'creator':
      return t.badgeCreatorLabel;
    default:
      return t.badgeNoneLabel;
  }
}

interface VerifiedBadgeProps {
  tier?: VerificationTier;
  isOwnerFallback?: boolean;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  labelText?: string;
}

export function resolveVerificationTier(
  tier?: VerificationTier,
  isOwner?: boolean,
): VerificationTier {
  if (tier === 'owner' || tier === 'team' || tier === 'staff' || tier === 'creator') {
    return tier;
  }
  return isOwner ? 'owner' : '';
}

/**
 * 4 ultra-crisp custom vector verification emblems (zero emojis):
 * - 'owner': Radiant 8-point sapphire & gold star with a crowned/hatted leader silhouette at the center
 * - 'team': Verified by Team (emerald-teal scalloped official shield + white checkmark)
 * - 'staff': Verified by Staff (royal indigo-violet faceted badge + white checkmark)
 * - 'creator': Popular Creator (warm gold-rose sunburst seal + white checkmark)
 */
export function VerifiedBadge({
  tier,
  isOwnerFallback = false,
  title,
  size = 'sm',
  showLabel = false,
  labelText,
}: VerifiedBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const activeTier = resolveVerificationTier(tier, isOwnerFallback);
  if (!activeTier) return null;

  const dim =
    size === 'xl'
      ? 'w-7 h-7'
      : size === 'lg'
        ? 'w-5 h-5'
        : size === 'md'
          ? 'w-[18px] h-[18px]'
          : 'w-[15px] h-[15px]';

  const badgeTitle =
    title ||
    (activeTier === 'owner'
      ? 'ម្ចាស់វេបសាយ · Verified Owner'
      : activeTier === 'team'
        ? 'ត្រូវបាន Verify ដោយក្រុមការងារ · Verified by Team'
        : activeTier === 'staff'
          ? 'ត្រូវបាន Verify ដោយបុគ្គលិក · Verified by Staff'
          : 'អ្នកបង្កើតមាតិកាពេញនិយម · Verified Creator');

  const pillClasses =
    activeTier === 'owner'
      ? 'bg-gradient-to-r from-blue-50 to-amber-50 border-blue-200 text-blue-900'
      : activeTier === 'team'
        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
        : activeTier === 'staff'
          ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
          : 'bg-amber-50 border-amber-200 text-amber-900';

  const renderSvg = () => {
    if (activeTier === 'owner') {
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${dim} drop-shadow-[0_1px_3px_rgba(30,64,175,0.5)]`}
          role="img"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`own-bg-${uid}`} x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="48%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id={`own-rim-${uid}`} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          {/* Radiant 8-point Official Star */}
          <path
            d="M16 1.5l3.65 4.9 6.08-.34 1.57 5.88 4.45 4.06-4.45 4.06-1.57 5.88-6.08-.34L16 30.5l-3.65-4.9-6.08.34-1.57-5.88L.25 16l4.45-4.06 1.57-5.88 6.08.34L16 1.5z"
            fill={`url(#own-bg-${uid})`}
            stroke={`url(#own-rim-${uid})`}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Inner precision gold halo */}
          <circle cx="16" cy="16" r="8.6" stroke="rgba(254,240,138,0.65)" strokeWidth="0.9" />
          {/* Crisp Hatted Owner / Leader Silhouette at Center */}
          {/* Hat crown & brim */}
          <path
            d="M12.2 12.2c.6-2.4 2.1-3.3 3.8-3.3s3.2.9 3.8 3.3H12.2z"
            fill="#FDE68A"
          />
          <rect x="10.4" y="12" width="11.2" height="1.55" rx="0.77" fill="#FEF08A" />
          {/* Head */}
          <circle cx="16" cy="16.2" r="2.65" fill="#FFFFFF" />
          {/* Shoulders / Collar */}
          <path
            d="M11.2 22.8c.6-2.55 2.55-3.8 4.8-3.8s4.2 1.25 4.8 3.8c-1.35.95-3.0 1.45-4.8 1.45s-3.45-.5-4.8-1.45z"
            fill="#FFFFFF"
          />
        </svg>
      );
    }

    if (activeTier === 'team') {
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${dim} drop-shadow-[0_1px_2.5px_rgba(5,150,105,0.45)]`}
          role="img"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`team-bg-${uid}`} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="52%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>
          {/* Official 12-point scalloped shield */}
          <path
            d="M16 2.2l2.9 2.4 3.75-.23 1.66 3.37 3.37 1.66-.23 3.75L29.8 16l-2.35 2.85.23 3.75-3.37 1.66-1.66 3.37-3.75-.23L16 29.8l-2.9-2.4-3.75.23-1.66-3.37-3.37-1.66.23-3.75L2.2 16l2.35-2.85-.23-3.75 3.37-1.66 1.66-3.37 3.75.23L16 2.2z"
            fill={`url(#team-bg-${uid})`}
            stroke="#CCFBF1"
            strokeWidth="1.2"
          />
          <path
            d="M10.9 16.3l3.35 3.4L21.3 12.6"
            stroke="#FFFFFF"
            strokeWidth="3.0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    if (activeTier === 'staff') {
      return (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${dim} drop-shadow-[0_1px_2.5px_rgba(79,70,229,0.45)]`}
          role="img"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`staff-bg-${uid}`} x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="50%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
          </defs>
          {/* Crisp Official Shield */}
          <path
            d="M16 2.2L27.5 6.8v9.4c0 6.8-4.7 11.8-11.5 13.8C9.2 28 4.5 23 4.5 16.2V6.8L16 2.2z"
            fill={`url(#staff-bg-${uid})`}
            stroke="#E0E7FF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M16 5.0l8.8 3.5v7.5c0 5.3-3.5 9.2-8.8 10.9-5.3-1.7-8.8-5.6-8.8-10.9V8.5L16 5.0z"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.9"
          />
          <path
            d="M11.2 16.0l3.2 3.2 6.5-6.8"
            stroke="#FFFFFF"
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    // 'creator' — Popular Creator Sunburst Seal
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dim} drop-shadow-[0_1px_2.5px_rgba(217,119,6,0.48)]`}
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`cr-bg-${uid}`} x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>
        <path
          d="M16 2l2.6 2.9 3.85-.55 1.15 3.72 3.72 1.15-.55 3.85L29.8 16l-3.03 2.93.55 3.85-3.72 1.15-1.15 3.72-3.85-.55L16 30l-2.6-2.9-3.85.55-1.15-3.72-3.72-1.15.55-3.85L2.2 16l3.03-2.93-.55-3.85 3.72-1.15 1.15-3.72 3.85.55L16 2z"
          fill={`url(#cr-bg-${uid})`}
          stroke="#FEF9C3"
          strokeWidth="1.25"
        />
        <circle cx="16" cy="16" r="8.2" stroke="rgba(255,255,255,0.42)" strokeWidth="0.9" />
        <path
          d="M11.0 16.2l3.3 3.3 6.8-6.9"
          stroke="#FFFFFF"
          strokeWidth="3.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  if (showLabel) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${pillClasses}`}
        title={badgeTitle}
      >
        {renderSvg()}
        <span>{labelText || badgeTitle}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center shrink-0 align-middle"
      title={badgeTitle}
      aria-label={badgeTitle}
    >
      {renderSvg()}
    </span>
  );
}
