import React from 'react';

interface LivingLogoCanvasProps {
  className?: string;
}

/**
 * Single persistent root-level Dark Obsidian atmospheric canvas (#070911).
 * Never unmounts on route changes — eliminates white flashes and lighting flickers completely.
 * Layers:
 * 1. Deep obsidian solid base (#070911)
 * 2. Smooth calibrated 3-color Student Basij aurora orbs (Indigo, Emerald, Crimson)
 *    using GPU-only translate3d drift (28s/34s/38s) with zero opacity/filter flicker.
 * 3. Whisper-subtle architectural square micro-grid masked smoothly via radial vignette.
 * 4. Soft organic film grain.
 */
export const LivingLogoCanvas: React.FC<LivingLogoCanvasProps> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#070911] ${className}`}
    >
      {/* Attached square geometric pattern PNG masked softly with radial vignette */}
      <div
        className="obsidian-square-pattern absolute inset-0"
        style={{
          maskImage:
            'radial-gradient(ellipse 92% 84% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 60%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 84% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 60%, transparent 100%)',
        }}
      />

      {/* Orb 1 — Indigo Blue (#3B3B85, calibrated ~0.34) */}
      <div
        className="aurora-orb-1 absolute -top-[18%] -right-[14%] h-[68vw] w-[68vw] max-h-[960px] max-w-[960px] min-h-[420px] min-w-[420px] rounded-full"
        style={{
          opacity: 0.34,
          filter: 'blur(120px)',
          background:
            'radial-gradient(circle at 46% 46%, #3B3B85 0%, rgba(59,59,133,0.42) 42%, transparent 72%)',
        }}
      />

      {/* Orb 2 — Deep Emerald Green (#236535, calibrated ~0.32) */}
      <div
        className="aurora-orb-2 absolute top-[20%] -left-[18%] h-[64vw] w-[64vw] max-h-[900px] max-w-[900px] min-h-[400px] min-w-[400px] rounded-full"
        style={{
          opacity: 0.32,
          filter: 'blur(120px)',
          background:
            'radial-gradient(circle at 52% 48%, #236535 0%, rgba(35,101,53,0.4) 42%, transparent 72%)',
        }}
      />

      {/* Orb 3 — Revolutionary Crimson Red (#E1211C, calibrated ~0.23) */}
      <div
        className="aurora-orb-3 absolute -bottom-[20%] right-[14%] h-[56vw] w-[56vw] max-h-[800px] max-w-[800px] min-h-[360px] min-w-[360px] rounded-full"
        style={{
          opacity: 0.23,
          filter: 'blur(120px)',
          background:
            'radial-gradient(circle at 50% 50%, #E1211C 0%, rgba(225,33,28,0.34) 40%, transparent 72%)',
        }}
      />

      {/* Soft depth edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 82% at 50% 45%, transparent 32%, rgba(4,6,12,0.58) 100%)',
        }}
      />

      {/* Subtle organic film grain */}
      <div className="film-grain-overlay absolute inset-0 opacity-[0.032]" />
    </div>
  );
};

export default LivingLogoCanvas;
