import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { toPersianDigits } from '../../utils/persian';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  mode?: 'curtain' | 'lift' | 'fade';
}

const IBEX_EASE = [0.22, 1, 0.36, 1] as const;

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  mode = 'lift',
}: ScrollRevealProps) {
  if (mode === 'curtain') {
    return (
      <motion.div
        initial={{ opacity: 0, clipPath: 'inset(0 0 18% 0)', y: 36, scale: 0.96 }}
        whileInView={{ opacity: 1, clipPath: 'inset(0 0 0% 0)', y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.72, delay, ease: IBEX_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (mode === 'fade') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, delay, ease: IBEX_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.68, delay, ease: IBEX_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * RTL-Safe Kinetic Section Heading (Unified Dark Obsidian):
 * Scroll-triggered clip-path mask reveal + self-drawing RTL 3-color divider line (`scaleX: 0 -> 1`).
 * NEVER splits Persian characters.
 */
export function KineticHeading({
  children,
  className = '',
  underlineWidth = 152,
  center = false,
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
  underlineWidth?: number;
  center?: boolean;
}) {
  return (
    <div className={`block w-full overflow-hidden ${center ? 'flex flex-col items-center' : ''}`}>
      <motion.h2
        initial={{ opacity: 0, y: 36, clipPath: 'inset(0 0 28% 0)' }}
        whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
        viewport={{ once: true, amount: 0.22 }}
        transition={{ duration: 0.78, ease: IBEX_EASE }}
        className={`text-white ${className}`}
      >
        {children}
      </motion.h2>
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0.4 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.9, delay: 0.14, ease: IBEX_EASE }}
        style={{ width: underlineWidth, transformOrigin: center ? 'center center' : 'right center' }}
        className="mt-3 h-[2.5px] max-w-full rounded-full bg-[linear-gradient(270deg,#7C82F8_0%,#34D399_50%,#F87171_100%)]"
      />
    </div>
  );
}

/**
 * RTL-Safe Rotating Whole-Phrase 3D Vertical Flip Slot.
 * Fixed h-7 / leading-7 baseline so eyebrow rows stay perfectly aligned.
 */
export function RotatingPhraseSlot({
  phrases,
  intervalMs = 3000,
  className = '',
}: {
  phrases: string[];
  intervalMs?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || phrases.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [phrases, intervalMs]);

  return (
    <span
      className={`relative inline-flex items-center h-7 overflow-hidden align-middle ${className}`}
      style={{ perspective: 600 }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={phrases[index]}
          initial={{ opacity: 0, y: 14, rotateX: -40 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, y: -14, rotateX: 40 }}
          transition={{ duration: 0.42, ease: IBEX_EASE }}
          className="inline-block leading-7 whitespace-nowrap"
          style={{ transformOrigin: 'center center' }}
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Animated Persian Number Counter.
 */
export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  durationMs = 1100,
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [triggered, setTriggered] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) {
      setTriggered(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTriggered(true);
    }
  }, [inView]);

  useEffect(() => {
    if (!triggered) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(value);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [triggered, value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {toPersianDigits(display)}
      {suffix}
    </span>
  );
}

/**
 * Magnetic Gloss Button.
 */
export function MagneticButton({
  children,
  onClick,
  type = 'button',
  className = '',
  strength = 0.2,
  disabled = false,
  'aria-label': ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  strength?: number;
  disabled?: boolean;
  'aria-label'?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x, y }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`kinetic-sheen-btn ${className}`}
    >
      {children}
    </motion.button>
  );
}
