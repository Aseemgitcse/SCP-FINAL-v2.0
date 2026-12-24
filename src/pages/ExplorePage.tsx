import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
  Map as MapIcon,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';
import { api } from '../lib/api';
import { PORTAL_STRINGS, PortalLanguage } from '../lib/i18n';
import { BUSINESS_CATEGORIES, BusinessCategory, BusinessWithDetails } from '../types';
import { ShopImage } from '../components/ShopImage';
import { ShopMap } from '../components/ShopMap';

interface ExplorePageProps {
  onSelectShop: (id: string) => void;
  onNavigate: (path: string) => void;
  onOpenOnboarding: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
  refreshTrigger?: number;
  language: PortalLanguage;
  allBusinessesCount?: {
    verifiedCount: number;
    offersCount: number;
    productsCount: number;
    wardsCount: number;
  };
}

const LOCALITIES = ['All Localities', 'Indiranagar', 'Halasuru', 'Domlur', 'Koramangala'];

const HERO_BAZAAR_IMG = '/src/assets/images/hero_indian_bazaar_backdrop_1797685139150.jpg';

const CATEGORY_BUTTON_STYLES: Record<string, string> = {
  All: 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#1E1B4B]',
  'Grocery & Daily Needs': 'bg-gradient-to-r from-[#0F766E] to-[#10B981] text-white',
  'Tailors & Apparel': 'bg-gradient-to-r from-[#E11D48] to-[#F43F5E] text-white',
  'Street Food & Eateries': 'bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white',
  'Home Bakers': 'bg-gradient-to-r from-[#9333EA] to-[#C026D3] text-white',
  'Local Artisans': 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white',
  Services: 'bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-white',
};

const CULTURAL_SPOTLIGHTS: {
  title: string;
  subtitle: string;
  category: BusinessCategory;
  image: string;
  accent: string;
}[] = [
  {
    title: 'Handloom Silk & Apparel',
    subtitle: 'Kanchipuram weaves & bespoke tailoring',
    category: 'Tailors & Apparel',
    image: '/src/assets/images/culture_silk_sarees_1797685140064.jpg',
    accent: 'from-[#881337]/90 via-[#9D174D]/45 to-transparent',
  },
  {
    title: 'Folk Arts & Handicrafts',
    subtitle: 'Madhubani art, blue pottery & brass',
    category: 'Local Artisans',
    image: '/src/assets/images/culture_madhubani_handicrafts_1797685139881.jpg',
    accent: 'from-[#312E81]/90 via-[#4F46E5]/45 to-transparent',
  },
  {
    title: 'Chaat, Mithai & Tiffins',
    subtitle: 'Saffron jalebi, dosa & kulhad chai',
    category: 'Street Food & Eateries',
    image: '/src/assets/images/culture_chaat_sweets_1797685140262.jpg',
    accent: 'from-[#9A3412]/90 via-[#EA580C]/45 to-transparent',
  },
  {
    title: 'Heirloom Spices & Kirana',
    subtitle: 'Saffron, cold-pressed oils & copperware',
    category: 'Grocery & Daily Needs',
    image: '/src/assets/images/culture_spices_copperware_1797685140026.jpg',
    accent: 'from-[#0F766E]/90 via-[#059669]/45 to-transparent',
  },
];

export const ExplorePage: React.FC<ExplorePageProps> = ({
  onSelectShop,
  onNavigate,
  onOpenOnboarding,
  onNotify,
  refreshTrigger = 0,
  language,
  allBusinessesCount,
}) => {
  const t = PORTAL_STRINGS[language];
  const [businesses, setBusinesses] = useState<BusinessWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [locality, setLocality] = useState('All Localities');
  const [category, setCategory] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [activeOffersOnly, setActiveOffersOnly] = useState(false);

  const [hoveredShopId, setHoveredShopId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listBusinesses({
        search,
        category,
        locality,
        verifiedOnly,
        activeOffersOnly,
      });
      setBusinesses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load neighborhood shops.');
    } finally {
      setLoading(false);
    }
  }, [search, category, locality, verifiedOnly, activeOffersOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBusinesses();
    }, 140);
    return () => clearTimeout(timer);
  }, [fetchBusinesses, refreshTrigger]);

  const handleCall = (e: React.MouseEvent, biz: BusinessWithDetails) => {
    e.stopPropagation();
    api.logInteraction({
      business_id: biz.id,
      event_type: 'enquiry_call',
      item_label: 'Direct Phone Call',
      locality: locality !== 'All Localities' ? locality : biz.locality,
    });
    onNotify(`Call enquiry logged for ${biz.name} (${biz.contact_phone})`, 'success');
  };

  const handleWhatsApp = (e: React.MouseEvent, biz: BusinessWithDetails) => {
    e.stopPropagation();
    api.logInteraction({
      business_id: biz.id,
      event_type: 'enquiry_whatsapp',
      item_label: 'WhatsApp Enquiry',
      locality: locality !== 'All Localities' ? locality : biz.locality,
    });
    onNotify(`WhatsApp enquiry logged for ${biz.name} (+${biz.whatsapp_number})`, 'success');
  };

  const resetFilters = () => {
    setSearch('');
    setLocality('All Localities');
    setCategory('All');
    setVerifiedOnly(false);
    setActiveOffersOnly(false);
  };

  const verifiedMetric =
    allBusinessesCount?.verifiedCount ?? businesses.filter((b) => b.is_verified).length;
  const offersMetric =
    allBusinessesCount?.offersCount ??
    businesses.reduce((acc, b) => acc + b.offers.filter((o) => o.is_active).length, 0);
  const productsMetric =
    allBusinessesCount?.productsCount ??
    businesses.reduce((acc, b) => acc + b.products.length, 0);
  const wardsMetric = allBusinessesCount?.wardsCount ?? 4;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 md:pb-12 space-y-6">
      {/* Vibrant Indigo-Violet-Coral Graded Bazaar Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden grad-box-hero">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${HERO_BAZAAR_IMG}')` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1E1B4B]/92 via-[#6D28D9]/72 via-[#BE185D]/45 to-[#92400E]/30"
          aria-hidden="true"
        />

        <div className="relative z-10 p-5 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-bold tracking-wide text-[#FCD34D] uppercase">
                {t.heroTag}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {t.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-purple-50/95">
                {t.heroDesc}
              </p>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <div className="inline-flex p-1 bg-white/15 backdrop-blur-sm rounded-lg border border-white/25">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    mobileView === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView('map')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    mobileView === 'map' ? 'bg-white text-slate-900 shadow-sm' : 'text-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  Map
                </button>
              </div>
            </div>
          </div>

          {/* Frosted Glass Search & Filter Container */}
          <div className="bg-white/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/25 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <div className="md:col-span-3 relative">
                <MapPin className="w-4 h-4 text-[#E11D48] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Select neighborhood locality"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 bg-white border border-white/80 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                >
                  {LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search sarees, Madhubani art, jalebi, spices, or locality..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-white/80 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </div>

              <div className="md:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVerifiedOnly((v) => !v)}
                  className={`flex-1 h-11 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    verifiedOnly
                      ? 'bg-gradient-to-r from-[#059669] to-[#10B981] text-white shadow-sm'
                      : 'bg-white text-slate-800 hover:bg-emerald-50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" style={verifiedOnly ? { color: '#fff' } : undefined} />
                  Verified Only
                </button>

                <button
                  type="button"
                  onClick={() => setActiveOffersOnly((v) => !v)}
                  className={`flex-1 h-11 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeOffersOnly
                      ? 'bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white shadow-sm'
                      : 'bg-white text-slate-800 hover:bg-amber-50'
                  }`}
                >
                  <Tag className="w-4 h-4 text-[#EA580C] shrink-0" style={activeOffersOnly ? { color: '#fff' } : undefined} />
                  Active Offers
                </button>

                <button
                  type="button"
                  aria-label="Search neighborhood shops"
                  onClick={fetchBusinesses}
                  className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EF4444] hover:from-[#EA580C] hover:to-[#DC2626] text-white inline-flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Vibrant Color-Coded Category Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {(['All', ...BUSINESS_CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              const style = CATEGORY_BUTTON_STYLES[cat] || 'bg-indigo-600 text-white';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-xs ${style} ${
                    active ? 'ring-2 ring-white scale-[1.02]' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Graded Top-Border Civic Metrics Cards (Matching Attached Reference) */}
      <section aria-label="Portal highlights and services" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="grad-box-teal rounded-xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#10B981] to-[#14B8A6]" />
          <div className="p-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">{t.verifiedShopsLabel}</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {verifiedMetric}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Registered & Audited</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grad-box rounded-xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED]" />
          <div className="p-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">{t.listingsLabel}</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {productsMetric}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Transparent Pricing Verified</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grad-box-warm rounded-xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#F43F5E] to-[#D946EF]" />
          <div className="p-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">{t.activeOffersLabel}</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {offersMetric}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Local Discounts & Deals</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-[#E11D48] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grad-box-warm rounded-xl overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#F97316] to-[#F59E0B]" />
          <div className="p-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">{t.wardsLabel}</p>
              <p className="font-display text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                {wardsMetric}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Active Urban Zones</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Citizen & Merchant Quick-Access Portal Boxes */}
      <section aria-label="Quick services" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="grad-box-warm grad-box-interactive rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F43F5E] to-[#F59E0B] text-white flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#1E1B4B]">
                Vendor & Artisan Registration
              </p>
              <p className="text-xs text-slate-600">Onboard with GSTIN / FSSAI / Trade License</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/admin/verification')}
          className="grad-box-teal grad-box-interactive rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#1E1B4B]">
                Public Verification & Fair-Price Audit
              </p>
              <p className="text-xs text-slate-600">Inspect licenses, site visits & market rates</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/vendor/analytics')}
          className="grad-box grad-box-interactive rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#1E1B4B]">
                Neighborhood Market Analytics
              </p>
              <p className="text-xs text-slate-600">Ward traffic, peak hours & WhatsApp leads</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Indian Cultural Craft & Food Spotlights */}
      <section aria-label="Cultural neighborhood spotlights" className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
            Indian Cultural & Heritage Categories
          </h2>
          <span className="text-xs text-slate-500">Select a category card to filter directory</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CULTURAL_SPOTLIGHTS.map((item) => {
            const isSelected = category === item.category;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setCategory((prev) => (prev === item.category ? 'All' : item.category))}
                className={`group relative h-36 rounded-xl overflow-hidden text-left grad-box-warm grad-box-interactive cursor-pointer ${
                  isSelected ? 'ring-2 ring-[#7C3AED]' : ''
                }`}
              >
                <ShopImage
                  src={item.image}
                  alt={item.title}
                  label={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${item.accent}`} />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <p className="font-display text-sm font-bold leading-snug">{item.title}</p>
                  <p className="text-xs text-white/90 line-clamp-1">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split View: Business Cards Grid + Sticky Leaflet Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`lg:col-span-8 space-y-4 ${
            mobileView === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-700 grad-box-soft rounded-xl px-4 py-2.5">
            <span className="font-semibold text-[#1E1B4B] tabular-nums">
              Showing {businesses.length} registered neighborhood {businesses.length === 1 ? 'business' : 'businesses'}
            </span>
            {(search || category !== 'All' || locality !== 'All Localities' || verifiedOnly || activeOffersOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E11D48] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button
                type="button"
                onClick={fetchBusinesses}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded-md hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="grad-box rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-purple-100/50" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 w-1/2 bg-slate-200 rounded" />
                    <div className="h-5 w-3/4 bg-slate-200 rounded" />
                    <div className="h-4 w-2/3 bg-slate-200 rounded" />
                    <div className="h-9 w-full bg-slate-100 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : businesses.length === 0 ? (
            <div className="grad-box rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-slate-900">
                No neighborhood businesses match these filters
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Try clearing your locality or category filters to explore verified local stores nearby.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] rounded-lg transition-colors cursor-pointer"
              >
                Show all shops
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {businesses.map((biz) => {
                const activeOffer = biz.offers.find((o) => o.is_active);
                return (
                  <article
                    key={biz.id}
                    onMouseEnter={() => setHoveredShopId(biz.id)}
                    onMouseLeave={() => setHoveredShopId(null)}
                    onClick={() => onSelectShop(biz.id)}
                    className="group grad-box grad-box-interactive rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                        <ShopImage
                          src={biz.cover_image}
                          alt={biz.name}
                          label={biz.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/35 to-transparent pointer-events-none" />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
                          <span className="truncate">{biz.locality}, {biz.city}</span>
                          {biz.is_verified && (
                            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold shrink-0">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <span className="truncate font-semibold text-[#7C3AED]">{biz.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0 tabular-nums">{biz.products.length} listings</span>
                        </div>

                        <h2 className="font-display text-base font-bold text-[#0F172A] leading-snug line-clamp-1">
                          {biz.name}
                        </h2>

                        <div className="flex items-center gap-2 text-xs text-slate-700 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {biz.rating.toFixed(1)}
                          </span>
                          <span className="text-slate-500">({biz.review_count} reviews)</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-slate-500 truncate">{biz.opening_hours}</span>
                        </div>

                        {activeOffer && (
                          <div className="bg-gradient-to-r from-[#FEF3C7] via-[#FFEDD5] to-[#FCE7F3] text-[#9D174D] rounded-lg px-2.5 py-1.5 text-xs font-semibold truncate">
                            {activeOffer.title}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleCall(e, biz)}
                          className="h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#4F46E5]" />
                          Call
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleWhatsApp(e, biz)}
                          className="h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-xs font-semibold text-[#0F766E] whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectShop(biz.id);
                        }}
                        className="w-full h-9 rounded-lg bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#EC4899] hover:from-[#4338CA] hover:to-[#DB2777] text-white text-xs font-semibold whitespace-nowrap transition-all cursor-pointer"
                      >
                        View Offers & Products
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sticky Map */}
        <aside
          className={`lg:col-span-4 lg:sticky lg:top-40 ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <ShopMap
            businesses={businesses}
            highlightedId={hoveredShopId}
            onSelectShop={onSelectShop}
            heightClass="h-[480px] lg:h-[calc(100vh-14rem)] min-h-[400px]"
          />
        </aside>
      </div>
    </div>
  );
};
