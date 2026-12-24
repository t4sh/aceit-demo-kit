/** Search marketplace entries and run appearance commands from the same palette. */
(function () {
  const themes = [
    { mode: 'light', title: 'Use light mode' },
    { mode: 'dark', title: 'Use dark mode' },
    { mode: 'system', title: 'Use system appearance' },
  ];
  let dialog;
  let input;
  let list;
  let status;
  let index;
  let loading;
  let selected = 0;

  function select(index) {
    selected = index;
    const options = list.querySelectorAll('[role="option"]');
    options.forEach((option, i) => {
      option.classList.toggle('active', i === index);
      option.setAttribute('aria-selected', String(i === index));
    });
    if (options[index]) input.setAttribute('aria-activedescendant', options[index].id);
    else input.removeAttribute('aria-activedescendant');
  }

  function render() {
    const query = input.value.trim().toLowerCase();
    const matches = (entry) =>
      [entry.title, entry.description].some((text) => text?.toLowerCase().includes(query));
    const data = index || [];
    const pages = query
      ? data.filter(matches)
      : ['page', 'agent', 'job'].flatMap((type) =>
          data.filter((item) => item.type === type).slice(0, 3)
        );
    const commands = themes
      .map((theme) => ({
        ...theme,
        type: 'command',
        description: 'Change the color theme',
      }))
      .filter(matches);
    const results = (query ? [...commands, ...pages] : [...pages, ...commands]).slice(0, 12);
    list.replaceChildren();
    results.forEach((item, i) => {
      const option = document.createElement(item.mode ? 'button' : 'a');
      if (item.mode) {
        option.type = 'button';
        option.dataset.mode = item.mode;
      } else {
        option.href = item.url;
      }
      option.className = 'cmd-item';
      option.id = 'cmd-opt-' + i;
      option.tabIndex = -1;
      option.setAttribute('role', 'option');
      const type = document.createElement('span');
      type.className = 'cmd-type';
      type.textContent = item.type;
      const text = document.createElement('span');
      const label = document.createElement('span');
      label.className = 'cmd-label';
      label.textContent = item.title;
      const description = document.createElement('span');
      description.className = 'cmd-description';
      description.textContent = item.description || '';
      text.append(label, description);
      option.append(type, text);
      list.append(option);
    });
    status.textContent = loading
      ? 'Searching…'
      : !index
        ? 'Search unavailable. Reopen search to retry. Appearance commands still work.'
        : results.length
          ? ''
          : 'No results. Try another page or command.';
    select(0);
  }

  function close() {
    dialog?.close();
  }

  function createDialog() {
    dialog = document.createElement('dialog');
    dialog.id = 'command-palette';
    dialog.className = 'command-palette-backdrop';
    dialog.setAttribute('aria-label', 'Command palette');
    dialog.innerHTML = `
      <div class="command-palette-box">
        <input id="cmd-input" class="command-palette-input" type="search" role="combobox"
          aria-label="Search pages and commands" aria-controls="cmd-results" aria-expanded="true"
          aria-autocomplete="list" placeholder="Search pages, commands..." spellcheck="false">
        <p role="status" class="px-5 py-3 text-sm text-muted-foreground empty:hidden"></p>
        <div id="cmd-results" class="command-palette-results" role="listbox" aria-label="Results"></div>
      </div>`;
    document.body.append(dialog);
    input = dialog.querySelector('input');
    status = dialog.querySelector('[role="status"]');
    list = dialog.querySelector('[role="listbox"]');
    input.addEventListener('input', render);
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault();
        close();
      }
    });
    input.addEventListener('keydown', (event) => {
      const options = list.querySelectorAll('[role="option"]');
      if (!options.length || event.isComposing) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        options[selected].click();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        select(Math.max(0, Math.min(selected + step, options.length - 1)));
        options[selected].scrollIntoView({ block: 'nearest' });
      }
    });
    dialog.addEventListener('click', (event) => {
      const option = event.target.closest('.cmd-item');
      if (event.target === dialog || option) close();
      if (option?.dataset.mode) {
        window.AtariKit.theme.setTheme(option.dataset.mode, { animate: false });
      }
    });
  }

  function open() {
    if (!dialog) createDialog();
    if (dialog.open) return;
    input.value = '';
    dialog.showModal();
    input.focus();
    index ||= window.__SEARCH_INDEX;
    if (!index && !loading) {
      loading = fetch('/assets/js/search-index.json')
        .then((res) => {
          if (!res.ok) throw new Error('Search index unavailable');
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) index = data;
        })
        .catch(() => {
          /* Local commands still work when the index is unavailable. */
        })
        .finally(() => {
          loading = null;
          if (dialog.open) render();
        });
    }
    render();
  }

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target.closest('.search-trigger')) open();
  });
  document.addEventListener('atarikit:before-page-unload', close);
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.search = { open, close };
})();
