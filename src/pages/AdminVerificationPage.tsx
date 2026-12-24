import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MapPin,
  Plus,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  PriceComparisonItem,
  VerificationPipelineStatus,
  VerificationWithBusiness,
} from '../types';

type PipelineFilter = 'all' | 'pending_review' | 'under_investigation' | 'verified' | 'rejected';

interface AdminVerificationPageProps {
  onRefreshBusinesses: () => Promise<void>;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const STATUS_DISPLAY: Record<VerificationPipelineStatus, { label: string; style: string }> = {
  submitted: { label: 'Pending Review', style: 'bg-amber-50 text-amber-800' },
  under_review: { label: 'Under Investigation', style: 'bg-blue-50 text-blue-800' },
  site_visited: { label: 'Site Visited', style: 'bg-indigo-50 text-indigo-800' },
  verified: { label: 'Verified', style: 'bg-[#ECFDF5] text-[#0F766E]' },
  rejected: { label: 'Rejected', style: 'bg-red-50 text-[#EF4444]' },
};

export const AdminVerificationPage: React.FC<AdminVerificationPageProps> = ({
  onRefreshBusinesses,
  onNotify,
}) => {
  const [items, setItems] = useState<VerificationWithBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PipelineFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Workbench editable state
  const [docVerifiedGovt, setDocVerifiedGovt] = useState(false);
  const [locationValidated, setLocationValidated] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [sampleQualityCheck, setSampleQualityCheck] = useState<'Pending' | 'Passed' | 'Flagged'>('Pending');
  const [priceRecordValidated, setPriceRecordValidated] = useState(false);
  const [inspectorNotes, setInspectorNotes] = useState('');
  const [nextReviewDate, setNextReviewDate] = useState('');
  const [priceComparisons, setPriceComparisons] = useState<PriceComparisonItem[]>([]);

  // New price comparison row inputs
  const [newCompProduct, setNewCompProduct] = useState('');
  const [newCompVendorPrice, setNewCompVendorPrice] = useState('');
  const [newCompMarketPrice, setNewCompMarketPrice] = useState('');
  const [newCompUnit, setNewCompUnit] = useState('Unit');

  const loadVerifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listVerifications();
      setItems(data);
      if (data.length > 0) {
        setSelectedId((prev) => (prev && data.some((d) => d.id === prev) ? prev : data[0].id));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVerifications();
  }, [loadVerifications]);

  const selected = items.find((i) => i.id === selectedId) || null;

  useEffect(() => {
    if (!selected) return;
    setDocVerifiedGovt(selected.doc_verified_govt);
    setLocationValidated(selected.location_validated);
    setVisitDate(selected.visit_date || '');
    setSampleQualityCheck(selected.sample_quality_check);
    setPriceRecordValidated(selected.price_record_validated);
    setInspectorNotes(selected.inspector_notes || '');
    setNextReviewDate(selected.next_review_date || '');
    setPriceComparisons(selected.price_comparisons || []);
  }, [selected?.id]);

  const filteredItems = items.filter((item) => {
    if (filter === 'pending_review') return item.status === 'submitted';
    if (filter === 'under_investigation')
      return item.status === 'under_review' || item.status === 'site_visited';
    if (filter === 'verified') return item.status === 'verified';
    if (filter === 'rejected') return item.status === 'rejected';
    return true;
  });

  const counts = {
    all: items.length,
    pending_review: items.filter((i) => i.status === 'submitted').length,
    under_investigation: items.filter(
      (i) => i.status === 'under_review' || i.status === 'site_visited'
    ).length,
    verified: items.filter((i) => i.status === 'verified').length,
    rejected: items.filter((i) => i.status === 'rejected').length,
  };

  const handleAddPriceComparison = () => {
    if (!newCompProduct.trim() || !newCompVendorPrice || !newCompMarketPrice) return;
    const nextItem: PriceComparisonItem = {
      id: `pc_${Date.now()}`,
      product_name: newCompProduct.trim(),
      vendor_price: Number(newCompVendorPrice),
      market_avg_price: Number(newCompMarketPrice),
      unit: newCompUnit.trim() || 'Unit',
    };
    setPriceComparisons((prev) => [...prev, nextItem]);
    setNewCompProduct('');
    setNewCompVendorPrice('');
    setNewCompMarketPrice('');
  };

  const handleCommitVerification = async (nextStatus?: VerificationPipelineStatus) => {
    if (!selected) return;
    if (nextStatus === 'rejected' && inspectorNotes.trim().length < 5) {
      onNotify('Please enter inspector feedback notes before rejecting an application.', 'error');
      return;
    }

    setSaving(true);
    try {
      await api.updateVerification(selected.id, {
        status: nextStatus || selected.status,
        doc_verified_govt: docVerifiedGovt,
        location_validated: locationValidated,
        visit_date: visitDate,
        sample_quality_check: sampleQualityCheck,
        price_record_validated: priceRecordValidated,
        price_comparisons: priceComparisons,
        inspector_notes: inspectorNotes,
        next_review_date: nextReviewDate,
      });
      await Promise.all([loadVerifications(), onRefreshBusinesses()]);
      if (nextStatus === 'verified') {
        onNotify(`${selected.business.name} is now Verified and published live.`, 'success');
      } else if (nextStatus === 'rejected') {
        onNotify(`Verification rejected with feedback for ${selected.business.name}.`, 'info');
      } else {
        onNotify(`Saved inspection progress for ${selected.business.name}.`, 'success');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to save verification.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12 space-y-6">
      <div className="relative rounded-2xl overflow-hidden grad-box-hero">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/src/assets/images/culture_festive_rangoli_pattern_1797685136963.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1E1B4B]/90 via-[#134E4A]/85 to-[#7C2D12]/80"
          aria-hidden="true"
        />
        <div className="relative z-10 p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Business Verification Console
            </h1>
            <p className="text-sm text-amber-50/90">
              Audit registration credentials, record on-site neighborhood inspections, and validate fair market pricing.
            </p>
          </div>

          {/* Pipeline Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'pending_review', label: `Pending Review (${counts.pending_review})` },
                { id: 'under_investigation', label: `Under Investigation (${counts.under_investigation})` },
                { id: 'verified', label: `Verified (${counts.verified})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
              ] as { id: PipelineFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                  filter === tab.id ? 'bg-[#F59E0B] text-[#1F1209] shadow-sm' : 'text-white hover:bg-white/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-5 h-96 grad-box rounded-xl" />
          <div className="lg:col-span-7 h-96 grad-box rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Review Pipeline Table */}
          <div className="lg:col-span-5 grad-box rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">Submission Queue</h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {filteredItems.length} records
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No businesses in this verification stage.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isActive = item.id === selected?.id;
                  const st = STATUS_DISPLAY[item.status];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        isActive ? 'bg-[#FFF5F0]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-semibold text-sm text-slate-900 truncate">
                            {item.business.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.business.category} · {item.business.locality}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500 truncate">
                            {item.license_type}: {item.registration_number}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${st.style}`}
                        >
                          {st.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Inspection Workbench */}
          {selected ? (
            <div className="lg:col-span-7 grad-box-teal rounded-xl p-5 sm:p-6 space-y-6">
              {/* Business Summary Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {selected.business.name}
                    </h2>
                    {selected.status === 'verified' ? (
                      <ShieldCheck className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-amber-500" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E05A2B]" />
                    {selected.business.address}, {selected.business.locality}, {selected.business.city} –{' '}
                    {selected.business.pin_code}
                  </p>
                  <p className="text-xs font-mono text-slate-500">
                    Contact: {selected.business.contact_phone} · Document: {selected.doc_url}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-md whitespace-nowrap self-start ${
                    STATUS_DISPLAY[selected.status].style
                  }`}
                >
                  {STATUS_DISPLAY[selected.status].label}
                </span>
              </div>

              {/* 1. Submitted Registration & Products */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <FileText className="w-3.5 h-3.5 text-[#0F766E]" />
                    Uploaded Registration Credentials
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{selected.license_type}</p>
                  <p className="font-mono text-xs text-slate-600">{selected.registration_number}</p>
                  <p className="text-xs text-slate-500 truncate">File: {selected.doc_url}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <ClipboardCheck className="w-3.5 h-3.5 text-[#E05A2B]" />
                    Submitted Catalog Snapshot ({selected.products.length})
                  </div>
                  {selected.products.length === 0 ? (
                    <p className="text-xs text-slate-500">No itemized products uploaded yet.</p>
                  ) : (
                    <ul className="space-y-1 text-xs text-slate-700">
                      {selected.products.slice(0, 3).map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">{p.name}</span>
                          <span className="font-mono font-semibold tabular-nums shrink-0">
                            ₹{p.price}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* 2. Official Check Checklist */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Official Check Checklist
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 cursor-pointer">
                    <span className="text-xs font-semibold text-slate-800">
                      Document verified on govt portal
                    </span>
                    <input
                      type="checkbox"
                      checked={docVerifiedGovt}
                      onChange={(e) => setDocVerifiedGovt(e.target.checked)}
                      className="w-4 h-4 accent-[#0F766E]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 cursor-pointer">
                    <span className="text-xs font-semibold text-slate-800">
                      Location coordinates validated
                    </span>
                    <input
                      type="checkbox"
                      checked={locationValidated}
                      onChange={(e) => setLocationValidated(e.target.checked)}
                      className="w-4 h-4 accent-[#0F766E]"
                    />
                  </label>
                </div>
              </div>

              {/* 3. On-Site Inspection Log */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  On-Site Inspection Log
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Team Site Visit Date</label>
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">
                      Sample Product Quality Check
                    </label>
                    <select
                      value={sampleQualityCheck}
                      onChange={(e) =>
                        setSampleQualityCheck(e.target.value as 'Pending' | 'Passed' | 'Flagged')
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs bg-white"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Passed">Passed</option>
                      <option value="Flagged">Flagged</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">Price Record Validation</label>
                    <button
                      type="button"
                      onClick={() => setPriceRecordValidated((v) => !v)}
                      className={`w-full h-9 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        priceRecordValidated
                          ? 'bg-[#ECFDF5] border-[#10B981] text-[#0F766E]'
                          : 'bg-white border-[#E2E8F0] text-slate-700'
                      }`}
                    >
                      {priceRecordValidated ? 'Validated Fair' : 'Mark Validated'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Price Comparison Tool */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Price Comparison Tool (Community Fairness Check)
                  </h3>
                  <span className="text-xs text-slate-500">Vendor rate vs local market average</span>
                </div>

                {priceComparisons.length > 0 && (
                  <div className="border border-[#E2E8F0] rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-[#E2E8F0]">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Product / Service</th>
                          <th className="py-2 px-3 font-semibold text-right">Vendor Price</th>
                          <th className="py-2 px-3 font-semibold text-right">Market Avg</th>
                          <th className="py-2 px-3 font-semibold text-right">Variance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {priceComparisons.map((pc) => {
                          const diffPct = Math.round(
                            ((pc.vendor_price - pc.market_avg_price) / (pc.market_avg_price || 1)) * 100
                          );
                          return (
                            <tr key={pc.id}>
                              <td className="py-2 px-3 font-medium text-slate-900">
                                {pc.product_name}{' '}
                                <span className="text-slate-400 font-normal">({pc.unit})</span>
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900">
                                ₹{pc.vendor_price}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-slate-600">
                                ₹{pc.market_avg_price}
                              </td>
                              <td
                                className={`py-2 px-3 text-right font-mono font-semibold ${
                                  diffPct <= 5 ? 'text-[#0F766E]' : 'text-[#EF4444]'
                                }`}
                              >
                                {diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={newCompProduct}
                    onChange={(e) => setNewCompProduct(e.target.value)}
                    placeholder="Item name"
                    className="sm:col-span-4 h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                  />
                  <input
                    type="number"
                    value={newCompVendorPrice}
                    onChange={(e) => setNewCompVendorPrice(e.target.value)}
                    placeholder="Vendor ₹"
                    className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
                  />
                  <input
                    type="number"
                    value={newCompMarketPrice}
                    onChange={(e) => setNewCompMarketPrice(e.target.value)}
                    placeholder="Market ₹"
                    className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={newCompUnit}
                    onChange={(e) => setNewCompUnit(e.target.value)}
                    placeholder="Unit"
                    className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddPriceComparison}
                    className="sm:col-span-2 h-9 inline-flex items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {/* 5. Inspector Notes, Scheduler & Decision Controls */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Inspector Notes & Audit Feedback
                    </label>
                    <textarea
                      rows={2}
                      value={inspectorNotes}
                      onChange={(e) => setInspectorNotes(e.target.value)}
                      placeholder="Record document findings, hygiene/quality notes, or rejection reason..."
                      className="w-full p-2.5 rounded-lg border border-[#E2E8F0] text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Next Periodic Re-Evaluation
                    </label>
                    <input
                      type="date"
                      value={nextReviewDate}
                      onChange={(e) => setNextReviewDate(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleCommitVerification('under_review')}
                      className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Save Investigation Log
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleCommitVerification('site_visited')}
                      className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Mark Site Visited
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleCommitVerification('rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-[#EF4444] cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject with Feedback
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleCommitVerification('verified')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve & Publish Verified Status
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-7 grad-box rounded-xl p-10 text-center text-sm text-slate-500">
              Select a vendor submission from the left queue to inspect credentials and pricing.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
