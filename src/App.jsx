import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import {
  About,
  Contact,
  Experience,
  FactsStrip,
  Footer,
  Hero,
  Skills,
  TextTicker,
  TopNav,
  Work,
} from './sections';
import { ScrollProgress } from './components';
import { MediFlowCaseStudy } from './pages/MediFlowCaseStudy';
import { NoOnionCaseStudy } from './pages/NoOnionCaseStudy';
import { NotFound } from './pages/NotFound';
import { ResumePage } from './pages/ResumePage';
import { ContactPage } from './pages/ContactPage';
import { caseStudy, hero, noOnionCaseStudy } from './data/sampleContent';
import { SAMPLE_MODE } from './data/config';
import { EASE } from './lib/motion';
import { isLoaderDone } from './lib/revealController';

const EDITORIAL_EASE = EASE;

const ROUTE_META = {
  '/': {
    title: 'Sparsh Garg, Full Stack Developer',
    description: hero.sentence,
  },
  '/work/mediflow': {
    title: 'MediFlow HMS, Sparsh Garg',
    description: caseStudy.sentence,
  },
  '/work/no-onion-no-garlic': {
    title: 'No Onion No Garlic, Sparsh Garg',
    description: noOnionCaseStudy.paragraph,
  },
  '/resume': {
    title: 'Resume, Sparsh Garg',
    description: 'Resume of Sparsh Garg, full stack developer and CS student.',
  },
  '/contact': {
    title: 'Contact, Sparsh Garg',
    description:
      'Contact Sparsh Garg, full stack developer and CS student in Jodhpur, India, about internships.',
  },
  '*': {
    title: 'Not found, Sparsh Garg',
    description: "This page doesn't exist.",
  },
};

function HomeShell() {
  return (
    <>
      <Hero />
      <FactsStrip />
      <Work />
      <TextTicker />
      <Experience />
      <Skills />
      <About />
      <Contact />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const isKnownRoute = Boolean(ROUTE_META[location.pathname]) && location.pathname !== '*';

  // Per-route document title, meta description, and sample-mode robots directive
  useEffect(() => {
    const meta = ROUTE_META[location.pathname] || ROUTE_META['*'];
    document.title = meta.title;

    if (SAMPLE_MODE) {
      let robotsMeta = document.querySelector('meta[name="robots"]');
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    }

    let descTag = document.querySelector('meta[name="description"]');
    if (!descTag) {
      descTag = document.createElement('meta');
      descTag.setAttribute('name', 'description');
      document.head.appendChild(descTag);
    }
    descTag.setAttribute('content', meta.description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', meta.title);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', meta.description);
  }, [location.pathname]);

  // Route top scroll and smooth hash scrolling
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
      return;
    }

    const targetId = location.hash.slice(1);
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
      }
    });
  }, [location.pathname, location.hash]);

  // Lenis smooth scroll
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isTouch) return undefined;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    window.__lenis = lenis;
    if (!isLoaderDone()) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (window.__lenis === lenis) window.__lenis = null;
      lenis.destroy();
    };
  }, []);

  const isFirstRenderRef = useRef(true);
  const suppressInitialLoaderWipe =
    isFirstRenderRef.current &&
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('has-loader');
  const suppressWipe =
    suppressInitialLoaderWipe ||
    (typeof window !== 'undefined' && Boolean(window.__suppressNextRouteWipe));
  useEffect(() => {
    isFirstRenderRef.current = false;
    if (typeof window !== 'undefined' && window.__suppressNextRouteWipe) {
      window.__suppressNextRouteWipe = false;
    }
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-paper text-ink">
        <ScrollProgress hidden={!isKnownRoute} />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <TopNav />
        <main id="main-content" tabIndex={-1} className="flex-1 bg-paper relative">
          {!suppressWipe && (
            <motion.div
              key={`wipe-${location.pathname}`}
              initial={{ clipPath: 'inset(0 0 0% 0)' }}
              animate={{ clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              aria-hidden="true"
              className="fixed inset-0 z-50 bg-paper pointer-events-none"
            />
          )}
          <Routes location={location}>
            <Route path="/" element={<HomeShell />} />
            <Route path="/work/mediflow" element={<MediFlowCaseStudy />} />
            <Route
              path="/work/no-onion-no-garlic"
              element={<NoOnionCaseStudy />}
            />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
