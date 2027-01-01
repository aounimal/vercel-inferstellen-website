/*
  Build-time only (see scripts/prerender.mjs).

  Renders each page to static HTML so that:
    · every route has its own file, so direct links and reloads work on any
      static host without rewrite rules;
    · crawlers and visitors without JavaScript see real content.

  Keep the <Route> list below in step with src/App.tsx. scripts/prerender.mjs
  fails the build if a route in src/lib/routes.ts has no page here.
*/
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Services from '@/pages/Services';
import ServiceDetail from '@/pages/ServiceDetail';
import Projects from '@/pages/Projects';
import ProjectDetail from '@/pages/ProjectDetail';
import CaseStudies from '@/pages/CaseStudies';
import Contact from '@/pages/Contact';
import Blog from '@/pages/Blog';
import Careers from '@/pages/Careers';
import Testimonials from '@/pages/Testimonials';
import FAQ from '@/pages/FAQ';
import Support from '@/pages/Support';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import TermsOfService from '@/pages/TermsOfService';
import ThankYou from '@/pages/ThankYou';
import NotFound from '@/pages/NotFound';

export { PRERENDER_ROUTES, NOT_FOUND_TITLE, titleFor } from '@/lib/routes';

function PageRoutes() {
  return (
    <Routes>
      <Route path="/"                        element={<Home />} />
      <Route path="/about"                   element={<About />} />
      <Route path="/services"                element={<Services />} />
      <Route path="/services/:slug"          element={<ServiceDetail />} />
      <Route path="/projects"                element={<Projects />} />
      <Route path="/projects/:slug"          element={<ProjectDetail />} />
      <Route path="/case-studies"            element={<CaseStudies />} />
      <Route path="/contact"                 element={<Contact />} />
      <Route path="/blog"                    element={<Blog />} />
      <Route path="/careers"                 element={<Careers />} />
      <Route path="/testimonials"            element={<Testimonials />} />
      <Route path="/faq"                     element={<FAQ />} />
      <Route path="/support"                 element={<Support />} />
      <Route path="/privacy-policy"          element={<PrivacyPolicy />} />
      <Route path="/terms-of-service"        element={<TermsOfService />} />
      <Route path="/thank-you"               element={<ThankYou />} />
      <Route path="*"                        element={<NotFound />} />
    </Routes>
  );
}

/**
 * The pages animate in from hidden (Framer Motion, the hero letters). Without
 * JavaScript those start states would stay on screen, so the static markup is
 * rewritten to their final state. Inline styles are otherwise left alone.
 */
const settle = (html: string) =>
  html
    .replace(/ invisible(?=[ "])/g, '')          // hero letter stack starts invisible
    .replace(/opacity:0(\.0+)?(?=[;"])/g, 'opacity:1')  // entrance fades (Framer writes 0.001)
    .replace(/transform:[^;"]*/g, '')            // entrance offsets / hero positions
    .replace(/filter:[^;"]*/g, '');              // entrance blur

export const render = (path: string) =>
  settle(
    renderToStaticMarkup(
      <StaticRouter location={path}>
        <Header />
        <main className="relative z-[1] min-h-svh">
          <PageRoutes />
        </main>
        <Footer />
      </StaticRouter>,
    ),
  );
