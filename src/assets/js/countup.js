/**
 * Animated Number Counters
 * Elements with `.countup` + `data-target` + optional `data-suffix`.
 * Uses rAF with easing.
 * Triggers on first IntersectionObserver entry.
 * Uses tabular-nums font feature.
 */
(function () {
  if (!('IntersectionObserver' in window)) {
    // Fallback: set to target immediately
    document.querySelectorAll('.countup').forEach((el) => {
      const target = parseFloat(el.dataset.target || 0);
      const suffix = el.dataset.suffix || '';
      const isFloat = String(target).includes('.');
      el.textContent = (isFloat ? target.toFixed(1) : Math.floor(target).toLocaleString()) + suffix;
    });
    return;
  }

  let _observer = null;

  function init() {
    // Disconnect any previous observer
    if (_observer) {
      _observer.disconnect();
      _observer = null;
    }

    const elements = document.querySelectorAll('.countup');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;

            // Skip if already animated
            if (el.dataset.animated === 'true') return;
            el.dataset.animated = 'true';

            const target = parseFloat(el.dataset.target || 0);
            const suffix = el.dataset.suffix || '';
            const isFloat = String(target).includes('.');
            const duration = parseInt(el.dataset.duration || '2000', 10);
            const start = performance.now();

            function step(now) {
              const elapsed = now - start;
              const progress = Math.min(elapsed / duration, 1);

              // easeOutQuart easing
              const eased = 1 - Math.pow(1 - progress, 4);
              const current = eased * target;

              el.textContent =
                (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;

              if (progress < 1) {
                requestAnimationFrame(step);
              }
            }

            requestAnimationFrame(step);
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.5,
      }
    );

    elements.forEach((el) => observer.observe(el));
    _observer = observer;
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init after view transitions
  document.addEventListener('atarikit:page-loaded', init);

  // Cleanup on page unload
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    if (_observer) {
      _observer.disconnect();
      _observer = null;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.countup = { init };
})();
