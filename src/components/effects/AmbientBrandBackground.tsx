interface AmbientBrandBackgroundProps {
  variant?: 'obsidian' | 'subtle';
  className?: string;
}

/**
 * Lightweight whisper-subtle section atmospheric glow layered seamlessly over
 * the persistent root LivingLogoCanvas (no heavy duplicate blurs or opaque fills).
 */
export function AmbientBrandBackground({
  className = '',
}: AmbientBrandBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 80% 18%, rgba(59,59,133,0.14) 0%, transparent 70%), radial-gradient(ellipse 64% 54% at 18% 82%, rgba(35,101,53,0.12) 0%, transparent 70%), radial-gradient(ellipse 52% 46% at 50% 50%, rgba(225,33,28,0.06) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
