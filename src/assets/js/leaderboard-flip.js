/**
 * Leaderboard Score Flip Animation
 * Randomly flips individual digits in `.dash-lb-score` elements
 * to simulate live score updates. AtariKit namespace.
 */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FLIP_INTERVAL_MIN = prefersReducedMotion ? 8000 : 2000;  // ms between flips (per score)
  var FLIP_INTERVAL_MAX = prefersReducedMotion ? 12000 : 6000;
  var FLIP_CLASS = 'dash-lb-digit--flipping';
  var ANIM_DURATION = prefersReducedMotion ? 0 : 500; // must match CSS animation duration

  function initLeaderboardFlip() {
    var scores = document.querySelectorAll('.dash-lb-score');
    if (!scores.length) return;

    scores.forEach(function (scoreEl) {
      scheduleFlip(scoreEl);
    });
  }

  function scheduleFlip(scoreEl) {
    var delay = FLIP_INTERVAL_MIN + Math.random() * (FLIP_INTERVAL_MAX - FLIP_INTERVAL_MIN);
    setTimeout(function () {
      flipRandomDigit(scoreEl);
      scheduleFlip(scoreEl); // schedule next
    }, delay);
  }

  function flipRandomDigit(scoreEl) {
    var digits = scoreEl.querySelectorAll('.dash-lb-digit:not(.dash-lb-digit--dot)');
    if (!digits.length) return;

    // Pick a random non-dot digit
    var idx = Math.floor(Math.random() * digits.length);
    var digit = digits[idx];
    var inner = digit.querySelector('.dash-lb-digit-inner');
    if (!inner) return;

    var currentVal = parseInt(inner.textContent, 10);
    if (isNaN(currentVal)) return;

    // Generate a new digit: ±1 from current, clamped 0–9
    var delta = Math.random() < 0.5 ? -1 : 1;
    var newVal = Math.min(9, Math.max(0, currentVal + delta));

    if (prefersReducedMotion) {
      // Skip animation, set value immediately
      inner.textContent = newVal;
    } else {
      // Trigger flip animation
      digit.classList.add(FLIP_CLASS);

      // Swap digit at animation midpoint
      setTimeout(function () {
        inner.textContent = newVal;
      }, ANIM_DURATION * 0.4);

      // Remove flip class after animation completes
      setTimeout(function () {
        digit.classList.remove(FLIP_CLASS);
      }, ANIM_DURATION + 50);
    }
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLeaderboardFlip);
  } else {
    initLeaderboardFlip();
  }

  // Expose on AtariKit namespace
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.leaderboardFlip = { init: initLeaderboardFlip };
})();
