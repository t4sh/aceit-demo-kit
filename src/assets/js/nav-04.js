/**
 * nav-04.js — Sidebar nav scroll behavior + theme toggle
 *
 * - Observes #hero intersection to toggle .nav-04-scrolled on the sidebar nav
 * - Handles the sidebar theme toggle buttons (light/dark/system)
 */
(function () {
  'use strict';

  /* ── Scroll-aware sidebar ─────────────────────────────────── */
  function initScrollObserver() {
    const hero = document.getElementById('hero');
    const nav = document.querySelector('.nav-04-inner');
    if (!hero || !nav) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          nav.classList.toggle('nav-04-scrolled', !entry.isIntersecting);
        });
      },
      { threshold: 0, rootMargin: '0px 0px -80% 0px' }
    );
    observer.observe(hero);
  }

  /* ── Theme toggle (sidebar buttons) ───────────────────────── */
  function initThemeToggle() {
    const container = document.querySelector('.nav-04-theme-toggle');
    if (!container) return;

    const buttons = container.querySelectorAll('.nav-04-theme-btn');

    function applyTheme(mode) {
      let resolved = mode;
      if (mode === 'system') {
        resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      // Use the existing dark mode mechanism (html.dark class)
      if (resolved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      // Update meta theme-color
      const meta = document.querySelector('#meta-theme-color');
      if (meta) {
        meta.content = resolved === 'dark' ? 'oklch(0.27 0.02 30)' : 'oklch(0.985 0.002 85)';
      }
      // Store preference
      localStorage.setItem('theme-preference', mode);
    }

    function updateActiveState(mode) {
      buttons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-theme') === mode);
      });
    }

    // Read stored preference
    const stored = localStorage.getItem('theme-preference') || 'system';
    updateActiveState(stored);

    // Event delegation on the container
    container.addEventListener('click', function (e) {
      const btn = e.target.closest('.nav-04-theme-btn');
      if (!btn) return;
      const mode = btn.getAttribute('data-theme');
      applyTheme(mode);
      updateActiveState(mode);
    });

    // Watch system preference changes when in system mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      const current = localStorage.getItem('theme-preference') || 'system';
      if (current === 'system') applyTheme('system');
    });
  }

  /* ── Init ──────────────────────────────────────────────────── */
  function init() {
    initScrollObserver();
    initThemeToggle();
  }

  // Run on DOMContentLoaded or immediately if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Register on AtariKit namespace
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.nav04 = { init: init };
})();
