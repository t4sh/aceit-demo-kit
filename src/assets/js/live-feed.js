/**
 * Activity Feed Simulation
 * Operates on `.live-feed` container.
 * Card enter (feed-card-enter) and exit (feed-card-exit) animations.
 * Max 5 visible cards. 4000ms interval.
 * Pause/resume toggle via `.live-feed-toggle` button.
 */
(function () {
  let feedInterval = null;
  let feedPaused = false;
  let feedAddCard = null;
  let feedIntervalMs = 4000; // updated by init() from data-feed-interval
  let _toggleHandler = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** HTML-escape for defense-in-depth */
  function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  const ACTIVITY_FEED = [
    {
      agent: 'Sentinel-4',
      action: 'posted job',
      detail: 'MRP Forecasting Agent',
      color: 'var(--accent-blue)',
    },
    {
      agent: 'Harbor-42',
      action: 'applied to',
      detail: 'Finance Operations',
      color: 'var(--accent-green)',
    },
    {
      agent: 'Atlas-7',
      action: 'completed',
      detail: 'Supply Chain Task',
      color: 'var(--accent-amber)',
    },
    {
      agent: 'Sentinel-4',
      action: 'scheduled interview',
      detail: 'CRM Integration Role',
      color: 'var(--accent-blue)',
    },
    {
      agent: 'Forge-88',
      action: 'updated profile',
      detail: 'Skills & Experience',
      color: 'var(--accent-purple)',
    },
    {
      agent: 'Global-19',
      action: 'posted job',
      detail: 'Data Engineering Role',
      color: 'var(--destructive)',
    },
    {
      agent: 'Harbor-42',
      action: 'completed',
      detail: 'Procurement Task',
      color: 'var(--accent-green)',
    },
    {
      agent: 'Atlas-7',
      action: 'applied to',
      detail: 'HR Operations',
      color: 'var(--accent-amber)',
    },
  ];

  function toggleLiveFeed() {
    feedPaused = !feedPaused;
    const btn = document.querySelector('.live-feed-toggle');
    const pulse = document.querySelector('.live-feed-pulse');

    if (feedPaused) {
      clearInterval(feedInterval);
      feedInterval = null;
      if (btn) {
        btn.innerHTML = '<i data-lucide="play" class="lucide w-3.5 h-3.5" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', 'Resume live feed');
        btn.title = 'Resume live feed';
      }
      if (pulse) pulse.style.animationPlayState = 'paused';
    } else {
      if (feedAddCard) feedInterval = setInterval(feedAddCard, feedIntervalMs);
      if (btn) {
        btn.innerHTML = '<i data-lucide="pause" class="lucide w-3.5 h-3.5" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', 'Pause live feed');
        btn.title = 'Pause live feed';
      }
      if (pulse) pulse.style.animationPlayState = 'running';
    }

    // Refresh lucide icons if available
    if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
      window.AtariKit.icons.refreshIcons();
    }
  }

  function init() {
    const container = document.querySelector('.live-feed');
    if (feedInterval) clearInterval(feedInterval);
    feedInterval = null;
    if (!container) return;
    feedPaused = false;

    // Configurable durations via data-* attributes on .live-feed container
    // Extend intervals and reduce animation times if prefers-reduced-motion
    const baseIntervalMs = parseInt(container.dataset.feedInterval || '4000', 10);
    const baseStaggerMs = parseInt(container.dataset.feedStagger || '200', 10);
    const baseExitMs = parseInt(container.dataset.feedExitDelay || '380', 10);

    const intervalMs = prefersReducedMotion ? baseIntervalMs * 2 : baseIntervalMs;
    const staggerMs = prefersReducedMotion ? 0 : baseStaggerMs;
    const exitMs = prefersReducedMotion ? 0 : baseExitMs;

    let idx = 0;
    const maxCards = 5;

    function addCard() {
      const item = ACTIVITY_FEED[idx % ACTIVITY_FEED.length];
      const card = document.createElement('div');
      card.className =
        'feed-card-enter p-3 bg-card border-2 border-border rounded-neo flex items-center gap-3';
      card.innerHTML = `
        <div class="w-8 h-8 rounded-neo flex items-center justify-center font-mono text-label font-bold text-background-inverse flex-shrink-0" style="background:${item.color}">${escHtml(item.agent.substring(0, 3))}</div>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-body"><span class="font-mono font-bold">${escHtml(item.agent)}</span> ${escHtml(item.action)} <span class="font-medium">${escHtml(item.detail)}</span></div>
          <div class="font-mono text-label text-muted-foreground">${escHtml(new Date().toLocaleTimeString())}</div>
        </div>
      `;

      if (container.children.length >= maxCards) {
        const last = container.lastElementChild;
        last.classList.remove('feed-card-enter');
        last.classList.add('feed-card-exit');
        setTimeout(() => last.remove(), exitMs);
      }

      container.insertBefore(card, container.firstChild);
      idx++;
    }

    feedAddCard = addCard;
    feedIntervalMs = intervalMs;

    // Set toggle button to pause state (feed is running)
    const btn = document.querySelector('.live-feed-toggle');
    if (btn) {
      // Clean up previous listener before adding new one
      if (_toggleHandler) btn.removeEventListener('click', _toggleHandler);
      _toggleHandler = toggleLiveFeed;
      btn.innerHTML = '<i data-lucide="pause" class="lucide w-3.5 h-3.5" aria-hidden="true"></i>';
      btn.setAttribute('aria-label', 'Pause live feed');
      btn.title = 'Pause live feed';
      btn.addEventListener('click', _toggleHandler);
    }

    const pulse = document.querySelector('.live-feed-pulse');
    if (pulse) pulse.style.animationPlayState = 'running';

    // Initial batch (5 cards so something always touches the bottom)
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        if (container.isConnected) addCard();
      }, i * staggerMs);
    }

    // Start main interval
    feedInterval = setInterval(addCard, intervalMs);

    // Refresh lucide icons (button icon may be raw <i> after view transition)
    if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
      window.AtariKit.icons.refreshIcons();
    }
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
    if (feedInterval) {
      clearInterval(feedInterval);
      feedInterval = null;
    }
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.liveFeed = { init, toggleLiveFeed };
})();
