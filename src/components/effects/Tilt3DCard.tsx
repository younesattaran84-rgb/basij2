import { useMotionValue, useSpring, useTransform, motion } from 'framer-motion';
import { type ReactNode, useEffect, useRef, useState } from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  sheen?: boolean;
  borderBeam?: boolean;
  glareOpacity?: number;
  onClick?: () => void;
}

/**
 * Interactive 3D perspective micro-tilt card (±5deg) with dark-glass radial spotlight
 * sheen and rotating conic-gradient luminous Border Beam on hover.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 5,
  sheen = true,
  borderBeam = false,
  glareOpacity = 0.14,
  onClick,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [enableTilt, setEnableTilt] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springCfg = { stiffness: 200, damping: 24, mass: 0.5 };
  const smoothX = useSpring(mouseX, springCfg);
  const smoothY = useSpring(mouseY, springCfg);

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const sheenBg = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) =>
      `radial-gradient(420px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255,255,255,${glareOpacity}), rgba(124,130,248,0.08) 34%, transparent 64%)`,
  );

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnableTilt(canHover && !reduced);
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: 1200 }} className="relative h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        style={
          enableTilt
            ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
            : undefined
        }
        className={`relative h-full transition-shadow duration-300 ${
          borderBeam ? 'border-beam-card' : ''
        } ${className}`}
      >
        {children}
        {sheen && enableTilt && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBg }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </motion.div>
    </div>
  );
}
