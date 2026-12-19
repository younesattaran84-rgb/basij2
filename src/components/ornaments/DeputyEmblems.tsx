import {
  BookOpenText,
  GraduationCap,
  HeartHandshake,
  Layers,
  Radio,
  Scale,
} from 'lucide-react';
import type { Deputy } from '../../types/app';

interface DeputyEmblemProps {
  iconKey: Deputy['iconKey'];
  className?: string;
}

/**
 * Official, authoritative 1.5px-stroke minimalist icons for all 6 deputies.
 * Clean Lucide icons — zero cartoonish doodles.
 */
export function DeputyEmblem({ iconKey, className = 'h-5 w-5' }: DeputyEmblemProps) {
  switch (iconKey) {
    case 'radio':
      return <Radio className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'feather':
      return <BookOpenText className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'microscope':
      return <GraduationCap className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'compass':
      return <Layers className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'scale':
      return <Scale className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'heart-handshake':
      return <HeartHandshake className={className} strokeWidth={1.5} aria-hidden="true" />;
  }
}

/**
 * Minimalist, noble architectural Tulip (گل لاله) inline SVG emblem for «کنگره شهدا» and «فدایی».
 * Crisp 1.5px stroke, symmetrical geometric petals — dignified and respectful.
 */
export function TulipEmblem({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Center upright noble petal */}
      <path d="M12 2.75C10 5.3 9.25 7.9 9.25 10.6C9.25 13.05 10.45 14.95 12 15.6C13.55 14.95 14.75 13.05 14.75 10.6C14.75 7.9 14 5.3 12 2.75Z" />
      {/* Right sweeping architectural petal */}
      <path d="M12 15.6C15.5 15.3 18.2 12.6 18.2 8.2C18.2 6.8 17.7 5.5 16.9 4.5C15.4 5.3 14.3 6.8 13.9 8.7" />
      {/* Left sweeping architectural petal */}
      <path d="M12 15.6C8.5 15.3 5.8 12.6 5.8 8.2C5.8 6.8 6.3 5.5 7.1 4.5C8.6 5.3 9.7 6.8 10.1 8.7" />
      {/* Slender stem & twin balanced leaves */}
      <path d="M12 15.6V21.25" />
      <path d="M12 20.5C9.8 20.1 8.3 18.9 7.6 17.2" />
      <path d="M12 20.5C14.2 20.1 15.7 18.9 16.4 17.2" />
    </svg>
  );
}
