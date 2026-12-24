export type UserRole = 'customer' | 'vendor' | 'admin';

export type BusinessCategory =
  | 'Grocery & Daily Needs'
  | 'Tailors & Apparel'
  | 'Street Food & Eateries'
  | 'Home Bakers'
  | 'Local Artisans'
  | 'Services';

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  'Grocery & Daily Needs',
  'Tailors & Apparel',
  'Street Food & Eateries',
  'Home Bakers',
  'Local Artisans',
  'Services',
];

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type VerificationPipelineStatus =
  | 'submitted'
  | 'under_review'
  | 'site_visited'
  | 'verified'
  | 'rejected';

export type InteractionEventType =
  | 'page_view'
  | 'product_click'
  | 'enquiry_call'
  | 'enquiry_whatsapp'
  | 'offer_click';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  locality: string;
  joined_at: string;
}

export interface SubmittedDocuments {
  license_type: 'GSTIN' | 'FSSAI' | 'Trade License' | 'Shop & Establishment Act';
  registration_number: string;
  doc_url: string;
  submitted_at: string;
}

export interface Business {
  id: string;
  vendor_id: string;
  name: string;
  description: string;
  category: BusinessCategory;
  state: string;
  district: string;
  city: string;
  locality: string;
  pin_code: string;
  address: string;
  latitude: number;
  longitude: number;
  contact_phone: string;
  whatsapp_number: string;
  cover_image: string;
  is_verified: boolean;
  verification_status: VerificationStatus;
  submitted_documents: SubmittedDocuments;
  rating: number;
  review_count: number;
  opening_hours: string;
  created_at: string;
}

export interface Product {
  id: string;
  business_id: string;
  name: string;
  description: string;
  price: number;
  original_price?: number;
  image_url: string;
  category: string;
  in_stock: boolean;
  unit?: string;
}

export interface Offer {
  id: string;
  business_id: string;
  title: string;
  description: string;
  discount_percentage: number;
  coupon_code: string;
  valid_until: string;
  is_active: boolean;
}

export interface PriceComparisonItem {
  id: string;
  product_name: string;
  vendor_price: number;
  market_avg_price: number;
  unit: string;
}

export interface VerificationRequest {
  id: string;
  business_id: string;
  license_type: SubmittedDocuments['license_type'];
  registration_number: string;
  doc_url: string;
  status: VerificationPipelineStatus;
  doc_verified_govt: boolean;
  location_validated: boolean;
  visit_date: string;
  sample_quality_check: 'Pending' | 'Passed' | 'Flagged';
  price_record_validated: boolean;
  price_comparisons: PriceComparisonItem[];
  inspector_notes: string;
  next_review_date: string;
  last_reviewed_at: string;
}

export interface InteractionLog {
  id: string;
  business_id: string;
  product_id?: string;
  offer_id?: string;
  item_label?: string;
  event_type: InteractionEventType;
  locality: string;
  timestamp: string;
  device_type: 'Mobile' | 'Desktop';
}

export interface Review {
  id: string;
  business_id: string;
  author_name: string;
  locality: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface BusinessWithDetails extends Business {
  products: Product[];
  offers: Offer[];
  reviews: Review[];
  verification?: VerificationRequest;
}

export interface VerificationWithBusiness extends VerificationRequest {
  business: Business;
  products: Product[];
}

export interface VendorAnalyticsSummary {
  business_id: string;
  kpis: {
    profile_views: { value: number; growth: number; sparkline: number[] };
    product_clicks: { value: number; growth: number; sparkline: number[] };
    enquiries: { value: number; call_count: number; whatsapp_count: number; growth: number; sparkline: number[] };
    offer_redemptions: { value: number; growth: number; sparkline: number[] };
  };
  weekly_trends: { day: string; views: number; enquiries: number }[];
  peak_hours: { hour: string; visits: number }[];
  top_items: {
    id: string;
    name: string;
    category: string;
    type: 'Product' | 'Offer';
    views: number;
    clicks: number;
  }[];
  locality_breakdown: { locality: string; count: number; percentage: number; color: string }[];
  recent_logs: InteractionLog[];
}

export interface DatabaseState {
  users: UserProfile[];
  businesses: Business[];
  products: Product[];
  offers: Offer[];
  verificationRequests: VerificationRequest[];
  interactionLogs: InteractionLog[];
  reviews: Review[];
}
