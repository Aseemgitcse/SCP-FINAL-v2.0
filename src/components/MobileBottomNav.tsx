import React from 'react';
import { BarChart3, Compass, ShieldCheck, Store } from 'lucide-react';
import { AppRoute } from './TopNav';

interface MobileBottomNavProps {
  route: AppRoute;
  onNavigate: (path: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ route, onNavigate }) => {
  const items = [
    {
      label: 'Explore',
      path: '/explore',
      active: route.page === 'explore' || route.page === 'shop',
      icon: Compass,
    },
    {
      label: 'Vendor',
      path: '/vendor/dashboard',
      active: route.page === 'vendor-dashboard',
      icon: Store,
    },
    {
      label: 'Analytics',
      path: '/vendor/analytics',
      active: route.page === 'vendor-analytics',
      icon: BarChart3,
    },
    {
      label: 'Verify',
      path: '/admin/verification',
      active: route.page === 'admin-verification',
      icon: ShieldCheck,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2E8F0] h-14 flex items-center justify-around px-2"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.path}
            type="button"
            onClick={() => onNavigate(item.path)}
            className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              item.active ? 'text-[#E05A2B] font-semibold' : 'text-slate-600'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
