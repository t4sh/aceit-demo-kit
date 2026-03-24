/**
 * Nav scroll behavior.
 * - Pages with #hero: nav starts transparent, becomes solid after hero scrolls away.
 * - Pages without #hero: nav is always solid (nav-scrolled applied immediately).
 * Uses IntersectionObserver for performance.
 * Re-initializes on SPA page transitions via proto-kit:page-loaded.
 */
(function () {
  var nav = document.getElementById('main-nav');
  if (!nav) return;

  var observer = null;

  function init() {
    // Disconnect any previous observer
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    var hero = document.getElementById('hero');

    if (!hero) {
      // No hero on this page — always show solid nav
      nav.classList.add('nav-scrolled');
      return;
    }

    // Hero present — remove solid state and observe
    nav.classList.remove('nav-scrolled');

    observer = new IntersectionObserver(function (entries) {
      nav.classList.toggle('nav-scrolled', !entries[0].isIntersecting);
    }, {
      // Trigger when hero top passes the nav bottom (64px = nav height)
      rootMargin: '-64px 0px 0px 0px',
      threshold: 0
    });

    observer.observe(hero);
  }

  // Run on initial load
  init();

  // Re-run on SPA page transitions
  document.addEventListener('proto-kit:page-loaded', init);

  // SPA cleanup
  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    document.removeEventListener('proto-kit:page-loaded', init);
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });
})();
