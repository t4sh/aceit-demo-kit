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

  /** Placeholder symbol, kept in step with images/placeholder/logo-symbol.svg. currentColor inherits the text color. */
  const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 44 45" class="auth-modal-logo" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M17.6364 22.3587C17.6364 19.9486 19.59 17.995 22 17.995V15.0859C17.9834 15.0859 14.7273 18.3421 14.7273 22.3587C14.7273 26.3752 17.9834 29.6314 22 29.6314V26.7223C19.59 26.7223 17.6364 24.7687 17.6364 22.3587Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M13.277 22.358C13.277 17.5381 17.1843 13.6308 22.0043 13.6308V10.7217C15.5776 10.7217 10.3679 15.9315 10.3679 22.358C10.3679 28.7847 15.5776 33.9944 22.0043 33.9944C28.4309 33.9944 33.6406 28.7847 33.6406 22.358H30.7315C30.7315 27.178 26.8242 31.0853 22.0043 31.0853C17.1843 31.0853 13.277 27.178 13.277 22.358Z" fill="currentColor"/><path fill-rule="evenodd" clip-rule="evenodd" d="M8.90909 22.3584C8.90909 15.1285 14.77 9.26749 22 9.26749V6.3584C13.1635 6.3584 6 13.5218 6 22.3584C6 31.1949 13.1635 38.3584 22 38.3584C30.8366 38.3584 38 31.1949 38 22.3584C38 19.4672 37.2318 16.7509 35.8874 14.4074L33.364 15.8549C34.4624 17.7696 35.0909 19.9884 35.0909 22.3584C35.0909 29.5884 29.2299 35.4493 22 35.4493C14.77 35.4493 8.90909 29.5884 8.90909 22.3584Z" fill="currentColor"/><path d="M22 29.6311C26.0172 29.6311 29.2738 26.3745 29.2738 22.3573C29.2738 18.3401 26.0172 15.0835 22 15.0835V29.6311Z" fill="currentColor"/></svg>`;

  function createModal() {
    if (modal) return modal;

    const div = document.createElement('div');
    div.id = 'auth-modal';
    div.className = 'auth-modal-backdrop';
    div.innerHTML = `
      <div class="auth-modal-box" role="dialog" aria-label="Sign in to Qore.loq" aria-modal="true">

        <div class="auth-modal-header">
          ${LOGO_SVG}
          <h2 class="auth-modal-title">Welcome back</h2>
          <p class="auth-modal-subtitle">Sign in to your Qore.loq dashboard</p>
        </div>

        <form id="auth-form" class="auth-modal-form" autocomplete="on" novalidate>

          <!-- Step 1: Email + Terms -->
          <div id="auth-step-1" class="auth-step auth-step--active">
            <div class="auth-modal-field">
              <label for="auth-email" class="auth-modal-label">EMAIL</label>
              <input id="auth-email" name="email" type="email" class="auth-modal-input" placeholder="agent~crucent.demo" autocomplete="email" spellcheck="false" required aria-describedby="auth-email-error">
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
      sessionStorage.setItem('crucent-auth', JSON.stringify(userData));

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
