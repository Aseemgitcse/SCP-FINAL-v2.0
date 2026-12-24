import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import { api } from '../lib/api';
import { BusinessWithDetails } from '../types';
import { ShopImage } from '../components/ShopImage';
import { ShopMap } from '../components/ShopMap';

interface ShopDetailPageProps {
  shopId: string;
  onBack: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

type DetailTab = 'products' | 'offers' | 'about' | 'reviews';

export const ShopDetailPage: React.FC<ShopDetailPageProps> = ({ shopId, onBack, onNotify }) => {
  const [shop, setShop] = useState<BusinessWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('products');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Review form state
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerLocality, setReviewerLocality] = useState('Indiranagar');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadShop = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getBusiness(shopId);
      setShop(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load shop profile.');
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    loadShop();
  }, [loadShop]);

  useEffect(() => {
    if (shop) {
      api.logInteraction({
        business_id: shop.id,
        event_type: 'page_view',
        item_label: 'Storefront Profile View',
        locality: shop.locality,
      });
    }
  }, [shop?.id]);

  const handleCopyCoupon = (offerId: string, code: string, title: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    if (shop) {
      api.logInteraction({
        business_id: shop.id,
        offer_id: offerId,
        event_type: 'offer_click',
        item_label: title,
        locality: shop.locality,
      });
    }
    onNotify(`Coupon ${code} copied — mention it at checkout or on WhatsApp.`, 'success');
  };

  const handleProductInspect = (productId: string, name: string, price: number) => {
    if (!shop) return;
    api.logInteraction({
      business_id: shop.id,
      product_id: productId,
      event_type: 'product_click',
      item_label: name,
      locality: shop.locality,
    });
    onNotify(`Logged interest in ${name} (₹${price.toLocaleString('en-IN')}).`, 'info');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop || !reviewerName.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await api.addReview(shop.id, {
        author_name: reviewerName.trim(),
        locality: reviewerLocality,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewerName('');
      setReviewComment('');
      setReviewRating(5);
      await loadShop();
      onNotify('Thank you! Your neighborhood review is now live.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
        <div className="h-6 w-36 bg-slate-200 rounded" />
        <div className="h-64 bg-slate-200 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-40 bg-slate-200 rounded-xl" />
          <div className="h-40 bg-slate-200 rounded-xl" />
          <div className="h-40 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-lg font-semibold text-slate-900">{error || 'Shop not found'}</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E05A2B] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </button>
      </div>
    );
  }

  const activeOffers = shop.offers.filter((o) => o.is_active);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to neighborhood directory
      </button>

      {/* Hero Storefront Banner */}
      <section className="grad-box-hero rounded-xl overflow-hidden">
        <div className="relative h-56 sm:h-72 bg-slate-100">
          <ShopImage
            src={shop.cover_image}
            alt={shop.name}
            label={shop.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                <span>{shop.category}</span>
                <span aria-hidden="true">·</span>
                <span>{shop.locality}, {shop.city} {shop.pin_code}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {shop.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {shop.rating.toFixed(1)} ({shop.review_count} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-200">
                  <Clock className="w-3.5 h-3.5" />
                  {shop.opening_hours}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  api.logInteraction({
                    business_id: shop.id,
                    event_type: 'enquiry_call',
                    item_label: 'Storefront Call Button',
                    locality: shop.locality,
                  });
                  onNotify(`Calling ${shop.name} at ${shop.contact_phone}`, 'success');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#0F766E]" />
                Call Now
              </button>
              <button
                type="button"
                onClick={() => {
                  api.logInteraction({
                    business_id: shop.id,
                    event_type: 'enquiry_whatsapp',
                    item_label: 'Storefront WhatsApp Button',
                    locality: shop.locality,
                  });
                  onNotify(`Opening WhatsApp chat with ${shop.name} (+${shop.whatsapp_number})`, 'success');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Verification & Address Strip */}
        <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#E05A2B] mt-0.5 shrink-0" />
            <div className="text-sm text-slate-700">
              <p className="font-medium text-slate-900">{shop.address}</p>
              <p className="text-xs text-slate-500">
                {shop.locality}, {shop.city}, {shop.district}, {shop.state} – {shop.pin_code}
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold shrink-0 ${
              shop.is_verified
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#0F766E]'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {shop.is_verified ? (
              <>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Verified LocalRoots Business · {shop.submitted_documents.license_type} ({shop.submitted_documents.registration_number})
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Verification {shop.verification_status === 'rejected' ? 'Action Needed' : 'Under Review'}</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 grad-box-soft rounded-xl w-fit overflow-x-auto max-w-full">
        {(
          [
            { id: 'products', label: `Products & Prices (${shop.products.length})` },
            { id: 'offers', label: `Active Offers (${activeOffers.length})` },
            { id: 'about', label: 'About & Location' },
            { id: 'reviews', label: `Reviews (${shop.reviews.length})` },
          ] as { id: DetailTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'products' && (
        <section className="space-y-4">
          {shop.products.length === 0 ? (
            <div className="grad-box rounded-xl p-8 text-center text-sm text-slate-600">
              This shop has not published itemized products yet. Use Call or WhatsApp above to enquire directly.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {shop.products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleProductInspect(product.id, product.name, product.price)}
                  className="grad-box grad-box-interactive rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100">
                      <ShopImage
                        src={product.image_url}
                        alt={product.name}
                        label={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{product.category}</span>
                        <span className={product.in_stock ? 'text-[#0F766E] font-semibold' : 'text-[#EF4444] font-semibold'}>
                          {product.in_stock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{product.description}</p>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-base font-bold text-slate-900">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{product.original_price.toLocaleString('en-IN')}
                        </span>
                      )}
                      {product.unit && <span className="text-xs text-slate-500">/ {product.unit}</span>}
                    </div>
                    <span className="text-xs font-semibold text-[#E05A2B]">Enquire</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'offers' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeOffers.length === 0 ? (
            <div className="md:col-span-2 grad-box rounded-xl p-8 text-center text-sm text-slate-600">
              No active promotional offers right now. Check back soon!
            </div>
          ) : (
            activeOffers.map((offer) => (
              <div
                key={offer.id}
                className="grad-box-warm grad-box-interactive rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] bg-[#FEF3C7] px-2.5 py-1 rounded-md tabular-nums">
                      <Tag className="w-3.5 h-3.5" />
                      {offer.discount_percentage}% OFF
                    </span>
                    <span className="text-slate-500 tabular-nums">Valid until {offer.valid_until}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{offer.title}</h3>
                  <p className="text-sm text-slate-600">{offer.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <code className="font-mono text-sm font-semibold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg">
                    {offer.coupon_code}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(offer.id, offer.coupon_code, offer.title)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E05A2B] hover:bg-[#C84B20] text-white text-xs font-semibold cursor-pointer"
                  >
                    {copiedCode === offer.coupon_code ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Claim Offer
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {activeTab === 'about' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grad-box rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-slate-900">About {shop.name}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{shop.description}</p>
            </div>

            <div className="border-t border-slate-100 pt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">State / District</p>
                <p className="font-medium text-slate-900">{shop.state} · {shop.district}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">City & Locality</p>
                <p className="font-medium text-slate-900">{shop.city} · {shop.locality}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">PIN Code</p>
                <p className="font-mono font-medium text-slate-900 tabular-nums">{shop.pin_code}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Store Hours</p>
                <p className="font-medium text-slate-900">{shop.opening_hours}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Verification Document</p>
                <p className="font-medium text-slate-900">{shop.submitted_documents.license_type}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Registration Reference</p>
                <p className="font-mono text-xs font-medium text-slate-900">
                  {shop.submitted_documents.registration_number}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ShopMap businesses={[shop]} highlightedId={shop.id} onSelectShop={() => {}} heightClass="h-[340px]" />
          </div>
        </section>
      )}

      {activeTab === 'reviews' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {shop.reviews.length === 0 ? (
              <div className="grad-box rounded-xl p-6 text-sm text-slate-600">
                No neighborhood reviews yet. Be the first local resident to share your experience!
              </div>
            ) : (
              shop.reviews.map((rev) => (
                <div key={rev.id} className="grad-box rounded-xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{rev.author_name}</p>
                      <p className="text-xs text-slate-500">
                        {rev.locality} · {new Date(rev.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 tabular-nums">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 grad-box-warm rounded-xl p-5 space-y-4"
          >
            <h3 className="font-display text-base font-bold text-slate-900">Share a Neighborhood Review</h3>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Your Name</label>
              <input
                type="text"
                required
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Meenakshi Iyer"
                className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Your Locality</label>
                <input
                  type="text"
                  value={reviewerLocality}
                  onChange={(e) => setReviewerLocality(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Rating</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#E05A2B]"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Your Feedback</label>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was product quality, fair pricing, or service speed?"
                className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full h-10 rounded-lg bg-[#E05A2B] hover:bg-[#C84B20] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {submittingReview ? 'Posting review...' : 'Post Review'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
