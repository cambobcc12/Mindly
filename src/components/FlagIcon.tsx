interface FlagIconProps {
  country: 'km' | 'en';
  className?: string;
}

/**
 * Crisp custom vector flags (no emojis).
 * - 'km': Authentic Cambodian flag (blue-red-blue horizontal stripes + white Angkor Wat).
 * - 'en': Crisp UK Union Jack flag representing English.
 */
export function FlagIcon({ country, className = 'w-5 h-3.5' }: FlagIconProps) {
  if (country === 'km') {
    return (
      <svg
        viewBox="0 0 30 20"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} rounded-[3px] shrink-0 shadow-[0_0_0_0.5px_rgba(15,23,42,0.18)]`}
        role="img"
        aria-label="Cambodia flag"
      >
        <rect width="30" height="20" fill="#032EA1" />
        <rect y="5" width="30" height="10" fill="#E00025" />
        {/* Crisp white Angkor Wat three-tower silhouette */}
        <g fill="#FFFFFF">
          {/* Base platform steps */}
          <rect x="7.4" y="13.1" width="15.2" height="0.9" rx="0.15" />
          <rect x="8.3" y="12.2" width="13.4" height="0.9" rx="0.1" />
          <rect x="9.1" y="11.2" width="11.8" height="1.0" />
          {/* Main gallery wall */}
          <rect x="9.8" y="10.2" width="10.4" height="1.1" />
          {/* Left tower */}
          <path d="M10.4 10.2h2.3l-.25-1.1-.4-.4-.25-1.0-.25-.6-.25.6-.25 1.0-.4.4-.25 1.1z" />
          {/* Right tower */}
          <path d="M17.3 10.2h2.3l-.25-1.1-.4-.4-.25-1.0-.25-.6-.25.6-.25 1.0-.4.4-.25 1.1z" />
          {/* Center tall tower */}
          <path d="M13.5 10.2h3.0l-.28-1.3-.36-.4-.32-1.15-.27-.9-.27-.65-.27.65-.27.9-.32 1.15-.36.4-.28 1.3z" />
          {/* Central doorway subtle cutout */}
          <rect x="14.5" y="11.5" width="1.0" height="2.4" fill="#E00025" opacity="0.55" />
          <rect x="11.15" y="11.7" width="0.7" height="1.8" fill="#E00025" opacity="0.45" />
          <rect x="18.15" y="11.7" width="0.7" height="1.8" fill="#E00025" opacity="0.45" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 30 20"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} rounded-[3px] shrink-0 shadow-[0_0_0_0.5px_rgba(15,23,42,0.18)]`}
      role="img"
      aria-label="English flag"
    >
      <clipPath id="uk-flag-clip">
        <rect width="30" height="20" />
      </clipPath>
      <g clipPath="url(#uk-flag-clip)">
        <rect width="30" height="20" fill="#012169" />
        {/* White diagonal saltire */}
        <path d="M0 0L30 20M30 0L0 20" stroke="#FFFFFF" strokeWidth="4" />
        {/* Red diagonal saltire */}
        <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="2.1" />
        {/* White central cross */}
        <path d="M15 0V20M0 10H30" stroke="#FFFFFF" strokeWidth="6.4" />
        {/* Red central cross */}
        <path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3.8" />
      </g>
    </svg>
  );
}
