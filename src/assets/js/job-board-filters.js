/**
 * Job Board Filters — client-side search, filter, sort
 * Ported from pre-version renderJobBoard() filter logic
 */
(function () {
  /* Store click handler reference for cleanup */
  let closeClickHandler = null;

  /* ── Priority filter styles — matches pre-version ────────── */
  const PRIORITY_STYLES = {
    hot: { label: 'HOT', bg: 'var(--destructive)', fg: 'var(--job-filter-priority-fg-hot)' },
    trending: {
      label: 'TRENDING',
      bg: 'var(--accent-orange)',
      fg: 'var(--job-filter-priority-fg-trending)',
    },
    new: { label: 'NEW', bg: 'var(--accent-blue)', fg: 'var(--job-filter-priority-fg-new)' },
    urgent: {
      label: 'URGENT',
      bg: 'var(--accent-amber)',
      fg: 'var(--job-filter-priority-fg-urgent)',
    },
  };

  /* ── Toggle filter panels ──────────────────────────────── */
  window.toggleJobFilterPanel = function (which) {
    const panel = document.getElementById('job-filter-panel-' + which);
    const btn = document.getElementById('job-filter-btn-' + which);
    if (!panel) return;
    const opens = panel.classList.contains('hidden');
    document.querySelectorAll('[id^="job-filter-panel-"]').forEach(function (p) {
      p.classList.add('hidden');
    });
    document.querySelectorAll('[id^="job-filter-btn-"]').forEach(function (b) {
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
    /* Filter button toggle — matches [id^="job-filter-btn-"] */
    const btn = e.target.closest('[id^="job-filter-btn-"]');
    if (btn) {
      e.stopPropagation();
      const which = btn.id.replace('job-filter-btn-', '');
      window.toggleJobFilterPanel(which);
      return;
    }
    /* Stop propagation inside filter panels (prevent close-on-click-outside) */
    if (e.target.closest('[id^="job-filter-panel-"]')) {
      e.stopPropagation();
      return;
    }
    /* Outside click — close all panels */
    document.querySelectorAll('[id^="job-filter-panel-"]').forEach(function (p) {
      p.classList.add('hidden');
    });
    document.querySelectorAll('[id^="job-filter-btn-"]').forEach(function (b) {
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  };
  document.addEventListener('click', closeClickHandler);

  /* ── Escape key dismisses open filter panels ── */
  function handleEscape(e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('[id^="job-filter-panel-"]').forEach(function (p) {
        p.classList.add('hidden');
      });
      document.querySelectorAll('[id^="job-filter-btn-"]').forEach(function (b) {
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  }
  document.addEventListener('keydown', handleEscape);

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
    const q = (document.getElementById('job-search') || {}).value || '';
    if (q.trim()) p.set('search', q.trim());
    const modules = [].slice
      .call(document.querySelectorAll('.filter-module:checked'))
      .map(function (c) {
        return c.value;
      });
    if (modules.length) p.set('module', modules.join(','));
    const priorities = [].slice
      .call(document.querySelectorAll('.filter-priority:checked'))
      .map(function (c) {
        return c.value;
      });
    if (priorities.length) p.set('priority', priorities.join(','));
    const types = [].slice
      .call(document.querySelectorAll('.filter-type:checked'))
      .map(function (c) {
        return c.value;
      });
    if (types.length) p.set('type', types.join(','));
    const exps = [].slice.call(document.querySelectorAll('.filter-exp:checked')).map(function (c) {
      return c.value;
    });
    if (exps.length) p.set('exp', exps.join(','));
    const sort = (document.getElementById('job-sort') || {}).value || '';
    if (sort && sort !== 'newest') p.set('sort', sort);
    setFilterParams(p);
  }

  function restoreFromURL() {
    const p = getFilterParams();
    if (!p.toString()) return false;
    let changed = false;

    const q = p.get('search') || '';
    if (q) {
      const inp = document.getElementById('job-search');
      if (inp) {
        inp.value = q;
        changed = true;
      }
    }

    const mods = (p.get('module') || '').split(',').filter(Boolean);
    mods.forEach(function (v) {
      const cb = document.querySelector('.filter-module[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const pris = (p.get('priority') || '').split(',').filter(Boolean);
    pris.forEach(function (v) {
      const cb = document.querySelector('.filter-priority[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const typs = (p.get('type') || '').split(',').filter(Boolean);
    typs.forEach(function (v) {
      const cb = document.querySelector('.filter-type[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const exps = (p.get('exp') || '').split(',').filter(Boolean);
    exps.forEach(function (v) {
      const cb = document.querySelector('.filter-exp[value="' + v + '"]');
      if (cb) {
        cb.checked = true;
        changed = true;
      }
    });

    const sort = p.get('sort') || '';
    if (sort) {
      const sel = document.getElementById('job-sort');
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
  function chipMarkup(label, chipStyle, action, value, extraClass) {
    const xcls = extraClass ? ' ' + extraClass : '';
    return (
      '<span class="job-board-filter-chip neo-chip neo-chip--md gap-1 pr-1 max-w-[min(100%,18rem)] border-2' +
      xcls +
      '" style="' +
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

  /* ── Update active filter chips ────────────────────────── */
  window.updateJobActiveFilterChips = function () {
    const wrap = document.getElementById('job-board-active-filters');
    if (!wrap) return;
    const parts = [];

    let q = (document.getElementById('job-search') || {}).value || '';
    q = q.trim();
    if (q) {
      parts.push(
        chipMarkup(
          'Search: ' + q,
          'background:var(--job-filter-neutral-bg);color:var(--job-filter-neutral-fg);border-color:var(--job-filter-neutral-border)',
          'remove-job-filter',
          'search'
        )
      );
    }

    document.querySelectorAll('.filter-module:checked').forEach(function (cb) {
      const modId = cb.value;
      // Find module color from data attribute on the checkbox label or use defaults
      const label = cb.closest('label');
      const modChip = label ? label.querySelector('.neo-chip') : null;
      let chipStyle = modChip ? modChip.getAttribute('style') || '' : '';
      if (!chipStyle) {
        chipStyle =
          'background:var(--secondary);color:var(--foreground);border-color:var(--border)';
      }
      const modName = modChip ? modChip.textContent.trim() : modId;
      parts.push(chipMarkup(modName, chipStyle, 'remove-job-filter', 'module:' + modId));
    });

    document.querySelectorAll('.filter-priority:checked').forEach(function (cb) {
      const pr = cb.value;
      const ps = PRIORITY_STYLES[pr] || PRIORITY_STYLES['new'];
      parts.push(
        chipMarkup(
          ps.label,
          'background:' + ps.bg + ';color:' + ps.fg + ';border-color:' + ps.bg,
          'remove-job-filter',
          'priority:' + pr,
          'job-priority-filter-chip'
        )
      );
    });

    document.querySelectorAll('.filter-type:checked').forEach(function (cb) {
      const t = cb.value;
      parts.push(
        chipMarkup(
          'Type: ' + t,
          'background:var(--job-filter-neutral-bg);color:var(--job-filter-neutral-fg);border-color:var(--job-filter-neutral-border)',
          'remove-job-filter',
          'type:' + t
        )
      );
    });

    document.querySelectorAll('.filter-exp:checked').forEach(function (cb) {
      const ex = cb.value;
      parts.push(
        chipMarkup(
          'Experience: ' + ex,
          'background:var(--job-filter-exp-bg);color:var(--job-filter-exp-fg);border-color:var(--job-filter-exp-border)',
          'remove-job-filter',
          'exp:' + ex
        )
      );
    });

    if (parts.length) {
      parts.push(
        '<button type="button" class="job-board-filter-chip neo-chip neo-chip--md gap-1 max-w-[min(100%,18rem)] border-2 cursor-pointer transition-colors hover:bg-ink hover:text-surface hover:border-ink" ' +
          'style="min-height:30px;background:var(--secondary);border-color:var(--border);color:var(--muted-foreground)" ' +
          'data-filter-action="clear-all-job-filters">' +
          '<span class="truncate text-left normal-case tracking-normal font-semibold">Clear all</span>' +
          '</button>'
      );
    }

    wrap.innerHTML = parts.join('');
    if (window.lucide) window.lucide.createIcons();
  };

  /* ── Remove specific filter ────────────────────────────── */
  window.removeJobFilter = function (kind, value) {
    if (kind === 'search') {
      const searchInput = document.getElementById('job-search');
      if (searchInput) searchInput.value = '';
    } else {
      const cls = {
        module: 'filter-module',
        priority: 'filter-priority',
        type: 'filter-type',
        exp: 'filter-exp',
      }[kind];
      if (!cls) return;
      const checkbox = document.querySelector('.' + cls + '[value="' + value + '"]');
      if (checkbox) checkbox.checked = false;
    }
    window.filterJobs();
  };

  /* ── Clear all filters ─────────────────────────────────── */
  window.clearAllJobFilters = function () {
    const searchInput = document.getElementById('job-search');
    if (searchInput) searchInput.value = '';
    document
      .querySelectorAll(
        '.filter-module:checked, .filter-priority:checked, .filter-type:checked, .filter-exp:checked'
      )
      .forEach(function (c) {
        c.checked = false;
      });
    window.filterJobs();
  };

  /* ── Sort function ─────────────────────────────────────── */
  function sortCards(cards, sortVal) {
    return cards.sort(function (a, b) {
      if (sortVal === 'applicants') {
        return (
          parseInt(b.getAttribute('data-applicants') || 0, 10) -
          parseInt(a.getAttribute('data-applicants') || 0, 10)
        );
      } else if (sortVal === 'pay') {
        return (
          parseFloat(b.getAttribute('data-pay') || 0) - parseFloat(a.getAttribute('data-pay') || 0)
        );
      } else {
        const aId = parseInt(a.getAttribute('data-job-id') || 0, 10);
        const bId = parseInt(b.getAttribute('data-job-id') || 0, 10);
        return bId - aId;
      }
    });
  }

  /* ── Main filter function ──────────────────────────────── */
  window.filterJobs = function () {
    let searchVal = (document.getElementById('job-search') || {}).value || '';
    searchVal = searchVal.toLowerCase();
    const sortVal = (document.getElementById('job-sort') || {}).value || 'newest';
    const modules = [].slice
      .call(document.querySelectorAll('.filter-module:checked'))
      .map(function (c) {
        return c.value;
      });
    const priorities = [].slice
      .call(document.querySelectorAll('.filter-priority:checked'))
      .map(function (c) {
        return c.value;
      });
    const types = [].slice
      .call(document.querySelectorAll('.filter-type:checked'))
      .map(function (c) {
        return c.value;
      });
    const exps = [].slice.call(document.querySelectorAll('.filter-exp:checked')).map(function (c) {
      return c.value;
    });

    const allCards = [].slice.call(document.querySelectorAll('#job-listings > a[data-job-id]'));
    const visibleCards = [];

    allCards.forEach(function (card) {
      let title = (card.querySelector('h3') || {}).textContent || '';
      title = title.toLowerCase();
      let company = (card.querySelector('p') || {}).textContent || '';
      company = company.toLowerCase();
      const chips = [].slice
        .call(card.querySelectorAll('.neo-chip--sm'))
        .map(function (c) {
          return c.textContent.toLowerCase();
        })
        .join(' ');
      const module = card.getAttribute('data-module') || '';
      const priority = card.getAttribute('data-priority') || '';
      const type = card.getAttribute('data-type') || '';
      const exp = card.getAttribute('data-experience') || '';

      let show = true;
      if (
        searchVal &&
        title.indexOf(searchVal) === -1 &&
        company.indexOf(searchVal) === -1 &&
        chips.indexOf(searchVal) === -1
      ) {
        show = false;
      }
      if (modules.length && modules.indexOf(module) === -1) show = false;
      if (priorities.length && priorities.indexOf(priority) === -1) show = false;
      if (types.length && types.indexOf(type) === -1) show = false;
      if (exps.length && exps.indexOf(exp) === -1) show = false;

      if (show) visibleCards.push(card);
      card.style.display = show ? '' : 'none';
    });

    const sortedCards = sortCards(visibleCards, sortVal);
    const container = document.getElementById('job-listings');
    if (container) {
      sortedCards.forEach(function (card) {
        container.appendChild(card);
      });
    }

    const summary = document.getElementById('job-board-results-summary');
    if (summary) {
      const total = allCards.length;
      const visibleCount = visibleCards.length;
      const hasFilter =
        searchVal || modules.length || priorities.length || types.length || exps.length;
      summary.textContent = hasFilter ? visibleCount + ' of ' + total + ' jobs' : total + ' jobs';
    }

    updateBadge('module', modules.length);
    updateBadge('priority', priorities.length);
    updateBadge('type', types.length);
    updateBadge('exp', exps.length);

    window.updateJobActiveFilterChips();
    syncToURL();
  };

  function updateBadge(id, count) {
    const badge = document.getElementById('job-filter-badge-' + id);
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count;
      badge.classList.add('is-visible');
    } else {
      badge.textContent = '';
      badge.classList.remove('is-visible');
    }
  }

  /* ── Delegated input/change handlers (replace inline oninput/onchange) ── */
  function handleFilterInput(e) {
    const el = e.target;
    if (el.id === 'job-search') {
      window.filterJobs();
      return;
    }
    if (
      el.classList.contains('filter-module') ||
      el.classList.contains('filter-priority') ||
      el.classList.contains('filter-type') ||
      el.classList.contains('filter-exp') ||
      el.id === 'job-sort'
    ) {
      window.filterJobs();
    }
  }
  document.addEventListener('input', handleFilterInput);
  document.addEventListener('change', handleFilterInput);

  /* ── Init: restore from URL or show total count ──────────── */
  function init() {
    const summary = document.getElementById('job-board-results-summary');
    const cards = document.querySelectorAll('#job-listings > a[data-job-id]');
    if (!summary || !cards.length) return;

    if (restoreFromURL()) {
      window.filterJobs();
    } else {
      summary.textContent = cards.length + ' jobs';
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
    if (action === 'clear-all-job-filters') {
      window.clearAllJobFilters();
    } else if (action === 'remove-job-filter') {
      const parts = val.split(':');
      window.removeJobFilter(parts[0], parts.slice(1).join(':'));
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
  window.AtariKit.jobBoardFilters = {
    init,
    filterJobs: window.filterJobs,
    removeJobFilter: window.removeJobFilter,
    clearAllJobFilters: window.clearAllJobFilters,
    toggleJobFilterPanel: window.toggleJobFilterPanel,
    updateJobActiveFilterChips: window.updateJobActiveFilterChips,
  };
})();
