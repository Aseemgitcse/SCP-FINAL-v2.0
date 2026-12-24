import {
  Business,
  BusinessWithDetails,
  InteractionEventType,
  Offer,
  PriceComparisonItem,
  Product,
  Review,
  UserProfile,
  VendorAnalyticsSummary,
  VerificationPipelineStatus,
  VerificationWithBusiness,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getUsers: () => request<UserProfile[]>('/api/users'),

  listBusinesses: (params?: {
    search?: string;
    category?: string;
    locality?: string;
    verifiedOnly?: boolean;
    activeOffersOnly?: boolean;
  }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.locality && params.locality !== 'All Localities') qs.set('locality', params.locality);
    if (params?.verifiedOnly) qs.set('verifiedOnly', 'true');
    if (params?.activeOffersOnly) qs.set('activeOffersOnly', 'true');
    const query = qs.toString();
    return request<BusinessWithDetails[]>(`/api/businesses${query ? `?${query}` : ''}`);
  },

  getBusiness: (id: string) => request<BusinessWithDetails>(`/api/businesses/${id}`),

  createBusiness: (payload: {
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
  }) =>
    request<BusinessWithDetails>('/api/businesses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBusiness: (id: string, updates: Partial<Business>) =>
    request<BusinessWithDetails>(`/api/businesses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  addProduct: (businessId: string, payload: Omit<Product, 'id' | 'business_id'>) =>
    request<Product>(`/api/businesses/${businessId}/products`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProduct: (productId: string, updates: Partial<Product>) =>
    request<Product>(`/api/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  deleteProduct: (productId: string) =>
    request<{ deleted: boolean }>(`/api/products/${productId}`, {
      method: 'DELETE',
    }),

  addOffer: (businessId: string, payload: Omit<Offer, 'id' | 'business_id'>) =>
    request<Offer>(`/api/businesses/${businessId}/offers`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateOffer: (offerId: string, updates: Partial<Offer>) =>
    request<Offer>(`/api/offers/${offerId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  deleteOffer: (offerId: string) =>
    request<{ deleted: boolean }>(`/api/offers/${offerId}`, {
      method: 'DELETE',
    }),

  addReview: (
    businessId: string,
    payload: { author_name: string; locality: string; rating: number; comment: string }
  ) =>
    request<Review>(`/api/businesses/${businessId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listVerifications: () => request<VerificationWithBusiness[]>('/api/verifications'),

  updateVerification: (
    id: string,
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
  ) =>
    request<VerificationWithBusiness>(`/api/verifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  logInteraction: (payload: {
    business_id: string;
    product_id?: string;
    offer_id?: string;
    item_label?: string;
    event_type: InteractionEventType;
    locality?: string;
    device_type?: 'Mobile' | 'Desktop';
  }) =>
    request('/api/analytics/log', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        device_type:
          payload.device_type ||
          (typeof window !== 'undefined' && window.innerWidth < 768 ? 'Mobile' : 'Desktop'),
      }),
    }).catch(() => null),

  getVendorAnalytics: (businessId: string) =>
    request<VendorAnalyticsSummary>(`/api/analytics/vendor/${businessId}`),

  getMarketInsights: (businessId: string) =>
    request<{ source: string; recommendations: string[] }>('/api/ai/market-insights', {
      method: 'POST',
      body: JSON.stringify({ businessId }),
    }),

  askAssistant: (
    messages: { role: 'user' | 'assistant'; text: string }[],
    currentPage?: string
  ) =>
    request<{ reply: string }>('/api/ai/assistant', {
      method: 'POST',
      body: JSON.stringify({ messages, currentPage }),
    }),
};
