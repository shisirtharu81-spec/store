import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { AppContent } from './components/AppContent';
import { useStore } from './store/useStore';

export default function App() {
  const { setProducts, setCategories, setServers, setPaymentMethods, setSettings, setSiteSettings, siteSettings, setAnnouncements } = useStore();

  useEffect(() => {
    // Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes, srvRes, setRes, payRes, annRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
          fetch('/api/servers'),
          fetch('/api/settings'),
          fetch('/api/payment-methods'),
          fetch('/api/announcements')
        ]);
        
        if (prodRes.ok) setProducts(await prodRes.json());
        if (catRes.ok) setCategories(await catRes.json());
        if (srvRes.ok) setServers(await srvRes.json());
        if (payRes.ok) setPaymentMethods(await payRes.json());
        if (annRes.ok) setAnnouncements(await annRes.json());
        if (setRes.ok) {
          const data = await setRes.json();
          setSettings({ serverIp: data.serverIp, logoUrl: data.logoUrl, backgroundUrl: data.backgroundUrl });
          setSiteSettings({
            websiteName: data.websiteName,
            browserTitle: data.browserTitle,
            faviconUrl: data.faviconUrl,
            discordUrl: data.discordUrl,
            footerText: data.footerText,
            maintenanceMode: data.maintenanceMode,
            maintenanceMessage: data.maintenanceMessage,
            maintenanceEndTime: data.maintenanceEndTime
          });
        }
      } catch (e) {
        console.error("Failed to fetch data", e);
      }
    };
    fetchData();
  }, [setProducts, setCategories, setServers, setSettings, setSiteSettings]);

  useEffect(() => {
    if (siteSettings.browserTitle) {
      document.title = siteSettings.browserTitle;
    }
    if (siteSettings.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = siteSettings.faviconUrl;
    }
  }, [siteSettings]);

  return (
    <Router>
      <AppContent />
    </Router>
  );
}
