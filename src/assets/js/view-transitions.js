/**
 * View Transitions — scroll to top on forward navigation,
 * restore scroll position on back/forward.
 *
 * Saves scroll offsets (last 3 pages) in sessionStorage keyed by URL.
 * Forward clicks → scroll to top.  Back/forward → restore saved position.
 */
(function () {
  const STORAGE_KEY = '__scrollPositions';
  const MAX_ENTRIES = 3;

  function getStore() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveScroll() {
    const store = getStore();
    store[location.href] = window.scrollY;

    // Prune to last MAX_ENTRIES (keep most recently touched)
    const keys = Object.keys(store);
    if (keys.length > MAX_ENTRIES) {
      // Remove oldest entries (first inserted)
      const excess = keys.length - MAX_ENTRIES;
      for (let i = 0; i < excess; i++) {
        delete store[keys[i]];
      }
    }

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      /* storage full — ignore */
    }
  }

  function isBackForward() {
    // Modern API
    if (performance && performance.getEntriesByType) {
      const nav = performance.getEntriesByType('navigation');
      if (nav.length && nav[0].type === 'back_forward') return true;
    }
    // Fallback for older browsers
    if (performance && performance.navigation) {
      return performance.navigation.type === 2;
    }
    return false;
  }

  // Save scroll position before leaving the page
  window.addEventListener('beforeunload', function () {
    saveScroll();
  });

  // Also save on scroll-end (debounced) so we don't lose position on sudden unload
  let scrollTimer;
  function handleScroll() {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(saveScroll, 150);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });

  // On page load: restore or scroll to top
  window.addEventListener('load', function () {
    if (location.hash) return; // let hash anchors work normally

    if (isBackForward()) {
      const store = getStore();
      const saved = store[location.href];
      if (saved !== null && saved !== undefined) {
        // Small delay so layout settles (Tailwind CDN compile, etc.)
        requestAnimationFrame(function () {
          window.scrollTo(0, saved);
        });
        return;
      }
    }

    // Forward navigation → top of page
    window.scrollTo(0, 0);
  });

  /* ── SPA cleanup ── */
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    saveScroll();
    clearTimeout(scrollTimer);
    window.removeEventListener('scroll', handleScroll);
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.viewTransitions = { saveScroll, isBackForward };
})();
