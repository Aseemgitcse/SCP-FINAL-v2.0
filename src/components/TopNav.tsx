import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  Globe,
  Megaphone,
  Pause,
  Play,
  PlusCircle,
} from 'lucide-react';
import { PORTAL_STRINGS, PortalLanguage } from '../lib/i18n';

export type AppRoute =
  | { page: 'explore' }
  | { page: 'shop'; id: string }
  | { page: 'vendor-dashboard'; tab?: string }
  | { page: 'vendor-analytics' }
  | { page: 'admin-verification' };

interface TopNavProps {
  route: AppRoute;
  onNavigate: (path: string) => void;
  onOpenOnboarding: () => void;
  language: PortalLanguage;
  onChangeLanguage: (lang: PortalLanguage) => void;
  fontScale: 'sm' | 'md' | 'lg';
  onChangeFontScale: (scale: 'sm' | 'md' | 'lg') => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
}

const CIRCULARS = [
  {
    id: 'c1',
    text: 'Neighborhood Fair-Price & FSSAI/GSTIN Verification Drive 2026: Inspect verified shop credentials before ordering.',
    actionLabel: 'Open Verification Desk',
    path: '/admin/verification',
  },
  {
    id: 'c2',
    text: 'Zero-Fee Digital Onboarding open for Handloom Weavers, Madhubani Artisans, Home Bakers, and Kirana Stores.',
    actionLabel: 'Register Business',
    path: 'ONBOARDING',
  },
  {
    id: 'c3',
    text: 'Explore Ward-Level Market Analytics: Track WhatsApp enquiries, peak evening footfall hours, and locality reach.',
    actionLabel: 'View Analytics',
    path: '/vendor/analytics',
  },
];

export const TopNav: React.FC<TopNavProps> = ({
  route,
  onNavigate,
  onOpenOnboarding,
  language,
  onChangeLanguage,
  fontScale,
  onChangeFontScale,
  highContrast,
  onToggleHighContrast,
}) => {
  const t = PORTAL_STRINGS[language];
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setNoticeIdx((i) => (i + 1) % CIRCULARS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const navItems = [
    { label: t.navExplore, path: '/explore', active: route.page === 'explore' || route.page === 'shop' },
    { label: t.navVendor, path: '/vendor/dashboard', active: route.page === 'vendor-dashboard' },
    { label: t.navAnalytics, path: '/vendor/analytics', active: route.page === 'vendor-analytics' },
    { label: t.navVerification, path: '/admin/verification', active: route.page === 'admin-verification' },
  ];

  const currentCircular = CIRCULARS[noticeIdx];

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* 1. Vibrant Indigo-Purple GIGW Accessibility Utility Strip */}
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#311B6B] to-[#1E1B4B] text-slate-100 text-[11px]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#main-content"
              className="hidden sm:inline-block text-[#FCD34D] hover:underline whitespace-nowrap shrink-0 font-semibold"
            >
              {t.skipToContent}
            </a>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">|</span>
            <span className="truncate text-slate-200 font-medium">{t.govtStrip}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Text Size Resizer */}
            <div
              className="hidden sm:flex items-center gap-0.5 bg-white/10 rounded-md px-1 py-0.5"
              role="group"
              aria-label="Text size"
            >
              {(
                [
                  { id: 'sm', label: 'A-' },
                  { id: 'md', label: 'A' },
                  { id: 'lg', label: 'A+' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFontScale(opt.id)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    fontScale === opt.id
                      ? 'bg-[#F59E0B] text-[#1E1B4B]'
                      : 'text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* High Contrast Toggle */}
            <button
              type="button"
              onClick={onToggleHighContrast}
              aria-pressed={highContrast}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer transition-colors ${
                highContrast
                  ? 'bg-[#FCD34D] text-black'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <Contrast className="w-3 h-3" />
              <span className="hidden md:inline">{highContrast ? 'Standard View' : 'High Contrast'}</span>
            </button>

            {/* Language Selector */}
            <div className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-[#FCD34D] shrink-0" />
              <select
                aria-label="Select portal language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as PortalLanguage)}
                className="bg-transparent text-white font-semibold text-[11px] focus:outline-none cursor-pointer"
              >
                <option value="en" className="text-slate-900">English</option>
                <option value="hi" className="text-slate-900">हिन्दी</option>
                <option value="kn" className="text-slate-900">ಕನ್ನಡ</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Spectrum Accent Line & White Brand Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="h-1 w-full bg-gradient-to-r from-[#0F766E] via-[#6366F1] via-[#EC4899] to-[#F59E0B]" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <a
            href="/explore"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/explore');
            }}
            className="flex items-center gap-3 min-w-0 group focus-visible:outline-2 focus-visible:outline-[#6366F1] rounded"
          >
            <svg width="38" height="38" viewBox="0 0 40 40" className="shrink-0" aria-hidden="true">
              <circle cx="20" cy="20" r="18" fill="#1E1B4B" />
              <circle cx="20" cy="20" r="14" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
              <circle cx="20" cy="20" r="3" fill="#FFFFFF" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="20"
                  y1="20"
                  x2={20 + 11 * Math.cos((deg * Math.PI) / 180)}
                  y2={20 + 11 * Math.sin((deg * Math.PI) / 180)}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
            <div className="min-w-0">
              <div className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1E1B4B] leading-tight whitespace-nowrap">
                {t.portalTitle}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                {t.portalSubtitle}
              </div>
            </div>
          </a>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#EC4899] via-[#F43F5E] to-[#F59E0B] hover:from-[#DB2777] hover:to-[#D97706] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              {t.registerCta}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Indigo-Purple Nav Strip matching top utility bar with high-contrast links */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block bg-gradient-to-r from-[#1E1B4B] via-[#311B6B] to-[#1E1B4B] border-b border-indigo-950/60"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-11 bg-gradient-to-r from-[#1E1B4B] via-[#311B6B] to-[#1E1B4B] text-slate-100">
          <div className="flex items-center gap-2 h-full">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className={`relative h-full px-4 inline-flex items-center text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  item.active
                    ? 'text-[#FCD34D] bg-white/10'
                    : 'text-slate-100 hover:text-[#FCD34D] hover:bg-white/10'
                }`}
              >
                {item.label}
                {item.active && (
                  <span className="absolute bottom-0 inset-x-2 h-[3px] rounded-t-full bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#FCD34D]" />
                )}
              </a>
            ))}
          </div>
          <span className="text-[11px] font-mono text-slate-200 whitespace-nowrap">
            Helpline: <span className="text-[#FCD34D] font-semibold">1800-11-4500</span>
          </span>
        </div>
      </nav>

      {/* 4. Graded Warm Rose-to-Amber Public Circulars Bar */}
      <div className="bg-gradient-to-r from-[#FFF1F2] via-[#FFF7ED] to-[#FEF3C7] border-b border-rose-200/60 text-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-gradient-to-r from-[#F43F5E] to-[#FB7185] text-white text-[10px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0">
              <Megaphone className="w-3 h-3" />
              {t.whatsNew}
            </span>
            <p className="text-slate-800 font-medium truncate">{currentCircular.text}</p>
            <button
              type="button"
              onClick={() =>
                currentCircular.path === 'ONBOARDING'
                  ? onOpenOnboarding()
                  : onNavigate(currentCircular.path)
              }
              className="hidden sm:inline-block text-xs font-bold text-[#4F46E5] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentCircular.actionLabel} →
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label="Previous circular"
              onClick={() => setNoticeIdx((i) => (i - 1 + CIRCULARS.length) % CIRCULARS.length)}
              className="p-1 rounded hover:bg-rose-200/50 text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label={paused ? 'Resume circulars' : 'Pause circulars'}
              onClick={() => setPaused((p) => !p)}
              className="p-1 rounded hover:bg-rose-200/50 text-slate-700 cursor-pointer"
            >
              {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
            <button
              type="button"
              aria-label="Next circular"
              onClick={() => setNoticeIdx((i) => (i + 1) % CIRCULARS.length)}
              className="p-1 rounded hover:bg-rose-200/50 text-slate-700 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
