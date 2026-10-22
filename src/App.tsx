import { useLayoutEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Nav from './components/Nav';
import Footer from './components/Footer';
import MobileCTA from './components/MobileCTA';
import { GridGuides } from './components/ui';
import Home from './pages/Home';
import ProjectPage from './pages/Project';
import Admin from './pages/Admin';
import Privacy from './pages/Privacy';
import CookieConsent from './components/CookieConsent';
import DevDataToggle from './components/DevDataToggle';

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  // layout effect: hore sme ešte pred snímkou nového stavu pri prechode projekt → detail
  useLayoutEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return;
      }
    }
    // 'instant' — inak by html { scroll-behavior: smooth } viditeľne rolovalo tisíce px nahor
    window.scrollTo({ top: 0, behavior: 'instant' });
    // key: opakovaný klik na ten istý #odkaz (napr. CTA služieb) znova doroluje
  }, [pathname, hash, key]);
  return null;
}

function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <GridGuides />
      <Nav />
      <main className="relative z-10">{children}</main>
      <Footer />
      <MobileCTA />
      <CookieConsent />
      {import.meta.env.DEV && <DevDataToggle />}
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route
          path="*"
          element={
            <SiteLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projekt/:id" element={<ProjectPage />} />
                <Route path="/ochrana-sukromia" element={<Privacy />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </SiteLayout>
          }
        />
      </Routes>
    </>
  );
}
