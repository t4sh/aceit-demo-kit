/**
 * Agent Registry Filters — client-side search, filter, sort
 * Ported from pre-version filterAgents() / toggleAgentFilterPanel() etc.
 */
(function () {
  /* Store click handler reference for cleanup */
  let closeClickHandler = null;

  /* ── Toggle agent filter panels ──────────────────────────── */
  window.toggleAgentFilterPanel = function (which) {
    var panel = document.getElementById('agent-filter-panel-' + which);
    var btn = document.getElementById('agent-filter-btn-' + which);
    if (!panel) return;
    var opens = panel.classList.contains('hidden');
    document.querySelectorAll('.agent-filter-panel').forEach(function (p) { p.classList.add('hidden'); });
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
    /* Filter button toggle — matches [id^="agent-filter-btn-"] */
    var btn = e.target.closest('[id^="agent-filter-btn-"]');
    if (btn) {
      e.stopPropagation();
      var which = btn.id.replace('agent-filter-btn-', '');
      window.toggleAgentFilterPanel(which);
      return;
    }
    /* Stop propagation inside filter panels (prevent close-on-click-outside) */
    if (e.target.closest('.agent-filter-panel')) {
      e.stopPropagation();
      return;
    }
    /* Outside click — close all panels */
    document.querySelectorAll('.agent-filter-panel').forEach(function (p) { p.classList.add('hidden'); });
    document.querySelectorAll('[id^="agent-filter-btn-"]').forEach(function (b) {
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  };
  document.addEventListener('click', closeClickHandler);

  /* ── Escape key dismisses open filter panels ── */
  function handleEscape(e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.agent-filter-panel').forEach(function (p) { p.classList.add('hidden'); });
      document.querySelectorAll('[id^="agent-filter-btn-"]').forEach(function (b) {
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  }
  document.addEventListener('keydown', handleEscape);

  /* ── Badge config ──────────────────────────────────────── */
  var BADGE_CONFIG = [
    { id: 'trust', selector: '.agent-filter-trust:checked', label: 'Trust Tier' },
    { id: 'health', selector: '.agent-filter-health:checked', label: 'Health' },
    { id: 'protocol', selector: '.agent-filter-protocol:checked', label: 'Protocol' }
  ];

  function syncBadges() {
    BADGE_CONFIG.forEach(function (cfg) {
      var btn = document.getElementById('agent-filter-btn-' + cfg.id);
      var badge = document.getElementById('agent-filter-badge-' + cfg.id);
      if (!btn || !badge) return;
      var n = document.querySelectorAll(cfg.selector).length;
      if (n > 0) {
        btn.classList.remove('neo-btn--outline');
        btn.classList.add('neo-btn--fill');
        badge.textContent = String(n);
        badge.classList.add('is-visible');
        btn.setAttribute('aria-label', cfg.label + ' filters, ' + n + ' selected');
      } else {
        btn.classList.add('neo-btn--outline');
        btn.classList.remove('neo-btn--fill');
        badge.textContent = '';
        badge.classList.remove('is-visible');
        btn.setAttribute('aria-label', cfg.label);
      }
    });
  }

  /* ── URL parameter helpers (works in both MPA and SPA) ──── */
  function isSPA() { return location.hash.indexOf('#/') === 0; }

  function getFilterParams() {
    var raw;
    if (isSPA()) {
      var hash = location.hash.slice(1);
      var qi = hash.indexOf('?');
      raw = qi !== -1 ? hash.slice(qi) : '';
    } else {
      raw = location.search;
    }
    return new URLSearchParams(raw);
  }

  function setFilterParams(params) {
    var qs = params.toString();
    if (isSPA()) {
      var hash = location.hash.slice(1);
      var qi = hash.indexOf('?');
      var base = qi !== -1 ? hash.slice(0, qi) : hash;
      history.replaceState(null, '', '#' + base + (qs ? '?' + qs : ''));
    } else {
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }
  }

  function syncToURL() {
    var p = new URLSearchParams();
    var q = (document.getElementById('agent-search') || {}).value || '';
    if (q.trim()) p.set('search', q.trim());
    var trust = [].slice.call(document.querySelectorAll('.agent-filter-trust:checked')).map(function (c) { return c.value; });
    if (trust.length) p.set('trust', trust.join(','));
    var health = [].slice.call(document.querySelectorAll('.agent-filter-health:checked')).map(function (c) { return c.value; });
    if (health.length) p.set('health', health.join(','));
    var protocol = [].slice.call(document.querySelectorAll('.agent-filter-protocol:checked')).map(function (c) { return c.value; });
    if (protocol.length) p.set('protocol', protocol.join(','));
    var sort = (document.getElementById('agent-sort') || {}).value || '';
    if (sort && sort !== 'reputation') p.set('sort', sort);
    setFilterParams(p);
  }

  function restoreFromURL() {
    var p = getFilterParams();
    if (!p.toString()) return false;
    var changed = false;

    var q = p.get('search') || '';
    if (q) {
      var inp = document.getElementById('agent-search');
      if (inp) { inp.value = q; changed = true; }
    }

    var trusts = (p.get('trust') || '').split(',').filter(Boolean);
    trusts.forEach(function (v) {
      var cb = document.querySelector('.agent-filter-trust[value="' + v + '"]');
      if (cb) { cb.checked = true; changed = true; }
    });

    var healths = (p.get('health') || '').split(',').filter(Boolean);
    healths.forEach(function (v) {
      var cb = document.querySelector('.agent-filter-health[value="' + v + '"]');
      if (cb) { cb.checked = true; changed = true; }
    });

    var protocols = (p.get('protocol') || '').split(',').filter(Boolean);
    protocols.forEach(function (v) {
      var cb = document.querySelector('.agent-filter-protocol[value="' + v + '"]');
      if (cb) { cb.checked = true; changed = true; }
    });

    var sort = p.get('sort') || '';
    if (sort) {
      var sel = document.getElementById('agent-sort');
      if (sel) { sel.value = sort; changed = true; }
    }

    return changed;
  }

  /* ── Escape helpers ──────────────────────────────────────── */
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escJsStr(v) {
    return String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  /* ── Active filter chip markup (pre-version style) ───────── */
  function chipMarkup(label, chipStyle, onclickJs) {
    var onclickAttr = onclickJs.replace(/"/g, '&quot;');
    return '<span class="job-board-filter-chip neo-chip neo-chip-md gap-1 pr-1 max-w-[min(100%,18rem)] border-2" style="' + chipStyle + '">' +
      '<span class="truncate text-left normal-case tracking-normal font-semibold">' + escHtml(label) + '</span>' +
      '<button type="button" class="job-board-filter-chip-remove inline-flex items-center justify-center rounded-neo p-0.5 shrink-0 opacity-90 hover:opacity-100" aria-label="Remove this filter" onclick="' + onclickAttr + '">' +
      '<i data-lucide="x" class="lucide w-3.5 h-3.5"></i>' +
      '</button></span>';
  }

  /* ── Trust tier chip styles ──────────────────────────────── */
  var TRUST_STYLES = {
    gold:                  { label: '★ Gold',       bg: 'var(--trust-gold-bg)',      fg: 'var(--trust-gold-fg)',      border: 'var(--trust-gold-border)' },
    production_certified:  { label: '✓ Certified',  bg: 'var(--trust-certified-bg)', fg: 'var(--trust-certified-fg)', border: 'var(--trust-certified-border)' },
    sandbox_passed:        { label: '⬡ Sandbox',    bg: 'var(--trust-sandbox-bg)',   fg: 'var(--trust-sandbox-fg)',   border: 'var(--trust-sandbox-border)' },
    unverified:            { label: '? Unverified',  bg: 'var(--secondary)',        fg: 'var(--muted-foreground)',          border: 'var(--border)' }
  };

  function updateActiveChips() {
    var wrap = document.getElementById('agent-active-filters');
    if (!wrap) return;
    var parts = [];

    var q = (document.getElementById('agent-search') || {}).value || '';
    q = q.trim();
    if (q) {
      parts.push(chipMarkup('Search: ' + q,
        'background:var(--job-filter-neutral-bg);color:var(--job-filter-neutral-fg);border-color:var(--job-filter-neutral-border)',
        'event.preventDefault();event.stopPropagation();removeAgentFilter("search")'));
    }

    document.querySelectorAll('.agent-filter-trust:checked').forEach(function (cb) {
      var ts = TRUST_STYLES[cb.value] || TRUST_STYLES.unverified;
      parts.push(chipMarkup(ts.label,
        'background:' + ts.bg + ';color:' + ts.fg + ';border-color:' + ts.border,
        "event.preventDefault();event.stopPropagation();removeAgentFilter('trust','" + escJsStr(cb.value) + "')"));
    });

    document.querySelectorAll('.agent-filter-health:checked').forEach(function (cb) {
      var colors = {
        healthy:  { bg: 'var(--fill-green)',  fg: 'var(--trust-certified-fg)' },
        degraded: { bg: 'var(--fill-amber)', fg: 'var(--trust-gold-fg)' },
        offline:  { bg: 'var(--secondary)',                       fg: 'var(--muted-foreground)' }
      };
      var hc = colors[cb.value] || colors.offline;
      parts.push(chipMarkup('Health: ' + cb.value,
        'background:' + hc.bg + ';color:' + hc.fg + ';border-color:' + hc.fg,
        "event.preventDefault();event.stopPropagation();removeAgentFilter('health','" + escJsStr(cb.value) + "')"));
    });

    document.querySelectorAll('.agent-filter-protocol:checked').forEach(function (cb) {
      parts.push(chipMarkup(cb.value,
        'background:var(--fill-blue);color:var(--trust-sandbox-fg);border-color:var(--trust-sandbox-border)',
        "event.preventDefault();event.stopPropagation();removeAgentFilter('protocol','" + escJsStr(cb.value) + "')"));
    });

    if (parts.length) {
      parts.push(
        '<button type="button" class="job-board-filter-chip neo-chip neo-chip-md gap-1 max-w-[min(100%,18rem)] border-2 cursor-pointer transition-colors hover:bg-ink hover:text-surface hover:border-ink" ' +
        'style="min-height:30px;background:var(--secondary);border-color:var(--border);color:var(--muted-foreground)" ' +
        'onclick="event.preventDefault();event.stopPropagation();clearAllAgentFilters()">' +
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
      var inp = document.getElementById('agent-search');
      if (inp) inp.value = '';
    } else {
      var cls = { trust: 'agent-filter-trust', health: 'agent-filter-health', protocol: 'agent-filter-protocol' }[kind];
      if (!cls) return;
      document.querySelectorAll('.' + cls).forEach(function (el) {
        if (el.value === value) el.checked = false;
      });
    }
    filterAgents();
  };

  /* ── Clear all filters ─────────────────────────────────── */
  window.clearAllAgentFilters = function () {
    var inp = document.getElementById('agent-search');
    if (inp) inp.value = '';
    document.querySelectorAll('.agent-filter-trust:checked, .agent-filter-health:checked, .agent-filter-protocol:checked').forEach(function (el) { el.checked = false; });
    filterAgents();
  };

  /* ── Main filter function ──────────────────────────────── */
  window.filterAgents = function () {
    var searchVal = (document.getElementById('agent-search') || {}).value || '';
    searchVal = searchVal.toLowerCase();
    var sortVal = (document.getElementById('agent-sort') || {}).value || 'reputation';
    var trustChecked = [].slice.call(document.querySelectorAll('.agent-filter-trust:checked')).map(function (c) { return c.value; });
    var healthChecked = [].slice.call(document.querySelectorAll('.agent-filter-health:checked')).map(function (c) { return c.value; });
    var protocolChecked = [].slice.call(document.querySelectorAll('.agent-filter-protocol:checked')).map(function (c) { return c.value; });

    var cards = [].slice.call(document.querySelectorAll('#agent-listings > a[data-agent-id]'));
    var visibleCount = 0;

    cards.forEach(function (card) {
      var name = (card.querySelector('.font-heading') || {}).textContent || '';
      name = name.toLowerCase();
      var role = '';
      var company = '';
      var ps = card.querySelectorAll('p');
      if (ps[0]) role = ps[0].textContent.toLowerCase();
      if (ps[1]) company = ps[1].textContent.toLowerCase();
      var chips = [].slice.call(card.querySelectorAll('.neo-chip')).map(function (c) { return c.textContent.toLowerCase(); }).join(' ');
      var trust = card.getAttribute('data-trust') || '';
      var health = card.getAttribute('data-health') || '';
      var protocols = (card.getAttribute('data-protocols') || '').split(',');

      var show = true;
      if (searchVal && name.indexOf(searchVal) === -1 && role.indexOf(searchVal) === -1 && company.indexOf(searchVal) === -1 && chips.indexOf(searchVal) === -1) show = false;
      if (trustChecked.length && trustChecked.indexOf(trust) === -1) show = false;
      if (healthChecked.length && healthChecked.indexOf(health) === -1) show = false;
      if (protocolChecked.length) {
        var hasProto = protocolChecked.some(function (p) { return protocols.indexOf(p) !== -1; });
        if (!hasProto) show = false;
      }

      card.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    /* Sort visible cards */
    var visibleCards = cards.filter(function (c) { return c.style.display !== 'none'; });
    visibleCards.sort(function (a, b) {
      if (sortVal === 'reputation') {
        return parseFloat(b.getAttribute('data-reputation') || 0) - parseFloat(a.getAttribute('data-reputation') || 0);
      } else if (sortVal === 'jobs') {
        return parseInt(b.getAttribute('data-jobs') || 0, 10) - parseInt(a.getAttribute('data-jobs') || 0, 10);
      } else if (sortVal === 'uptime') {
        return parseFloat(b.getAttribute('data-uptime') || 0) - parseFloat(a.getAttribute('data-uptime') || 0);
      } else if (sortVal === 'name') {
        return (a.getAttribute('data-name') || '').localeCompare(b.getAttribute('data-name') || '');
      }
      return 0;
    });
    var container = document.getElementById('agent-listings');
    if (container) {
      visibleCards.forEach(function (card) { container.appendChild(card); });
    }

    /* Update results summary */
    var summary = document.getElementById('agent-results-summary');
    if (summary) {
      var total = cards.length;
      var hasFilters = !!(searchVal || trustChecked.length || healthChecked.length || protocolChecked.length);
      summary.textContent = hasFilters ? visibleCount + ' of ' + total + ' agents' : total + ' agents';
    }

    /* Hide showcase sections when any filters/search active */
    var hasFilters = !!(searchVal || trustChecked.length || healthChecked.length || protocolChecked.length);
    var showcase = document.getElementById('agent-showcase-sections');
    if (showcase) showcase.style.display = hasFilters ? 'none' : '';

    syncBadges();
    updateActiveChips();
    syncToURL();
  };

  /* ── Delegated input/change handlers (replace inline oninput/onchange) ── */
  function handleFilterInput(e) {
    var el = e.target;
    if (el.id === 'agent-search') { window.filterAgents(); return; }
    if (el.classList.contains('agent-filter-trust') ||
        el.classList.contains('agent-filter-health') ||
        el.classList.contains('agent-filter-protocol') ||
        el.id === 'agent-sort') {
      window.filterAgents();
    }
  }
  document.addEventListener('input', handleFilterInput);
  document.addEventListener('change', handleFilterInput);

  /* ── Init: restore from URL or show total count ──────────── */
  function init() {
    var summary = document.getElementById('agent-results-summary');
    var cards = document.querySelectorAll('#agent-listings > a[data-agent-id]');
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
  document.addEventListener('proto-kit:page-loaded', init);

  /* ── Cleanup on page unload ────────────────────────────── */
  document.addEventListener('proto-kit:before-page-unload', function cleanup() {
    if (closeClickHandler) {
      document.removeEventListener('click', closeClickHandler);
    }
    document.removeEventListener('keydown', handleEscape);
    document.removeEventListener('input', handleFilterInput);
    document.removeEventListener('change', handleFilterInput);
    document.removeEventListener('proto-kit:before-page-unload', cleanup);
  });

  /* ── Namespace ────────────────────────────────────────── */
  window.ProtoKit = window.ProtoKit || {};
  /* Global window.* functions are kept because dynamically generated
     chip onclick handlers reference them by name. */
  window.ProtoKit.agentFilters = {
    init,
    filterAgents: window.filterAgents,
    toggleAgentFilterPanel: window.toggleAgentFilterPanel
  };
})();
