import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Eye,
  Lightbulb,
  MessageSquare,
  MousePointerClick,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { api } from '../lib/api';
import { BusinessWithDetails, VendorAnalyticsSummary } from '../types';
import {
  LocalityDonutChart,
  PeakHoursBarChart,
  Sparkline,
  WeeklyTrendsChart,
} from './AnalyticsCharts';

interface VendorAnalyticsViewProps {
  businesses: BusinessWithDetails[];
  selectedBusinessId: string;
  onSelectBusinessId?: (id: string) => void;
  showBusinessPicker?: boolean;
}

const EVENT_LABEL: Record<string, string> = {
  page_view: 'Profile View',
  product_click: 'Product Click',
  enquiry_call: 'Phone Call Enquiry',
  enquiry_whatsapp: 'WhatsApp Enquiry',
  offer_click: 'Offer Claimed',
};

export const VendorAnalyticsView: React.FC<VendorAnalyticsViewProps> = ({
  businesses,
  selectedBusinessId,
  onSelectBusinessId,
  showBusinessPicker = true,
}) => {
  const [analytics, setAnalytics] = useState<VendorAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<string[] | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const loadAnalytics = useCallback(async () => {
    if (!selectedBusinessId) return;
    setLoading(true);
    try {
      const data = await api.getVendorAnalytics(selectedBusinessId);
      setAnalytics(data);
    } finally {
      setLoading(false);
    }
  }, [selectedBusinessId]);

  useEffect(() => {
    loadAnalytics();
    setInsights(null);
  }, [loadAnalytics]);

  const handleGenerateBrief = async () => {
    setLoadingInsights(true);
    try {
      const res = await api.getMarketInsights(selectedBusinessId);
      setInsights(res.recommendations);
    } finally {
      setLoadingInsights(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 grad-box rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 grad-box rounded-xl" />
          <div className="lg:col-span-5 h-72 grad-box rounded-xl" />
        </div>
      </div>
    );
  }

  const currentBiz = businesses.find((b) => b.id === selectedBusinessId) || businesses[0];
  const maxItemClicks = Math.max(...analytics.top_items.map((item) => item.clicks), 1);

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
            Market Analytics
          </h2>
          <p className="text-sm text-slate-600">
            Neighborhood footfall intent, enquiry triggers, and hyperlocal ward distribution
            {currentBiz ? ` for ${currentBiz.name}` : ''}.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {showBusinessPicker && businesses.length > 0 && onSelectBusinessId && (
            <select
              aria-label="Select shop for analytics"
              value={selectedBusinessId}
              onChange={(e) => onSelectBusinessId(e.target.value)}
              className="h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg text-sm font-medium text-slate-900 focus:outline-none focus:border-[#E05A2B]"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={loadAnalytics}
            className="h-10 inline-flex items-center gap-1.5 px-3.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* 1. Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="grad-box-warm rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              Total Profile Views
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {analytics.kpis.profile_views.value.toLocaleString('en-IN')}
            </p>
            <p className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F766E] tabular-nums">
              <ArrowUpRight className="w-3.5 h-3.5" />+{analytics.kpis.profile_views.growth}% vs last week
            </p>
          </div>
          <Sparkline values={analytics.kpis.profile_views.sparkline} color="#E05A2B" />
        </div>

        <div className="grad-box-teal rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MousePointerClick className="w-3.5 h-3.5 text-slate-400" />
              Product Clicks
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {analytics.kpis.product_clicks.value.toLocaleString('en-IN')}
            </p>
            <p className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F766E] tabular-nums">
              <ArrowUpRight className="w-3.5 h-3.5" />+{analytics.kpis.product_clicks.growth}% vs last week
            </p>
          </div>
          <Sparkline values={analytics.kpis.product_clicks.sparkline} color="#0F766E" />
        </div>

        <div className="grad-box-teal rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              Customer Enquiries
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {analytics.kpis.enquiries.value.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              {analytics.kpis.enquiries.whatsapp_count} WhatsApp · {analytics.kpis.enquiries.call_count} Calls
            </p>
          </div>
          <Sparkline values={analytics.kpis.enquiries.sparkline} color="#10B981" />
        </div>

        <div className="grad-box-warm rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              Offer Redemptions
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {analytics.kpis.offer_redemptions.value.toLocaleString('en-IN')}
            </p>
            <p className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F766E] tabular-nums">
              <ArrowUpRight className="w-3.5 h-3.5" />+{analytics.kpis.offer_redemptions.growth}% vs last week
            </p>
          </div>
          <Sparkline values={analytics.kpis.offer_redemptions.sparkline} color="#F59E0B" />
        </div>
      </div>

      {/* Actionable Market Brief */}
      <div className="grad-box rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-4 h-4 text-[#E05A2B] shrink-0" />
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Neighborhood Merchandising Brief
              </h3>
              <p className="text-xs text-slate-500">
                Generate tailored timing, stock, and locality promotion recommendations from live traffic data.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerateBrief}
            disabled={loadingInsights}
            className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            {loadingInsights ? 'Analyzing...' : insights ? 'Refresh Market Brief' : 'Generate Market Brief'}
          </button>
        </div>

        {insights && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            {insights.map((rec, i) => (
              <div key={i} className="bg-[#F8FAFC] border border-slate-200/80 rounded-lg p-3.5 text-xs text-slate-700 leading-relaxed">
                <span className="font-mono font-semibold text-[#E05A2B] mr-1.5">0{i + 1}.</span>
                {rec}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Weekly Visitor Trends & 3. Peak Activity Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grad-box rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">Weekly Visitor Trends</h3>
            <p className="text-xs text-slate-500">Daily storefront profile views and customer enquiry momentum</p>
          </div>
          <WeeklyTrendsChart data={analytics.weekly_trends} />
        </div>

        <div className="lg:col-span-5 grad-box-teal rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">Peak Activity Hours</h3>
            <p className="text-xs text-slate-500">Hourly customer discovery concentration across the day</p>
          </div>
          <PeakHoursBarChart data={analytics.peak_hours} />
        </div>
      </div>

      {/* 4. Most Viewed Products & Offers + 5. Locality Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grad-box-warm rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Most Viewed Products & Offers
            </h3>
            <p className="text-xs text-slate-500">Ranked by neighborhood customer click-through volume</p>
          </div>

          {analytics.top_items.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Add products or offers to start tracking item-level interest.
            </p>
          ) : (
            <div className="space-y-3.5">
              {analytics.top_items.map((item) => {
                const barWidth = Math.max(10, Math.round((item.clicks / maxItemClicks) * 100));
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {item.type} · {item.category}
                        </p>
                      </div>
                      <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                        <span className="font-semibold text-slate-900">{item.clicks} clicks</span>
                        <span className="text-slate-400"> · {item.views} views</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${barWidth}%` }}
                        className={`h-full rounded-full ${
                          item.type === 'Offer' ? 'bg-[#0F766E]' : 'bg-[#E05A2B]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 grad-box rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">Locality Breakdown</h3>
            <p className="text-xs text-slate-500">Customer discovery distribution across nearby neighborhoods</p>
          </div>
          <LocalityDonutChart data={analytics.locality_breakdown} />
        </div>
      </div>

      {/* 6. Live Interaction Log */}
      <div className="grad-box rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">Live Interaction Log</h3>
            <p className="text-xs text-slate-500">Chronological feed of customer views, clicks, and enquiries</p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {analytics.recent_logs.length} recent events
          </span>
        </div>

        {analytics.recent_logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No customer interactions recorded yet for this shop.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-5 font-semibold">Event Type</th>
                  <th className="py-2.5 px-4 font-semibold">Listing / Action</th>
                  <th className="py-2.5 px-4 font-semibold">Locality</th>
                  <th className="py-2.5 px-4 font-semibold">Device</th>
                  <th className="py-2.5 px-5 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.recent_logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                      {EVENT_LABEL[log.event_type] || log.event_type}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 max-w-[260px] truncate">
                      {log.item_label || 'Storefront Interaction'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{log.locality}</td>
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{log.device_type}</td>
                    <td className="py-2.5 px-5 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
