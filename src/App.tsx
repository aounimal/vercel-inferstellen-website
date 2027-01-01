import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import RootLayout from '@/components/layout/RootLayout';
import PageTransition from '@/components/PageTransition';
import { titleFor } from '@/lib/routes';

// Lazy-loaded pages keep the initial bundle lean.
const Home            = lazy(() => import('@/pages/Home'));
const About           = lazy(() => import('@/pages/About'));
const Services        = lazy(() => import('@/pages/Services'));
const ServiceDetail   = lazy(() => import('@/pages/ServiceDetail'));
const Projects        = lazy(() => import('@/pages/Projects'));
const ProjectDetail   = lazy(() => import('@/pages/ProjectDetail'));
const CaseStudies     = lazy(() => import('@/pages/CaseStudies'));
const Contact         = lazy(() => import('@/pages/Contact'));
const Blog            = lazy(() => import('@/pages/Blog'));
const Careers         = lazy(() => import('@/pages/Careers'));
const Testimonials    = lazy(() => import('@/pages/Testimonials'));
const FAQ             = lazy(() => import('@/pages/FAQ'));
const Support         = lazy(() => import('@/pages/Support'));
const PrivacyPolicy   = lazy(() => import('@/pages/PrivacyPolicy'));
const TermsOfService  = lazy(() => import('@/pages/TermsOfService'));
const ThankYou        = lazy(() => import('@/pages/ThankYou'));
const NotFound        = lazy(() => import('@/pages/NotFound'));

const wrap = (node: ReactNode) => (
  <PageTransition>
    <Suspense fallback={null}>{node}</Suspense>
  </PageTransition>
);

export default function App() {
  const location = useLocation();

  useEffect(() => {
    document.title = titleFor(location.pathname);
  }, [location.pathname]);

  return (
    <RootLayout>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"                        element={wrap(<Home />)} />
          <Route path="/about"                   element={wrap(<About />)} />
          <Route path="/services"                element={wrap(<Services />)} />
          <Route path="/services/:slug"          element={wrap(<ServiceDetail />)} />
          <Route path="/projects"                element={wrap(<Projects />)} />
          <Route path="/projects/:slug"          element={wrap(<ProjectDetail />)} />
          <Route path="/case-studies"            element={wrap(<CaseStudies />)} />
          <Route path="/contact"                 element={wrap(<Contact />)} />
          <Route path="/blog"                    element={wrap(<Blog />)} />
          <Route path="/careers"                 element={wrap(<Careers />)} />
          <Route path="/testimonials"            element={wrap(<Testimonials />)} />
          <Route path="/faq"                     element={wrap(<FAQ />)} />
          <Route path="/support"                 element={wrap(<Support />)} />
          <Route path="/privacy-policy"          element={wrap(<PrivacyPolicy />)} />
          <Route path="/terms-of-service"        element={wrap(<TermsOfService />)} />
          <Route path="/thank-you"               element={wrap(<ThankYou />)} />
          <Route path="*"                        element={wrap(<NotFound />)} />
        </Routes>
      </AnimatePresence>
    </RootLayout>
  );
}
