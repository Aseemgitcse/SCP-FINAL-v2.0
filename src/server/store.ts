import fs from 'fs';
import path from 'path';
import {
  Business,
  BusinessWithDetails,
  DatabaseState,
  InteractionEventType,
  InteractionLog,
  Offer,
  PriceComparisonItem,
  Product,
  Review,
  UserProfile,
  UserRole,
  VendorAnalyticsSummary,
  VerificationPipelineStatus,
  VerificationRequest,
  VerificationWithBusiness,
} from '../types.ts';
import { COVER_IMAGES, createInitialSeedData } from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'localroots_db.json');

let memoryDb: DatabaseState | null = null;

function ensureDb(): DatabaseState {
  if (memoryDb) return memoryDb;
  const seed = createInitialSeedData();
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.businesses) && parsed.businesses.length > 0) {
        let changed = false;
        const bizIds = new Set(parsed.businesses.map((b) => b.id));
        for (const b of seed.businesses) {
          if (!bizIds.has(b.id)) {
            parsed.businesses.push(b);
            changed = true;
          }
        }
        const prodIds = new Set(parsed.products.map((p) => p.id));
        for (const p of seed.products) {
          if (!prodIds.has(p.id)) {
            parsed.products.push(p);
            changed = true;
          }
        }
        const offIds = new Set(parsed.offers.map((o) => o.id));
        for (const o of seed.offers) {
          if (!offIds.has(o.id)) {
            parsed.offers.push(o);
            changed = true;
          }
        }
        const verIds = new Set(parsed.verificationRequests.map((v) => v.id));
        for (const v of seed.verificationRequests) {
          if (!verIds.has(v.id)) {
            parsed.verificationRequests.push(v);
            changed = true;
          }
        }
        const revIds = new Set(parsed.reviews.map((r) => r.id));
        for (const r of seed.reviews) {
          if (!revIds.has(r.id)) {
            parsed.reviews.push(r);
            changed = true;
          }
        }
        if (changed) persistDb(parsed);
        memoryDb = parsed;
        return memoryDb;
      }
    }
  } catch {
    // Fall back to fresh seed data if file is missing or malformed
  }
  memoryDb = seed;
  persistDb(memoryDb);
  return memoryDb;
}

function persistDb(state: DatabaseState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Continue safely in memory if filesystem is read-only
  }
}

export function getUsers(): UserProfile[] {
  return ensureDb().users;
}

export function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  locality: string;
}): UserProfile {
  const db = ensureDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (existing) return existing;

  const user: UserProfile = {
    id: `usr_${Date.now()}`,
    email: input.email,
    name: input.name,
    role: input.role,
    phone: input.phone,
    locality: input.locality || 'Indiranagar',
    joined_at: new Date().toISOString(),
  };
  db.users.push(user);
  persistDb(db);
  return user;
}

export function listBusinesses(filters?: {
  search?: string;
  category?: string;
  locality?: string;
  verifiedOnly?: boolean;
  activeOffersOnly?: boolean;
}): BusinessWithDetails[] {
  const db = ensureDb();
  const q = (filters?.search || '').trim().toLowerCase();

  return db.businesses
    .map((biz) => enrichBusiness(db, biz))
    .filter((biz) => {
      if (filters?.category && filters.category !== 'All' && biz.category !== filters.category) {
        return false;
      }
      if (filters?.locality && filters.locality !== 'All Localities' && biz.locality !== filters.locality) {
        return false;
      }
      if (filters?.verifiedOnly && !biz.is_verified) {
        return false;
      }
      if (filters?.activeOffersOnly && !biz.offers.some((o) => o.is_active)) {
        return false;
      }
      if (q) {
        const hay = `${biz.name} ${biz.category} ${biz.locality} ${biz.city} ${biz.description} ${biz.products
          .map((p) => p.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
}

function enrichBusiness(db: DatabaseState, biz: Business): BusinessWithDetails {
  return {
    ...biz,
    products: db.products.filter((p) => p.business_id === biz.id),
    offers: db.offers.filter((o) => o.business_id === biz.id),
    reviews: db.reviews
      .filter((r) => r.business_id === biz.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    verification: db.verificationRequests.find((v) => v.business_id === biz.id),
  };
}

export function getBusinessById(id: string): BusinessWithDetails | null {
  const db = ensureDb();
  const biz = db.businesses.find((b) => b.id === id);
  if (!biz) return null;
  return enrichBusiness(db, biz);
}

export function createBusiness(payload: {
  vendor_id?: string;
  name: string;
  description: string;
  category: Business['category'];
  state: string;
  district: string;
  city: string;
  locality: string;
  pin_code: string;
  address: string;
  latitude?: number;
  longitude?: number;
  contact_phone: string;
  whatsapp_number: string;
  opening_hours?: string;
  license_type: Business['submitted_documents']['license_type'];
  registration_number: string;
  doc_url?: string;
}): BusinessWithDetails {
  const db = ensureDb();
  const id = `biz_${Date.now()}`;
  const nowIso = new Date().toISOString();

  const coverByCategory: Record<Business['category'], string> = {
    'Grocery & Daily Needs': COVER_IMAGES.grocery,
    'Tailors & Apparel': COVER_IMAGES.tailor,
    'Street Food & Eateries': COVER_IMAGES.food,
    'Home Bakers': COVER_IMAGES.bakery,
    'Local Artisans': COVER_IMAGES.artisan,
    Services: COVER_IMAGES.service,
  };

  const newBiz: Business = {
    id,
    vendor_id: payload.vendor_id || 'usr_vend_1',
    name: payload.name,
    description: payload.description,
    category: payload.category,
    state: payload.state || 'Karnataka',
    district: payload.district || 'Bengaluru Urban',
    city: payload.city || 'Bengaluru',
    locality: payload.locality || 'Indiranagar',
    pin_code: payload.pin_code || '560038',
    address: payload.address,
    latitude: payload.latitude ?? 12.9716 + (Math.random() - 0.5) * 0.02,
    longitude: payload.longitude ?? 77.6412 + (Math.random() - 0.5) * 0.02,
    contact_phone: payload.contact_phone,
    whatsapp_number: payload.whatsapp_number.replace(/\D/g, '') || payload.contact_phone.replace(/\D/g, ''),
    cover_image: coverByCategory[payload.category] || COVER_IMAGES.grocery,
    is_verified: false,
    verification_status: 'pending',
    submitted_documents: {
      license_type: payload.license_type,
      registration_number: payload.registration_number,
      doc_url: payload.doc_url || `${payload.name.toLowerCase().replace(/\s+/g, '_')}_license.pdf`,
      submitted_at: nowIso,
    },
    rating: 4.5,
    review_count: 1,
    opening_hours: payload.opening_hours || '9:00 AM – 8:30 PM',
    created_at: nowIso,
  };

  const newVerification: VerificationRequest = {
    id: `ver_${Date.now()}`,
    business_id: id,
    license_type: payload.license_type,
    registration_number: payload.registration_number,
    doc_url: newBiz.submitted_documents.doc_url,
    status: 'submitted',
    doc_verified_govt: false,
    location_validated: false,
    visit_date: '',
    sample_quality_check: 'Pending',
    price_record_validated: false,
    price_comparisons: [],
    inspector_notes: 'New vendor application queued for document and locality check.',
    next_review_date: new Date(Date.now() + 7 * 86400 * 1000).toISOString().split('T')[0],
    last_reviewed_at: nowIso,
  };

  db.businesses.unshift(newBiz);
  db.verificationRequests.unshift(newVerification);
  persistDb(db);
  return enrichBusiness(db, newBiz);
}

export function updateBusiness(
  id: string,
  updates: Partial<
    Pick<
      Business,
      | 'name'
      | 'description'
      | 'category'
      | 'state'
      | 'district'
      | 'city'
      | 'locality'
      | 'pin_code'
      | 'address'
      | 'contact_phone'
      | 'whatsapp_number'
      | 'opening_hours'
      | 'submitted_documents'
    >
  >
): BusinessWithDetails | null {
  const db = ensureDb();
  const idx = db.businesses.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  db.businesses[idx] = {
    ...db.businesses[idx],
    ...updates,
  };

  if (updates.submitted_documents) {
    const verIdx = db.verificationRequests.findIndex((v) => v.business_id === id);
    if (verIdx !== -1) {
      db.verificationRequests[verIdx] = {
        ...db.verificationRequests[verIdx],
        license_type: updates.submitted_documents.license_type,
        registration_number: updates.submitted_documents.registration_number,
        doc_url: updates.submitted_documents.doc_url,
        status: 'submitted',
        last_reviewed_at: new Date().toISOString(),
      };
    }
    db.businesses[idx].verification_status = 'pending';
    db.businesses[idx].is_verified = false;
  }

  persistDb(db);
  return enrichBusiness(db, db.businesses[idx]);
}

export function addProduct(
  businessId: string,
  payload: Omit<Product, 'id' | 'business_id'>
): Product | null {
  const db = ensureDb();
  const biz = db.businesses.find((b) => b.id === businessId);
  if (!biz) return null;

  const product: Product = {
    id: `prd_${Date.now()}`,
    business_id: businessId,
    name: payload.name,
    description: payload.description,
    price: Number(payload.price),
    original_price: payload.original_price ? Number(payload.original_price) : undefined,
    image_url: payload.image_url || biz.cover_image,
    category: payload.category || 'General',
    in_stock: payload.in_stock ?? true,
    unit: payload.unit || 'Unit',
  };

  db.products.unshift(product);
  persistDb(db);
  return product;
}

export function updateProduct(productId: string, updates: Partial<Product>): Product | null {
  const db = ensureDb();
  const idx = db.products.findIndex((p) => p.id === productId);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...updates };
  persistDb(db);
  return db.products[idx];
}

export function deleteProduct(productId: string): boolean {
  const db = ensureDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== productId);
  persistDb(db);
  return db.products.length < before;
}

export function addOffer(
  businessId: string,
  payload: Omit<Offer, 'id' | 'business_id'>
): Offer | null {
  const db = ensureDb();
  const biz = db.businesses.find((b) => b.id === businessId);
  if (!biz) return null;

  const offer: Offer = {
    id: `off_${Date.now()}`,
    business_id: businessId,
    title: payload.title,
    description: payload.description,
    discount_percentage: Number(payload.discount_percentage) || 10,
    coupon_code: (payload.coupon_code || 'LOCAL10').toUpperCase(),
    valid_until: payload.valid_until,
    is_active: payload.is_active ?? true,
  };
  db.offers.unshift(offer);
  persistDb(db);
  return offer;
}

export function updateOffer(offerId: string, updates: Partial<Offer>): Offer | null {
  const db = ensureDb();
  const idx = db.offers.findIndex((o) => o.id === offerId);
  if (idx === -1) return null;
  db.offers[idx] = { ...db.offers[idx], ...updates };
  persistDb(db);
  return db.offers[idx];
}

export function deleteOffer(offerId: string): boolean {
  const db = ensureDb();
  const before = db.offers.length;
  db.offers = db.offers.filter((o) => o.id !== offerId);
  persistDb(db);
  return db.offers.length < before;
}

export function addReview(
  businessId: string,
  payload: { author_name: string; locality: string; rating: number; comment: string }
): Review | null {
  const db = ensureDb();
  const bizIdx = db.businesses.findIndex((b) => b.id === businessId);
  if (bizIdx === -1) return null;

  const review: Review = {
    id: `rev_${Date.now()}`,
    business_id: businessId,
    author_name: payload.author_name,
    locality: payload.locality || 'Indiranagar',
    rating: Math.max(1, Math.min(5, Number(payload.rating) || 5)),
    comment: payload.comment,
    created_at: new Date().toISOString(),
  };

  db.reviews.unshift(review);
  const bizReviews = db.reviews.filter((r) => r.business_id === businessId);
  const avg = bizReviews.reduce((acc, r) => acc + r.rating, 0) / bizReviews.length;
  db.businesses[bizIdx].rating = Number(avg.toFixed(1));
  db.businesses[bizIdx].review_count = db.businesses[bizIdx].review_count + 1;

  persistDb(db);
  return review;
}

export function listVerifications(): VerificationWithBusiness[] {
  const db = ensureDb();
  return db.verificationRequests
    .map((ver) => {
      const business = db.businesses.find((b) => b.id === ver.business_id);
      if (!business) return null;
      const products = db.products.filter((p) => p.business_id === ver.business_id);
      return {
        ...ver,
        business,
        products,
      };
    })
    .filter((v): v is VerificationWithBusiness => v !== null);
}

export function updateVerification(
  verificationId: string,
  updates: {
    status?: VerificationPipelineStatus;
    doc_verified_govt?: boolean;
    location_validated?: boolean;
    visit_date?: string;
    sample_quality_check?: 'Pending' | 'Passed' | 'Flagged';
    price_record_validated?: boolean;
    price_comparisons?: PriceComparisonItem[];
    inspector_notes?: string;
    next_review_date?: string;
  }
): VerificationWithBusiness | null {
  const db = ensureDb();
  const idx = db.verificationRequests.findIndex((v) => v.id === verificationId);
  if (idx === -1) return null;

  const updated: VerificationRequest = {
    ...db.verificationRequests[idx],
    ...updates,
    last_reviewed_at: new Date().toISOString(),
  };
  db.verificationRequests[idx] = updated;

  const bizIdx = db.businesses.findIndex((b) => b.id === updated.business_id);
  if (bizIdx !== -1 && updates.status) {
    if (updates.status === 'verified') {
      db.businesses[bizIdx].is_verified = true;
      db.businesses[bizIdx].verification_status = 'verified';
    } else if (updates.status === 'rejected') {
      db.businesses[bizIdx].is_verified = false;
      db.businesses[bizIdx].verification_status = 'rejected';
    } else {
      db.businesses[bizIdx].is_verified = false;
      db.businesses[bizIdx].verification_status = 'pending';
    }
  }

  persistDb(db);
  const business = db.businesses[bizIdx];
  const products = db.products.filter((p) => p.business_id === updated.business_id);
  return { ...updated, business, products };
}

export function logInteraction(payload: {
  business_id: string;
  product_id?: string;
  offer_id?: string;
  item_label?: string;
  event_type: InteractionEventType;
  locality?: string;
  device_type?: 'Mobile' | 'Desktop';
}): InteractionLog {
  const db = ensureDb();
  const log: InteractionLog = {
    id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    business_id: payload.business_id,
    product_id: payload.product_id,
    offer_id: payload.offer_id,
    item_label: payload.item_label,
    event_type: payload.event_type,
    locality: payload.locality || 'Indiranagar',
    timestamp: new Date().toISOString(),
    device_type: payload.device_type || 'Desktop',
  };
  db.interactionLogs.unshift(log);
  persistDb(db);
  return log;
}

export function getVendorAnalytics(businessId: string): VendorAnalyticsSummary {
  const db = ensureDb();
  const biz = db.businesses.find((b) => b.id === businessId) || db.businesses[0];
  const logs = db.interactionLogs.filter((l) => l.business_id === biz.id);
  const products = db.products.filter((p) => p.business_id === biz.id);
  const offers = db.offers.filter((o) => o.business_id === biz.id);

  // Base baseline volumes combined with live interaction logs so new clicks increment live
  const baseViews = biz.id === 'biz_1' ? 1840 : 620 + biz.review_count * 4;
  const baseClicks = biz.id === 'biz_1' ? 742 : 240 + products.length * 32;
  const baseCalls = biz.id === 'biz_1' ? 68 : 22 + Math.floor(biz.review_count * 0.2);
  const baseWa = biz.id === 'biz_1' ? 148 : 44 + Math.floor(biz.review_count * 0.35);
  const baseOffers = biz.id === 'biz_1' ? 196 : 38 + offers.length * 18;

  const liveViews = logs.filter((l) => l.event_type === 'page_view').length;
  const liveClicks = logs.filter((l) => l.event_type === 'product_click').length;
  const liveCalls = logs.filter((l) => l.event_type === 'enquiry_call').length;
  const liveWa = logs.filter((l) => l.event_type === 'enquiry_whatsapp').length;
  const liveOffers = logs.filter((l) => l.event_type === 'offer_click').length;

  const totalViews = baseViews + liveViews;
  const totalClicks = baseClicks + liveClicks;
  const totalCalls = baseCalls + liveCalls;
  const totalWa = baseWa + liveWa;
  const totalEnquiries = totalCalls + totalWa;
  const totalOffers = baseOffers + liveOffers;

  const weekly_trends = [
    { day: 'Mon', views: Math.round(totalViews * 0.11), enquiries: Math.round(totalEnquiries * 0.1) },
    { day: 'Tue', views: Math.round(totalViews * 0.12), enquiries: Math.round(totalEnquiries * 0.12) },
    { day: 'Wed', views: Math.round(totalViews * 0.14), enquiries: Math.round(totalEnquiries * 0.13) },
    { day: 'Thu', views: Math.round(totalViews * 0.13), enquiries: Math.round(totalEnquiries * 0.14) },
    { day: 'Fri', views: Math.round(totalViews * 0.16), enquiries: Math.round(totalEnquiries * 0.16) },
    { day: 'Sat', views: Math.round(totalViews * 0.19), enquiries: Math.round(totalEnquiries * 0.2) },
    { day: 'Sun', views: Math.round(totalViews * 0.15) + liveViews, enquiries: Math.round(totalEnquiries * 0.15) + liveCalls + liveWa },
  ];

  const peak_hours = [
    { hour: '7 AM', visits: 42 },
    { hour: '9 AM', visits: 168 },
    { hour: '11 AM', visits: 142 },
    { hour: '1 PM', visits: 88 },
    { hour: '3 PM', visits: 64 },
    { hour: '5 PM', visits: 186 },
    { hour: '7 PM', visits: 234 + liveClicks * 2 },
    { hour: '9 PM', visits: 112 },
  ];

  const topProducts = products.map((p, i) => {
    const liveCount = logs.filter((l) => l.product_id === p.id).length;
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      type: 'Product' as const,
      views: Math.max(90, 410 - i * 75 + liveCount * 4),
      clicks: Math.max(32, 165 - i * 32 + liveCount),
    };
  });

  const topOffers = offers.map((o, i) => {
    const liveCount = logs.filter((l) => l.offer_id === o.id).length;
    return {
      id: o.id,
      name: o.title,
      category: `${o.discount_percentage}% Off · ${o.coupon_code}`,
      type: 'Offer' as const,
      views: Math.max(70, 290 - i * 65 + liveCount * 3),
      clicks: Math.max(24, 128 - i * 28 + liveCount),
    };
  });

  const top_items = [...topProducts, ...topOffers].sort((a, b) => b.clicks - a.clicks).slice(0, 6);

  // Locality distribution with live log adjustments
  const localityCounts: Record<string, number> = {
    Indiranagar: biz.locality === 'Indiranagar' ? 55 : 24,
    Halasuru: biz.locality === 'Halasuru' ? 48 : 22,
    Domlur: biz.locality === 'Domlur' ? 46 : 15,
    Koramangala: biz.locality === 'Koramangala' ? 52 : 8,
  };
  for (const log of logs) {
    localityCounts[log.locality] = (localityCounts[log.locality] || 0) + 1;
  }
  const totalLoc = Object.values(localityCounts).reduce((a, b) => a + b, 0) || 1;
  const colors = ['#E05A2B', '#0F766E', '#F59E0B', '#64748B', '#10B981'];
  const locality_breakdown = Object.entries(localityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([locality, count], idx) => ({
      locality,
      count,
      percentage: Math.round((count / totalLoc) * 100),
      color: colors[idx % colors.length],
    }));

  // Ensure percentages sum cleanly to 100
  const pctSum = locality_breakdown.reduce((acc, item) => acc + item.percentage, 0);
  if (locality_breakdown.length > 0 && pctSum !== 100) {
    locality_breakdown[0].percentage += 100 - pctSum;
  }

  return {
    business_id: biz.id,
    kpis: {
      profile_views: {
        value: totalViews,
        growth: 18.4,
        sparkline: [210, 240, 235, 280, 310, 345, 390],
      },
      product_clicks: {
        value: totalClicks,
        growth: 24.1,
        sparkline: [82, 95, 104, 118, 129, 146, 168],
      },
      enquiries: {
        value: totalEnquiries,
        call_count: totalCalls,
        whatsapp_count: totalWa,
        growth: 31.2,
        sparkline: [18, 22, 26, 29, 34, 41, 46],
      },
      offer_redemptions: {
        value: totalOffers,
        growth: 14.8,
        sparkline: [19, 24, 21, 28, 33, 36, 42],
      },
    },
    weekly_trends,
    peak_hours,
    top_items,
    locality_breakdown,
    recent_logs: logs.slice(0, 15),
  };
}
