import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FileUp,
  LayoutDashboard,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  BUSINESS_CATEGORIES,
  Business,
  BusinessWithDetails,
  Product,
  VendorAnalyticsSummary,
} from '../types';
import { ShopImage } from '../components/ShopImage';
import { VendorAnalyticsView } from '../components/VendorAnalyticsView';
import { Sparkline, WeeklyTrendsChart } from '../components/AnalyticsCharts';

type VendorTab =
  | 'overview'
  | 'profile'
  | 'products'
  | 'offers'
  | 'enquiries'
  | 'analytics'
  | 'verification'
  | 'settings';

interface VendorDashboardPageProps {
  businesses: BusinessWithDetails[];
  selectedBusinessId: string;
  onSelectBusinessId: (id: string) => void;
  onRefreshBusinesses: () => Promise<void>;
  onOpenOnboarding: () => void;
  onViewPublicShop: (id: string) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const RANGOLI_BACKDROP = '/src/assets/images/culture_festive_rangoli_pattern_1797685136963.jpg';

const CULTURAL_IMAGE_PRESETS = [
  { label: 'Silk Sarees & Handloom', url: '/src/assets/images/culture_silk_sarees_1797685140064.jpg' },
  { label: 'Madhubani & Handicrafts', url: '/src/assets/images/culture_madhubani_handicrafts_1797685139881.jpg' },
  { label: 'Chaat, Mithai & Chai', url: '/src/assets/images/culture_chaat_sweets_1797685140262.jpg' },
  { label: 'Spices & Copperware', url: '/src/assets/images/culture_spices_copperware_1797685140026.jpg' },
  { label: 'Organic Grocery', url: '/src/assets/images/shop_grocery_organics_1797007511153.jpg' },
  { label: 'Bespoke Tailoring', url: '/src/assets/images/shop_tailor_boutique_1797007511778.jpg' },
  { label: 'Dosa & Filter Kaapi', url: '/src/assets/images/shop_street_food_cafe_1797007509928.jpg' },
  { label: 'Home Bakery', url: '/src/assets/images/shop_home_bakery_1797007511761.jpg' },
  { label: 'Terracotta Pottery', url: '/src/assets/images/shop_artisan_pottery_1797007512385.jpg' },
  { label: 'Care & Repair Services', url: '/src/assets/images/shop_service_repair_1797007513457.jpg' },
];

const SIDEBAR_ITEMS: { id: VendorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Business Profile', icon: Store },
  { id: 'products', label: 'Product & Price Listings', icon: Package },
  { id: 'offers', label: 'Active Offers', icon: Tag },
  { id: 'enquiries', label: 'Customer Enquiries', icon: MessageSquare },
  { id: 'analytics', label: 'Market Analytics', icon: BarChart3 },
  { id: 'verification', label: 'Verification Status', icon: FileCheck2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const VendorDashboardPage: React.FC<VendorDashboardPageProps> = ({
  businesses,
  selectedBusinessId,
  onSelectBusinessId,
  onRefreshBusinesses,
  onOpenOnboarding,
  onViewPublicShop,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<VendorTab>('overview');
  const [analytics, setAnalytics] = useState<VendorAnalyticsSummary | null>(null);

  // Product Form Modal / Inline State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodOrigPrice, setProdOrigPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('Unit');
  const [prodDesc, setProdDesc] = useState('');
  const [prodInStock, setProdInStock] = useState(true);
  const [prodImage, setProdImage] = useState('');

  // Offer Form State
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('15');
  const [offerCode, setOfferCode] = useState('');
  const [offerValidUntil, setOfferValidUntil] = useState(
    new Date(Date.now() + 14 * 86400 * 1000).toISOString().split('T')[0]
  );

  // Business Profile Form State
  const currentBiz = businesses.find((b) => b.id === selectedBusinessId) || businesses[0];
  const [profName, setProfName] = useState('');
  const [profCategory, setProfCategory] = useState<Business['category']>('Grocery & Daily Needs');
  const [profDesc, setProfDesc] = useState('');
  const [profState, setProfState] = useState('');
  const [profDistrict, setProfDistrict] = useState('');
  const [profCity, setProfCity] = useState('');
  const [profLocality, setProfLocality] = useState('');
  const [profPin, setProfPin] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profWhatsapp, setProfWhatsapp] = useState('');
  const [profHours, setProfHours] = useState('');

  // Verification submission state
  const [docType, setDocType] =
    useState<Business['submitted_documents']['license_type']>('GSTIN');
  const [regNumber, setRegNumber] = useState('');
  const [docFile, setDocFile] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentBiz) return;
    setProfName(currentBiz.name);
    setProfCategory(currentBiz.category);
    setProfDesc(currentBiz.description);
    setProfState(currentBiz.state);
    setProfDistrict(currentBiz.district);
    setProfCity(currentBiz.city);
    setProfLocality(currentBiz.locality);
    setProfPin(currentBiz.pin_code);
    setProfAddress(currentBiz.address);
    setProfPhone(currentBiz.contact_phone);
    setProfWhatsapp(currentBiz.whatsapp_number);
    setProfHours(currentBiz.opening_hours);
    setDocType(currentBiz.submitted_documents.license_type);
    setRegNumber(currentBiz.submitted_documents.registration_number);
    setDocFile(currentBiz.submitted_documents.doc_url);
  }, [currentBiz?.id]);

  const loadOverviewAnalytics = useCallback(async () => {
    if (!currentBiz) return;
    try {
      const data = await api.getVendorAnalytics(currentBiz.id);
      setAnalytics(data);
    } catch {
      // handled cleanly by empty state
    }
  }, [currentBiz?.id]);

  useEffect(() => {
    loadOverviewAnalytics();
  }, [loadOverviewAnalytics]);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('');
    setProdPrice('');
    setProdOrigPrice('');
    setProdUnit('Unit');
    setProdDesc('');
    setProdInStock(true);
    setProdImage(currentBiz?.cover_image || '');
    setActiveTab('products');
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdOrigPrice(p.original_price ? String(p.original_price) : '');
    setProdUnit(p.unit || 'Unit');
    setProdDesc(p.description);
    setProdInStock(p.in_stock);
    setProdImage(p.image_url);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBiz) return;
    setSaving(true);
    try {
      const payload = {
        name: prodName.trim(),
        category: prodCategory.trim() || 'General',
        price: Number(prodPrice),
        original_price: prodOrigPrice ? Number(prodOrigPrice) : undefined,
        unit: prodUnit.trim() || 'Unit',
        description: prodDesc.trim() || 'Fresh neighborhood listing.',
        in_stock: prodInStock,
        image_url: prodImage.trim() || currentBiz.cover_image,
      };
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        onNotify(`Updated ${payload.name}.`, 'success');
      } else {
        await api.addProduct(currentBiz.id, payload);
        onNotify(`Added ${payload.name} to your catalog.`, 'success');
      }
      setShowProductForm(false);
      await onRefreshBusinesses();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStock = async (p: Product) => {
    await api.updateProduct(p.id, { in_stock: !p.in_stock });
    await onRefreshBusinesses();
    onNotify(`${p.name} marked ${!p.in_stock ? 'In Stock' : 'Out of Stock'}.`, 'info');
  };

  const handleDeleteProduct = async (p: Product) => {
    await api.deleteProduct(p.id);
    await onRefreshBusinesses();
    onNotify(`Removed ${p.name}.`, 'info');
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBiz) return;
    setSaving(true);
    try {
      await api.addOffer(currentBiz.id, {
        title: offerTitle.trim(),
        description: offerDesc.trim(),
        discount_percentage: Number(offerDiscount) || 10,
        coupon_code: (offerCode.trim() || 'LOCAL10').toUpperCase(),
        valid_until: offerValidUntil,
        is_active: true,
      });
      setShowOfferForm(false);
      setOfferTitle('');
      setOfferDesc('');
      setOfferCode('');
      await onRefreshBusinesses();
      onNotify('Offer published to neighborhood customers.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to create offer.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOffer = async (offerId: string, isActive: boolean) => {
    await api.updateOffer(offerId, { is_active: !isActive });
    await onRefreshBusinesses();
    onNotify(`Offer ${!isActive ? 'activated' : 'paused'}.`, 'info');
  };

  const handleDeleteOffer = async (offerId: string) => {
    await api.deleteOffer(offerId);
    await onRefreshBusinesses();
    onNotify('Offer deleted.', 'info');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBiz) return;
    setSaving(true);
    try {
      await api.updateBusiness(currentBiz.id, {
        name: profName.trim(),
        category: profCategory,
        description: profDesc.trim(),
        state: profState.trim(),
        district: profDistrict.trim(),
        city: profCity.trim(),
        locality: profLocality.trim(),
        pin_code: profPin.trim(),
        address: profAddress.trim(),
        contact_phone: profPhone.trim(),
        whatsapp_number: profWhatsapp.trim(),
        opening_hours: profHours.trim(),
      });
      await onRefreshBusinesses();
      onNotify('Business profile and Indian address saved.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitVerificationDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBiz || !regNumber.trim()) return;
    setSaving(true);
    try {
      await api.updateBusiness(currentBiz.id, {
        submitted_documents: {
          license_type: docType,
          registration_number: regNumber.trim(),
          doc_url: docFile || `${currentBiz.name.toLowerCase().replace(/\s+/g, '_')}_doc.pdf`,
          submitted_at: new Date().toISOString(),
        },
      });
      await onRefreshBusinesses();
      onNotify('Verification documents submitted for LocalRoots field review.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to submit documents.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!currentBiz) {
    return (
      <div className="max-w-xl mx-auto my-12 grad-box rounded-xl p-8 text-center space-y-4">
        <Store className="w-10 h-10 text-[#E05A2B] mx-auto" />
        <h2 className="font-display text-xl font-bold text-slate-900">Register your neighborhood shop</h2>
        <p className="text-sm text-slate-600">
          Create your vendor storefront to list prices, publish neighborhood deals, and track footfall intent.
        </p>
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="px-5 py-2.5 rounded-lg bg-[#E05A2B] text-white text-sm font-semibold cursor-pointer"
        >
          Start Vendor Onboarding
        </button>
      </div>
    );
  }

  const enquiryLogs = (analytics?.recent_logs || []).filter(
    (l) => l.event_type === 'enquiry_call' || l.event_type === 'enquiry_whatsapp'
  );

  return (
    <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-4rem)] pb-20 md:pb-8">
      {/* Fixed Left Navigation Sidebar */}
      <aside className="lg:w-64 shrink-0 grad-box lg:my-6 lg:ml-6 lg:rounded-2xl lg:self-start p-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500">Active Vendor Storefront</label>
          <select
            aria-label="Select vendor storefront"
            value={currentBiz.id}
            onChange={(e) => onSelectBusinessId(e.target.value)}
            className="w-full h-10 px-2.5 bg-slate-50 border border-[#E2E8F0] rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#E05A2B]"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Vendor portal sidebar">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF5F0] text-[#E05A2B] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Register Another Shop
          </button>
        </div>
      </aside>

      {/* Main Portal Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 min-w-0">
        {/* Portal Top Bar with Cultural Backdrop */}
        <div className="relative rounded-2xl overflow-hidden grad-box-hero">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${RANGOLI_BACKDROP}')` }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#1F1209]/92 via-[#2E190C]/85 to-[#0F4C46]/82"
            aria-hidden="true"
          />
          <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {currentBiz.name}
                </h1>
                {currentBiz.is_verified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-100 bg-[#0F766E]/85 border border-emerald-400/40 px-2.5 py-0.5 rounded-md">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-100 bg-amber-600/80 border border-amber-300/40 px-2.5 py-0.5 rounded-md">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {currentBiz.verification_status === 'rejected' ? 'Action Needed' : 'Pending Review'}
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-50/85">
                {currentBiz.category} · {currentBiz.locality}, {currentBiz.city} {currentBiz.pin_code}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onViewPublicShop(currentBiz.id)}
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg border border-white/25 bg-white/15 hover:bg-white/25 text-xs font-semibold text-white whitespace-nowrap cursor-pointer backdrop-blur-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Public Storefront
              </button>
              <button
                type="button"
                onClick={openAddProduct}
                className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#E05A2B] hover:bg-[#C84B20] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('offers');
                  setShowOfferForm(true);
                }}
                className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#1F1209] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Offer
              </button>
            </div>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {analytics && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="grad-box-warm rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Profile Views</p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                        {analytics.kpis.profile_views.value.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-[#0F766E] font-semibold tabular-nums">
                        +{analytics.kpis.profile_views.growth}%
                      </p>
                    </div>
                    <Sparkline values={analytics.kpis.profile_views.sparkline} color="#E05A2B" />
                  </div>

                  <div className="grad-box-teal rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Product Clicks</p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                        {analytics.kpis.product_clicks.value.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-[#0F766E] font-semibold tabular-nums">
                        +{analytics.kpis.product_clicks.growth}%
                      </p>
                    </div>
                    <Sparkline values={analytics.kpis.product_clicks.sparkline} color="#0F766E" />
                  </div>

                  <div className="grad-box-teal rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Enquiries (WhatsApp / Call)</p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                        {analytics.kpis.enquiries.value.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {analytics.kpis.enquiries.whatsapp_count} chat · {analytics.kpis.enquiries.call_count} calls
                      </p>
                    </div>
                    <Sparkline values={analytics.kpis.enquiries.sparkline} color="#10B981" />
                  </div>

                  <div className="grad-box-warm rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Offer Redemptions</p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                        {analytics.kpis.offer_redemptions.value.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-[#0F766E] font-semibold tabular-nums">
                        +{analytics.kpis.offer_redemptions.growth}%
                      </p>
                    </div>
                    <Sparkline values={analytics.kpis.offer_redemptions.sparkline} color="#F59E0B" />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 grad-box rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        7-Day Storefront Engagement
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('analytics')}
                        className="text-xs font-semibold text-[#E05A2B] hover:underline cursor-pointer"
                      >
                        Full Analytics
                      </button>
                    </div>
                    <WeeklyTrendsChart data={analytics.weekly_trends} />
                  </div>

                  <div className="lg:col-span-5 grad-box-teal rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        Quick Storefront Health
                      </h2>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        {currentBiz.products.length} products · {currentBiz.offers.filter((o) => o.is_active).length} active offers
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between py-2 border-b border-slate-100">
                        <span className="text-slate-600">Verification Status</span>
                        <span className="font-semibold text-slate-900 capitalize">
                          {currentBiz.verification?.status.replace('_', ' ') || currentBiz.verification_status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-slate-100">
                        <span className="text-slate-600">Submitted License</span>
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {currentBiz.submitted_documents.license_type}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-slate-100">
                        <span className="text-slate-600">Top Neighborhood Ward</span>
                        <span className="font-semibold text-slate-900">
                          {analytics.locality_breakdown[0]?.locality} ({analytics.locality_breakdown[0]?.percentage}%)
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('verification')}
                      className="w-full h-9 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Review Verification Checklist
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="grad-box rounded-xl p-6 space-y-5 max-w-3xl"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Business Profile & Indian Address Hierarchy
              </h2>
              <p className="text-xs text-slate-500">
                Keep your storefront description, PIN code, and WhatsApp contact up to date.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Business Name</label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={profCategory}
                  onChange={(e) => setProfCategory(e.target.value as Business['category'])}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Storefront Description</label>
              <textarea
                rows={3}
                value={profDesc}
                onChange={(e) => setProfDesc(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">State</label>
                <input
                  type="text"
                  value={profState}
                  onChange={(e) => setProfState(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">District</label>
                <input
                  type="text"
                  value={profDistrict}
                  onChange={(e) => setProfDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">City</label>
                <input
                  type="text"
                  value={profCity}
                  onChange={(e) => setProfCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Locality</label>
                <input
                  type="text"
                  value={profLocality}
                  onChange={(e) => setProfLocality(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={profPin}
                  onChange={(e) => setProfPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Opening Hours</label>
                <input
                  type="text"
                  value={profHours}
                  onChange={(e) => setProfHours(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Street Address</label>
              <input
                type="text"
                value={profAddress}
                onChange={(e) => setProfAddress(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Contact Phone</label>
                <input
                  type="tel"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">WhatsApp Number</label>
                <input
                  type="tel"
                  value={profWhatsapp}
                  onChange={(e) => setProfWhatsapp(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#E05A2B] hover:bg-[#C84B20] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Business Profile'}
            </button>
          </form>
        )}

        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Product & Price Listings ({currentBiz.products.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Publish transparent neighborhood rates, categories, and live stock availability.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E05A2B] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Listing
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="grad-box-warm rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Product / Service'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Item Name *</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Cold-Pressed Sesame Oil"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Category *</label>
                    <input
                      type="text"
                      required
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      placeholder="e.g. Cold-Pressed Oils"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Unit / Pack Size</label>
                    <input
                      type="text"
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                      placeholder="e.g. 1 Litre"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Standard Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">MRP / Original Price (₹)</label>
                    <input
                      type="number"
                      min="1"
                      value={prodOrigPrice}
                      onChange={(e) => setProdOrigPrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Stock Availability</label>
                    <select
                      value={prodInStock ? 'yes' : 'no'}
                      onChange={(e) => setProdInStock(e.target.value === 'yes')}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white"
                    >
                      <option value="yes">In Stock</option>
                      <option value="no">Out of Stock</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Product Description</label>
                  <input
                    type="text"
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Source, ingredients, or turnaround time..."
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Choose Indian Craft / Food / Storefront Photo
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {CULTURAL_IMAGE_PRESETS.map((preset) => {
                      const active = prodImage === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setProdImage(preset.url)}
                          className={`group relative h-16 rounded-lg overflow-hidden border text-left cursor-pointer ${
                            active
                              ? 'border-[#E05A2B] ring-2 ring-[#E05A2B]/40'
                              : 'border-[#E2E8F0] hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                          <span className="absolute bottom-1 left-1.5 right-1.5 text-[10px] font-semibold text-white truncate">
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Update Listing' : 'Publish Listing'}
                </button>
              </form>
            )}

            {currentBiz.products.length === 0 ? (
              <div className="grad-box rounded-xl p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">No products or service rates listed yet.</p>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="px-4 py-2 rounded-lg bg-[#E05A2B] text-white text-xs font-semibold cursor-pointer"
                >
                  Add First Product
                </button>
              </div>
            ) : (
              <div className="grad-box rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Product / Service</th>
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold text-right">Price</th>
                        <th className="py-3 px-4 font-semibold">Stock</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentBiz.products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                                <ShopImage
                                  src={p.image_url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900">{p.name}</p>
                                <p className="text-xs text-slate-500 line-clamp-1">{p.unit}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{p.category}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                            ₹{p.price.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => handleToggleStock(p)}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md cursor-pointer ${
                                p.in_stock
                                  ? 'bg-[#ECFDF5] text-[#0F766E]'
                                  : 'bg-red-50 text-[#EF4444]'
                              }`}
                            >
                              {p.in_stock ? 'In Stock' : 'Out of Stock'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              aria-label={`Edit ${p.name}`}
                              className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              aria-label={`Delete ${p.name}`}
                              className="p-1.5 text-slate-400 hover:text-[#EF4444] cursor-pointer ml-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Active Offers & Festival Deals ({currentBiz.offers.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Attract nearby neighborhood shoppers with time-bound deals and coupon codes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOfferForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Offer
              </button>
            </div>

            {showOfferForm && (
              <form
                onSubmit={handleCreateOffer}
                className="grad-box-teal rounded-xl p-5 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-slate-900">Publish New Offer</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Offer Headline *</label>
                    <input
                      type="text"
                      required
                      value={offerTitle}
                      onChange={(e) => setOfferTitle(e.target.value)}
                      placeholder="e.g. 10% off festival combo"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Coupon Code *</label>
                    <input
                      type="text"
                      required
                      value={offerCode}
                      onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FEST10"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono uppercase"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Discount Percentage (%)</label>
                    <input
                      type="number"
                      min="1"
                      max="90"
                      value={offerDiscount}
                      onChange={(e) => setOfferDiscount(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Valid Until *</label>
                    <input
                      type="date"
                      required
                      value={offerValidUntil}
                      onChange={(e) => setOfferValidUntil(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Terms & Details</label>
                  <input
                    type="text"
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    placeholder="Applicable on store pickup and WhatsApp neighborhood orders."
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
                  >
                    {saving ? 'Publishing...' : 'Publish Offer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOfferForm(false)}
                    className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm font-medium text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentBiz.offers.map((offer) => (
                <div
                  key={offer.id}
                  className="grad-box-warm grad-box-interactive rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#B45309] bg-[#FEF3C7] px-2.5 py-0.5 rounded-md tabular-nums">
                        {offer.discount_percentage}% OFF · {offer.coupon_code}
                      </span>
                      <span className="text-slate-500 tabular-nums">Expires {offer.valid_until}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">{offer.title}</h3>
                    <p className="text-xs text-slate-600">{offer.description}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer.id, offer.is_active)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                        offer.is_active
                          ? 'bg-[#ECFDF5] text-[#0F766E]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {offer.is_active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOffer(offer.id)}
                      className="text-xs font-semibold text-slate-500 hover:text-[#EF4444] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'enquiries' && (
          <div className="grad-box rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Customer Enquiries (Call & WhatsApp Triggers)
                </h2>
                <p className="text-xs text-slate-500">
                  Every direct call or WhatsApp tap from neighborhood discovery is logged here.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                {enquiryLogs.length} enquiries
              </span>
            </div>
            {enquiryLogs.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No direct customer enquiries logged yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {enquiryLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {log.event_type === 'enquiry_whatsapp' ? 'WhatsApp Enquiry' : 'Phone Call Trigger'}
                      </p>
                      <p className="text-xs text-slate-500">
                        From {log.locality} · {log.device_type}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(log.timestamp).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <VendorAnalyticsView
            businesses={businesses}
            selectedBusinessId={currentBiz.id}
            onSelectBusinessId={onSelectBusinessId}
            showBusinessPicker={false}
          />
        )}

        {activeTab === 'verification' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 grad-box-teal rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Verification Pipeline Status
                </h2>
                <p className="text-xs text-slate-500">
                  Verified businesses earn the green LocalRoots trust mark across search and map pins.
                </p>
              </div>

              <div className="space-y-3">
                {(
                  [
                    { key: 'submitted', label: 'Documents Submitted' },
                    { key: 'under_review', label: 'Government Portal Check' },
                    { key: 'site_visited', label: 'Neighborhood Site Visit & Price Check' },
                    { key: 'verified', label: 'Verified Badge Published' },
                  ] as const
                ).map((stepItem, idx) => {
                  const statusOrder = ['submitted', 'under_review', 'site_visited', 'verified'];
                  const currentStatus = currentBiz.verification?.status || 'submitted';
                  const reached =
                    currentStatus !== 'rejected' &&
                    statusOrder.indexOf(currentStatus) >= idx;
                  return (
                    <div key={stepItem.key} className="flex items-center gap-3 text-sm">
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 ${
                          reached ? 'text-[#10B981]' : 'text-slate-300'
                        }`}
                      />
                      <span className={reached ? 'font-semibold text-slate-900' : 'text-slate-500'}>
                        {stepItem.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {currentBiz.verification?.inspector_notes && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <ClipboardList className="w-3.5 h-3.5 text-[#0F766E]" />
                    Field Verifier Notes
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {currentBiz.verification.inspector_notes}
                  </p>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmitVerificationDocs}
              className="lg:col-span-6 grad-box rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-slate-900">
                Submit or Update Registration Documents
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) =>
                    setDocType(e.target.value as Business['submitted_documents']['license_type'])
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="GSTIN">GSTIN Certificate</option>
                  <option value="FSSAI">FSSAI Registration</option>
                  <option value="Trade License">Trade License (Municipal)</option>
                  <option value="Shop & Establishment Act">Shop & Establishment Act</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">License / Registration Number</label>
                <input
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Certificate Document</label>
                <label className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-xs text-slate-600 truncate">
                    <FileUp className="w-4 h-4 text-[#0F766E]" />
                    {docFile || 'Select registration PDF / photo'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setDocFile(file.name);
                    }}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full h-10 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Submitting...' : 'Submit Document for Review'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grad-box rounded-xl p-6 max-w-2xl space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">Storefront & Notification Settings</h2>
              <p className="text-xs text-slate-500">
                Manage how neighborhood residents reach your store and track enquiry alerts.
              </p>
            </div>
            <div className="divide-y divide-slate-100 text-sm">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Instant WhatsApp Deep-Link</p>
                  <p className="text-xs text-slate-500">Allow local buyers to send product queries directly to +{currentBiz.whatsapp_number}</p>
                </div>
                <span className="text-xs font-semibold text-[#0F766E]">Enabled</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Public Price Transparency</p>
                  <p className="text-xs text-slate-500">Display standard INR prices and market-fairness comparisons</p>
                </div>
                <span className="text-xs font-semibold text-[#0F766E]">Enabled</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Periodic Re-Verification Schedule</p>
                  <p className="text-xs text-slate-500">Next scheduled neighborhood inspection</p>
                </div>
                <span className="font-mono text-xs text-slate-700 tabular-nums">
                  {currentBiz.verification?.next_review_date || 'Scheduled'}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
