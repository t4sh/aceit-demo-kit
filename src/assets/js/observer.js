/**
 * IntersectionObserver for .reveal elements.
 * Stagger-in animation per viewport batch (not absolute DOM index).
 * Adds .visible class on intersection.
 * One-shot by default.
 * Re-inits on `atarikit:page-loaded` event.
 *
 * Safety: elements already in the viewport on init are revealed
 * immediately (staggered) via a sync getBoundingClientRect pass,
 * so they never stay invisible if the observer callback is delayed.
 */
(function () {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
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

    const elements = document.querySelectorAll('.reveal:not(.visible)');
    if (!elements.length) return;

    // Check for prefers-reduced-motion
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      elements.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    // ── Immediate pass: reveal elements already in the viewport ──
    // Uses sync getBoundingClientRect — reliable in all contexts.
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const deferred = []; // elements below the fold → hand off to observer
    let batchIdx = 0;

    elements.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      // In viewport (with 120px look-ahead below fold)
      if (rect.top < vh + 120 && rect.bottom > 0) {
        const staggerMs = parseInt(el.dataset.staggerDelay || '80', 10);
        const cappedIdx = Math.min(batchIdx, 6);
        const delay = cappedIdx * staggerMs;
        if (delay > 0) {
          setTimeout(function () {
            el.classList.add('visible');
          }, delay);
        } else {
          el.classList.add('visible');
        }
        batchIdx++;
      } else {
        deferred.push(el);
      }
    });

    // ── Observer for below-fold elements ──
    if (!deferred.length) return;

    const observer = new IntersectionObserver(
      function (entries) {
        // Collect only newly-intersecting entries this callback
        const entering = [];
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) entering.push(entries[i]);
        }
        if (!entering.length) return;

        for (let j = 0; j < entering.length; j++) {
          const el = entering[j].target;

          // Stagger per batch position, NOT absolute sibling index.
          // Cap at 6 items of stagger (480ms max).
          const staggerMs = parseInt(el.dataset.staggerDelay || '80', 10);
          const cappedIndex = Math.min(j, 6);
          const delay = cappedIndex * staggerMs;

          if (delay > 0) {
            (function (target, d) {
              setTimeout(function () {
                target.classList.add('visible');
              }, d);
            })(el, delay);
          } else {
            el.classList.add('visible');
          }

          // One-shot: unobserve after first trigger
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px 120px 0px',
      }
    );

    deferred.forEach(function (el) {
      observer.observe(el);
    });
    _observer = observer;
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init after view transitions (new content may have .reveal elements)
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
  window.AtariKit.observer = { init: init };
})();
