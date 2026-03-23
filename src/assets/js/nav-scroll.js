/**
 * Nav scroll behavior.
 * - Pages with #hero: nav starts transparent, becomes solid after hero scrolls away.
 * - Pages without #hero: nav is always solid (nav-scrolled applied immediately).
 * Uses IntersectionObserver for performance.
 */
(function () {
  var nav = document.getElementById('main-nav');
  if (!nav) return;

  var hero = document.getElementById('hero');

  if (!hero) {
    // No hero on this page — always show solid nav
    nav.classList.add('nav-scrolled');
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    nav.classList.toggle('nav-scrolled', !entries[0].isIntersecting);
  }, {
    // Trigger when hero top passes the nav bottom (64px = nav height)
    rootMargin: '-64px 0px 0px 0px',
    threshold: 0
  });

  observer.observe(hero);

  // SPA cleanup
  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    observer.disconnect();
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });
})();
