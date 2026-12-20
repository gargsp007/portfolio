import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { site } from '../data/sampleContent';
import { EASE, useMotionLevel } from '../lib/motion';

export const NAV_LINKS = [
  { label: 'Work', id: 'work', href: '/#work' },
  { label: 'Experience', id: 'experience', href: '/#experience' },
  { label: 'Resume', id: 'resume', href: '/resume', isRoute: true },
  { label: 'About', id: 'about', href: '/#about' },
];

const MOBILE_MENU_LINKS = [
  { num: '01', label: 'Work', id: 'work', href: '/#work' },
  { num: '02', label: 'Experience', id: 'experience', href: '/#experience' },
  { num: '03', label: 'Resume', id: 'resume', href: '/resume', isRoute: true },
  { num: '04', label: 'About', id: 'about', href: '/#about' },
  { num: '05', label: 'Contact', id: 'contact', href: '/contact', isRoute: true },
];

/**
 * Rolling "Menu" / "Close" trigger button with overflow-hidden mask.
 */
function RollingMenuButton({
  isOpen,
  reduced,
  onClick,
  buttonRef,
  tabIndex = 0,
  className = '',
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      tabIndex={tabIndex}
      aria-expanded={isOpen}
      aria-controls="mobile-nav-overlay"
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      onClick={onClick}
      className={`min-h-[48px] min-w-[48px] inline-flex items-center justify-end bg-transparent border-0 p-0 font-sans font-medium text-[15px] text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4 ${className}`.trim()}
    >
      {reduced ? (
        <span>{isOpen ? 'Close' : 'Menu'}</span>
      ) : (
        <span
          aria-hidden="true"
          className="relative inline-block overflow-hidden h-[1.25em] leading-[1.25]"
        >
          <motion.span
            className="flex flex-col text-right"
            initial={false}
            animate={{ y: isOpen ? '-50%' : '0%' }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <span className="block h-[1.25em]">Menu</span>
            <span className="block h-[1.25em]">Close</span>
          </motion.span>
        </span>
      )}
    </button>
  );
}

/**
 * Fixed slim paper nav bar + animated full-screen mobile menu overlay.
 */
export function TopNav() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const motionLevel = useMotionLevel();
  const reduced = motionLevel === 'none';

  const isCaseStudy =
    pathname.startsWith('/work/') || pathname.startsWith('/case-study');
  const isResume = pathname === '/resume';
  const isContact = pathname === '/contact';
  const isSubpage = isCaseStudy || isResume || isContact;

  const caseMarker = pathname.includes('no-onion-no-garlic')
    ? 'CASE 02 / 02'
    : 'CASE 01 / 02';

  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuPhase, setMenuPhase] = useState('closed'); // 'closed' | 'open' | 'closing'
  const [activeId, setActiveId] = useState('');
  const [pressedId, setPressedId] = useState(null);
  const [triggerTop, setTriggerTop] = useState(20);
  const [returnTarget, setReturnTarget] = useState('bar');

  const lastScrollY = useRef(0);
  const menuButtonRef = useRef(null);
  const sharedCloseBtnRef = useRef(null);
  const overlayRef = useRef(null);
  const firstLinkRef = useRef(null);
  const closeTimerRef = useRef(null);
  const openedAtRef = useRef(0);

  const menuRendered = menuPhase !== 'closed';
  const isMenuOpen = menuPhase === 'open';

  const finishClose = useCallback(
    (restoreFocus = true) => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setMenuPhase('closed');
      setPressedId(null);
      window.dispatchEvent(
        new CustomEvent('mobile-nav-state', { detail: { open: false } })
      );
      if (restoreFocus) {
        requestAnimationFrame(() => {
          if (returnTarget === 'hero') {
            const heroBtn = document.querySelector('#hero button[aria-controls="mobile-nav-overlay"]');
            heroBtn?.focus();
          } else {
            menuButtonRef.current?.focus();
          }
        });
      }
    },
    [returnTarget]
  );

  const startClose = useCallback(
    (onAfterClose) => {
      if (menuPhase === 'closed') return;
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);

      if (reduced) {
        setMenuPhase('closing');
        closeTimerRef.current = window.setTimeout(() => {
          finishClose(!onAfterClose);
          onAfterClose?.();
        }, 120);
        return;
      }

      setMenuPhase('closing');
      closeTimerRef.current = window.setTimeout(() => {
        finishClose(!onAfterClose);
        onAfterClose?.();
      }, 420);
    },
    [finishClose, menuPhase, reduced]
  );

  // Listen for mobile menu trigger from Hero's merged nav button
  useEffect(() => {
    const onOpenMenu = (e) => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      setTriggerTop(typeof e?.detail?.top === 'number' ? e.detail.top : 20);
      setReturnTarget(e?.detail?.returnTarget || 'hero');
      openedAtRef.current = Date.now();
      setMenuPhase('open');
      window.dispatchEvent(
        new CustomEvent('mobile-nav-state', { detail: { open: true } })
      );
    };
    window.addEventListener('open-mobile-nav', onOpenMenu);
    return () => window.removeEventListener('open-mobile-nav', onOpenMenu);
  }, []);

  // Track whether user has scrolled past #hero + scroll direction
  useEffect(() => {
    if (isSubpage) {
      setPastHero(true);
    }

    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;

      if (!isSubpage) {
        const heroEl = document.getElementById('hero');
        if (heroEl) {
          const rect = heroEl.getBoundingClientRect();
          setPastHero(rect.bottom <= 64);
        } else {
          setPastHero(currentY > 400);
        }
      }

      if (menuRendered || currentY < 48) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isSubpage, menuRendered]);

  // Track active section (none active while hero is in view)
  useEffect(() => {
    if (isResume) {
      setActiveId('resume');
      return;
    }
    if (isContact) {
      setActiveId('contact');
      return;
    }
    if (isCaseStudy) return;

    const hashId = hash.replace('#', '');
    if (hashId) setActiveId(hashId);

    const heroEl = document.getElementById('hero');
    const elements = MOBILE_MENU_LINKS.filter((item) => !item.isRoute)
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const heroEntry = entries.find((e) => e.target.id === 'hero');
        if (heroEntry?.isIntersecting && window.scrollY < 240) {
          setActiveId('');
          return;
        }

        const visible = entries
          .filter((entry) => entry.isIntersecting && entry.target.id !== 'hero')
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        } else if (window.scrollY < 240 && !hashId) {
          setActiveId('');
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    if (heroEl) observer.observe(heroEl);
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [isCaseStudy, isContact, isResume, hash]);

  // Scroll lock, Lenis stop/start, background inert/aria-hidden, focus trap, Escape, and >=768px auto-close
  useEffect(() => {
    if (!menuRendered) return undefined;

    window.__lenis?.stop();
    const docEl = document.documentElement;
    const prevOverflow = docEl.style.overflow;
    const prevGutter = docEl.style.scrollbarGutter;
    docEl.style.overflow = 'hidden';
    docEl.style.scrollbarGutter = 'stable';

    const mainEl = document.getElementById('main-content');
    const footerEl = document.querySelector('footer');
    if (mainEl) {
      mainEl.setAttribute('inert', '');
      mainEl.setAttribute('aria-hidden', 'true');
    }
    if (footerEl) {
      footerEl.setAttribute('inert', '');
      footerEl.setAttribute('aria-hidden', 'true');
    }

    if (menuPhase === 'open') {
      requestAnimationFrame(() => {
        firstLinkRef.current?.focus();
      });
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        startClose();
        return;
      }

      if (event.key !== 'Tab' || !overlayRef.current) return;

      const overlayFocusables = Array.from(
        overlayRef.current.querySelectorAll('a[href], button:not([disabled])')
      );
      const focusable = sharedCloseBtnRef.current
        ? [sharedCloseBtnRef.current, ...overlayFocusables]
        : overlayFocusables;
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        finishClose(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      docEl.style.overflow = prevOverflow;
      docEl.style.scrollbarGutter = prevGutter;
      if (mainEl) {
        mainEl.removeAttribute('inert');
        mainEl.removeAttribute('aria-hidden');
      }
      if (footerEl) {
        footerEl.removeAttribute('inert');
        footerEl.removeAttribute('aria-hidden');
      }
      window.__lenis?.start();
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [finishClose, menuPhase, menuRendered, startClose]);

  const handleLinkClick = (event, item) => {
    event.preventDefault();
    if (Date.now() - openedAtRef.current < 300) return;

    setPressedId(item.id);

    startClose(() => {
      if (item.isRoute) {
        window.__suppressNextRouteWipe = true;
        navigate(item.href);
        return;
      }

      const targetId = item.id;
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (!el) return;
        if (window.__lenis && !reduced) {
          window.__lenis.scrollTo(el, { offset: 0 });
        } else {
          el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        }
      };

      if (pathname !== '/') {
        navigate(`/#${targetId}`);
      } else {
        window.history.replaceState(null, '', `/#${targetId}`);
        scrollToTarget();
      }
    });
  };

  const openFromFixedBar = () => {
    const rect = menuButtonRef.current?.getBoundingClientRect();
    setTriggerTop(rect ? Math.round(rect.top) : 8);
    setReturnTarget('bar');
    openedAtRef.current = Date.now();
    setMenuPhase('open');
    window.dispatchEvent(
      new CustomEvent('mobile-nav-state', { detail: { open: true } })
    );
  };

  const showFixedBar = isSubpage || (pastHero && !hidden && !menuRendered);

  return (
    <>
      <header
        aria-hidden={menuRendered || (!isSubpage && !pastHero)}
        onFocusCapture={() => {
          if (pastHero) setHidden(false);
        }}
        className={`fixed top-0 inset-x-0 z-40 bg-paper border-b border-rule transition-transform duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showFixedBar
            ? 'translate-y-0'
            : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="editorial-container h-16 relative flex items-center justify-between gap-4">
          {isSubpage ? (
            <Link
              to={isCaseStudy ? '/#work' : '/'}
              tabIndex={showFixedBar ? 0 : -1}
              className="min-h-[48px] inline-flex items-center font-display font-bold text-[17px] tracking-[-0.02em] text-ink text-wipe-link"
            >
              Back to index
            </Link>
          ) : (
            <Link
              to="/"
              tabIndex={showFixedBar ? 0 : -1}
              onClick={() => window.scrollTo({ top: 0 })}
              className="min-h-[48px] inline-flex items-center font-display font-bold text-[17px] tracking-[-0.02em] text-ink no-underline"
            >
              {site.name}
            </Link>
          )}

          {isCaseStudy ? (
            <span className="label text-ink">{caseMarker}</span>
          ) : (
            <>
              <nav
                aria-label="Primary"
                className="hidden md:flex items-center gap-6 lg:gap-8 absolute left-1/2 -translate-x-1/2"
              >
                {NAV_LINKS.map((item) => {
                  const isActive =
                    activeId === item.id || (isResume && item.id === 'resume');
                  return (
                    <Link
                      key={item.id}
                      to={item.href}
                      tabIndex={showFixedBar ? 0 : -1}
                      aria-current={isActive ? 'page' : undefined}
                      className={`min-h-[48px] inline-flex items-center font-sans text-[15px] uppercase tracking-[0.04em] text-ink nav-wipe-link ${
                        isActive
                          ? 'underline decoration-ink decoration-2 underline-offset-4'
                          : ''
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {isResume || isContact ? (
                <span className="hidden md:inline-flex label text-ink">
                  {isResume ? 'RESUME' : 'CONTACT'}
                </span>
              ) : (
                <Link
                  to="/contact"
                  tabIndex={showFixedBar ? 0 : -1}
                  className="hidden md:inline-flex min-h-[48px] items-center font-sans text-[15px] uppercase tracking-[0.04em] text-ink nav-wipe-link"
                >
                  Contact
                </Link>
              )}

              <div className="md:hidden flex items-center gap-4">
                {(isResume || isContact) && (
                  <span className="label text-ink">
                    {isResume ? 'RESUME' : 'CONTACT'}
                  </span>
                )}
                <RollingMenuButton
                  buttonRef={menuButtonRef}
                  isOpen={menuRendered}
                  reduced={reduced}
                  tabIndex={showFixedBar && !menuRendered ? 0 : -1}
                  onClick={openFromFixedBar}
                  className={menuRendered ? 'opacity-0 pointer-events-none' : ''}
                />
              </div>
            </>
          )}
        </div>
      </header>

      {/* Spacer only on subpage routes */}
      {isSubpage && <div className="h-16" aria-hidden="true" />}

      {/* Shared rolling Close button pinned in exact trigger position above the overlay */}
      {menuRendered && (
        <div
          style={{ top: `${triggerTop}px`, right: '20px' }}
          className="fixed z-[70] md:hidden"
        >
          <RollingMenuButton
            buttonRef={sharedCloseBtnRef}
            isOpen={isMenuOpen}
            reduced={reduced}
            onClick={() => startClose()}
          />
        </div>
      )}

      {/* Animated Mobile Menu Overlay */}
      {menuRendered && (
        <div
          id="mobile-nav-overlay"
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] md:hidden pointer-events-auto"
        >
          {/* 1. Coral leading layer (open only) */}
          {!reduced && isMenuOpen && (
            <motion.div
              aria-hidden="true"
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              transition={{ duration: 0.5, delay: 0, ease: EASE }}
              className="absolute inset-0 bg-coral pointer-events-none"
            />
          )}

          {/* 2. Paper main surface layer */}
          <motion.div
            initial={
              reduced
                ? { opacity: 0 }
                : { clipPath: 'inset(0 0 100% 0)' }
            }
            animate={
              reduced
                ? { opacity: isMenuOpen ? 1 : 0 }
                : {
                    clipPath: isMenuOpen
                      ? 'inset(0 0 0% 0)'
                      : 'inset(0 0 100% 0)',
                  }
            }
            transition={
              reduced
                ? { duration: 0.12 }
                : isMenuOpen
                  ? { duration: 0.6, delay: 0.12, ease: EASE }
                  : { duration: 0.4, delay: 0.05, ease: EASE }
            }
            style={{
              paddingTop: `max(${triggerTop}px, env(safe-area-inset-top))`,
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            className="relative h-full bg-paper flex flex-col justify-between overflow-y-auto"
          >
            {/* Content fades out first on close (150ms) */}
            <motion.div
              animate={{ opacity: isMenuOpen ? 1 : 0 }}
              transition={{
                duration: reduced ? 0.12 : isMenuOpen ? 0.2 : 0.15,
                delay: reduced || !isMenuOpen ? 0 : 0.2,
                ease: EASE,
              }}
              className="flex-1 flex flex-col justify-between min-h-min"
            >
              <div>
                {/* Header row: Sparsh Garg at exact nav position */}
                <div className="px-5 min-h-[48px] flex items-center justify-between">
                  <span className="font-display font-bold text-[16px] tracking-[-0.02em] text-ink">
                    {site.name}
                  </span>
                </div>

                {/* Numbered Links: Work, Experience, Resume, About, Contact */}
                <nav aria-label="Mobile" className="px-5 mt-4">
                  {MOBILE_MENU_LINKS.map((item, idx) => {
                    const isActive =
                      pressedId === item.id ||
                      activeId === item.id ||
                      (isResume && item.id === 'resume') ||
                      (isContact && item.id === 'contact');
                    const linkDelay = reduced ? 0 : 0.35 + idx * 0.07;
                    const lineDelay = reduced ? 0 : linkDelay + 0.06;

                    return (
                      <div key={item.id}>
                        <div className="py-[14px] min-h-[64px] flex items-baseline gap-4">
                          <motion.span
                            initial={reduced ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                              duration: reduced ? 0 : 0.35,
                              delay: linkDelay,
                              ease: EASE,
                            }}
                            className="label text-[12px] text-mute shrink-0"
                          >
                            {item.num}
                          </motion.span>

                          <span className="overflow-hidden block">
                            <motion.span
                              initial={reduced ? false : { y: '110%' }}
                              animate={{ y: '0%' }}
                              transition={{
                                duration: reduced ? 0 : 0.6,
                                delay: linkDelay,
                                ease: EASE,
                              }}
                              className="block"
                            >
                              <a
                                ref={idx === 0 ? firstLinkRef : undefined}
                                href={item.href}
                                onClick={(e) => handleLinkClick(e, item)}
                                aria-current={isActive ? 'page' : undefined}
                                className={`inline-block font-display font-extrabold text-[clamp(44px,13.5vw,76px)] leading-[1] tracking-[-0.03em] text-ink underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4 ${
                                  isActive
                                    ? 'underline decoration-ink decoration-[3px]'
                                    : 'no-underline'
                                }`}
                              >
                                {item.label}
                              </a>
                            </motion.span>
                          </span>
                        </div>

                        <motion.div
                          initial={reduced ? false : { scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: reduced ? 0 : 0.5,
                            delay: lineDelay,
                            ease: EASE,
                          }}
                          style={{ originX: 0 }}
                          className="border-t border-rule w-full"
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}
                </nav>
              </div>

              {/* Footer block pinned to bottom (24px padding) */}
              <div className="p-6 space-y-3">
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.45,
                    delay: reduced ? 0 : 0.7,
                    ease: EASE,
                  }}
                  className="label text-[12px] text-mute"
                >
                  SAY HELLO
                </motion.div>

                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.45,
                    delay: reduced ? 0 : 0.76,
                    ease: EASE,
                  }}
                >
                  <a
                    href={`mailto:${site.email}`}
                    className="inline-flex min-h-[48px] items-center font-sans text-[20px] text-ink text-wipe-link break-all focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                  >
                    {site.email}
                  </a>
                </motion.div>

                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.45,
                    delay: reduced ? 0 : 0.82,
                    ease: EASE,
                  }}
                  className="flex items-center gap-6"
                >
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center font-sans text-[17px] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                  >
                    LinkedIn
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center font-sans text-[17px] text-ink text-wipe-link focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
                  >
                    GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </>
  );
}
