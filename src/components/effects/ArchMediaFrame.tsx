interface ArchMediaFrameProps {
  label: string;
  accent?: string;
  secondary?: string;
  dark?: boolean;
  arch?: boolean;
  className?: string;
  caption?: string;
}

/**
 * Unified Dark Obsidian architectural glass media canvas (no stock/fake photos).
 * Deep #0B0E18 interior with soft 3-color ambient wash and razor-thin inner rim.
 */
export function ArchMediaFrame({
  label,
  accent = '#3B3B85',
  secondary = '#236535',
  className = '',
  caption,
}: ArchMediaFrameProps) {
  return (
    <div
      className={`relative overflow-hidden select-none rounded-2xl bg-[#0B0E18] border border-white/12 ${className}`}
    >
      {/* Rich layered 3-color atmospheric wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 85% 75% at 18% 14%, ${accent}78 0%, transparent 62%), radial-gradient(ellipse 75% 65% at 88% 84%, ${secondary}68 0%, transparent 62%), radial-gradient(ellipse 55% 50% at 52% 48%, rgba(225,33,28,0.22) 0%, transparent 68%), linear-gradient(155deg, #070911 0%, #101528 100%)`,
        }}
      />

      {/* Soft diagonal specular wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,255,255,0.10) 0%, transparent 38%, rgba(255,255,255,0.03) 62%, transparent 100%)',
        }}
      />

      {/* Subtle hairline inner architectural frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-xl border border-white/12"
      />

      {/* Crisp aspect-ratio label */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-2 p-5 text-center">
        <span className="rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-1 text-[11px] font-semibold text-white/90 tabular-nums backdrop-blur-md">
          {label}
        </span>
        {caption && (
          <span className="max-w-[26ch] text-xs text-slate-300/80">
            {caption}
          </span>
        )}
      </div>
    </div>
  );
}
