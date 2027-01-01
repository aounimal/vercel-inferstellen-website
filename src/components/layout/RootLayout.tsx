/*
  RootLayout
  ----------
  Persistent shell. Mounts once for the lifetime of the app and survives
  every route change.

  Order of layers (bottom → top):
    1. CosmicBackground         (fixed, z-0)
    2. Page content via children (z-1, via PageTransition)
    3. Header / Footer          (z-50, z-10)
    4. CustomCursor             (z-9998+)
    5. LoadingScreen overlay    (z-9999, only on first mount)
*/
import { useState, useEffect } from 'react';
import CosmicBackground from '@/components/CosmicBackground';
import LoadingScreen from '@/components/LoadingScreen';
import { LOADED_EVENT } from '@/lib/events';
import CustomCursor from '@/components/CustomCursor';
import SmoothScroll from '@/components/SmoothScroll';
import InteractionGuard from '@/components/InteractionGuard';
import BackgroundPreloader from '@/components/BackgroundPreloader';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import '@/lib/gsap'; // register GSAP config globally

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Show loading screen only on first mount (initial page load).
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const onLoaded = () => {
      // LOADED_EVENT fires at the START of the loader's fade-out (1 s).
      // Wait past that so we don't unmount mid-fade.
      window.setTimeout(() => setShowLoader(false), 1200);
    };
    window.addEventListener(LOADED_EVENT, onLoaded, { once: true });
    return () => window.removeEventListener(LOADED_EVENT, onLoaded);
  }, []);

  return (
    <SmoothScroll>
      <InteractionGuard />
      <CosmicBackground />
      <Header />
      <main className="relative z-[1] min-h-svh">{children}</main>
      <Footer />
      <CustomCursor />
      <BackgroundPreloader />
      {showLoader && <LoadingScreen />}
    </SmoothScroll>
  );
}
