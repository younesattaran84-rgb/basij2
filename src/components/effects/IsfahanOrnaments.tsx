import { useId } from 'react';

/**
 * Razor-thin inline SVG pointed Isfahani Arch (Ghab) double-line frame.
 * Used on Hero spotlight, Deputy showcase, and Forms Portal headers.
 */
export function IsfahaniArchFrame({
  className = '',
  strokePrimary = 'rgba(32, 178, 191, 0.5)',
  strokeSecondary = 'rgba(184, 151, 90, 0.42)',
}: {
  className?: string;
  strokePrimary?: string;
  strokeSecondary?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 520"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Outer architectural arch hugging dome cards cleanly */}
      <path
        d="M10 506 V210 C10 100 100 16 210 16 C320 16 410 100 410 210 V506 Q410 512 400 512 H20 Q10 512 10 506 Z"
        stroke={strokePrimary}
        strokeWidth="1.15"
      />
      {/* Inner recessed Isfahani pointed hairline arch */}
      <path
        d="M24 494 V214 C24 122 122 68 210 30 C298 68 396 122 396 214 V494 Z"
        stroke={strokeSecondary}
        strokeWidth="0.9"
        strokeDasharray="6 6"
        opacity="0.78"
      />
      {/* Crown apex diamond finial */}
      <path
        d="M210 6 L216 14 L210 22 L204 14 Z"
        stroke={strokeSecondary}
        strokeWidth="1"
        fill="none"
      />
      {/* Subtle base corner finials */}
      <path d="M10 490 H28 M10 490 V472" stroke={strokeSecondary} strokeWidth="1" opacity="0.65" />
      <path d="M410 490 H392 M410 490 V472" stroke={strokeSecondary} strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

/**
 * Circular Eslimi Shamsa SVG watermark.
 * Lightweight procedural 12-petal geometric rosette with continuous ambient spin.
 */
export function EslimiShamsa({
  className = '',
  strokeColor = '#3B3B85',
  accentColor = '#B8975A',
  spin = true,
}: {
  className?: string;
  strokeColor?: string;
  accentColor?: string;
  spin?: boolean;
}) {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerPetals = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      className={`pointer-events-none select-none ${spin ? 'shamsa-spin' : ''} ${className}`}
    >
      {/* Concentric hairline rings */}
      <circle cx="200" cy="200" r="192" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="3 5" />
      <circle cx="200" cy="200" r="176" stroke={accentColor} strokeWidth="1" />
      <circle cx="200" cy="200" r="138" stroke={strokeColor} strokeWidth="0.8" />
      <circle cx="200" cy="200" r="88" stroke={accentColor} strokeWidth="0.9" />
      <circle cx="200" cy="200" r="42" stroke={strokeColor} strokeWidth="0.8" />

      {/* 12 primary pointed Eslimi medallions */}
      {petals.map((deg) => (
        <g key={`p-${deg}`} transform={`rotate(${deg} 200 200)`}>
          <path
            d="M200 24 C220 56 226 84 200 114 C174 84 180 56 200 24 Z"
            stroke={strokeColor}
            strokeWidth="0.9"
          />
          <path
            d="M200 46 C210 66 212 80 200 98 C188 80 190 66 200 46 Z"
            stroke={accentColor}
            strokeWidth="0.7"
          />
          <path
            d="M200 112 L214 146 L200 158 L186 146 Z"
            stroke={accentColor}
            strokeWidth="0.7"
          />
          <circle cx="200" cy="18" r="2.2" fill={accentColor} />
        </g>
      ))}

      {/* 24 subtle geometric star rays */}
      {innerPetals.map((deg) => (
        <g key={`i-${deg}`} transform={`rotate(${deg} 200 200)`}>
          <line x1="200" y1="158" x2="200" y2="176" stroke={strokeColor} strokeWidth="0.6" opacity="0.6" />
          <path d="M200 112 L206 130" stroke={strokeColor} strokeWidth="0.5" opacity="0.45" />
        </g>
      ))}

      {/* 12-point central star */}
      <polygon
        points={Array.from({ length: 24 }, (_, i) => {
          const angle = (i * Math.PI) / 12 - Math.PI / 2;
          const r = i % 2 === 0 ? 36 : 19;
          return `${(200 + Math.cos(angle) * r).toFixed(1)},${(200 + Math.sin(angle) * r).toFixed(1)}`;
        }).join(' ')}
        stroke={accentColor}
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Repeatable Gold/Dark Eslimi tile pattern softly masked along dark section edges.
 */
export function EslimiPatternLayer({
  className = '',
  strokeColor = '#B8975A',
  opacity = 0.08,
}: {
  className?: string;
  strokeColor?: string;
  opacity?: number;
}) {
  const patternId = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none w-full h-full ${className}`}
      style={{ opacity }}
    >
      <defs>
        <pattern id={patternId} width="120" height="120" patternUnits="userSpaceOnUse">
          <path
            d="M60 8 L78 42 L112 60 L78 78 L60 112 L42 78 L8 60 L42 42 Z"
            fill="none"
            stroke={strokeColor}
            strokeWidth="0.9"
          />
          <circle cx="60" cy="60" r="18" fill="none" stroke={strokeColor} strokeWidth="0.8" />
          <path
            d="M0 0 C22 10 10 22 0 40 M120 0 C98 10 110 22 120 40 M0 120 C22 110 10 98 0 80 M120 120 C98 110 110 98 120 80"
            fill="none"
            stroke={strokeColor}
            strokeWidth="0.7"
          />
          <path
            d="M60 28 C70 42 78 50 92 60 C78 70 70 78 60 92 C50 78 42 70 28 60 C42 50 50 42 60 28 Z"
            fill="none"
            stroke={strokeColor}
            strokeWidth="0.6"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Radiating kinetic perspective lines tinted in the 3 logo brand colors.
 */
export function KineticPerspectiveLines({
  className = '',
  mode = 'light',
}: {
  className?: string;
  mode?: 'light' | 'dark';
}) {
  const rays = Array.from({ length: 18 }, (_, i) => i);
  const colors = ['#3B3B85', '#236535', '#E1211C'];
  const baseOpacity = mode === 'dark' ? 0.22 : 0.12;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none w-full h-full ${className}`}
    >
      {rays.map((i) => {
        const xEnd = -200 + i * 95;
        const color = colors[i % 3];
        return (
          <line
            key={i}
            x1="120"
            y1="0"
            x2={xEnd}
            y2="600"
            stroke={color}
            strokeWidth="0.85"
            opacity={baseOpacity * (i % 2 === 0 ? 1 : 0.55)}
          />
        );
      })}
      <path
        d="M0 140 Q 480 280 1200 110"
        stroke="#20B2BF"
        strokeWidth="0.8"
        opacity={mode === 'dark' ? 0.24 : 0.14}
      />
      <path
        d="M0 440 Q 600 220 1200 480"
        stroke="#B8975A"
        strokeWidth="0.7"
        opacity={mode === 'dark' ? 0.2 : 0.12}
      />
    </svg>
  );
}

/**
 * Tiny corner Eslimi filigree mark for architectural media frames.
 */
export function CornerFiligree({
  className = '',
  color = 'rgba(184, 151, 90, 0.55)',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path d="M2 2 H28 M2 2 V28" stroke={color} strokeWidth="1" />
      <path d="M2 14 C10 14 14 10 14 2" stroke={color} strokeWidth="0.8" />
      <circle cx="9" cy="9" r="1.4" fill={color} />
    </svg>
  );
}
