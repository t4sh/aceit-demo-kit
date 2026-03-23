/**
 * IntersectionObserver for .reveal elements.
 * Stagger-in animation (150ms delay per child index).
 * Adds .visible class on intersection.
 * One-shot by default.
 * Re-inits on `proto-kit:page-loaded` event.
 */
(function () {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }

  let _observer = null;

  function init() {
    // Disconnect any previous observer
    if (_observer) { _observer.disconnect(); _observer = null; }

    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    // Check for prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      elements.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;

          // Get index of this element among .reveal siblings
          const parent = el.parentElement;
          let childIndex = 0;
          if (parent) {
            const revealSiblings = Array.from(parent.querySelectorAll('.reveal'));
            childIndex = revealSiblings.indexOf(el);
          }

          // Stagger delay per child index — configurable via data-stagger-delay on .reveal element (default 150ms)
          const staggerMs = parseInt(el.dataset.staggerDelay || '150', 10);
          const delay = childIndex * staggerMs;

          if (delay > 0) {
            setTimeout(() => el.classList.add('visible'), delay);
          } else {
            el.classList.add('visible');
          }

          // One-shot by default: unobserve after first trigger
          observer.unobserve(el);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px 120px 0px'
    });

    elements.forEach(el => observer.observe(el));
    _observer = observer;
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init after view transitions (new content may have .reveal elements)
  document.addEventListener('proto-kit:page-loaded', init);

  // Cleanup on page unload
  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    if (_observer) { _observer.disconnect(); _observer = null; }
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });

  window.ProtoKit = window.ProtoKit || {};
  window.ProtoKit.observer = { init };
})();
