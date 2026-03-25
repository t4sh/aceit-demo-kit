/**
 * Torchlight Reveal
 * Mouse-follow radial reveal on `.torchlight-reveal` containers.
 * Sets --torch-x, --torch-y CSS vars on mousemove.
 * Throttled with rAF (16ms).
 * SPA-aware: re-inits on page-loaded, cleans up on before-page-unload.
 */
(function () {
  // Track active listeners for SPA cleanup
  let _cleanups = [];

  function initContainer(container) {
    // Skip if already initialised (prevents double-bind on SPA re-init)
    if (container._torchInit) return;
    container._torchInit = true;

    let rafId = null;

    const handleMouseMove = (e) => {
      if (rafId !== null) return; // Throttle: only one rAF pending
      rafId = requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        container.style.setProperty('--torch-x', `${x}px`);
        container.style.setProperty('--torch-y', `${y}px`);
        rafId = null;
      });
    };

    const handleMouseLeave = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      container.style.setProperty('--torch-x', '50%');
      container.style.setProperty('--torch-y', '50%');
    };

    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mouseleave', handleMouseLeave);

    // Store cleanup for this container
    _cleanups.push(() => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      delete container._torchInit;
    });
  }

  function cleanup() {
    _cleanups.forEach((fn) => fn());
    _cleanups = [];
  }

  function init() {
    cleanup(); // Remove stale listeners before re-binding
    document.querySelectorAll('.torchlight-reveal').forEach(initContainer);
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init after view transitions
  document.addEventListener('atarikit:page-loaded', init);

  // Cleanup on SPA page unload
  document.addEventListener('atarikit:before-page-unload', cleanup);

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.torchlight = { init, cleanup };
})();
