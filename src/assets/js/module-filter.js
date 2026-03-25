/**
 * Module Filter — multi-select filter for the "Every System. One Marketplace." feed
 * Ported from pre-version initModuleFilters() — supports toggling multiple modules
 */
(function () {
  /* ── Dark-mode aware label color for selected (solid bg) chips ── */
  function moduleFilterSelectedLabel(btn) {
    const id = btn.getAttribute('data-module-filter');
    const isDark = document.documentElement.classList.contains('dark');
    /* Some module colors are light enough that they need dark text even in dark mode */
    const lightSolidInDarkTheme = isDark && (id === 'finance' || id === 'crm' || id === 'hr');
    if (lightSolidInDarkTheme) return 'var(--dark, #1a1a1a)';
    return isDark ? 'var(--foreground)' : 'var(--card)';
  }

  /* ── Refresh visual styling of all filter chips from aria-pressed state ── */
  function refreshChipStyles() {
    const bar = document.getElementById('module-filters');
    if (!bar) return;
    const allBtn = bar.querySelector('[data-module-filter="all"]');
    if (!allBtn) return;
    const modBtns = bar.querySelectorAll('[data-module-filter]:not([data-module-filter="all"])');

    modBtns.forEach(function (btn) {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      if (!pressed) {
        /* Unselected — tinted/transparent look */
        btn.style.background = btn.getAttribute('data-color-bg') || '';
        btn.style.color = btn.getAttribute('data-color-text') || btn.style.color;
        btn.style.borderColor = btn.getAttribute('data-color') || '';
      } else {
        /* Selected — solid color background */
        btn.style.background = btn.getAttribute('data-color') || 'var(--primary)';
        btn.style.color = moduleFilterSelectedLabel(btn);
        btn.style.borderColor = btn.getAttribute('data-color') || 'var(--border)';
      }
    });

    if (allBtn.getAttribute('aria-pressed') === 'true') {
      allBtn.style.background = 'var(--primary)';
      allBtn.style.color = 'var(--primary-foreground)';
      allBtn.style.borderColor = 'var(--border)';
    } else {
      allBtn.style.background = 'transparent';
      allBtn.style.color = 'var(--foreground)';
      allBtn.style.borderColor = 'var(--border)';
    }
  }

  /* ── Initialize module filters ────────────────────────────── */
  function initModuleFilters() {
    const filterBar = document.getElementById('module-filters');
    const feed = document.getElementById('module-feed');
    if (!filterBar || !feed) return;

    const allBtn = filterBar.querySelector('[data-module-filter="all"]');
    const modBtns = filterBar.querySelectorAll(
      '[data-module-filter]:not([data-module-filter="all"])'
    );
    const items = feed.querySelectorAll('.feed-item');
    const active = new Set();

    function syncChipStateFromActive() {
      allBtn.setAttribute('aria-pressed', active.size === 0 ? 'true' : 'false');
      modBtns.forEach(function (b) {
        b.setAttribute(
          'aria-pressed',
          active.has(b.getAttribute('data-module-filter')) ? 'true' : 'false'
        );
      });
      refreshChipStyles();
    }

    function updateFeed() {
      items.forEach(function (item) {
        const mods = (item.getAttribute('data-modules') || '').split(' ');
        if (
          active.size === 0 ||
          mods.some(function (m) {
            return active.has(m);
          })
        ) {
          item.style.display = '';
          item.classList.remove('opacity-30');
        } else {
          item.classList.add('opacity-30');
          item.style.display = '';
        }
      });
    }

    allBtn.addEventListener('click', function () {
      active.clear();
      syncChipStateFromActive();
      updateFeed();
    });

    modBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mod = btn.getAttribute('data-module-filter');
        if (active.has(mod)) {
          active.delete(mod);
        } else {
          active.add(mod);
        }
        /* If all modules selected, same as "ALL" */
        if (active.size === modBtns.length) active.clear();
        syncChipStateFromActive();
        updateFeed();
      });
    });

    syncChipStateFromActive();
  }

  /* ── Store theme listener reference for cleanup ──────────── */
  let themeChangeListener = null;

  /* ── Listen for theme changes to refresh chip colors ────── */
  if (!window.__moduleFilterThemeListener) {
    window.__moduleFilterThemeListener = true;
    themeChangeListener = function () {
      refreshChipStyles();
    };
    document.addEventListener('site-theme-change', themeChangeListener);
  }

  /* ── Run init ──────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModuleFilters);
  } else {
    initModuleFilters();
  }

  /* ── Re-init on SPA page load ──────────────────────────── */
  document.addEventListener('atarikit:page-loaded', initModuleFilters);

  /* ── Cleanup on page unload ────────────────────────────── */
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    if (themeChangeListener) {
      document.removeEventListener('site-theme-change', themeChangeListener);
      window.__moduleFilterThemeListener = false;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  /* ── Namespace ────────────────────────────────────────── */
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.moduleFilter = { init: initModuleFilters };
})();
