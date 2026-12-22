import { useEffect, useState } from 'react';

/**
 * Shared reveal controller coordinating scroll reveals with the opening loader.
 * Holds reveals while html.has-loader is active until "loader:done" fires,
 * with a 6-second failsafe so content is never permanently hidden.
 */

let loaderDone =
  typeof document === 'undefined' ||
  !document.documentElement.classList.contains('has-loader') ||
  document.documentElement.classList.contains('loader-done');

const listeners = new Set();
let failsafeTimer = null;

if (typeof window !== 'undefined') {
  window.loaderActive = !loaderDone;
}

function notifyReady() {
  if (loaderDone) return;
  loaderDone = true;
  if (typeof window !== 'undefined') {
    window.loaderActive = false;
  }
  if (failsafeTimer !== null) {
    window.clearTimeout(failsafeTimer);
    failsafeTimer = null;
  }
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber errors
    }
  });
}

if (typeof window !== 'undefined') {
  if (!loaderDone) {
    window.addEventListener('loader:done', notifyReady, { once: true });
    failsafeTimer = window.setTimeout(() => {
      document.documentElement.classList.add('loader-done');
      document.documentElement.classList.remove('has-loader');
      document.getElementById('root')?.removeAttribute('inert');
      document.getElementById('loader')?.remove();
      notifyReady();
    }, 6000);
  }
}

export function isLoaderDone() {
  if (typeof document === 'undefined') return true;
  if (
    loaderDone ||
    !document.documentElement.classList.contains('has-loader') ||
    document.documentElement.classList.contains('loader-done')
  ) {
    loaderDone = true;
    return true;
  }
  return false;
}

export function onLoaderDone(cb) {
  if (isLoaderDone()) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function refresh() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('reveal:refresh'));
  window.dispatchEvent(new Event('scroll'));
}

export function useLoaderReady() {
  const [ready, setReady] = useState(isLoaderDone);
  useEffect(() => {
    if (ready) return undefined;
    return onLoaderDone(() => setReady(true));
  }, [ready]);
  return ready;
}

export const revealController = {
  isLoaderDone,
  onLoaderDone,
  refresh,
};
