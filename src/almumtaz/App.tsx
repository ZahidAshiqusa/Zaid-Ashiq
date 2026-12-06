import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Overlays } from './components/Overlays';
import './almumtaz.css';
import { FirstVisitSplash } from './components/FirstVisitSplash';
import { ScrollLogoBackdrop } from './components/ScrollLogoBackdrop';
import { GamingAppShell } from '@/components/GamingAppShell';
import { playGameSound } from '@/lib/gamingSound';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { BranchesPage } from './pages/BranchesPage';
import { FeedbackPage, PolicyOrInfoPage } from './pages/CmsPages';
import { AdminPage } from './pages/AdminPage';

const StorefrontLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <GamingAppShell
    activeModule="almumtaz"
    moduleCode="COMMERCE // SECTOR 01"
    moduleTitle="Al Mumtaz Electronics HUD"
    hideFooter
  >
    <div className="almumtaz-hud-surface relative flex-1 flex flex-col bg-transparent text-slate-100">
      <ScrollLogoBackdrop />
      <div className="relative z-10 flex-1 flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Overlays />
      </div>
    </div>
  </GamingAppShell>
);

export const App: React.FC = () => {
  // Interactive gaming sound feedback across storefront buttons and navigation
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a');
      if (interactive) {
        playGameSound('click');
      }
    };
    document.addEventListener('click', onPointerDown, true);
    return () => document.removeEventListener('click', onPointerDown, true);
  }, []);

  return (
    <div className="almumtaz-theme min-h-screen bg-[#050811] text-slate-100">
      <BrowserRouter basename="/almumtaz">
        <StoreProvider>
          <FirstVisitSplash />
          <Routes>
            {/* Strictly Hidden /admin Control Center — Zero Links Anywhere on Storefront */}
            <Route path="/admin" element={<AdminPage />} />

            {/* Public Storefront Routes */}
            <Route path="/" element={<StorefrontLayout><HomePage /></StorefrontLayout>} />
            <Route path="/shop" element={<StorefrontLayout><ShopPage /></StorefrontLayout>} />
            <Route path="/product/:slug" element={<StorefrontLayout><ProductDetailPage /></StorefrontLayout>} />
            <Route path="/buy-on-installment" element={<Navigate to="/shop" replace />} />
            <Route path="/track-order" element={<StorefrontLayout><TrackOrderPage /></StorefrontLayout>} />
            <Route path="/branches" element={<StorefrontLayout><BranchesPage /></StorefrontLayout>} />
            <Route path="/feedback" element={<StorefrontLayout><FeedbackPage /></StorefrontLayout>} />
            <Route path="/about" element={<StorefrontLayout><PolicyOrInfoPage mode="about" /></StorefrontLayout>} />
            <Route path="/careers" element={<StorefrontLayout><PolicyOrInfoPage mode="careers" /></StorefrontLayout>} />
            <Route path="/faq" element={<StorefrontLayout><PolicyOrInfoPage mode="faq" /></StorefrontLayout>} />
            <Route path="/contact" element={<StorefrontLayout><PolicyOrInfoPage mode="contact" /></StorefrontLayout>} />
            <Route path="/policies/:slug" element={<StorefrontLayout><PolicyOrInfoPage mode="policy" /></StorefrontLayout>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </StoreProvider>
      </BrowserRouter>
    </div>
  );
};

export default App;
