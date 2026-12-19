import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label';

/**
 * Ultra-clean desktop-only Pen Nib cursor + single delayed 100% hollow trailing ring.
 * - Strict zero-blur, zero-fill, zero-spin, zero-obstruction design.
 * - Pen nib tip sits exactly at top-left (0, 0) hotspot so the body angles away down-right.
 * - Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function PenCursor() {
  const [enabled, setEnabled] = useState(false);
  const nibRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    const desktopWidth = window.matchMedia('(min-width: 1024px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setEnabled(
        finePointer.matches &&
          !coarsePointer.matches &&
          desktopWidth.matches &&
          !reducedMotion.matches,
      );
    };
    sync();

    finePointer.addEventListener('change', sync);
    coarsePointer.addEventListener('change', sync);
    desktopWidth.addEventListener('change', sync);
    reducedMotion.addEventListener('change', sync);
    return () => {
      finePointer.removeEventListener('change', sync);
      coarsePointer.removeEventListener('change', sync);
      desktopWidth.removeEventListener('change', sync);
      reducedMotion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('pen-cursor-active');
      return;
    }

    document.documentElement.classList.add('pen-cursor-active');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovering = false;
    let rafId = 0;

    const setVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? '1' : '0';
      if (nibRef.current) nibRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
    };

    const setHoverState = (next: boolean) => {
      if (hovering === next) return;
      hovering = next;
      const inner = ringInnerRef.current;
      if (!inner) return;
      inner.style.transform = next ? 'scale(1.35)' : 'scale(1)';
      inner.style.borderColor = next
        ? 'rgba(124, 130, 248, 0.8)'
        : 'rgba(255, 255, 255, 0.45)';
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        setVisibility(true);
      }

      if (nibRef.current) {
        nibRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      const target = e.target as Element | null;
      setHoverState(Boolean(target && target.closest(INTERACTIVE_SELECTOR)));
    };

    const onMouseLeave = () => {
      setVisibility(false);
    };

    const onMouseEnter = () => {
      if (targetX >= 0 && targetY >= 0) {
        setVisibility(true);
      }
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.15;
      ringY += (targetY - ringY) * 0.15;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('pen-cursor-active');
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Delayed 100% hollow trailing ring (ZERO backdrop-filter, ZERO background fill) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 32,
          height: 32,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform, opacity',
          transition: 'opacity 180ms ease',
        }}
      >
        <div
          ref={ringInnerRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '9999px',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.45)',
            transform: 'scale(1)',
            transition:
              'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
          }}
        />
      </div>

      {/* Zero-lag minimalist Pen Nib SVG anchored strictly at pinpoint tip (0, 0) */}
      <div
        ref={nibRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 18,
          height: 18,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform, opacity',
          transition: 'opacity 120ms ease',
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <path
            d="M0.5 0.5 L12.2 4.8 L17.6 10.2 L10.2 17.6 L4.8 12.2 Z"
            fill="rgba(11, 14, 24, 0.72)"
            stroke="#FFFFFF"
            strokeWidth="1.45"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line
            x1="0.8"
            y1="0.8"
            x2="8.8"
            y2="8.8"
            stroke="#FFFFFF"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="9.6" cy="9.6" r="1.1" fill="#FFFFFF" />
        </svg>
      </div>
    </>
  );
}

export default PenCursor;
