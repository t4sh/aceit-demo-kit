/**
 * Theme Toggle — light / dark / system (3-mode)
 * Switches from data-theme to html.dark class-based toggle.
 * Reads from localStorage('theme-preference').
 * Dispatches 'site-theme-change' event.
 * Updates meta-theme-color.
 * Does NOT include flash-prevention (that's in base.njk <head>).
 */
(function () {
  const STORAGE_KEY = 'theme-preference';
  const systemQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredPref() {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'system';
    } catch {
      return 'system';
    }
  }

  function resolveTheme(pref) {
    if (pref === 'system') return systemQuery.matches ? 'dark' : 'light';
    return pref;
  }

  function applyTheme(resolved) {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      // Read from CSS custom properties or meta tag instead of hardcoding
      const style = getComputedStyle(document.documentElement);
      const darkColor =
        style.getPropertyValue('--meta-theme-color-dark').trim() || 'oklch(0.27 0.02 30)';
      const lightColor =
        style.getPropertyValue('--meta-theme-color-light').trim() || 'oklch(0.985 0.002 85)';
      meta.content = resolved === 'dark' ? darkColor : lightColor;
    }
    document.dispatchEvent(
      new CustomEvent('site-theme-change', { detail: { resolved: resolved } })
    );
  }

  function updateToggleUI(pref) {
    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === pref);
      btn.setAttribute('aria-checked', btn.dataset.theme === pref);
    });
  }

  function setTheme(newPref, { currentTarget, animate = true } = {}) {
    const oldResolved = resolveTheme(getStoredPref());
    const newResolved = resolveTheme(newPref);

    try {
      localStorage.setItem(STORAGE_KEY, newPref);
    } catch {
      /* intentionally empty */
    }

    updateToggleUI(newPref);

    // No visual change needed — skip transition
    if (
      oldResolved === newResolved ||
      !animate ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme(newResolved);
      return;
    }

    // Use View Transition API if available
    if (document.startViewTransition) {
      // Get click coordinates for circular reveal origin
      let x = window.innerWidth / 2,
        y = 0;
      if (currentTarget) {
        const rect = currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => applyTheme(newResolved));

      // Animate new snapshot expanding from the click point (works for both directions)
      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
          { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
        );
      });
    } else {
      // Fallback: just apply
      applyTheme(newResolved);
    }
  }

  // Store system query handler ref for cleanup
  let _systemHandler = null;
  let _btnHandlers = [];

  function initWithCleanup() {
    const pref = getStoredPref();
    applyTheme(resolveTheme(pref));
    updateToggleUI(pref);

    // Clean up previous handlers
    _btnHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _btnHandlers = [];

    // Bind click handlers on all toggle buttons (desktop + mobile)
    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      const handler = (e) => setTheme(btn.dataset.theme, e);
      btn.addEventListener('click', handler);
      _btnHandlers.push({ el: btn, fn: handler });
    });

    // React to system preference changes (when set to 'system')
    if (_systemHandler) systemQuery.removeEventListener('change', _systemHandler);
    _systemHandler = () => {
      if (getStoredPref() === 'system') {
        applyTheme(resolveTheme('system'));
      }
    };
    systemQuery.addEventListener('change', _systemHandler);
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWithCleanup);
  } else {
    initWithCleanup();
  }

  // Re-init on SPA page load (toggle buttons may be re-rendered)
  document.addEventListener('atarikit:page-loaded', initWithCleanup);

  // Cleanup on SPA page unload
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    _btnHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _btnHandlers = [];
    if (_systemHandler) systemQuery.removeEventListener('change', _systemHandler);
    _systemHandler = null;
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  // Expose for programmatic use
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.theme = { setTheme, init: initWithCleanup };
})();
