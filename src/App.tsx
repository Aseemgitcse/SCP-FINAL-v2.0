import React, { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api';
import { PortalLanguage } from './lib/i18n';
import { BusinessWithDetails } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, TopNav } from './components/TopNav';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CivicFooter } from './components/CivicFooter';
import { ToastBanner, ToastMessage } from './components/ToastBanner';
import { VendorOnboardingModal } from './components/VendorOnboardingModal';
import { BottomAiAssistant } from './components/BottomAiAssistant';
import { ExplorePage } from './pages/ExplorePage';
import { ShopDetailPage } from './pages/ShopDetailPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { VendorAnalyticsView } from './components/VendorAnalyticsView';
import { AdminVerificationPage } from './pages/AdminVerificationPage';

function parsePathToRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/shop/')) {
    const id = pathname.replace('/shop/', '').split('/')[0];
    if (id) return { page: 'shop', id };
  }
  if (pathname.startsWith('/vendor/analytics')) {
    return { page: 'vendor-analytics' };
  }
  if (pathname.startsWith('/vendor')) {
    return { page: 'vendor-dashboard' };
  }
  if (pathname.startsWith('/admin/verification')) {
    return { page: 'admin-verification' };
  }
  return { page: 'explore' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathToRoute(typeof window !== 'undefined' ? window.location.pathname : '/explore')
  );
  const [businesses, setBusinesses] = useState<BusinessWithDetails[]>([]);
  const [selectedVendorBizId, setSelectedVendorBizId] = useState<string>('biz_1');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // GIGW Accessibility & Localization Preferences
  const [language, setLanguage] = useState<PortalLanguage>('en');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-sm', 'font-md', 'font-lg');
    root.classList.add(`font-${fontScale}`);
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [fontScale, highContrast]);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = String(Date.now());
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  }, []);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parsePathToRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshBusinesses = useCallback(async () => {
    try {
      const data = await api.listBusinesses();
      setBusinesses(data);
      setRefreshTrigger((n) => n + 1);
      if (data.length > 0 && !data.some((b) => b.id === selectedVendorBizId)) {
        setSelectedVendorBizId(data[0].id);
      }
    } catch {
      // handled in page views
    }
  }, [selectedVendorBizId]);

  useEffect(() => {
    refreshBusinesses();
  }, []);

  const portalCounts = {
    verifiedCount: businesses.filter((b) => b.is_verified).length,
    offersCount: businesses.reduce((acc, b) => acc + b.offers.filter((o) => o.is_active).length, 0),
    productsCount: businesses.reduce((acc, b) => acc + b.products.length, 0),
    wardsCount: new Set(businesses.map((b) => b.locality)).size || 4,
  };

  return (
    <div className="min-h-screen text-[#0F172A] flex flex-col">
      <TopNav
        route={route}
        onNavigate={navigate}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        language={language}
        onChangeLanguage={setLanguage}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast((v) => !v)}
      />

      <main id="main-content" className="flex-1">
        <ErrorBoundary>
          {route.page === 'explore' && (
            <ExplorePage
              onSelectShop={(id) => navigate(`/shop/${id}`)}
              onNavigate={navigate}
              onOpenOnboarding={() => setOnboardingOpen(true)}
              onNotify={notify}
              refreshTrigger={refreshTrigger}
              language={language}
              allBusinessesCount={portalCounts}
            />
          )}

          {route.page === 'shop' && (
            <ShopDetailPage
              shopId={route.id}
              onBack={() => navigate('/explore')}
              onNotify={notify}
            />
          )}

          {route.page === 'vendor-dashboard' && (
            <VendorDashboardPage
              businesses={businesses}
              selectedBusinessId={selectedVendorBizId}
              onSelectBusinessId={setSelectedVendorBizId}
              onRefreshBusinesses={refreshBusinesses}
              onOpenOnboarding={() => setOnboardingOpen(true)}
              onViewPublicShop={(id) => navigate(`/shop/${id}`)}
              onNotify={notify}
            />
          )}

          {route.page === 'vendor-analytics' && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
              <VendorAnalyticsView
                businesses={businesses}
                selectedBusinessId={selectedVendorBizId}
                onSelectBusinessId={setSelectedVendorBizId}
                showBusinessPicker
              />
            </div>
          )}

          {route.page === 'admin-verification' && (
            <AdminVerificationPage
              onRefreshBusinesses={refreshBusinesses}
              onNotify={notify}
            />
          )}
        </ErrorBoundary>
      </main>

      <CivicFooter onNavigate={navigate} onOpenOnboarding={() => setOnboardingOpen(true)} />

      <MobileBottomNav route={route} onNavigate={navigate} />

      <VendorOnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onCreated={async (created) => {
          await refreshBusinesses();
          setSelectedVendorBizId(created.id);
          navigate('/vendor/dashboard');
        }}
        onNotify={notify}
      />

      <BottomAiAssistant currentPage={route.page} />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
