import { useState } from 'react';
import { BRAND_ASSETS, SOCIAL_LINKS } from '../../data/mockData';
import type { Deputy } from '../../types/app';
import { DeputyEmblem } from '../ornaments/DeputyEmblems';

/**
 * Official Basij logo with graceful inline SVG emblem fallback
 * in exact brand palette (#3B3B85, #236535, #E1211C) so it never renders broken.
 */
export function BrandLogo({
  alt = 'لوگوی رسمی بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان',
  className = 'h-9 w-auto object-contain',
}: {
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 48 40"
        fill="none"
        className={className}
      >
        <path d="M24 2 L44 36 H4 Z" fill="#3B3B85" fillOpacity="0.12" stroke="#3B3B85" strokeWidth="2.2" />
        <path d="M24 9 L37 32 H11 Z" fill="#236535" fillOpacity="0.2" stroke="#236535" strokeWidth="1.8" />
        <circle cx="24" cy="23" r="5" fill="#E1211C" />
      </svg>
    );
  }

  return (
    <img
      src={BRAND_ASSETS.basijLogo}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function DeputyIcon({
  iconKey,
  className = 'h-6 w-6',
}: {
  iconKey: Deputy['iconKey'];
  className?: string;
}) {
  return <DeputyEmblem iconKey={iconKey} className={className} />;
}

export function InstagramGlyph({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SafeSocialIcon({
  id,
  src,
  isDark,
}: {
  id: 'eitaa' | 'bale';
  src: string;
  isDark: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[4px] text-[9px] font-black ${
          id === 'eitaa' ? 'bg-[#E97D0C] text-white' : 'bg-[#01D18D] text-[#090A0F]'
        }`}
      >
        {id === 'eitaa' ? 'ا' : 'ب'}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
      className={`h-4 w-4 object-contain ${id === 'eitaa' ? 'rounded-[3px]' : ''} transition-all duration-200 ${
        isDark
          ? 'grayscale contrast-110 brightness-110 opacity-85 group-hover:grayscale-0 group-hover:contrast-100 group-hover:brightness-100 group-hover:opacity-100'
          : 'grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100'
      }`}
    />
  );
}

export function SocialIconLinks({
  variant = 'light',
  showLabels = false,
  className = '',
}: {
  variant?: 'light' | 'dark';
  showLabels?: boolean;
  className?: string;
}) {
  const isDark = variant === 'dark';

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {SOCIAL_LINKS.map((link) => (
        <a
          key={link.id}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.ariaLabel}
          title={`${link.label} (${link.handle})`}
          className={`group inline-flex items-center gap-2 rounded-lg transition-all duration-200 ${
            showLabels ? 'px-3 py-2 text-xs font-medium' : 'h-9 w-9 justify-center'
          } ${
            isDark
              ? 'border border-white/12 bg-white/[0.06] text-white/80 hover:border-white/30 hover:bg-white/[0.12] hover:text-white'
              : 'border border-white/40 bg-white/30 text-[#3B4156] backdrop-blur-md hover:border-white/80 hover:bg-white/65 hover:text-[#0F121B]'
          }`}
        >
          {link.id === 'eitaa' && (
            <SafeSocialIcon id="eitaa" src={BRAND_ASSETS.eitaaLogo} isDark={isDark} />
          )}
          {link.id === 'bale' && (
            <SafeSocialIcon id="bale" src={BRAND_ASSETS.baleLogo} isDark={isDark} />
          )}
          {link.id === 'instagram' && (
            <InstagramGlyph className="h-4 w-4 transition-colors duration-200 group-hover:text-[#E1211C]" />
          )}
          {showLabels && <span>{link.label}</span>}
        </a>
      ))}
    </div>
  );
}
