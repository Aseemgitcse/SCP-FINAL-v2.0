import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BusinessWithDetails } from '../types';

interface ShopMapProps {
  businesses: BusinessWithDetails[];
  highlightedId?: string | null;
  onSelectShop: (id: string) => void;
  heightClass?: string;
}

export const ShopMap: React.FC<ShopMapProps> = ({
  businesses,
  highlightedId,
  onSelectShop,
  heightClass = 'h-[540px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.9718, 77.6412],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    if (businesses.length === 0) return;

    const bounds: L.LatLngExpression[] = [];

    businesses.forEach((biz) => {
      const isHighlighted = biz.id === highlightedId;
      const pinBg = isHighlighted
        ? '#E05A2B'
        : biz.is_verified
          ? '#0F766E'
          : '#475569';
      const scale = isHighlighted ? 'scale(1.16)' : 'scale(1)';

      const icon = L.divIcon({
        className: 'localroots-marker',
        html: `
          <div style="transform:${scale};transition:transform 150ms ease;display:flex;align-items:center;gap:4px;background:${pinBg};color:#fff;padding:5px 9px;border-radius:8px;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(15,23,42,0.22);border:2px solid #ffffff;">
            <span>${biz.is_verified ? '✓ ' : ''}${biz.name.split(' ').slice(0, 2).join(' ')}</span>
          </div>
        `,
        iconSize: [120, 30],
        iconAnchor: [60, 15],
      });

      const activeOffer = biz.offers.find((o) => o.is_active);
      const popupContainer = document.createElement('div');
      popupContainer.className = 'p-3.5 text-slate-900 space-y-2';
      popupContainer.innerHTML = `
        <div style="font-size:11px;color:#64748B;font-weight:500;">${biz.category} · ${biz.locality}</div>
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:14px;font-weight:700;color:#0F172A;line-height:1.25;">${biz.name}</div>
        <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:#334155;">
          <span>★ ${biz.rating.toFixed(1)} (${biz.review_count})</span>
          ${biz.is_verified ? '<span style="color:#0F766E;font-weight:600;">· Verified</span>' : ''}
        </div>
        ${
          activeOffer
            ? `<div style="background:#FEF3C7;color:#B45309;font-size:11px;font-weight:600;padding:4px 8px;border-radius:6px;">${activeOffer.title}</div>`
            : ''
        }
        <button data-shop-id="${biz.id}" style="width:100%;margin-top:4px;background:#E05A2B;color:#fff;border:none;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">
          View Shop & Offers
        </button>
      `;

      const btn = popupContainer.querySelector('button[data-shop-id]');
      btn?.addEventListener('click', () => {
        onSelectShop(biz.id);
      });

      const marker = L.marker([biz.latitude, biz.longitude], { icon })
        .bindPopup(popupContainer, { closeButton: true, maxWidth: 260 })
        .addTo(layer);

      markersByIdRef.current.set(biz.id, marker);
      bounds.push([biz.latitude, biz.longitude]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 15, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [36, 36], maxZoom: 14 });
    }
  }, [businesses, highlightedId, onSelectShop]);

  return (
    <div className="relative rounded-xl overflow-hidden grad-box-teal">
      <div ref={containerRef} className={`w-full ${heightClass} z-0`} />
      <div className="bg-white border-t border-[#E2E8F0] px-3.5 py-2.5 flex items-center justify-between text-xs text-slate-600">
        <span className="font-medium tabular-nums">
          {businesses.length} {businesses.length === 1 ? 'shop' : 'shops'} pinned
        </span>
        <span className="text-slate-500">Click any marker for details</span>
      </div>
    </div>
  );
};
