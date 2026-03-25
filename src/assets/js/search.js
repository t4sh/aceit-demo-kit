/**
 * Command Palette Search
 * Upgraded to command palette pattern: Cmd+K trigger, categorized results, keyboard navigation.
 * Builds an index from /assets/js/search-index.json (generated at build time by 11ty).
 * Keyboard navigation: ↑↓ Enter Esc. Backdrop blur overlay.
 */
(function () {
  const SEARCH_DEBOUNCE_MS = 150; // ms — tune for input responsiveness vs search frequency
  let index = null;
  let modal = null;
  let paletteIdx = 0;
  let _inputHandler = null;
  let _keyHandler = null;
  let _backdropHandler = null;
  let _kbShortcutHandler = null;
  let _clickHandler = null;

  /** HTML-escape to prevent XSS from search-index data */
  function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  async function loadIndex() {
    if (index) return index;
    // SPA embeds the search index as a global
    if (window.__SEARCH_INDEX) {
      index = window.__SEARCH_INDEX;
      return index;
    }
    try {
      const res = await fetch('/assets/js/search-index.json');
      index = await res.json();
    } catch {
      index = [];
    }
    return index;
  }

  function createModal() {
    if (modal) return modal;
    const div = document.createElement('div');
    div.id = 'command-palette';
    div.className = 'command-palette-backdrop';
    div.innerHTML = `
      <div class="command-palette-box" role="dialog" aria-label="Command Palette">
        <input id="cmd-input" class="command-palette-input" type="search" placeholder="Search pages, commands..." autofocus spellcheck="false">
        <div id="cmd-results" class="command-palette-results" role="listbox"></div>
      </div>
    `;
    document.body.appendChild(div);
    modal = div;

    // Close on backdrop click
    _backdropHandler = (e) => {
      if (e.target === div) close();
    };
    div.addEventListener('click', _backdropHandler);

    // Search on input with debounce
    const input = div.querySelector('#cmd-input');
    _inputHandler = debounce(handleSearch, SEARCH_DEBOUNCE_MS);
    _keyHandler = handlePaletteKey;
    input.addEventListener('input', _inputHandler);
    input.addEventListener('keydown', _keyHandler);

    return modal;
  }

  function open() {
    const m = createModal();
    m.classList.add('active');
    const input = m.querySelector('#cmd-input');
    input.value = '';
    paletteIdx = 0;
    handleSearch({ target: input });
    requestAnimationFrame(() => input.focus());
  }

  function close() {
    if (modal) {
      modal.classList.remove('active');
      paletteIdx = 0;
    }
  }

  async function handleSearch(e) {
    const query = (e.target.value || '').toLowerCase().trim();
    const data = await loadIndex();
    let results;

    // Map raw type to display label
    function typeLabel(t) {
      if (t === 'agent') return 'Agent';
      if (t === 'job') return 'Job';
      return 'Page';
    }

    // Filter results
    if (!query) {
      // Show a mix of pages, agents, jobs as suggestions
      const pages = data.filter((i) => i.type === 'page').slice(0, 3);
      const agents = data.filter((i) => i.type === 'agent').slice(0, 3);
      const jobs = data.filter((i) => i.type === 'job').slice(0, 3);
      results = pages.concat(agents, jobs).map((item) => ({
        type: typeLabel(item.type),
        label: item.title,
        description: item.description || '',
        url: item.url,
      }));
    } else {
      results = data
        .filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            (item.description || '').toLowerCase().includes(query)
        )
        .slice(0, 12)
        .map((item) => ({
          type: typeLabel(item.type),
          label: item.title,
          description: item.description || '',
          url: item.url,
        }));
    }

    paletteIdx = 0;
    const container = document.getElementById('cmd-results');
    const hasQuery = query.length > 0;

    if (results.length === 0 && hasQuery) {
      container.innerHTML = `
        <div class="cmd-empty py-10 px-6 text-left" role="status" aria-live="polite">
          <h4 class="font-body font-bold text-muted-foreground text-sm leading-relaxed">No results for your query.</h4>
          <p class="font-body text-muted-foreground text-sm mt-2">Try a different search or clear the box to see suggestions.</p>
        </div>
      `;
    } else {
      container.innerHTML = results
        .map(
          (r, i) => `
        <a href="${escHtml(r.url)}" class="cmd-item ${i === 0 ? 'active' : ''}" id="cmd-opt-${i}" role="option" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-url="${escHtml(r.url)}" data-index="${i}" data-action="close-palette">
          <span class="cmd-type">${escHtml(r.type)}</span>
          <div>
            <div class="cmd-label">${escHtml(r.label)}</div>
            <div class="cmd-description">${escHtml(r.description)}</div>
          </div>
        </a>
      `
        )
        .join('');
      document.getElementById('cmd-input').setAttribute('aria-activedescendant', 'cmd-opt-0');
    }

    // Refresh lucide icons if there are any
    if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
      window.AtariKit.icons.refreshIcons();
    }
  }

  function highlightPaletteItem(idx) {
    paletteIdx = idx;
    const items = document.querySelectorAll('.cmd-item');
    items.forEach((el, i) => {
      el.classList.toggle('active', i === idx);
      el.setAttribute('aria-selected', i === idx);
      el.tabIndex = i === idx ? 0 : -1;
    });
    document.getElementById('cmd-input').setAttribute('aria-activedescendant', 'cmd-opt-' + idx);
  }

  function handlePaletteKey(e) {
    const items = document.querySelectorAll('.cmd-item');
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      paletteIdx = Math.min(paletteIdx + 1, items.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      paletteIdx = Math.max(paletteIdx - 1, 0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[paletteIdx]) {
        items[paletteIdx].click();
      }
      return;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    } else {
      return;
    }

    highlightPaletteItem(paletteIdx);
    if (items[paletteIdx]) {
      items[paletteIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  function debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // Keyboard shortcut: Cmd+K / Ctrl+K
  _kbShortcutHandler = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      open();
    }
  };
  document.addEventListener('keydown', _kbShortcutHandler);

  // Click triggers
  _clickHandler = (e) => {
    if (e.target.closest('.search-trigger')) {
      e.preventDefault();
      open();
      return;
    }
    if (e.target.closest('[data-action="close-palette"]')) {
      close();
    }
  };
  document.addEventListener('click', _clickHandler);

  /* ── Re-init on SPA page load ──────────────────────────── */
  document.addEventListener('atarikit:page-loaded', () => {
    // Modal is reused across pages; no duplicate listeners needed
    // because createModal() is idempotent (returns existing modal)
  });

  /* ── Cleanup on SPA page unload ────────────────────────── */
  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    if (modal) {
      const input = modal.querySelector('#cmd-input');
      if (input && _inputHandler) input.removeEventListener('input', _inputHandler);
      if (input && _keyHandler) input.removeEventListener('keydown', _keyHandler);
      if (_backdropHandler) modal.removeEventListener('click', _backdropHandler);
      modal.remove();
      modal = null;
    }
    if (_kbShortcutHandler) document.removeEventListener('keydown', _kbShortcutHandler);
    if (_clickHandler) document.removeEventListener('click', _clickHandler);
    index = null;
    paletteIdx = 0;
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.search = { open, close };
})();
