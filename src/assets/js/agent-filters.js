/**
 * Agent Registry Filters — client-side search, filter, sort
 * Ported from pre-version filterAgents() / toggleAgentFilterPanel() etc.
 */
(function () {
  /* Store click handler reference for cleanup */
  let closeClickHandler = null;

  /* ── Toggle agent filter panels ──────────────────────────── */
  window.toggleAgentFilterPanel = function (which) {
    const panel = document.getElementById('agent-filter-panel-' + which);
    const btn = document.getElementById('agent-filter-btn-' + which);
    if (!panel) return;
    const opens = panel.classList.contains('hidden');
    document.querySelectorAll('.agent-filter-panel').forEach(function (p) {
      p.classList.add('hidden');
    });
    document.querySelectorAll('[id^="agent-filter-btn-"]').forEach(function (b) {
      if (b) b.setAttribute('aria-expanded', 'false');
    });
    if (opens) {
      panel.classList.remove('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'true');
    }
  };

  /* ── Delegated click: filter buttons + panel stop-propagation ── */
  closeClickHandler = function (e) {
    /* Let chip action handler deal with filter-action clicks */
    if (e.target.closest('[data-filter-action]')) return;
    /* Filter button toggle — matches [id^="agent-filter-btn-"] */
    const btn = e.target.closest('[id^="agent-filter-btn-"]');
    if (btn) {
      e.stopPropagation();
      const which = btn.id.replace('agent-filter-btn-', '');
      window.toggleAgentFilterPanel(which);
      return;
    }
    /* Stop propagation inside filter panels (prevent close-on-click-outside) */
    if (e.target.closest('.agent-filter-panel')) {
      e.stopPropagation();
      return;
    }
    /* Outside click — close all panels */
    document.querySelectorAll('.agent-filter-panel').forEach(function (p) {
      p.classList.add('hidden');
    });
    document.querySelectorAll('[id^="agent-filter-btn-"]').forEach(function (b) {
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  };
  document.addEventListener('click', closeClickHandler);

  /* ── Escape key dismisses open filter panels ── */
  function handleEscape(e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.agent-filter-panel').forEach(function (p) {
        p.classList.add('hidden');
      });
      document.querySelectorAll('[id^="agent-filter-btn-"]').forEach(function (b) {
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  }
  document.addEventListener('keydown', handleEscape);

  /* ── Badge config ──────────────────────────────────────── */
  const BADGE_CONFIG = [
    { id: 'trust', selector: '.agent-filter-trust:checked', label: 'Trust Tier' },
    { id: 'health', selector: '.agent-filter-health:checked', label: 'Health' },
    { id: 'protocol', selector: '.agent-filter-protocol:checked', label: 'Protocol' },
  ];

  function syncBadges() {
    BADGE_CONFIG.forEach(function (cfg) {
      const btn = document.getElementById('agent-filter-btn-' + cfg.id);
      const badge = document.getElementById('agent-filter-badge-' + cfg.id);
      if (!btn || !badge) return;
      const n = document.querySelectorAll(cfg.selector).length;
      if (n > 0) {
        btn.classList.remove('btn--outline');
        btn.classList.add('btn--primary');
        badge.textContent = String(n);
        badge.classList.add('is-visible');
        btn.setAttribute('aria-label', cfg.label + ' filters, ' + n + ' selected');
      } else {
        btn.classList.add('btn--outline');
        btn.classList.remove('btn--primary');
        badge.textContent = '';
        badge.classList.remove('is-visible');
        btn.setAttribute('aria-label', cfg.label);
      }
    });
  }

  /* ── URL parameter helpers (works in both MPA and SPA) ──── */
  function isSPA() {
    return location.hash.indexOf('#/') === 0;
  }

  function getFilterParams() {
    let raw;
    if (isSPA()) {
      const hash = location.hash.slice(1);
      const qi = hash.indexOf('?');
      raw = qi !== -1 ? hash.slice(qi) : '';
    } else {
      raw = location.search;
    }
    return new URLSearchParams(raw);
  }

  function setFilterParams(params) {
    const qs = params.toString();
    if (isSPA()) {
      const hash = location.hash.slice(1);
      const qi = hash.indexOf('?');
      const base = qi !== -1 ? hash.slice(0, qi) : hash;
      history.replaceState(null, '', '#' + base + (qs ? '?' + qs : ''));
    } else {
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }
  }

  function syncToURL() {
    const p = new URLSearchParams();
    const q = (document.getElementById('agent-search') || {}).value || '';
    if (q.trim()) p.set('search', q.trim());
    const trust = [].slice
      .call(document.querySelectorAll('.agent-filter-trust:checked'))
      .map(function (c) {
        return c.value;
      });
    if (trust.length) p.set('trust', trust.join(','));
    const health = [].slice
      .call(document.querySelectorAll('.agent-filter-health:checked'))
      .map(function (c) {
        return c.value;
      });
    if (health.length) p.set('health', health.join(','));
    const protocol = [].slice
      .call(document.querySelectorAll('.agent-filter-protocol:checked'))
      .map(function (c) {
        return c.value;
      });
    if (protocol.length) p.set('protocol', protocol.join(','));
    const sort = (document.getElementById('agent-sort') || {}).value || '';
    if (sort && sort !== 'reputation') p.set('sort', sort);
    setFilterParams(p);
  }

  function restoreFromURL() {
    const p = getFilterParams();
    if (!p.toString()) return false;
    let changed = false;

    const q = p.get('search') || '';
    if (q) {
      const inp = document.getElementById('agent-search');
      if (inp) {
        inp.value = q;
        changed = true;
      }
    }

    const trusts = (p.get('trust') || '').split(',').filter(Boolean);
    trusts.forEach(function (v) {
      const cb = document.querySelector('.agent-filter-trust[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const healths = (p.get('health') || '').split(',').filter(Boolean);
    healths.forEach(function (v) {
      const cb = document.querySelector('.agent-filter-health[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const protocols = (p.get('protocol') || '').split(',').filter(Boolean);
    protocols.forEach(function (v) {
      const cb = document.querySelector('.agent-filter-protocol[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const sort = p.get('sort') || '';
    if (sort) {
      const sel = document.getElementById('agent-sort');
      if (sel) {
        sel.value = sort;
        changed = true;
      }
    }

    return changed;
  }

  /* ── Escape helpers ──────────────────────────────────────── */
  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  /* ── Active filter chip markup (delegated — no inline onclick) ─ */
  function chipMarkup(label, chipStyle, action, value) {
    return (
      '<span class="job-board-filter-chip neo-chip neo-chip--md gap-1 pr-1 max-w-[min(100%,18rem)] border-2" style="' +
      chipStyle +
      '">' +
      '<span class="truncate text-left normal-case tracking-normal font-semibold">' +
      escHtml(label) +
      '</span>' +
      '<button type="button" class="job-board-filter-chip-remove inline-flex items-center justify-center rounded-neo p-0.5 shrink-0 opacity-90 hover:opacity-100" aria-label="Remove this filter" data-filter-action="' +
      escHtml(action) +
      '"' +
      (value !== null && value !== undefined ? ' data-filter-value="' + escHtml(value) + '"' : '') +
      '>' +
      '<i data-lucide="x" class="lucide w-3.5 h-3.5"></i>' +
      '</button></span>'
    );
  }

  /* ── Trust tier chip styles ──────────────────────────────── */
  const TRUST_STYLES = {
    gold: {
      label: '★ Gold',
      bg: 'var(--trust-gold-bg)',
      fg: 'var(--trust-gold-fg)',
      border: 'var(--trust-gold-border)',
    },
    production_certified: {
      label: '✓ Certified',
      bg: 'var(--trust-certified-bg)',
      fg: 'var(--trust-certified-fg)',
      border: 'var(--trust-certified-border)',
    },
    sandbox_passed: {
      label: '⬡ Sandbox',
      bg: 'var(--trust-sandbox-bg)',
      fg: 'var(--trust-sandbox-fg)',
      border: 'var(--trust-sandbox-border)',
    },
    unverified: {
      label: '? Unverified',
      bg: 'var(--secondary)',
      fg: 'var(--muted-foreground)',
      border: 'var(--border)',
    },
  };

  function updateActiveChips() {
    const wrap = document.getElementById('agent-active-filters');
    if (!wrap) return;
    const parts = [];

    let q = (document.getElementById('agent-search') || {}).value || '';
    q = q.trim();
    if (q) {
      parts.push(
        chipMarkup(
          'Search: ' + q,
          'background:var(--job-filter-neutral-bg);color:var(--job-filter-neutral-fg);border-color:var(--job-filter-neutral-border)',
          'remove-agent-filter',
          'search'
        )
      );
    }

    document.querySelectorAll('.agent-filter-trust:checked').forEach(function (cb) {
      const ts = TRUST_STYLES[cb.value] || TRUST_STYLES.unverified;
      parts.push(
        chipMarkup(
          ts.label,
          'background:' + ts.bg + ';color:' + ts.fg + ';border-color:' + ts.border,
          'remove-agent-filter',
          'trust:' + cb.value
        )
      );
    });

    document.querySelectorAll('.agent-filter-health:checked').forEach(function (cb) {
      const colors = {
        healthy: { bg: 'var(--fill-green)', fg: 'var(--trust-certified-fg)' },
        degraded: { bg: 'var(--fill-amber)', fg: 'var(--trust-gold-fg)' },
        offline: { bg: 'var(--secondary)', fg: 'var(--muted-foreground)' },
      };
      const hc = colors[cb.value] || colors.offline;
      parts.push(
        chipMarkup(
          'Health: ' + cb.value,
          'background:' + hc.bg + ';color:' + hc.fg + ';border-color:' + hc.fg,
          'remove-agent-filter',
          'health:' + cb.value
        )
      );
    });

    document.querySelectorAll('.agent-filter-protocol:checked').forEach(function (cb) {
      parts.push(
        chipMarkup(
          cb.value,
          'background:var(--fill-blue);color:var(--trust-sandbox-fg);border-color:var(--trust-sandbox-border)',
          'remove-agent-filter',
          'protocol:' + cb.value
        )
      );
    });

    if (parts.length) {
      parts.push(
        '<button type="button" class="job-board-filter-chip neo-chip neo-chip--md gap-1 max-w-[min(100%,18rem)] border-2 cursor-pointer transition-colors hover:bg-ink hover:text-surface hover:border-ink" ' +
          'style="min-height:30px;background:var(--secondary);border-color:var(--border);color:var(--muted-foreground)" ' +
          'data-filter-action="clear-all-agent-filters">' +
          '<span class="truncate text-left normal-case tracking-normal font-semibold">Clear all</span>' +
          '</button>'
      );
    }

    wrap.innerHTML = parts.join('');
    if (window.lucide) window.lucide.createIcons();
  }

  /* ── Remove single filter ──────────────────────────────── */
  window.removeAgentFilter = function (kind, value) {
    if (kind === 'search') {
      const inp = document.getElementById('agent-search');
      if (inp) inp.value = '';
    } else {
      const cls = {
        trust: 'agent-filter-trust',
        health: 'agent-filter-health',
        protocol: 'agent-filter-protocol',
      }[kind];
      if (!cls) return;
      document.querySelectorAll('.' + cls).forEach(function (el) {
        if (el.value === value) el.checked = false;
      });
    }
    window.filterAgents();
  };

  /* ── Clear all filters ─────────────────────────────────── */
  window.clearAllAgentFilters = function () {
    const inp = document.getElementById('agent-search');
    if (inp) inp.value = '';
    document
      .querySelectorAll(
        '.agent-filter-trust:checked, .agent-filter-health:checked, .agent-filter-protocol:checked'
      )
      .forEach(function (el) {
        el.checked = false;
      });
    window.filterAgents();
  };

  /* ── Main filter function ──────────────────────────────── */
  window.filterAgents = function () {
    let searchVal = (document.getElementById('agent-search') || {}).value || '';
    searchVal = searchVal.toLowerCase();
    const sortVal = (document.getElementById('agent-sort') || {}).value || 'reputation';
    const trustChecked = [].slice
      .call(document.querySelectorAll('.agent-filter-trust:checked'))
      .map(function (c) {
        return c.value;
      });
    const healthChecked = [].slice
      .call(document.querySelectorAll('.agent-filter-health:checked'))
      .map(function (c) {
        return c.value;
      });
    const protocolChecked = [].slice
      .call(document.querySelectorAll('.agent-filter-protocol:checked'))
      .map(function (c) {
        return c.value;
      });

    const cards = [].slice.call(document.querySelectorAll('#agent-listings > a[data-agent-id]'));
    let visibleCount = 0;

    cards.forEach(function (card) {
      let name = (card.querySelector('.font-heading') || {}).textContent || '';
      name = name.toLowerCase();
      let role = '';
      let company = '';
      const ps = card.querySelectorAll('p');
      if (ps[0]) role = ps[0].textContent.toLowerCase();
      if (ps[1]) company = ps[1].textContent.toLowerCase();
      const chips = [].slice
        .call(card.querySelectorAll('.neo-chip'))
        .map(function (c) {
          return c.textContent.toLowerCase();
        })
        .join(' ');
      const trust = card.getAttribute('data-trust') || '';
      const health = card.getAttribute('data-health') || '';
      const protocols = (card.getAttribute('data-protocols') || '').split(',');

      let show = true;
      if (
        searchVal &&
        name.indexOf(searchVal) === -1 &&
        role.indexOf(searchVal) === -1 &&
        company.indexOf(searchVal) === -1 &&
        chips.indexOf(searchVal) === -1
      ) {
        show = false;
      }
      if (trustChecked.length && trustChecked.indexOf(trust) === -1) show = false;
      if (healthChecked.length && healthChecked.indexOf(health) === -1) show = false;
      if (protocolChecked.length) {
        const hasProto = protocolChecked.some(function (p) {
          return protocols.indexOf(p) !== -1;
        });
        if (!hasProto) show = false;
      }

      card.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    /* Sort visible cards */
    const visibleCards = cards.filter(function (c) {
      return c.style.display !== 'none';
    });
    visibleCards.sort(function (a, b) {
      if (sortVal === 'reputation') {
        return (
          parseFloat(b.getAttribute('data-reputation') || 0) -
          parseFloat(a.getAttribute('data-reputation') || 0)
        );
      } else if (sortVal === 'jobs') {
        return (
          parseInt(b.getAttribute('data-jobs') || 0, 10) -
          parseInt(a.getAttribute('data-jobs') || 0, 10)
        );
      } else if (sortVal === 'uptime') {
        return (
          parseFloat(b.getAttribute('data-uptime') || 0) -
          parseFloat(a.getAttribute('data-uptime') || 0)
        );
      } else if (sortVal === 'name') {
        return (a.getAttribute('data-name') || '').localeCompare(b.getAttribute('data-name') || '');
      }
      return 0;
    });
    const container = document.getElementById('agent-listings');
    if (container) {
      visibleCards.forEach(function (card) {
        container.appendChild(card);
      });
    }

    /* Update results summary */
    const summary = document.getElementById('agent-results-summary');
    if (summary) {
      const total = cards.length;
      const hasFilters = !!(
        searchVal ||
        trustChecked.length ||
        healthChecked.length ||
        protocolChecked.length
      );
      summary.textContent = hasFilters
        ? visibleCount + ' of ' + total + ' agents'
        : total + ' agents';
    }

    /* Hide showcase sections when any filters/search active */
    const hasFilters = !!(
      searchVal ||
      trustChecked.length ||
      healthChecked.length ||
      protocolChecked.length
    );
    const showcase = document.getElementById('agent-showcase-sections');
    if (showcase) showcase.style.display = hasFilters ? 'none' : '';

    syncBadges();
    updateActiveChips();
    syncToURL();
  };

  /* ── Delegated input/change handlers (replace inline oninput/onchange) ── */
  function handleFilterInput(e) {
    const el = e.target;
    if (el.id === 'agent-search') {
      window.filterAgents();
      return;
    }
    if (
      el.classList.contains('agent-filter-trust') ||
      el.classList.contains('agent-filter-health') ||
      el.classList.contains('agent-filter-protocol') ||
      el.id === 'agent-sort'
    ) {
      window.filterAgents();
    }
  }
  document.addEventListener('input', handleFilterInput);
  document.addEventListener('change', handleFilterInput);

  /* ── Delegated image error handler (hides broken avatars) ── */
  document.addEventListener(
    'error',
    function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-hide-on-error')) {
        e.target.style.display = 'none';
        if (e.target.hasAttribute('data-show-next') && e.target.nextElementSibling) {
          e.target.nextElementSibling.style.display = 'flex';
        }
      }
    },
    true
  );

  /* ── Init: restore from URL or show total count ──────────── */
  function init() {
    const summary = document.getElementById('agent-results-summary');
    const cards = document.querySelectorAll('#agent-listings > a[data-agent-id]');
    if (!summary || !cards.length) return;

    if (restoreFromURL()) {
      window.filterAgents();
    } else {
      summary.textContent = cards.length + ' agents';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ── Re-init on SPA page load ──────────────────────────── */
  document.addEventListener('atarikit:page-loaded', init);

  /* ── Delegated chip action handler ───────────────────── */
  function handleChipAction(e) {
    const btn = e.target.closest('[data-filter-action]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const action = btn.getAttribute('data-filter-action');
    const val = btn.getAttribute('data-filter-value') || '';
    if (action === 'clear-all-agent-filters') {
      window.clearAllAgentFilters();
    } else if (action === 'remove-agent-filter') {
      const parts = val.split(':');
      window.removeAgentFilter(parts[0], parts.slice(1).join(':'));
    }
  }
  document.addEventListener('click', handleChipAction);

  /* ── Cleanup on page unload ────────────────────────────── */
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    if (closeClickHandler) {
      document.removeEventListener('click', closeClickHandler);
    }
    document.removeEventListener('keydown', handleEscape);
    document.removeEventListener('input', handleFilterInput);
    document.removeEventListener('change', handleFilterInput);
    document.removeEventListener('click', handleChipAction);
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  /* ── Namespace ────────────────────────────────────────── */
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.agentFilters = {
    init,
    filterAgents: window.filterAgents,
    toggleAgentFilterPanel: window.toggleAgentFilterPanel,
  };
})();
