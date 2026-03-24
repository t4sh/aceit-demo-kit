/**
 * Nav Profile — Logged-in user profile dropdown
 * Manages badge/dropdown state when user is authenticated.
 * Replaces MY DASHBOARD button with avatar badge + dropdown menu.
 */
(function () {
  'use strict';

  let currentUserData = null;
  let dropdownContainer = null;
  let dropdownElement = null;
  let badgeElement = null;
  let _clickHandler = null;
  let _keyHandler = null;
  let _outsideClickHandler = null;

  /**
   * Inject styles for dropdown positioning and neo-brutalist styling.
   * Since Tailwind v4 browser build has specificity issues with @layer,
   * we inject a <style> block to handle z-index/position.
   */
  function injectStyles() {
    if (document.getElementById('nav-profile-styles')) return;
    const style = document.createElement('style');
    style.id = 'nav-profile-styles';
    style.textContent = `
      .nav-profile-dropdown {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        width: 240px;
        background: oklch(0.96 0.008 75);
        border: 2px solid oklch(0.72 0.05 30);
        box-shadow: 8px 8px 0 rgba(0, 0, 0, 0.1);
        z-index: var(--z-dropdown, 50);
        display: none;
        flex-direction: column;
      }

      .nav-profile-dropdown.active {
        display: flex;
      }

      .nav-profile-dropdown-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-bottom: 1px solid oklch(0.72 0.05 30);
      }

      .nav-profile-dropdown-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .nav-profile-dropdown-header > div {
        flex: 1;
        min-width: 0;
      }

      .nav-profile-dropdown-header .font-bold {
        font-weight: 700;
        font-size: 0.875rem;
        line-height: 1.25rem;
      }

      .nav-profile-dropdown-divider {
        height: 1px;
        background: oklch(0.72 0.05 30);
        margin: 0;
      }

      .nav-profile-dropdown-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        background: transparent;
        border: none;
        color: oklch(0.20 0 0);
        text-decoration: none;
        font-size: 0.875rem;
        cursor: pointer;
        transition: background-color 150ms ease;
        width: 100%;
        text-align: left;
        font-family: inherit;
      }

      .nav-profile-dropdown-item:hover {
        background-color: oklch(0.92 0.008 75);
      }

      .nav-profile-dropdown-item i {
        width: 16px;
        height: 16px;
        flex-shrink: 0;
      }

      .nav-profile-dropdown-item--danger {
        color: oklch(0.62 0.257 29);
      }

      .nav-profile-dropdown-item--danger:hover {
        background-color: oklch(0.88 0.05 29);
      }

      .nav-profile-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: transparent;
        border: 2px solid oklch(1 0 0);
        border-radius: 4px;
        cursor: pointer;
        transition: background-color 150ms ease;
        position: relative;
      }

      .nav-profile-badge:hover {
        background-color: rgba(255, 255, 255, 0.05);
      }

      .nav-profile-avatar {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .nav-profile-name {
        font-size: 0.875rem;
        font-weight: 500;
        color: oklch(1 0 0);
        white-space: nowrap;
      }

      .nav-profile-badge i {
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        color: oklch(1 0 0);
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Create the dropdown menu element.
   * Returns the dropdown container (absolute positioned).
   */
  function createDropdown(userData) {
    if (dropdownElement) dropdownElement.remove();

    const avatarUrl = `https://api.dicebear.com/9.x/fun-emoji/svg?seed=${encodeURIComponent(userData.avatar)}&backgroundColor=transparent`;

    const div = document.createElement('div');
    div.className = 'nav-profile-dropdown';
    div.id = 'nav-profile-dropdown';
    div.innerHTML = `
      <div class="nav-profile-dropdown-header">
        <img src="${avatarUrl}" alt="${userData.name}" class="nav-profile-dropdown-avatar">
        <div>
          <div class="font-bold">${escapeHtml(userData.name)}</div>
          <div class="font-mono text-label text-muted-foreground" style="font-size: 0.75rem; color: oklch(0.60 0.02 75);">${escapeHtml(userData.handle)}</div>
        </div>
      </div>
      <div class="nav-profile-dropdown-divider"></div>
      <a href="/user/${encodeURIComponent(userData.slug)}/" class="nav-profile-dropdown-item">
        <i data-lucide="user"></i> View Profile
      </a>
      <a href="/dashboard/" class="nav-profile-dropdown-item">
        <i data-lucide="layout-dashboard"></i> Dashboard
      </a>
      <a href="/settings/" class="nav-profile-dropdown-item">
        <i data-lucide="settings"></i> Settings
      </a>
      <a href="/notifications/" class="nav-profile-dropdown-item">
        <i data-lucide="bell"></i> Notifications
      </a>
      <a href="/bookmarks/" class="nav-profile-dropdown-item">
        <i data-lucide="bookmark"></i> Saved Items
      </a>
      <div class="nav-profile-dropdown-divider"></div>
      <button class="nav-profile-dropdown-item nav-profile-dropdown-item--danger" data-action="sign-out">
        <i data-lucide="log-out"></i> Sign Out
      </button>
    `;

    return div;
  }

  /**
   * Create the badge element (replaces MY DASHBOARD button).
   * Returns the badge container.
   */
  function createBadge(userData) {
    const avatarUrl = `https://api.dicebear.com/9.x/fun-emoji/svg?seed=${encodeURIComponent(userData.avatar)}&backgroundColor=transparent`;

    const div = document.createElement('div');
    div.className = 'nav-profile-badge';
    div.setAttribute('data-action', 'toggle-profile-menu');
    div.innerHTML = `
      <img src="${avatarUrl}" alt="${userData.name}" class="nav-profile-avatar">
      <span class="nav-profile-name">${escapeHtml(userData.name)}</span>
      <i data-lucide="chevron-down" class="lucide"></i>
    `;

    return div;
  }

  /**
   * Simple HTML escape to prevent XSS.
   */
  function escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function (m) { return map[m]; });
  }

  /**
   * Refresh lucide icons in the dropdown.
   */
  function refreshDropdownIcons() {
    requestAnimationFrame(function () {
      if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
        window.AtariKit.icons.refreshIcons();
      } else if (window.ProtoKit && window.ProtoKit.icons && window.ProtoKit.icons.refreshIcons) {
        window.ProtoKit.icons.refreshIcons();
      }
    });
  }

  /**
   * Set logged-in state. Replaces MY DASHBOARD with badge + dropdown.
   */
  function setLoggedIn(userData) {
    // Default user data if not provided
    currentUserData = userData || {
      name: 'Sarah Chen',
      handle: 'sarah.chen',
      slug: 'sarah-chen',
      avatar: 'SarahChen'
    };

    injectStyles();

    // Get the nav profile slot (where MY DASHBOARD button is)
    const profileSlot = document.getElementById('nav-profile-slot');
    if (!profileSlot) return;

    // Clear existing content
    profileSlot.innerHTML = '';

    // Create and append badge
    badgeElement = createBadge(currentUserData);
    profileSlot.appendChild(badgeElement);

    // Create dropdown container (positioned relative to the entire nav-03-col-right)
    const colRight = profileSlot.closest('.nav-03-col-right');
    if (colRight) {
      // Position dropdown container relative to col-right
      if (!dropdownContainer) {
        dropdownContainer = document.createElement('div');
        dropdownContainer.style.position = 'relative';
        dropdownContainer.style.width = '100%';
        dropdownContainer.style.height = '100%';
        colRight.style.position = 'relative';
      }

      dropdownElement = createDropdown(currentUserData);
      colRight.appendChild(dropdownElement);
    }

    // Refresh icons
    refreshDropdownIcons();

    // Re-attach event listeners
    attachEventListeners();

    // Store logged-in state in sessionStorage
    sessionStorage.setItem('krawler-auth', JSON.stringify(currentUserData));
  }

  /**
   * Set logged-out state. Restore MY DASHBOARD button.
   */
  function setLoggedOut() {
    currentUserData = null;

    const profileSlot = document.getElementById('nav-profile-slot');
    if (!profileSlot) return;

    // Restore MY DASHBOARD button
    profileSlot.innerHTML = `
      <button type="button" data-action="open-auth-modal" class="nav-03-cta neo-btn neo-btn--sm font-heading font-black text-xs tracking-[0.12em] uppercase transition-all duration-500" style="border-color: var(--h-panel-text, oklch(1 0 0)); color: var(--h-panel-text, oklch(1 0 0)); background: transparent; box-shadow: 3px 3px 0 var(--h-panel-text, oklch(1 0 0));">
        MY DASHBOARD
      </button>
    `;

    badgeElement = null;
    if (dropdownElement) {
      dropdownElement.remove();
      dropdownElement = null;
    }

    // Clear session storage
    sessionStorage.removeItem('krawler-auth');

    // Navigate to home
    window.location.href = '/';
  }

  /**
   * Toggle dropdown visibility.
   */
  function toggle() {
    if (dropdownElement) {
      dropdownElement.classList.toggle('active');
    }
  }

  /**
   * Close dropdown.
   */
  function close() {
    if (dropdownElement) {
      dropdownElement.classList.remove('active');
    }
  }

  /**
   * Attach event listeners for dropdown interaction.
   */
  function attachEventListeners() {
    // Remove old handlers
    if (_clickHandler) document.removeEventListener('click', _clickHandler);
    if (_keyHandler) document.removeEventListener('keydown', _keyHandler);
    if (_outsideClickHandler) document.removeEventListener('click', _outsideClickHandler);

    // Toggle dropdown on badge click
    _clickHandler = function (e) {
      if (e.target.closest('[data-action="toggle-profile-menu"]')) {
        e.preventDefault();
        toggle();
      }

      // Sign out action
      if (e.target.closest('[data-action="sign-out"]')) {
        e.preventDefault();
        setLoggedOut();
      }
    };
    document.addEventListener('click', _clickHandler);

    // Close on Escape
    _keyHandler = function (e) {
      if (e.key === 'Escape' && dropdownElement && dropdownElement.classList.contains('active')) {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', _keyHandler);

    // Close on outside click
    _outsideClickHandler = function (e) {
      if (!dropdownElement) return;
      if (!dropdownElement.classList.contains('active')) return;

      // Check if click is inside the dropdown or badge
      const isInsideDropdown = dropdownElement.contains(e.target);
      const isInsideBadge = badgeElement && badgeElement.contains(e.target);

      if (!isInsideDropdown && !isInsideBadge) {
        close();
      }
    };
    document.addEventListener('click', _outsideClickHandler);
  }

  /**
   * Initialize: check if user is already logged in (sessionStorage).
   */
  function init() {
    const authData = sessionStorage.getItem('krawler-auth');
    if (authData) {
      try {
        const userData = JSON.parse(authData);
        setLoggedIn(userData);
      } catch (e) {
        // Invalid data, ignore
      }
    }
  }

  /* ── SPA lifecycle ───────────────────────────────────────── */
  document.addEventListener('proto-kit:page-loaded', function () {
    // Re-initialize on page load
    init();
  });

  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    if (_clickHandler) document.removeEventListener('click', _clickHandler);
    if (_keyHandler) document.removeEventListener('keydown', _keyHandler);
    if (_outsideClickHandler) document.removeEventListener('click', _outsideClickHandler);
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });

  // Expose public API
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.navProfile = {
    setLoggedIn: setLoggedIn,
    setLoggedOut: setLoggedOut,
    toggle: toggle,
    close: close,
    init: init
  };

  // Auto-initialize on load
  init();
})();
