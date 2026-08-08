import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Background } from './Background';
import { ErrorBoundary } from './ErrorBoundary';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Home } from '../pages/Home';
import { Shop } from '../pages/Shop';
import { Rules } from '../pages/Rules';
import { HowToPlay } from '../pages/HowToPlay';
import { Admin } from '../pages/Admin';
import { Vote } from '../pages/Vote';
import { Cart } from '../pages/Cart';
import { Support } from '../pages/Support';
import { Discord } from '../pages/Discord';
import { Staff } from '../pages/Staff';
import { Checkout } from '../pages/Checkout';
import { CustomerOrder } from '../pages/CustomerOrder';
import { Maintenance } from './Maintenance';

export function AppContent() {
  const { siteSettings, announcements } = useStore();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (siteSettings.maintenanceMode && !isAdmin) {
    return (
      <>
        <Maintenance />
        <ErrorBoundary>
          <Routes>
            <Route path="/admin/*" element={<Admin />} />
          </Routes>
        </ErrorBoundary>
      </>
    );
  }

  return (
    <>
      <Background />
      <div className="flex flex-col min-h-screen relative z-10">
        <header className="sticky top-0 z-[100] w-full pt-4 pb-2 px-4 md:px-8">
          <div className="max-w-7xl mx-auto flex flex-col gap-4">
            {announcements && announcements.length > 0 && (
              <div className="glass-panel border border-purple-500/30 rounded-xl bg-purple-900/60 backdrop-blur-xl text-white text-center py-2 px-4 text-sm font-bold shadow-lg flex flex-col gap-1 items-center justify-center">
                {announcements.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2">
                    {a.message}
                    {a.couponPercentage ? <span className="bg-white/20 px-2 py-0.5 rounded text-white font-black">{a.couponPercentage}% OFF</span> : null}
                    {a.link && <a href={a.link} className="underline text-purple-200 hover:text-white">Click here</a>}
                  </div>
                ))}
              </div>
            )}
            <Navbar />
          </div>
        </header>
        <main className="flex-grow">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/shop/:serverSlug" element={<Shop />} />
              <Route path="/shop/:serverSlug/:categorySlug" element={<Shop />} />
              <Route path="/rules" element={<Rules />} />
              <Route path="/vote" element={<Vote />} />
              <Route path="/how-to-play" element={<HowToPlay />} />
              <Route path="/staff" element={<Staff />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/support" element={<Support />} />
              <Route path="/discord" element={<Discord />} />
              <Route path="/order/:id" element={<CustomerOrder />} />
              <Route path="/admin/*" element={<Admin />} />
            </Routes>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </>
  );
}
