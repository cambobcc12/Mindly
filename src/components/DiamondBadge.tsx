interface DiamondBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  title?: string;
}

export function DiamondBadge({
  size = 'md',
  title = 'Top reacted comment',
}: DiamondBadgeProps) {
  const dim = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';
  const gradId = `dia_body_${size}`;
  const crownId = `dia_crown_${size}`;
  const sheenId = `dia_sheen_${size}`;

  return (
    <span
      title={title}
      aria-label={title}
      className="inline-flex items-center justify-center shrink-0 diamond-radiant select-none"
    >
      <svg viewBox="0 0 40 40" fill="none" className={dim} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="6" y1="8" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="28%" stopColor="#7dd3fc" />
            <stop offset="56%" stopColor="#38bdf8" />
            <stop offset="82%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id={crownId} x1="12" y1="7" x2="28" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
          <linearGradient id={sheenId} x1="20" y1="15" x2="20" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Outer halo facet outline */}
        <polygon
          points="12,8 28,8 35,16 20,34 5,16"
          fill={`url(#${gradId})`}
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Top table & crown facets */}
        <polygon points="12,8 28,8 25,16 15,16" fill={`url(#${crownId})`} opacity="0.95" />
        <polygon points="12,8 15,16 5,16" fill="#bae6fd" opacity="0.88" />
        <polygon points="28,8 35,16 25,16" fill="#7dd3fc" opacity="0.82" />

        {/* Pavilion crystalline facets */}
        <polygon points="15,16 25,16 20,34" fill={`url(#${sheenId})`} />
        <polygon points="5,16 15,16 20,34" fill="#38bdf8" opacity="0.82" />
        <polygon points="25,16 35,16 20,34" fill="#1d4ed8" opacity="0.78" />

        {/* Crisp white light refraction edges */}
        <path
          d="M5 16H35M12 8L15 16L20 34L25 16L28 8"
          stroke="#f0f9ff"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />

        {/* Specular sparkle star A (upper left) */}
        <g className="diamond-glint-a">
          <path
            d="M8.5 5.5L9.4 8.1L12 9L9.4 9.9L8.5 12.5L7.6 9.9L5 9L7.6 8.1L8.5 5.5Z"
            fill="#ffffff"
          />
        </g>

        {/* Specular sparkle star B (right facet) */}
        <g className="diamond-glint-b">
          <path
            d="M32.5 4.5L33.2 6.6L35.3 7.3L33.2 8L32.5 10.1L31.8 8L29.7 7.3L31.8 6.6L32.5 4.5Z"
            fill="#e0f2fe"
          />
        </g>
      </svg>
    </span>
  );
}
