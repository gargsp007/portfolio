import { hero, loader as loaderContent } from '../data/sampleContent';
import { revealController } from './revealController';

export const LOADER_CONFIG = {
  letterDurationMs: 550,
  letterStaggerMs: 30,
  nameRiseWindowMs: 600,
  fontFallbackWaitMs: 300,
  minReadableHoldMs: 450,
  hardCapMs: 1800,
  graceMs: 600,
  exitLetterDurationMs: 400,
  exitLetterStaggerMs: 20,
  frontWipeDelayMs: 150,
  wipeDurationMs: 650,
  sandOffsetDesktopMs: 120,
  sandOffsetMobileMs: 100,
  handoffAfterSandStartMs: 150,
  pageRiseDurationMs: 1150,
};

let started = false;

function mark(name) {
  if (typeof window === 'undefined') return;
  if (typeof window.__loaderMark === 'function') {
    window.__loaderMark(name);
  }
}

export function reportLoaderPerf() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return;
  const perf = window.__loaderPerf;
  if (!perf || perf.__reported) return;
  perf.__reported = true;
  const rows = [
    'loader-first-paint',
    'fonts-ready',
    'name-visible',
    'name-complete',
    'exit-start',
    'wipe-start',
    'wipe-end',
    'hero-intro-start',
    'hero-complete',
  ]
    .filter((k) => perf[k] !== undefined)
    .map((k) => ({ mark: k, ms: perf[k] }));
  if (rows.length > 0) {
    console.table(rows);
  }
}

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

function markSessionSeen() {
  try {
    window.sessionStorage.setItem('sg-loader-seen', '1');
  } catch {
    // Ignore storage errors
  }
}

export function initOpeningLoader() {
  if (started || typeof window === 'undefined') return;
  started = true;

  const html = document.documentElement;
  const loaderEl = document.getElementById('loader');
  const frontEl = document.getElementById('loader-front');
  const sandEl = document.getElementById('loader-sand');

  if (!html.classList.contains('has-loader') || !loaderEl || !frontEl || !sandEl) {
    if (import.meta.env.DEV) {
      console.info(
        `[loader] skipped: ${window.__loaderSkipReason || 'not active'}`
      );
    }
    window.loaderActive = false;
    html.classList.add('loader-done');
    html.classList.remove('has-loader');
    document.getElementById('root')?.removeAttribute('inert');
    if (loaderEl) loaderEl.remove();
    window.dispatchEvent(new CustomEvent('loader:done'));
    return;
  }

  if (import.meta.env.DEV) {
    console.info('[loader] shown');
  }

  window.loaderActive = true;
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

  const centerLbl = frontEl.querySelector('.loader-label-center');
  if (centerLbl && loaderContent?.roleLabel) {
    centerLbl.textContent = loaderContent.roleLabel;
  }

  const fitName = () => {
    if (typeof window.__fitLoaderName === 'function') {
      window.__fitLoaderName();
    }
  };

  fitName();

  let resizeTimer = null;
  const onResize = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(fitName, 150);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  const nameCompleteAt = LOADER_CONFIG.nameRiseWindowMs;
  const remainingNameComplete = Math.max(
    0,
    nameCompleteAt - (performance.now() - startTime)
  );
  const nameCompleteTimer = window.setTimeout(() => {
    mark('name-complete');
  }, remainingNameComplete);

  let exiting = false;
  let minHoldPassed = false;
  let assetsReady = false;
  let capTimer = null;
  let minTimer = null;
  let edgeEl = null;

  const triggerExit = () => {
    if (exiting) return;
    exiting = true;

    if (window.__loaderInlineCapTimer) {
      window.clearTimeout(window.__loaderInlineCapTimer);
      window.__loaderInlineCapTimer = null;
    }
    window.clearTimeout(capTimer);
    window.clearTimeout(minTimer);
    window.clearTimeout(nameCompleteTimer);
    cleanupInteractionListeners();

    mark('exit-start');
    markSessionSeen();

    const statusEl = document.getElementById('loader-status');
    if (statusEl) statusEl.textContent = 'Loaded';

    const isMobile = window.innerWidth < 768;
    const sandWipeDelay =
      LOADER_CONFIG.frontWipeDelayMs +
      (isMobile
        ? LOADER_CONFIG.sandOffsetMobileMs
        : LOADER_CONFIG.sandOffsetDesktopMs);
    const handoffDelay = sandWipeDelay + LOADER_CONFIG.handoffAfterSandStartMs;
    const frontEndDelay =
      LOADER_CONFIG.frontWipeDelayMs + LOADER_CONFIG.wipeDurationMs;
    const sandEndDelay = sandWipeDelay + LOADER_CONFIG.wipeDurationMs;

    const desktopLine = frontEl.querySelector('.loader-name-desktop');
    const desktopVisible =
      desktopLine && getComputedStyle(desktopLine).display !== 'none';
    const activeContainer = desktopVisible
      ? desktopLine
      : frontEl.querySelector('.loader-name-mobile');

    if (activeContainer) {
      const chars = activeContainer.querySelectorAll('.loader-char');
      chars.forEach((ch, idx) => {
        ch.style.transitionDuration = `${LOADER_CONFIG.exitLetterDurationMs}ms`;
        ch.style.transitionDelay = `${idx * LOADER_CONFIG.exitLetterStaggerMs}ms`;
      });
    }

    loaderEl.classList.add('is-exiting');

    // 150ms: Front paper layer wipes up with coral EDGE + page rises into place
    window.setTimeout(() => {
      mark('wipe-start');
      edgeEl = document.createElement('div');
      edgeEl.className = 'loader-edge';
      edgeEl.setAttribute('aria-hidden', 'true');
      edgeEl.style.display = 'block';
      edgeEl.style.opacity = '1';
      frontEl.appendChild(edgeEl);

      const riseTarget =
        document.getElementById('hero') || document.querySelector('main');
      if (riseTarget) {
        const riseOffset = isMobile ? '5svh' : '8svh';
        riseTarget.style.willChange = 'transform';
        riseTarget.style.transition = 'none';
        riseTarget.style.transform = `translateY(${riseOffset})`;
        void riseTarget.offsetHeight;
        riseTarget.style.transition = `transform ${LOADER_CONFIG.pageRiseDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        riseTarget.style.transform = 'translateY(0)';

        window.setTimeout(() => {
          riseTarget.style.transition = '';
          riseTarget.style.transform = '';
          riseTarget.style.willChange = '';
        }, LOADER_CONFIG.pageRiseDurationMs + 30);
      }

      void edgeEl.offsetHeight;
      frontEl.classList.add('is-wiping');
    }, LOADER_CONFIG.frontWipeDelayMs);

    // 270ms (desktop) / 250ms (mobile): Sand middle layer wipes up
    window.setTimeout(() => {
      sandEl.classList.add('is-wiping');
    }, sandWipeDelay);

    // Sand wipe start + 150ms (~420ms): Dispatch loader:done
    window.setTimeout(() => {
      window.loaderActive = false;
      if (rootEl) rootEl.removeAttribute('inert');
      html.classList.add('loader-done');
      window.dispatchEvent(new CustomEvent('loader:done'));
    }, handoffDelay);

    // Remove coral edge and front paper layer when front wipe finishes
    window.setTimeout(() => {
      if (edgeEl) edgeEl.remove();
      frontEl.remove();
    }, frontEndDelay + 20);

    // Remove sand layer and #loader when sand wipe finishes
    window.setTimeout(() => {
      mark('wipe-end');
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      sandEl.remove();
      loaderEl.remove();
      html.classList.remove('has-loader', 'loader-js-active');
      if (window.__lenis && typeof window.__lenis.start === 'function') {
        window.__lenis.start();
      }
      revealController.refresh();
    }, sandEndDelay + 20);
  };

  const maybeExit = () => {
    if (minHoldPassed && assetsReady) {
      triggerExit();
    }
  };

  const minTotalMs = nameCompleteAt + LOADER_CONFIG.minReadableHoldMs;
  const remainingMin = Math.max(0, minTotalMs - (performance.now() - startTime));
  minTimer = window.setTimeout(() => {
    minHoldPassed = true;
    maybeExit();
  }, remainingMin);

  window.__triggerLoaderExit = triggerExit;
  if (window.__loaderInlineCapTimer) {
    window.clearTimeout(window.__loaderInlineCapTimer);
    window.__loaderInlineCapTimer = null;
  }

  const remainingCap = Math.max(
    0,
    LOADER_CONFIG.hardCapMs - (performance.now() - startTime)
  );
  capTimer = window.setTimeout(() => {
    triggerExit();
  }, remainingCap);

  const fontsPromise =
    document.fonts && document.fonts.ready
      ? Promise.race([
          document.fonts.ready.then(() => {
            mark('fonts-ready');
            fitName();
          }),
          new Promise((resolve) =>
            window.setTimeout(resolve, LOADER_CONFIG.fontFallbackWaitMs)
          ),
        ])
      : Promise.resolve();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      mark('fonts-ready');
      fitName();
    });
  }

  const loadPromise =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => {
          window.addEventListener('load', resolve, { once: true });
        });

  const loaderParam = new URLSearchParams(window.location.search).get('loader');
  if (loaderParam !== '1') {
    loadPromise.then(() => {
      if (!exiting && window.scrollY > 80) {
        exiting = true;
        window.loaderActive = false;
        window.clearTimeout(capTimer);
        window.clearTimeout(minTimer);
        window.clearTimeout(nameCompleteTimer);
        cleanupInteractionListeners();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        if (resizeTimer) window.clearTimeout(resizeTimer);
        loaderEl.remove();
        html.classList.remove('has-loader', 'loader-js-active');
        html.classList.add('loader-done');
        if (rootEl) rootEl.removeAttribute('inert');
        if (window.__lenis && typeof window.__lenis.start === 'function') {
          window.__lenis.start();
        }
        window.dispatchEvent(new CustomEvent('loader:done'));
        revealController.refresh();
      }
    });
  }

  const heroImgs = (hero.heroImages || []).slice(0, 2);
  const decodePromises = heroImgs.map((img) => decodeImage(img.src));

  Promise.all([fontsPromise, loadPromise, ...decodePromises]).then(() => {
    assetsReady = true;
    maybeExit();
  });

  const onInteract = () => {
    if (performance.now() - startTime >= LOADER_CONFIG.graceMs) {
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
