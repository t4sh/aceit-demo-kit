/**
 * Auth Modal — Sign-in overlay
 * Modeled after Command Palette (search.js) pattern.
 * Opens via [data-action="open-auth-modal"] click.
 * On successful sign-in, navigates to /dashboard/.
 */
(function () {
  let modal = null;
  let _backdropHandler = null;
  let _keyHandler = null;
  let _clickHandler = null;
  let _revealHandler = null;

  /** Krawler favicon SVG — uses currentColor so it inherits text color */
  const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 82 66" class="auth-modal-logo" aria-hidden="true"><path fill-rule="evenodd" d="M60.033 14.2c10.474 0 18.964 8.491 18.964 18.965.001 10.474-8.49 18.964-18.964 18.964s-18.965-8.49-18.965-18.964S49.56 14.2 60.033 14.2m0 2.18c9.269 0 16.785 7.515 16.785 16.785S69.302 49.95 60.033 49.95s-16.785-7.515-16.785-16.785S50.764 16.38 60.033 16.38m-6.016-3.332c-5.303-5.8-12.93-9.44-21.409-9.44-16.017 0-29.002 12.984-29.002 29.001S16.591 61.61 32.608 61.61c8.056 0 15.343-3.286 20.599-8.589a21 21 0 0 1-3.904-1.812 24.9 24.9 0 0 1-16.695 6.396c-13.805 0-24.996-11.191-24.996-24.996S18.803 7.613 32.608 7.613a24.9 24.9 0 0 1 17.435 7.086 20.8 20.8 0 0 1 3.974-1.651M32.608 0C42.921 0 52.115 4.789 58.09 12.263a21 21 0 0 1 1.943-.09c11.594 0 20.992 9.398 20.992 20.992 0 11.593-9.398 20.992-20.992 20.992q-1.421-.001-2.793-.185c-5.978 6.888-14.795 11.246-24.632 11.246C14.599 65.218 0 50.619 0 32.609 0 14.6 14.599 0 32.608 0" clip-rule="evenodd"/></svg>`;

  function createModal() {
    if (modal) return modal;

    const div = document.createElement('div');
    div.id = 'auth-modal';
    div.className = 'auth-modal-backdrop';
    div.innerHTML = `
      <div class="auth-modal-box" role="dialog" aria-label="Sign in to Krawler" aria-modal="true">

        <div class="auth-modal-header">
          ${FAVICON_SVG}
          <h2 class="auth-modal-title">Welcome back</h2>
          <p class="auth-modal-subtitle">Sign in to your Krawler dashboard</p>
        </div>

        <form id="auth-form" class="auth-modal-form" autocomplete="on" novalidate>

          <!-- Step 1: Email + Terms -->
          <div id="auth-step-1" class="auth-step auth-step--active">
            <div class="auth-modal-field">
              <label for="auth-email" class="auth-modal-label">EMAIL</label>
              <input id="auth-email" name="email" type="email" class="auth-modal-input" placeholder="agent~krawler.demo" autocomplete="email" spellcheck="false" required aria-describedby="auth-email-error">
              <span id="auth-email-error" class="auth-modal-error" role="alert" hidden></span>
            </div>

            <div class="auth-modal-terms">
              <label class="auth-modal-checkbox-label">
                <input type="checkbox" id="auth-terms" class="auth-modal-checkbox" required>
                <span>I accept the <a href="/terms/" class="auth-modal-terms-link">Terms &amp; Conditions</a></span>
              </label>
            </div>

            <button type="button" id="auth-next-btn" class="auth-modal-submit btn btn--primary w-full justify-center">
              NEXT
            </button>
          </div>

          <!-- Step 2: Read-only email + Password -->
          <div id="auth-step-2" class="auth-step">
            <p class="auth-modal-email-display">
              <span class="auth-modal-email-value"></span>
              <button type="button" class="auth-modal-edit-email" data-action="back-to-email" aria-label="Change email">
                <i data-lucide="pencil" class="lucide w-3.5 h-3.5" aria-hidden="true"></i>
              </button>
            </p>

            <div class="auth-modal-field">
              <label for="auth-password" class="auth-modal-label">PASSWORD</label>
              <div class="auth-modal-password-wrap">
                <input id="auth-password" name="password" type="password" class="auth-modal-input auth-modal-input--password" placeholder="Enter your password" autocomplete="current-password" required aria-describedby="auth-password-error">
                <button type="button" class="auth-modal-reveal" data-action="toggle-password" aria-label="Show password">
                  <i data-lucide="eye" class="lucide w-4 h-4" aria-hidden="true"></i>
                </button>
              </div>
              <span id="auth-password-error" class="auth-modal-error" role="alert" hidden></span>
            </div>

            <div class="auth-modal-row">
              <a href="#" class="auth-modal-forgot">Forgot password?</a>
            </div>

            <button type="submit" class="auth-modal-submit btn btn--primary w-full justify-center">
              SIGN IN
            </button>
          </div>

        </form>

      </div>
    `;

    document.body.appendChild(div);
    modal = div;

    // Close on backdrop click
    _backdropHandler = function (e) {
      if (e.target === div) close();
    };
    div.addEventListener('click', _backdropHandler);

    // Escape to close
    _keyHandler = function (e) {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', _keyHandler);

    // Password reveal toggle
    _revealHandler = function (e) {
      const btn = e.target.closest('[data-action="toggle-password"]');
      if (!btn) return;
      const input = modal.querySelector('#auth-password');
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      // Swap icon
      const icon = btn.querySelector('[data-lucide]');
      if (icon) {
        icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
        if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
          window.AtariKit.icons.refreshIcons();
        }
      }
    };
    div.addEventListener('click', _revealHandler);

    // Step references
    const step1 = div.querySelector('#auth-step-1');
    const step2 = div.querySelector('#auth-step-2');
    const nextBtn = div.querySelector('#auth-next-btn');
    const emailDisplay = div.querySelector('.auth-modal-email-value');
    const form = div.querySelector('#auth-form');

    function clearErrors() {
      modal.querySelectorAll('.auth-modal-error').forEach(function (el) {
        el.hidden = true;
        el.textContent = '';
      });
      modal.querySelectorAll('.auth-modal-input').forEach(function (el) {
        el.removeAttribute('aria-invalid');
      });
    }

    function goToStep2() {
      clearErrors();
      const emailInput = modal.querySelector('#auth-email');
      const emailErr = modal.querySelector('#auth-email-error');
      const terms = modal.querySelector('#auth-terms');
      let hasError = false;
      if (!emailInput.value || !emailInput.validity.valid) {
        emailErr.textContent = 'Please enter a valid email address';
        emailErr.hidden = false;
        emailInput.setAttribute('aria-invalid', 'true');
        hasError = true;
      }
      if (!terms.checked) {
        terms.closest('.auth-modal-terms').classList.add('auth-modal-terms--error');
        hasError = true;
      }
      if (hasError) return;

      // Show email in read-only display
      emailDisplay.textContent = emailInput.value;
      step1.classList.remove('auth-step--active');
      step1.classList.add('auth-step--exit');
      step2.classList.add('auth-step--active');

      // Refresh icons & focus password
      requestAnimationFrame(function () {
        if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
          window.AtariKit.icons.refreshIcons();
        }
        const pwd = modal.querySelector('#auth-password');
        if (pwd) pwd.focus();
      });
    }

    function goToStep1() {
      step2.classList.remove('auth-step--active');
      step1.classList.remove('auth-step--exit');
      step1.classList.add('auth-step--active');
      requestAnimationFrame(function () {
        const email = modal.querySelector('#auth-email');
        if (email) email.focus();
      });
    }

    // Next button — advance to step 2
    nextBtn.addEventListener('click', goToStep2);

    // Back to email (pencil icon)
    div.addEventListener('click', function (e) {
      if (e.target.closest('[data-action="back-to-email"]')) {
        e.preventDefault();
        goToStep1();
      }
    });

    // Form submit (step 2) — navigate to dashboard
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      const pwdInput = modal.querySelector('#auth-password');
      const pwdErr = modal.querySelector('#auth-password-error');
      let hasError = false;
      if (!pwdInput.value) {
        pwdErr.textContent = 'Password is required';
        pwdErr.hidden = false;
        pwdInput.setAttribute('aria-invalid', 'true');
        hasError = true;
      }
      if (hasError) return;
      // Store auth session
      const userData = {
        name: 'Sarah Chen',
        handle: 'sarah.chen',
        slug: 'sarah-chen',
        avatar: 'SarahChen',
      };
      sessionStorage.setItem('krawler-auth', JSON.stringify(userData));

      // Set logged-in nav state
      if (window.AtariKit && window.AtariKit.navProfile) {
        window.AtariKit.navProfile.setLoggedIn(userData);
      }

      close();
      // Use hash routing for SPA, falls back to normal navigation for multi-page
      if (location.pathname.indexOf('app.html') !== -1 || location.hash.indexOf('#/') !== -1) {
        location.hash = '/dashboard/';
      } else {
        window.location.href = '/dashboard/';
      }
    });

    // Clear terms error on check
    const termsInput = div.querySelector('#auth-terms');
    termsInput.addEventListener('change', function () {
      if (termsInput.checked) {
        termsInput.closest('.auth-modal-terms').classList.remove('auth-modal-terms--error');
      }
    });

    return modal;
  }

  function open() {
    const m = createModal();
    // Reset to step 1
    const s1 = m.querySelector('#auth-step-1');
    const s2 = m.querySelector('#auth-step-2');
    s1.classList.add('auth-step--active');
    s1.classList.remove('auth-step--exit');
    s2.classList.remove('auth-step--active');
    m.classList.add('active');
    // Refresh icons inside the modal
    requestAnimationFrame(function () {
      if (window.AtariKit && window.AtariKit.icons && window.AtariKit.icons.refreshIcons) {
        window.AtariKit.icons.refreshIcons();
      }
      const email = m.querySelector('#auth-email');
      if (email) email.focus();
    });
  }

  function close() {
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // Click trigger — event delegation
  _clickHandler = function (e) {
    if (e.target.closest('[data-action="open-auth-modal"]')) {
      e.preventDefault();
      open();
    }
  };
  document.addEventListener('click', _clickHandler);

  /* ── SPA lifecycle ───────────────────────────────────────── */
  document.addEventListener('atarikit:page-loaded', function () {
    // Modal is reused; idempotent
  });

  document.addEventListener('atarikit:before-page-unload', function cleanup() {
    if (modal) {
      if (_backdropHandler) modal.removeEventListener('click', _backdropHandler);
      if (_revealHandler) modal.removeEventListener('click', _revealHandler);
      modal.remove();
      modal = null;
    }
    if (_keyHandler) document.removeEventListener('keydown', _keyHandler);
    if (_clickHandler) document.removeEventListener('click', _clickHandler);
    document.removeEventListener('atarikit:before-page-unload', cleanup);
  });

  window.AtariKit = window.AtariKit || {};
  window.AtariKit.authModal = { open: open, close: close };
})();
