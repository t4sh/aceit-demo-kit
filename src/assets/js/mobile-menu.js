/**
 * Mobile Menu Toggle
 * Hamburger menu with focus trap and escape key handling.
 * Binds via [data-action="toggle-mobile-menu"] and .mobile-menu-link selectors.
 */
(function () {
  let _trapHandler = null;
  let _btnHandlers = [];
  let _linkHandlers = [];

  function toggle() {
    const menu = document.getElementById('mobile-menu');
    const btn = document.querySelector('[aria-controls="mobile-menu"]');
    const ham = document.querySelector('#hamburger-icon');
    const close = document.querySelector('#close-icon');
    if (!menu) return;

    const isOpen = menu.classList.toggle('open');
    if (ham) ham.classList.toggle('hidden', isOpen);
    if (close) close.classList.toggle('hidden', !isOpen);
    if (btn) {
      btn.setAttribute('aria-expanded', isOpen);
      btn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    }
    if (isOpen) {
      menu.removeAttribute('inert');
    } else {
      menu.setAttribute('inert', '');
    }
    menu.querySelectorAll('a[href], button').forEach((el) => {
      el.tabIndex = isOpen ? 0 : -1;
    });
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen) {
      const firstLink = menu.querySelector('a, button');
      if (firstLink) firstLink.focus();
      _trapHandler = function (e) {
        if (e.key === 'Escape') {
          toggle();
          btn?.focus();
          return;
        }
        if (e.key !== 'Tab') return;
        const focusable = menu.querySelectorAll(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };
      document.addEventListener('keydown', _trapHandler);
    } else {
      if (_trapHandler) {
        document.removeEventListener('keydown', _trapHandler);
        _trapHandler = null;
      }
      btn?.focus();
    }
  }

  function init() {
    // Clean up previous handlers
    _btnHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _btnHandlers = [];
    _linkHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _linkHandlers = [];

    // Bind hamburger button
    document.querySelectorAll('[data-action="toggle-mobile-menu"]').forEach((btn) => {
      const handler = () => toggle();
      btn.addEventListener('click', handler);
      _btnHandlers.push({ el: btn, fn: handler });
    });

    // Bind mobile menu links to close on click
    document.querySelectorAll('.mobile-menu-link').forEach((link) => {
      const handler = () => toggle();
      link.addEventListener('click', handler);
      _linkHandlers.push({ el: link, fn: handler });
    });
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on SPA page load
  document.addEventListener('atarikit:page-loaded', init);

  // Cleanup on SPA page unload
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    _btnHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _btnHandlers = [];
    _linkHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    _linkHandlers = [];
    if (_trapHandler) {
      document.removeEventListener('keydown', _trapHandler);
      _trapHandler = null;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.mobileMenu = { toggle, init };
})();
