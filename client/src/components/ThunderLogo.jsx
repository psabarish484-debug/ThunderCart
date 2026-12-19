import { useId } from 'react';

const BOLT = 'M55 6 L18 58 L43 58 L32 94 L82 38 L54 38 Z';

export default function ThunderLogo({ size = 28, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const main = `bolt-main-${uid}`;
  const side = `bolt-side-${uid}`;
  const shine = `bolt-shine-${uid}`;
  const glow = `bolt-glow-${uid}`;
  const halo = `bolt-halo-${uid}`;
  const clip = `bolt-clip-${uid}`;
  const shadow = `bolt-shadow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="ThunderCart logo"
    >
      <defs>
        <radialGradient id={halo}>
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={main} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="45%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id={side} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3730a3" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={glow} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a5b4fc" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <clipPath id={clip}>
          <path d={BOLT} />
        </clipPath>
        <filter id={shadow} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#4f46e5" floodOpacity="0.55" />
        </filter>
      </defs>

      <circle cx="50" cy="50" r="48" fill={`url(#${halo})`} />

      <g filter={`url(#${shadow})`}>
        {/* extruded 3D side */}
        <path d={BOLT} transform="translate(5 4)" fill={`url(#${side})`} />
        {/* front face */}
        <path d={BOLT} fill={`url(#${main})`} />
        {/* glossy highlight */}
        <g clipPath={`url(#${clip})`}>
          <rect x="0" y="0" width="62" height="100" fill={`url(#${shine})`} />
        </g>
        {/* sparkles */}
        <circle cx="85" cy="15" r="3" fill={`url(#${glow})`} />
        <circle cx="12" cy="79" r="2" fill={`url(#${glow})`} opacity="0.85" />
      </g>
    </svg>
  );
}
