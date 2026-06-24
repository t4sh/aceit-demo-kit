/* global lucide */
/**
 * Lucide Icon Refresh Utility
 * Auto-calls lucide.createIcons() on DOMContentLoaded.
 * Re-calls after atarikit:page-loaded event and after site-theme-change event.
 * Exports refreshIcons() on window.AtariKit.
 */
(function () {
  function refreshIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons({ attrs: { 'stroke-width': 2 } });
    }
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshIcons);
  } else {
    refreshIcons();
  }

  // Re-call after view transitions (new content may have lucide icons)
  document.addEventListener('atarikit:page-loaded', refreshIcons);

  // Re-call after theme change (icons may need recolor)
  document.addEventListener('site-theme-change', refreshIcons);

  /* ── Delegated copy-to-clipboard for [data-copy-target] buttons ── */
  function handleCopyClick(e) {
    const btn = e.target.closest('[data-copy-target]');
    if (!btn) return;
    const card = btn.closest('.neo-card');
    if (!card) return;
    const target = card.querySelector(btn.getAttribute('data-copy-target'));
    if (target && navigator.clipboard) {
      navigator.clipboard.writeText(target.textContent);
    }
  }
  document.addEventListener('click', handleCopyClick);

  function handleImageError(e) {
    const target = e.target;
    if (!target || !target.hasAttribute || !target.hasAttribute('data-hide-on-error')) return;

    target.style.display = 'none';
    if (target.hasAttribute('data-show-next') && target.nextElementSibling) {
      target.nextElementSibling.style.display = 'flex';
    }
  }
  document.addEventListener('error', handleImageError, true);

  // SPA cleanup
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    document.removeEventListener('click', handleCopyClick);
    document.removeEventListener('error', handleImageError, true);
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.icons = { refreshIcons };
})();
