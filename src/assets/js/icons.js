/**
 * Lucide Icon Refresh Utility
 * Auto-calls lucide.createIcons() on DOMContentLoaded.
 * Re-calls after proto-kit:page-loaded event and after site-theme-change event.
 * Exports refreshIcons() on window.ProtoKit.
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
  document.addEventListener('proto-kit:page-loaded', refreshIcons);

  // Re-call after theme change (icons may need recolor)
  document.addEventListener('site-theme-change', refreshIcons);

  /* ── Delegated copy-to-clipboard for [data-copy-target] buttons ── */
  function handleCopyClick(e) {
    var btn = e.target.closest('[data-copy-target]');
    if (!btn) return;
    var card = btn.closest('.neo-card');
    if (!card) return;
    var target = card.querySelector(btn.getAttribute('data-copy-target'));
    if (target && navigator.clipboard) {
      navigator.clipboard.writeText(target.textContent);
    }
  }
  document.addEventListener('click', handleCopyClick);

  // SPA cleanup
  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    document.removeEventListener('click', handleCopyClick);
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });

  window.ProtoKit = window.ProtoKit || {};
  window.ProtoKit.icons = { refreshIcons };
})();
