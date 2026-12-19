import { motion } from 'framer-motion';
import { useId } from 'react';

/**
 * Clean, razor-thin single pointed Persian Arch silhouette (ogee curve).
 */
export const MINIMAL_ARCH_D =
  'M 12 496 V 208 C 12 118, 92 64, 200 10 C 308 64, 388 118, 388 208 V 496 Q 388 498 386 498 H 14 Q 12 498 12 496 Z';

/**
 * Matching normalized objectBoundingBox clip-path for clean pointed Persian arch media cards.
 */
export const MINIMAL_ARCH_CLIP_D =
  'M 0.03 1 V 0.416 C 0.03 0.236, 0.23 0.128, 0.5 0.02 C 0.77 0.128, 0.97 0.236, 0.97 0.416 V 1 Z';

export function MinimalArchClipDefs({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={MINIMAL_ARCH_CLIP_D} />
        </clipPath>
      </defs>
    </svg>
  );
}

/**
 * Attachment 2 reference ("پترن خطوط دایره ای 1"):
 * Crisp, evenly spaced concentric circular hairline rings fading smoothly outward
 * with a soft radial mask. Used strictly in curated focal spots (Opening Logo,
 * Hero featured spotlight, Deputies preview card, Forms Portal header).
 */
export function ConcentricRingsSVG({
  className = '',
  rings = 14,
  stroke = 'rgba(255,255,255,0.055)',
  breathe = false,
}: {
  className?: string;
  rings?: number;
  stroke?: string;
  breathe?: boolean;
}) {
  const step = 280 / rings;
  const radii = Array.from({ length: rings }, (_, i) => (i + 1) * step);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        maskImage:
          'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 46%, transparent 74%)',
        WebkitMaskImage:
          'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 46%, transparent 74%)',
      }}
    >
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className={`h-full w-full ${breathe ? 'concentric-breathe' : ''}`}
      >
        {radii.map((r) => (
          <circle
            key={r}
            cx="300"
            cy="300"
            r={r}
            stroke={stroke}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}

/**
 * Single razor-thin pointed Persian Arch outline with crisp 1px gradient stroke.
 */
export function MinimalPointedArchSVG({
  className = '',
  strokeStart = '#7C82F8',
  strokeMid = '#34D399',
  strokeEnd = '#F87171',
  solidColor,
  animateDraw = false,
  strokeWidth = 1.4,
}: {
  className?: string;
  strokeStart?: string;
  strokeMid?: string;
  strokeEnd?: string;
  solidColor?: string;
  animateDraw?: boolean;
  strokeWidth?: number;
}) {
  const gradId = useId();
  const sStart = solidColor ?? strokeStart;
  const sMid = solidColor ?? strokeMid;
  const sEnd = solidColor ?? strokeEnd;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 500"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={sStart} />
          <stop offset="52%" stopColor={sMid} />
          <stop offset="100%" stopColor={sEnd} />
        </linearGradient>
      </defs>
      {animateDraw ? (
        <motion.path
          d={MINIMAL_ARCH_D}
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 0.92 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : (
        <path
          d={MINIMAL_ARCH_D}
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

/**
 * Minimal concentric orbital accent ring replacing older busy Eslimi patterns.
 */
export function MinimalShamsaOutlineSVG({
  className = '',
  strokeColor = 'rgba(255,255,255,0.055)',
  opacity = 1,
}: {
  className?: string;
  strokeColor?: string;
  color?: string;
  opacity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute select-none ${className}`}
      style={{ opacity }}
    >
      <ConcentricRingsSVG
        stroke={strokeColor}
        rings={12}
        className="h-full w-full"
      />
    </div>
  );
}

/**
 * Subtle sculptural floating 3D orbital rings accent for focal obsidian cards.
 */
export function FloatingPrismOrbital({
  className = '',
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: 900 }}
    >
      <div className="prism-orbit-3d relative flex h-full w-full items-center justify-center">
        <div
          className="absolute inset-0 rounded-full border"
          style={{
            borderColor: 'rgba(124,130,248,0.22)',
            transform: 'rotateX(68deg) rotateY(14deg)',
          }}
        />
        <div
          className="absolute inset-4 rounded-full border"
          style={{
            borderColor: 'rgba(52,211,153,0.22)',
            transform: 'rotateX(-54deg) rotateY(32deg)',
          }}
        />
        <div
          className="absolute inset-9 rounded-full border"
          style={{
            borderColor: 'rgba(248,113,113,0.20)',
            transform: 'rotateY(64deg) rotateX(18deg)',
          }}
        />
        <div
          className="h-4 w-4 rotate-45 rounded-[3px] border border-white/30 bg-white/[0.06] backdrop-blur-md"
          style={{ boxShadow: '0 0 22px rgba(124,130,248,0.25)' }}
        />
      </div>
    </div>
  );
}
