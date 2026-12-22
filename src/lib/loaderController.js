import { hero } from '../data/sampleContent';
import { revealController } from './revealController';

const MIN_VISIBLE_MS = 1100;
const HARD_CAP_MS = 2500;
const GRACE_MS = 600;
const EXIT_WIPE_DELAY_MS = 350;
const EXIT_WIPE_DURATION_MS = 700;
const HANDOFF_BEFORE_END_MS = 300;
const CHAR_EXIT_DURATION_MS = 500;
const CHAR_EXIT_STAGGER_MS = 25;

let started = false;

function decodeImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().then(resolve, resolve);
    } else {
      img.onload = resolve;
      img.onerror = resolve;
    }
  });
}

function fitLine(el, maxWidth, { maxPx, minPx }) {
  if (!el || maxWidth <= 0) return;
  const safeWidth = Math.max(0, maxWidth - 2);
  const refSize = 100;
  el.style.fontSize = `${refSize}px`;
  const measured = el.getBoundingClientRect().width || el.scrollWidth;
  if (!measured) return;
  let fitted = (refSize * safeWidth) / measured;
  if (typeof maxPx === 'number') fitted = Math.min(maxPx, fitted);
  if (typeof minPx === 'number') fitted = Math.max(minPx, fitted);
  // Ensure the fitted size never overflows the inner width even if minPx is large
  const projected = (measured * fitted) / refSize;
  if (projected > safeWidth) {
    fitted = (fitted * safeWidth) / projected;
  }
  el.style.fontSize = `${Math.floor(fitted * 10) / 10}px`;
}

function fitLoaderName(loaderEl) {
  if (!loaderEl) return;
  const style = getComputedStyle(loaderEl);
  const padL = parseFloat(style.paddingLeft) || 20;
  const padR = parseFloat(style.paddingRight) || 20;
  const innerWidth = Math.max(0, loaderEl.clientWidth - padL - padR);
  const vw = window.innerWidth;

  const desktopLine = loaderEl.querySelector('.loader-name-desktop');
  if (desktopLine && getComputedStyle(desktopLine).display !== 'none') {
    fitLine(desktopLine, innerWidth, {
      maxPx: vw * 0.22,
      minPx: 40,
    });
  }

  const mobileLines = loaderEl.querySelectorAll('.loader-name-mobile-line');
  mobileLines.forEach((line) => {
    if (getComputedStyle(line).display !== 'none') {
      fitLine(line, innerWidth, {
        minPx: 56,
      });
    }
  });
}

function markSessionSeen() {
  try {
    window.sessionStorage.setItem('sg-loader-seen', '1');
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

export function initOpeningLoader() {
  if (started || typeof window === 'undefined') return;
  started = true;

  const html = document.documentElement;
  const loaderEl = document.getElementById('loader');

  if (!html.classList.contains('has-loader') || !loaderEl) {
    html.classList.add('loader-done');
    html.classList.remove('has-loader');
    document.getElementById('root')?.removeAttribute('inert');
    if (loaderEl) loaderEl.remove();
    window.dispatchEvent(new CustomEvent('loader:done'));
    return;
  }

  html.classList.add('loader-js-active');

  const rootEl = document.getElementById('root');
  if (rootEl) rootEl.setAttribute('inert', '');

  if (window.__lenis && typeof window.__lenis.stop === 'function') {
    window.__lenis.stop();
  }

  const startTime =
    typeof window.__loaderStartTime === 'number'
      ? window.__loaderStartTime
      : performance.now();

  // Fit immediately and re-fit when fonts load or viewport resizes
  fitLoaderName(loaderEl);
  let resizeTimer = null;
  const onResize = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => fitLoaderName(loaderEl), 100);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      fitLoaderName(loaderEl);
    });
  }

  // Trigger entrance sequence (labels at 100ms, letters at 150ms)
  const elapsedAtInit = performance.now() - startTime;
  const labelDelay = Math.max(0, 100 - elapsedAtInit);
  const charDelay = Math.max(0, 150 - elapsedAtInit);

  const labelTimer = window.setTimeout(() => {
    loaderEl.classList.add('is-labels-in');
  }, labelDelay);

  const charTimer = window.setTimeout(() => {
    loaderEl.classList.add('is-chars-in');
  }, charDelay);

  let exiting = false;
  let minPassed = false;
  let assetsReady = false;
  let capTimer = null;
  let minTimer = null;

  const triggerExit = () => {
    if (exiting) return;
    exiting = true;

    window.clearTimeout(capTimer);
    window.clearTimeout(minTimer);
    window.clearTimeout(labelTimer);
    window.clearTimeout(charTimer);
    cleanupInteractionListeners();

    markSessionSeen();

    const statusEl = document.getElementById('loader-status');
    if (statusEl) statusEl.textContent = 'Loaded';

    // Set reverse stagger indices on visible characters for exit
    const desktopVisible =
      loaderEl.querySelector('.loader-name-desktop') &&
      getComputedStyle(loaderEl.querySelector('.loader-name-desktop')).display !== 'none';
    const activeContainer = desktopVisible
      ? loaderEl.querySelector('.loader-name-desktop')
      : loaderEl.querySelector('.loader-name-mobile');

    if (activeContainer) {
      const chars = activeContainer.querySelectorAll('.loader-char');
      chars.forEach((ch, idx) => {
        ch.style.transitionDuration = `${CHAR_EXIT_DURATION_MS}ms`;
        ch.style.transitionDelay = `${idx * CHAR_EXIT_STAGGER_MS}ms`;
      });
    }

    loaderEl.classList.add('is-exiting');

    // Wipe card up at 350ms after exit begins
    window.setTimeout(() => {
      loaderEl.classList.add('is-wiping');
    }, EXIT_WIPE_DELAY_MS);

    // Dispatch loader:done 300ms before the 700ms wipe ends (350 + 400 = 750ms)
    window.setTimeout(() => {
      if (rootEl) rootEl.removeAttribute('inert');
      html.classList.add('loader-done');
      window.dispatchEvent(new CustomEvent('loader:done'));
    }, EXIT_WIPE_DELAY_MS + EXIT_WIPE_DURATION_MS - HANDOFF_BEFORE_END_MS);

    // Cleanup after wipe completes (350 + 700 = 1050ms)
    window.setTimeout(() => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      loaderEl.remove();
      html.classList.remove('has-loader', 'loader-js-active');
      if (window.__lenis && typeof window.__lenis.start === 'function') {
        window.__lenis.start();
      }
      revealController.refresh();
    }, EXIT_WIPE_DELAY_MS + EXIT_WIPE_DURATION_MS + 30);
  };

  const maybeExit = () => {
    if (minPassed && assetsReady) {
      triggerExit();
    }
  };

  const remainingMin = Math.max(0, MIN_VISIBLE_MS - (performance.now() - startTime));
  minTimer = window.setTimeout(() => {
    minPassed = true;
    maybeExit();
  }, remainingMin);

  const remainingCap = Math.max(0, HARD_CAP_MS - (performance.now() - startTime));
  capTimer = window.setTimeout(() => {
    triggerExit();
  }, remainingCap);

  // Ready conditions: fonts.ready + window load + first 2 heroImages decoded
  const fontsPromise =
    document.fonts && document.fonts.ready
      ? document.fonts.ready.catch(() => {})
      : Promise.resolve();

  const loadPromise =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => {
          window.addEventListener('load', resolve, { once: true });
        });

  const heroImgs = (hero.heroImages || []).slice(0, 2);
  const decodePromises = heroImgs.map((img) => decodeImage(img.src));

  Promise.all([fontsPromise, loadPromise, ...decodePromises]).then(() => {
    assetsReady = true;
    maybeExit();
  });

  // Early exit on user interaction after 600ms grace period
  const onInteract = () => {
    if (performance.now() - startTime >= GRACE_MS) {
      triggerExit();
    }
  };

  const interactionEvents = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  function cleanupInteractionListeners() {
    interactionEvents.forEach((evt) => {
      window.removeEventListener(evt, onInteract, { passive: true });
    });
  }
  interactionEvents.forEach((evt) => {
    window.addEventListener(evt, onInteract, { passive: true });
  });
}
