/**
 * Hero Word Rotation (Flip Display)
 * Reads from `data-flip-words` attribute (comma-separated).
 * Color alternation using --hero-flip-a, --hero-flip-b.
 * Width measurement batched into single read/write phases.
 * 0.4s cubic-bezier strip translateY.
 * Cycle every 2600ms.
 */
(function () {
  const HERO_FLIP_WIDTH_BUFFER = 8;
  let heroFlipIndex = 0;
  let heroFlipInterval = null;
  let heroFlipWords = [];

  /**
   * Measure a single flip face width.
   * Batches DOM writes, then a single read, then restores.
   */
  function measureFaceWidth(wrap, strip, face) {
    // Write phase: expand containers
    const savedWrapWidth = wrap.style.width;
    wrap.style.width = '9999px';
    strip.style.width = 'max-content';
    face.style.width = 'max-content';
    face.style.minWidth = 'max-content';

    // Single read phase
    const w =
      Math.ceil(Math.max(face.getBoundingClientRect().width, face.scrollWidth)) +
      HERO_FLIP_WIDTH_BUFFER;

    // Restore phase
    face.style.width = '';
    face.style.minWidth = '';
    strip.style.width = '';
    wrap.style.width = savedWrapWidth;

    return w;
  }

  /** Set the flip container width for the word at the given index. */
  function setFlipWrapWidthForIndex(index) {
    const strip = document.getElementById('hero-flip-strip');
    const wrap = document.getElementById('hero-flip-wrap');
    if (!strip || !wrap) return;

    const faces = strip.querySelectorAll('.hero-flip-face');
    if (index < 0 || index >= faces.length) return;

    const w = measureFaceWidth(wrap, strip, faces[index]);
    wrap.style.width = w + 'px';

    const group = wrap.closest('.hero-flip-group');
    if (group) group.style.width = '';
  }

  /** Set which flip face is visible; opacity transition runs in sync with translate */
  function setHeroFlipVisibleIndex(index) {
    const strip = document.getElementById('hero-flip-strip');
    if (!strip) return;

    const faces = strip.querySelectorAll('.hero-flip-face');
    faces.forEach(function (face, i) {
      face.classList.toggle('hero-flip-visible', i === index);
    });
  }

  function init() {
    const container = document.getElementById('hero-flip-wrap');
    if (!container) return;

    const strip = document.getElementById('hero-flip-strip');
    if (!strip) return;

    // Read words from data attribute
    const wordsAttr = container.dataset.flipWords;
    if (!wordsAttr) return;

    heroFlipWords = wordsAttr
      .split(',')
      .map(function (w) {
        return w.trim();
      })
      .filter(function (w) {
        return w.length > 0;
      });
    if (heroFlipWords.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (heroFlipInterval) clearInterval(heroFlipInterval);
    heroFlipIndex = 0;

    strip.style.transform = 'translateY(-' + heroFlipIndex * 20 + '%)';
    setHeroFlipVisibleIndex(heroFlipIndex);

    // Measure widths after layout settles, using single rAF
    requestAnimationFrame(function () {
      setFlipWrapWidthForIndex(heroFlipIndex);
      const group = document.querySelector('.hero-flip-group');
      if (group) {
        group.classList.remove('hero-flip-not-ready');
        group.classList.add('hero-flip-ready');
      }
    });

    // Cycle interval — configurable via data-flip-interval on container (default 2600ms)
    // If prefers-reduced-motion, use much longer interval to reduce motion frequency
    const flipMs = prefersReducedMotion
      ? 10000
      : parseInt(container.dataset.flipInterval || '2600', 10);
    heroFlipInterval = setInterval(function () {
      const el = document.getElementById('hero-flip-strip');
      const wrapEl = document.getElementById('hero-flip-wrap');
      if (!el || !wrapEl) {
        clearInterval(heroFlipInterval);
        return;
      }

      heroFlipIndex = (heroFlipIndex + 1) % heroFlipWords.length;
      el.style.transform = 'translateY(-' + heroFlipIndex * 20 + '%)';
      setHeroFlipVisibleIndex(heroFlipIndex);

      // Measure width for this word in next frame
      requestAnimationFrame(function () {
        setFlipWrapWidthForIndex(heroFlipIndex);
      });
    }, flipMs);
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
    if (heroFlipInterval) {
      clearInterval(heroFlipInterval);
      heroFlipInterval = null;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.flipDisplay = { init: init };
})();
