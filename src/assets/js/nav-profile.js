/**
 * Nav Profile — Session-aware user profile dropdown
 * Shows avatar badge + dropdown when user is authenticated (sessionStorage).
 * MY DASHBOARD button triggers auth modal when not signed in.
 * Session persists until sign-out or tab close.
 *
 * NOTE: Dropdown is appended to document.body with position:fixed
 * because the <nav> uses overflow-clip and would clip any child dropdown.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'crucent-auth';

  let dropdownElement = null;
  let badgeElement = null;
  let _clickHandler = null;
  let _keyHandler = null;
  let _originalSlotHTML = null;

  /* ── Inject dropdown + badge styles ────────────────────────── */
  function injectStyles() {
    if (document.getElementById('nav-profile-styles')) return;
    const style = document.createElement('style');
    style.id = 'nav-profile-styles';
    style.textContent = [
      '.nav-profile-dropdown {',
      '  position: fixed;',
      '  width: 240px;',
      '  background: var(--card, oklch(1 0 0));',
      '  border: var(--border-width-md, 2px) solid var(--border, oklch(0.145 0 0));',
      '  box-shadow: var(--shadow-neo-hover, 6px 6px 0 oklch(0.145 0 0));',
      '  z-index: var(--z-skip);',
      '  display: none;',
      '  flex-direction: column;',
      '  border-radius: var(--radius-neo, 2px);',
      '}',
      '.nav-profile-dropdown.active { display: flex; }',
      '',
      '.nav-profile-dropdown-header {',
      '  display: flex; align-items: center; gap: 12px;',
      '  padding: 14px 16px; border-bottom: 1px solid var(--border-subtle, oklch(0.935 0 0));',
      '}',
      '.nav-profile-dropdown-avatar {',
      '  width: 36px; height: 36px; border-radius: 50%;',
      '  flex-shrink: 0; border: var(--border-width-sm, 1px) solid var(--border, oklch(0.145 0 0));',
      '  background: var(--secondary, oklch(0.955 0.012 75));',
      '}',
      '.nav-profile-dropdown-name { font-weight: 700; font-size: var(--fs-btn, 0.875rem); line-height: 1.25; }',
      '.nav-profile-dropdown-handle { font-size: var(--fs-xs, 0.75rem); color: var(--muted-foreground); }',
      '',
      '.nav-profile-dropdown-divider { height: 1px; background: var(--border-subtle, oklch(0.935 0 0)); margin: 0; }',
      '',
      '.nav-profile-dropdown-item {',
      '  display: flex; align-items: center; gap: 10px;',
      '  padding: 10px 16px; background: transparent; border: none;',
      '  color: var(--foreground, oklch(0.18 0 0)); text-decoration: none;',
      '  font-size: var(--fs-meta, 0.8125rem); font-family: var(--font-heading, inherit);',
      '  cursor: pointer; transition: background-color 150ms ease;',
      '  width: 100%; text-align: left;',
      '}',
      '.nav-profile-dropdown-item:hover { background-color: var(--secondary, oklch(0.955 0.012 75)); }',
      '.nav-profile-dropdown-item i { width: 16px; height: 16px; flex-shrink: 0; }',
      '.nav-profile-dropdown-item--danger { color: var(--destructive, oklch(0.63 0.22 25)); }',
      '.nav-profile-dropdown-item--danger:hover { background-color: var(--fill-red, oklch(0.97 0.015 25)); }',
      '',
      '.nav-profile-badge {',
      '  display: flex; align-items: center; gap: 0;',
      '  height: var(--h-control-sm, 34px); padding: 0; background: var(--surface, oklch(0.985 0.002 75));',
      '  border: var(--border-width-base, 2px) solid var(--border, oklch(0.145 0 0)); border-radius: var(--radius-neo, 2px);',
      '  cursor: pointer; transition: background-color 150ms ease; overflow: hidden;',
      '}',
      '.nav-profile-badge:hover { background-color: var(--secondary, oklch(0.955 0.012 75)); }',
      '.nav-profile-avatar {',
      '  height: 100%; width: auto; aspect-ratio: 1; object-fit: cover;',
      '  border-radius: 0; background: transparent; flex-shrink: 0;',
      '  border-right: var(--border-width-base, 2px) solid var(--border, oklch(0.145 0 0));',
      '}',
      '.nav-profile-name {',
      '  font-size: var(--fs-xs, 0.75rem); font-weight: 700;',
      '  font-family: var(--font-heading, inherit);',
      '  color: var(--foreground, oklch(0.18 0 0)); white-space: nowrap; text-transform: uppercase;',
      '  letter-spacing: 0.08em; padding-left: 8px;',
      '}',
      '.nav-profile-badge .lucide-chevron { width: 14px; height: 14px; color: var(--foreground, oklch(0.18 0 0)); margin: 0 8px 0 4px; }',
      '',
      '/* nav-04 sidebar override — blend badge into nav link style */',
      '.nav-04-inner .nav-profile-badge {',
      '  background: transparent; border: none; border-radius: 0;',
      '  box-shadow: none; padding: 0; gap: 6px; cursor: pointer;',
      '}',
      '.nav-04-inner .nav-profile-badge:hover { background: transparent; }',
      '.nav-04-inner .nav-profile-avatar { width: 22px; height: 22px; }',
      '.nav-04-inner .nav-profile-name {',
      '  font-family: var(--font-sans, sans-serif); font-size: 11px;',
      '  font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;',
      '  color: var(--foreground, oklch(0.18 0 0));',
      '}',
      '.nav-04-inner .nav-profile-badge .lucide-chevron { width: 12px; height: 12px; color: var(--muted-foreground); }',
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ── Helpers ──────────────────────────────────────────────── */
  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, function (m) {
      return map[m];
    });
  }

  function refreshIcons() {
    requestAnimationFrame(function () {
      if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
        window.AtariKit.icons.refreshIcons();
      }
    });
  }

  /* ── Session helpers ─────────────────────────────────────── */
  function getSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* noop */
    }
  }

  /* ── Position the dropdown below the badge ─────────────── */
  function positionDropdown() {
    if (!badgeElement || !dropdownElement) return;
    const rect = badgeElement.getBoundingClientRect();
    dropdownElement.style.top = rect.bottom + 8 + 'px';
    dropdownElement.style.right = window.innerWidth - rect.right + 'px';
    dropdownElement.style.left = 'auto';
  }

  /* ── DOM builders ────────────────────────────────────────── */
  function createDropdown(userData) {
    if (dropdownElement) {
      dropdownElement.remove();
      dropdownElement = null;
    }

    const avatarUrl =
      'https://api.dicebear.com/9.x/dylan/svg?seed=' +
      encodeURIComponent(userData.avatar) +
      '&backgroundColor=transparent&mood=happy,hopeful,neutral,superHappy';

    const div = document.createElement('div');
    div.className = 'nav-profile-dropdown';
    div.id = 'nav-profile-dropdown';
    div.innerHTML = [
      '<div class="nav-profile-dropdown-header">',
      '  <img src="' +
        avatarUrl +
        '" alt="' +
        escapeHtml(userData.name) +
        '" class="nav-profile-dropdown-avatar">',
      '  <div>',
      '    <div class="nav-profile-dropdown-name">' + escapeHtml(userData.name) + '</div>',
      '    <div class="nav-profile-dropdown-handle font-mono">@' +
        escapeHtml(userData.handle) +
        '</div>',
      '  </div>',
      '</div>',
      '<a href="/dashboard/" class="nav-profile-dropdown-item">',
      '  <i data-lucide="layout-dashboard" class="lucide"></i> <span>My Dashboard</span>',
      '</a>',
      '<a href="/user/' +
        encodeURIComponent(userData.slug) +
        '/" class="nav-profile-dropdown-item">',
      '  <i data-lucide="user" class="lucide"></i> <span>View Profile</span>',
      '</a>',
      '<a href="/settings/" class="nav-profile-dropdown-item">',
      '  <i data-lucide="settings" class="lucide"></i> <span>Settings</span>',
      '</a>',
      '<a href="/notifications/" class="nav-profile-dropdown-item">',
      '  <i data-lucide="bell" class="lucide"></i> <span>Notifications</span>',
      '</a>',
      '<a href="/bookmarks/" class="nav-profile-dropdown-item">',
      '  <i data-lucide="bookmark" class="lucide"></i> <span>Saved Items</span>',
      '</a>',
      '<div class="nav-profile-dropdown-divider"></div>',
      '<button type="button" data-action="sign-out" class="nav-profile-dropdown-item nav-profile-dropdown-item--danger">',
      '  <i data-lucide="log-out" class="lucide"></i> <span>Sign Out</span>',
      '</button>',
    ].join('\n');

    return div;
  }

  function createBadge(userData) {
    const avatarUrl =
      'https://api.dicebear.com/9.x/dylan/svg?seed=' +
      encodeURIComponent(userData.avatar) +
      '&backgroundColor=transparent&mood=happy,hopeful,neutral,superHappy';

    const div = document.createElement('div');
    div.className = 'nav-profile-badge';
    div.setAttribute('data-action', 'toggle-profile-menu');
    div.setAttribute('role', 'button');
    div.setAttribute('tabindex', '0');
    div.setAttribute('aria-haspopup', 'true');
    div.setAttribute('aria-expanded', 'false');
    div.innerHTML = [
      '<img src="' +
        avatarUrl +
        '" alt="' +
        escapeHtml(userData.name) +
        '" class="nav-profile-avatar">',
      '<span class="nav-profile-name">' + escapeHtml(userData.name) + '</span>',
      '<i data-lucide="chevron-down" class="lucide lucide-chevron" style="width:14px;height:14px;"></i>',
    ].join('');

    return div;
  }

  /* ── State transitions ──────────────────────────────────── */
  function setLoggedIn(userData) {
    injectStyles();

    const profileSlot = document.getElementById('nav-profile-slot');
    if (!profileSlot) return;

    // Save original slot content for logout restore (works across nav variants)
    if (_originalSlotHTML === null) {
      _originalSlotHTML = profileSlot.innerHTML;
    }

    // Replace slot content with avatar badge
    profileSlot.innerHTML = '';
    badgeElement = createBadge(userData);
    profileSlot.appendChild(badgeElement);

    // Append dropdown to body (not inside the nav — it has overflow-clip)
    dropdownElement = createDropdown(userData);
    document.body.appendChild(dropdownElement);

    refreshIcons();
    attachEventListeners();
  }

  function setLoggedOut() {
    clearSession();
    detachEventListeners();

    const profileSlot = document.getElementById('nav-profile-slot');
    if (!profileSlot) return;

    // Restore original slot content (works across nav-01, nav-03, etc.)
    if (_originalSlotHTML !== null) {
      profileSlot.innerHTML = _originalSlotHTML;
    } else {
      // Fallback: generic auth-modal button
      profileSlot.innerHTML =
        '<button type="button" data-action="open-auth-modal"' +
        ' class="btn btn--primary btn--sm text-xs gap-1">' +
        'Dashboard</button>';
    }

    badgeElement = null;
    if (dropdownElement) {
      dropdownElement.remove();
      dropdownElement = null;
    }

    // Use hash routing for SPA, falls back to normal navigation for multi-page
    if (location.pathname.indexOf('app.html') !== -1 || location.hash.indexOf('#/') !== -1) {
      location.hash = '/';
    } else {
      window.location.href = '/';
    }
  }

  /* ── Dropdown interaction ────────────────────────────────── */
  function openDropdown() {
    if (!dropdownElement) return;
    positionDropdown();
    dropdownElement.classList.add('active');
    if (badgeElement) badgeElement.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    if (!dropdownElement) return;
    dropdownElement.classList.remove('active');
    if (badgeElement) badgeElement.setAttribute('aria-expanded', 'false');
  }

  function toggleDropdown() {
    if (dropdownElement && dropdownElement.classList.contains('active')) {
      closeDropdown();
    } else {
      openDropdown();
    }
  }

  function attachEventListeners() {
    detachEventListeners();

    _clickHandler = function (e) {
      // Toggle on badge click
      const badge = e.target.closest('[data-action="toggle-profile-menu"]');
      if (badge) {
        e.preventDefault();
        e.stopPropagation();
        toggleDropdown();
        return;
      }

      // Sign-out
      const signOut = e.target.closest('[data-action="sign-out"]');
      if (signOut) {
        e.preventDefault();
        setLoggedOut();
        return;
      }

      // Outside click → close
      if (dropdownElement && dropdownElement.classList.contains('active')) {
        if (!dropdownElement.contains(e.target)) {
          closeDropdown();
        }
      }
    };
    document.addEventListener('click', _clickHandler, true);

    _keyHandler = function (e) {
      if (e.key === 'Escape' && dropdownElement && dropdownElement.classList.contains('active')) {
        e.preventDefault();
        closeDropdown();
      }
    };
    document.addEventListener('keydown', _keyHandler);
  }

  function detachEventListeners() {
    if (_clickHandler) {
      document.removeEventListener('click', _clickHandler, true);
      _clickHandler = null;
    }
    if (_keyHandler) {
      document.removeEventListener('keydown', _keyHandler);
      _keyHandler = null;
    }
  }

  /* ── Init — check session on every page load ───────────── */
  function init() {
    const session = getSession();
    if (session) {
      setLoggedIn(session);
    }
  }

  /* ── SPA lifecycle ──────────────────────────────────────── */
  document.addEventListener('atarikit:page-loaded', function () {
    init();
  });

  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    detachEventListeners();
    if (dropdownElement) {
      dropdownElement.remove();
      dropdownElement = null;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  // Public API
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.navProfile = {
    setLoggedIn: setLoggedIn,
    setLoggedOut: setLoggedOut,
    toggle: toggleDropdown,
    close: closeDropdown,
    init: init,
  };

  // Auto-init
  init();
})();
