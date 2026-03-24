/**
 * Theme Customizer — slide-out sheet with presets + live token editing
 *
 * Architecture:
 *   - Fixed neo-btn trigger on right viewport edge
 *   - Right-edge sheet panel (320px) with backdrop
 *   - Preset themes (Neometric default + Basecoat: Luminist, Dietro, Stammi)
 *   - Mode toggle (light / dark / system)
 *   - Radius slider + preset chips
 *   - Shadow style selector (neo-brutalist / soft / none)
 *   - Persists overrides + active preset to localStorage
 *   - SPA-aware: proto-kit:page-loaded / proto-kit:before-page-unload
 *
 * Registers as window.ProtoKit.themeCustomizer
 */
(function () {
  'use strict';

  /* ================================================================
     CONSTANTS
     ================================================================ */
  var STORAGE_OVERRIDES = 'neo-theme-overrides';
  var STORAGE_PRESET    = 'neo-theme-preset';
  var STORAGE_FONTS     = 'neo-theme-fonts';

  /* ── Propagation map: standard token → extended token(s) ──
     After the standard-default rename, core tokens map 1:1 so no reverse
     mapping is needed. Only remaining extended tokens that derive from
     standard tokens need entries here. */
  var SHADCN_TO_CANONICAL = {
    '--muted-foreground':       ['--ink-subtle'],
    '--chart-1':                ['--stats-card-1'],
    '--chart-2':                ['--stats-card-2'],
    '--chart-3':                ['--stats-card-3'],
    '--chart-4':                ['--stats-card-4'],
    '--chart-5':                ['--stats-bar'],
  };

  /**
   * Compute derivative proto-kit tokens that have no direct shadcn equivalent.
   * These are generated from the preset's core token values.
   * @param {Object} values - the light or dark token map from the preset
   * @returns {Object} additional token key→value pairs to apply
   */
  function computeDerivativeTokens(values) {
    var extras = {};
    var bg = values['--background'] || '';
    var fg = values['--foreground'] || '';
    var primary = values['--primary'] || '';
    var border = values['--border'] || '';
    var muted = values['--muted'] || '';
    var card = values['--card'] || '';

    /* Parse oklch lightness from a token value */
    function parseLightness(v) {
      var m = v.match(/oklch\(([\d.]+)/);
      return m ? parseFloat(m[1]) : null;
    }

    var bgL = parseLightness(bg);
    var isDark = bgL !== null && bgL < 0.5;

    /* ── Surface header variants ── */
    /* surface-header-warm: background tinted slightly toward primary hue */
    if (bg) {
      if (isDark) {
        /* dark mode: slightly lighter than bg with subtle tint */
        extras['--surface-header-warm'] = muted || bg;
        extras['--surface-header-alt'] = card || bg;
      } else {
        /* light mode: very subtle tint of background */
        extras['--surface-header-warm'] = muted || bg;
        extras['--surface-header-alt'] = muted || bg;
      }
    }

    /* ── Border subtle: lighter variant of border ── */
    if (border) {
      var bL = parseLightness(border);
      if (bL !== null) {
        /* For light mode, subtle = lighter; for dark mode, subtle = darker */
        var subtleL = isDark ? Math.max(0.15, bL - 0.10) : Math.min(0.95, bL + 0.45);
        var borderParts = border.match(/oklch\([\d.]+ ([\d.]+) ([\d.]+)/);
        var bC = borderParts ? borderParts[1] : '0';
        var bH = borderParts ? borderParts[2] : '0';
        extras['--border-subtle'] = 'oklch(' + subtleL.toFixed(3) + ' ' + bC + ' ' + bH + ')';
      }
    }

    /* ── Surface inverse: derive from foreground ── */
    if (fg) {
      extras['--background-inverse'] = fg;
    }

    /* ── Border foreground: always white or contrasting ── */
    extras['--border-fg'] = isDark ? 'oklch(0 0 0)' : 'oklch(1 0 0)';

    /* ── Dark base ── */
    if (isDark && bg) {
      var darkL = Math.max(0.08, (bgL || 0.18) - 0.06);
      extras['--dark'] = 'oklch(' + darkL.toFixed(2) + ' 0 0)';
    }

    return extras;
  }

  /* Shadow style presets */
  var SHADOW_STYLES = {
    neo: {
      label: 'Solid',
      values: {
        /* ── Basecoat / shadcn scale ── */
        '--shadow-sm':  '2px 2px 0 var(--border)',
        '--shadow':     '4px 4px 0 var(--border)',
        '--shadow-md':  '3px 3px 0 var(--border)',
        '--shadow-lg':  '8px 8px 0 oklch(0 0 0 / 0.2)',
        /* ── Proto-kit canonical aliases (components.css reads these) ── */
        '--shadow-base':        '4px 4px 0 var(--border)',
        '--shadow-hover':       '6px 6px 0 var(--border)',
        '--shadow-neo-sm':      '2px 2px 0 var(--border)',
        '--shadow-neo':         '4px 4px 0 var(--border)',
        '--shadow-neo-md':      '3px 3px 0 var(--border)',
        '--shadow-neo-hover':   '6px 6px 0 var(--border)',
        '--shadow-neo-lg':      '8px 8px 0 oklch(0 0 0 / 0.2)',
        '--shadow-hard':        '6px 6px 0 var(--border)',
        '--shadow-hard-accent': '6px 6px 0 var(--primary)',
        /* ── Border widths (thick for neo-brutalist) ── */
        '--border-width-sm':   '1px',
        '--border-width-md':   '2px',
        '--border-width-lg':   '3px',
        '--border-width-thin': '2px',
        '--border-width-base': '3px',
      },
    },
    soft: {
      label: 'Soft',
      values: {
        '--shadow-sm':  '0 1px 3px oklch(0 0 0 / 0.12), 0 1px 2px oklch(0 0 0 / 0.08)',
        '--shadow':     '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-md':  '0 4px 12px -2px oklch(0 0 0 / 0.16), 0 2px 4px oklch(0 0 0 / 0.10)',
        '--shadow-lg':  '0 12px 24px -4px oklch(0 0 0 / 0.18), 0 4px 8px -2px oklch(0 0 0 / 0.10)',
        '--shadow-base':        '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-hover':       '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-neo-sm':      '0 1px 3px oklch(0 0 0 / 0.12), 0 1px 2px oklch(0 0 0 / 0.08)',
        '--shadow-neo':         '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-neo-md':      '0 4px 12px -2px oklch(0 0 0 / 0.16), 0 2px 4px oklch(0 0 0 / 0.10)',
        '--shadow-neo-hover':   '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-neo-lg':      '0 12px 24px -4px oklch(0 0 0 / 0.18), 0 4px 8px -2px oklch(0 0 0 / 0.10)',
        '--shadow-hard':        '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-hard-accent': '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        /* ── Border widths (thinner for soft look) ── */
        '--border-width-sm':   '0px',
        '--border-width-md':   '1px',
        '--border-width-lg':   '1px',
        '--border-width-thin': '1px',
        '--border-width-base': '1px',
      },
    },
    none: {
      label: 'None',
      values: {
        '--shadow-sm':  'none',
        '--shadow':     'none',
        '--shadow-md':  'none',
        '--shadow-lg':  'none',
        '--shadow-base':        'none',
        '--shadow-hover':       'none',
        '--shadow-neo-sm':      'none',
        '--shadow-neo':         'none',
        '--shadow-neo-md':      'none',
        '--shadow-neo-hover':   'none',
        '--shadow-neo-lg':      'none',
        '--shadow-hard':        'none',
        '--shadow-hard-accent': 'none',
        /* ── Border widths (minimal for flat look) ── */
        '--border-width-sm':   '0px',
        '--border-width-md':   '1px',
        '--border-width-lg':   '1px',
        '--border-width-thin': '1px',
        '--border-width-base': '1px',
      },
    },
  };

  /* ================================================================
     PRESETS — baked-in Basecoat themes + Neometric default
     ================================================================ */
  var PRESETS = {
    neometric: {
      name: 'Neometric',
      swatch: 'oklch(0.80 0.17 83.37)',
      fonts: null, /* uses default loaded fonts */
      radius: '2px',
      shadow: 'neo',
      light: null, /* null = clear overrides, use tokens.css defaults */
      dark: null,
    },

    claude: {
      name: 'Claude',
      swatch: 'oklch(0.617 0.138 39.04)',
      fonts: { sans: 'ui-sans-serif, system-ui, -apple-system, sans-serif', mono: 'ui-monospace, SFMono-Regular, Menlo, monospace', link: null },
      radius: '0.5rem',
      shadow: 'soft',
      light: {
        '--background': 'oklch(0.982 0.005 95.1)',
        '--foreground': 'oklch(0.344 0.027 95.72)',
        '--card': 'oklch(0.982 0.005 95.1)',
        '--card-foreground': 'oklch(0.191 0.002 106.59)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.267 0.02 98.94)',
        '--primary': 'oklch(0.617 0.138 39.04)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.925 0.014 92.99)',
        '--secondary-foreground': 'oklch(0.433 0.018 98.6)',
        '--muted': 'oklch(0.934 0.015 90.24)',
        '--muted-foreground': 'oklch(0.606 0.008 97.42)',
        '--accent': 'oklch(0.925 0.014 92.99)',
        '--accent-foreground': 'oklch(0.267 0.02 98.94)',
        '--destructive': 'oklch(0.191 0.002 106.59)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.885 0.007 97.36)',
        '--input': 'oklch(0.762 0.016 98.35)',
        '--ring': 'oklch(0.617 0.138 39.04)',
        '--chart-1': 'oklch(0.558 0.128 43.0)',
        '--chart-2': 'oklch(0.69 0.158 290.41)',
        '--chart-3': 'oklch(0.882 0.028 93.13)',
        '--chart-4': 'oklch(0.882 0.04 298.18)',
        '--chart-5': 'oklch(0.561 0.135 42.06)',
        '--sidebar': 'oklch(0.966 0.008 98.88)',
        '--sidebar-foreground': 'oklch(0.359 0.005 106.65)',
        '--sidebar-primary': 'oklch(0.617 0.138 39.04)',
        '--sidebar-primary-foreground': 'oklch(0.988 0 0)',
        '--sidebar-accent': 'oklch(0.925 0.014 92.99)',
        '--sidebar-accent-foreground': 'oklch(0.325 0 0)',
        '--sidebar-border': 'oklch(0.94 0 0)',
        '--sidebar-ring': 'oklch(0.773 0 0)',
      },
      dark: {
        '--background': 'oklch(0.268 0.004 106.64)',
        '--foreground': 'oklch(0.807 0.014 93.01)',
        '--card': 'oklch(0.268 0.004 106.64)',
        '--card-foreground': 'oklch(0.982 0.005 95.1)',
        '--popover': 'oklch(0.308 0.004 106.6)',
        '--popover-foreground': 'oklch(0.921 0.004 106.48)',
        '--primary': 'oklch(0.672 0.131 38.76)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.982 0.005 95.1)',
        '--secondary-foreground': 'oklch(0.308 0.004 106.6)',
        '--muted': 'oklch(0.221 0.004 106.71)',
        '--muted-foreground': 'oklch(0.771 0.017 99.07)',
        '--accent': 'oklch(0.213 0.008 95.42)',
        '--accent-foreground': 'oklch(0.966 0.008 98.88)',
        '--destructive': 'oklch(0.637 0.208 25.33)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.362 0.01 106.89)',
        '--input': 'oklch(0.434 0.011 100.22)',
        '--ring': 'oklch(0.672 0.131 38.76)',
        '--chart-1': 'oklch(0.558 0.128 43.0)',
        '--chart-2': 'oklch(0.69 0.158 290.41)',
        '--chart-3': 'oklch(0.213 0.008 95.42)',
        '--chart-4': 'oklch(0.307 0.052 289.32)',
        '--chart-5': 'oklch(0.561 0.135 42.06)',
        '--sidebar': 'oklch(0.236 0.002 67.71)',
        '--sidebar-foreground': 'oklch(0.807 0.014 93.01)',
        '--sidebar-primary': 'oklch(0.325 0 0)',
        '--sidebar-primary-foreground': 'oklch(0.988 0 0)',
        '--sidebar-accent': 'oklch(0.168 0.002 106.62)',
        '--sidebar-accent-foreground': 'oklch(0.807 0.014 93.01)',
        '--sidebar-border': 'oklch(0.94 0 0)',
        '--sidebar-ring': 'oklch(0.773 0 0)',
      },
    },

    cyberpunk: {
      name: 'Cyberpunk',
      swatch: 'oklch(0.673 0.29 341.41)',
      fonts: {
        sans: '"Outfit", sans-serif',
        mono: '"Fira Code", monospace',
        link: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Fira+Code:wght@400;500;600;700&display=swap',
      },
      radius: '0.5rem',
      shadow: 'neo',
      light: {
        '--background': 'oklch(0.982 0.002 247.84)',
        '--foreground': 'oklch(0.165 0.035 281.83)',
        '--card': 'oklch(1.0 0 0)',
        '--card-foreground': 'oklch(0.165 0.035 281.83)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.165 0.035 281.83)',
        '--primary': 'oklch(0.673 0.29 341.41)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.96 0.02 286.02)',
        '--secondary-foreground': 'oklch(0.165 0.035 281.83)',
        '--muted': 'oklch(0.96 0.02 286.02)',
        '--muted-foreground': 'oklch(0.165 0.035 281.83)',
        '--accent': 'oklch(0.89 0.174 171.27)',
        '--accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--destructive': 'oklch(0.654 0.235 34.04)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.92 0.009 225.09)',
        '--input': 'oklch(0.92 0.009 225.09)',
        '--ring': 'oklch(0.673 0.29 341.41)',
        '--chart-1': 'oklch(0.673 0.29 341.41)',
        '--chart-2': 'oklch(0.549 0.294 299.1)',
        '--chart-3': 'oklch(0.844 0.146 209.29)',
        '--chart-4': 'oklch(0.89 0.174 171.27)',
        '--chart-5': 'oklch(0.917 0.192 101.41)',
        '--sidebar': 'oklch(0.96 0.02 286.02)',
        '--sidebar-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-primary': 'oklch(0.673 0.29 341.41)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.89 0.174 171.27)',
        '--sidebar-accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-border': 'oklch(0.92 0.009 225.09)',
        '--sidebar-ring': 'oklch(0.673 0.29 341.41)',
      },
      dark: {
        '--background': 'oklch(0.165 0.035 281.83)',
        '--foreground': 'oklch(0.951 0.007 260.73)',
        '--card': 'oklch(0.254 0.061 281.14)',
        '--card-foreground': 'oklch(0.951 0.007 260.73)',
        '--popover': 'oklch(0.254 0.061 281.14)',
        '--popover-foreground': 'oklch(0.951 0.007 260.73)',
        '--primary': 'oklch(0.673 0.29 341.41)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.254 0.061 281.14)',
        '--secondary-foreground': 'oklch(0.951 0.007 260.73)',
        '--muted': 'oklch(0.212 0.052 280.99)',
        '--muted-foreground': 'oklch(0.624 0.05 278.1)',
        '--accent': 'oklch(0.89 0.174 171.27)',
        '--accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--destructive': 'oklch(0.654 0.235 34.04)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.328 0.083 280.79)',
        '--input': 'oklch(0.328 0.083 280.79)',
        '--ring': 'oklch(0.673 0.29 341.41)',
        '--chart-1': 'oklch(0.673 0.29 341.41)',
        '--chart-2': 'oklch(0.549 0.294 299.1)',
        '--chart-3': 'oklch(0.844 0.146 209.29)',
        '--chart-4': 'oklch(0.89 0.174 171.27)',
        '--chart-5': 'oklch(0.917 0.192 101.41)',
        '--sidebar': 'oklch(0.165 0.035 281.83)',
        '--sidebar-foreground': 'oklch(0.951 0.007 260.73)',
        '--sidebar-primary': 'oklch(0.673 0.29 341.41)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.89 0.174 171.27)',
        '--sidebar-accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-border': 'oklch(0.328 0.083 280.79)',
        '--sidebar-ring': 'oklch(0.673 0.29 341.41)',
      },
    },

    twitter: {
      name: 'Twitter',
      swatch: 'oklch(0.672 0.161 245.0)',
      fonts: {
        sans: '"Open Sans", sans-serif',
        mono: 'Menlo, monospace',
        link: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700;800&display=swap',
      },
      radius: '1.3rem',
      shadow: 'soft',
      light: {
        '--background': 'oklch(1.0 0 0)',
        '--foreground': 'oklch(0.188 0.013 248.51)',
        '--card': 'oklch(0.978 0.001 197.14)',
        '--card-foreground': 'oklch(0.188 0.013 248.51)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.188 0.013 248.51)',
        '--primary': 'oklch(0.672 0.161 245.0)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.188 0.013 248.51)',
        '--secondary-foreground': 'oklch(1.0 0 0)',
        '--muted': 'oklch(0.922 0.001 286.37)',
        '--muted-foreground': 'oklch(0.188 0.013 248.51)',
        '--accent': 'oklch(0.939 0.017 250.85)',
        '--accent-foreground': 'oklch(0.672 0.161 245.0)',
        '--destructive': 'oklch(0.619 0.238 25.77)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.932 0.012 231.66)',
        '--input': 'oklch(0.981 0.003 228.78)',
        '--ring': 'oklch(0.682 0.158 243.35)',
        '--chart-1': 'oklch(0.672 0.161 245.0)',
        '--chart-2': 'oklch(0.691 0.155 160.35)',
        '--chart-3': 'oklch(0.821 0.16 82.53)',
        '--chart-4': 'oklch(0.706 0.182 151.71)',
        '--chart-5': 'oklch(0.592 0.219 10.58)',
        '--sidebar': 'oklch(0.978 0.001 197.14)',
        '--sidebar-foreground': 'oklch(0.188 0.013 248.51)',
        '--sidebar-primary': 'oklch(0.672 0.161 245.0)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.939 0.017 250.85)',
        '--sidebar-accent-foreground': 'oklch(0.672 0.161 245.0)',
        '--sidebar-border': 'oklch(0.927 0.01 238.52)',
        '--sidebar-ring': 'oklch(0.682 0.158 243.35)',
      },
      dark: {
        '--background': 'oklch(0.0 0 0)',
        '--foreground': 'oklch(0.933 0.003 228.79)',
        '--card': 'oklch(0.21 0.008 274.53)',
        '--card-foreground': 'oklch(0.885 0 0)',
        '--popover': 'oklch(0.0 0 0)',
        '--popover-foreground': 'oklch(0.933 0.003 228.79)',
        '--primary': 'oklch(0.669 0.161 245.01)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.962 0.004 219.53)',
        '--secondary-foreground': 'oklch(0.188 0.013 248.51)',
        '--muted': 'oklch(0.209 0 0)',
        '--muted-foreground': 'oklch(0.564 0.008 247.97)',
        '--accent': 'oklch(0.193 0.033 242.55)',
        '--accent-foreground': 'oklch(0.669 0.161 245.01)',
        '--destructive': 'oklch(0.619 0.238 25.77)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.267 0.005 248.0)',
        '--input': 'oklch(0.302 0.029 244.82)',
        '--ring': 'oklch(0.682 0.158 243.35)',
        '--chart-1': 'oklch(0.672 0.161 245.0)',
        '--chart-2': 'oklch(0.691 0.155 160.35)',
        '--chart-3': 'oklch(0.821 0.16 82.53)',
        '--chart-4': 'oklch(0.706 0.182 151.71)',
        '--chart-5': 'oklch(0.592 0.219 10.58)',
        '--sidebar': 'oklch(0.21 0.008 274.53)',
        '--sidebar-foreground': 'oklch(0.885 0 0)',
        '--sidebar-primary': 'oklch(0.682 0.158 243.35)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.193 0.033 242.55)',
        '--sidebar-accent-foreground': 'oklch(0.669 0.161 245.01)',
        '--sidebar-border': 'oklch(0.38 0.022 240.59)',
        '--sidebar-ring': 'oklch(0.682 0.158 243.35)',
      },
    },

    fubatalist: {
      name: 'Fubatalist',
      swatch: 'oklch(0.21 0 0)',
      fonts: { sans: 'ui-sans-serif, system-ui, -apple-system, sans-serif', mono: 'ui-monospace, SFMono-Regular, Menlo, monospace', link: null },
      radius: '0.5rem',
      shadow: 'soft',
      light: {
        '--background': 'oklch(1.0 0 0)',
        '--foreground': 'oklch(0.145 0 0)',
        '--card': 'oklch(1.0 0 0)',
        '--card-foreground': 'oklch(0.145 0 0)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.145 0 0)',
        '--primary': 'oklch(0.205 0 0)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--secondary': 'oklch(0.96 0.003 264.54)',
        '--secondary-foreground': 'oklch(0.205 0 0)',
        '--muted': 'oklch(0.96 0.003 264.54)',
        '--muted-foreground': 'oklch(0.556 0.01 286.07)',
        '--accent': 'oklch(0.96 0.003 264.54)',
        '--accent-foreground': 'oklch(0.205 0 0)',
        '--destructive': 'oklch(0.577 0.245 27.33)',
        '--destructive-foreground': 'oklch(0.985 0 0)',
        '--border': 'oklch(0.922 0.004 286.03)',
        '--input': 'oklch(0.922 0.004 286.03)',
        '--ring': 'oklch(0.708 0 0)',
        '--chart-1': 'oklch(0.646 0.222 41.12)',
        '--chart-2': 'oklch(0.6 0.118 184.7)',
        '--chart-3': 'oklch(0.398 0.07 227.39)',
        '--chart-4': 'oklch(0.828 0.189 84.43)',
        '--chart-5': 'oklch(0.769 0.188 70.08)',
        '--sidebar': 'oklch(0.985 0.002 247.86)',
        '--sidebar-foreground': 'oklch(0.145 0 0)',
        '--sidebar-primary': 'oklch(0.205 0 0)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
        '--sidebar-accent': 'oklch(0.96 0.003 264.54)',
        '--sidebar-accent-foreground': 'oklch(0.205 0 0)',
        '--sidebar-border': 'oklch(0.922 0.004 286.03)',
        '--sidebar-ring': 'oklch(0.708 0 0)',
      },
      dark: {
        '--background': 'oklch(0.145 0 0)',
        '--foreground': 'oklch(0.985 0 0)',
        '--card': 'oklch(0.145 0 0)',
        '--card-foreground': 'oklch(0.985 0 0)',
        '--popover': 'oklch(0.145 0 0)',
        '--popover-foreground': 'oklch(0.985 0 0)',
        '--primary': 'oklch(0.985 0 0)',
        '--primary-foreground': 'oklch(0.205 0 0)',
        '--secondary': 'oklch(0.264 0.004 286.03)',
        '--secondary-foreground': 'oklch(0.985 0 0)',
        '--muted': 'oklch(0.264 0.004 286.03)',
        '--muted-foreground': 'oklch(0.708 0 0)',
        '--accent': 'oklch(0.264 0.004 286.03)',
        '--accent-foreground': 'oklch(0.985 0 0)',
        '--destructive': 'oklch(0.577 0.245 27.33)',
        '--destructive-foreground': 'oklch(0.985 0 0)',
        '--border': 'oklch(0.264 0.004 286.03)',
        '--input': 'oklch(0.264 0.004 286.03)',
        '--ring': 'oklch(0.556 0 0)',
        '--chart-1': 'oklch(0.488 0.243 264.05)',
        '--chart-2': 'oklch(0.696 0.17 162.48)',
        '--chart-3': 'oklch(0.769 0.188 70.08)',
        '--chart-4': 'oklch(0.627 0.265 303.9)',
        '--chart-5': 'oklch(0.645 0.246 16.44)',
        '--sidebar': 'oklch(0.205 0 0)',
        '--sidebar-foreground': 'oklch(0.985 0 0)',
        '--sidebar-primary': 'oklch(0.488 0.243 264.05)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
        '--sidebar-accent': 'oklch(0.264 0.004 286.03)',
        '--sidebar-accent-foreground': 'oklch(0.985 0 0)',
        '--sidebar-border': 'oklch(0.264 0.004 286.03)',
        '--sidebar-ring': 'oklch(0.556 0 0)',
      },
    },
  };

  /* ================================================================
     HELPERS
     ================================================================ */

  /** Resolve a CSS var value to its computed string */
  function getComputedToken(prop) {
    return getComputedStyle(document.documentElement).getPropertyValue(prop).trim();
  }

  /* ================================================================
     DOM — build the sheet
     ================================================================ */
  var sheet = null;
  var trigger = null;
  var _handlers = [];

  function escHtml(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function on(el, evt, fn) {
    el.addEventListener(evt, fn);
    _handlers.push({ el: el, evt: evt, fn: fn });
  }

  function buildTrigger() {
    if (trigger) return trigger;
    trigger = document.createElement('button');
    trigger.className = 'theme-customizer-trigger neo-btn';
    trigger.setAttribute('aria-label', 'Open theme customizer');
    trigger.title = 'Theme Customizer';
    trigger.innerHTML = '<i data-lucide="paintbrush" style="width:16px;height:16px"></i>';
    document.body.appendChild(trigger);
    on(trigger, 'click', openSheet);
    /* re-render lucide icon */
    if (window.lucide) window.lucide.createIcons();
    return trigger;
  }

  function buildSheet() {
    if (sheet) return sheet;

    var el = document.createElement('div');
    el.id = 'theme-customizer';
    el.className = 'theme-customizer-bar';
    el.setAttribute('role', 'toolbar');
    el.setAttribute('aria-label', 'Theme Customizer');
    el.setAttribute('aria-hidden', 'true');

    var html = '<div class="tc-bar-inner">';

    /* ── Close (left side — matches trigger button position) ── */
    html += '<button class="tc-bar-close neo-btn neo-btn--xs" aria-label="Close"><i data-lucide="x" style="width:12px;height:12px"></i></button>';
    html += '<div class="tc-divider"></div>';

    /* ── Mode (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Mode</span>';
    html += '  <div class="tc-toggle-group">';
    html += '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="system"><span class="tc-mode-icon"><i data-lucide="monitor" style="width:13px;height:13px"></i></span> System</button>';
    html += '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="light"><span class="tc-mode-icon"><i data-lucide="sun" style="width:13px;height:13px"></i></span> Light</button>';
    html += '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="dark"><span class="tc-mode-icon"><i data-lucide="moon" style="width:13px;height:13px"></i></span> Dark</button>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Presets (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Preset</span>';
    html += '  <div class="tc-toggle-group">';
    Object.keys(PRESETS).forEach(function (key) {
      var p = PRESETS[key];
      html += '<button class="tc-toggle-btn tc-preset-btn" data-preset="' + key + '">';
      html += '  <span class="tc-preset-swatch" style="background:' + p.swatch + '"></span>';
      html += '  ' + escHtml(p.name);
      html += '</button>';
    });
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Radius ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Radius</span>';
    html += '  <div class="tc-radius-row">';
    html += '    <input type="range" class="tc-radius-slider" id="tc-radius" min="0" max="16" step="1" value="2">';
    html += '    <span class="tc-radius-value" id="tc-radius-val">2px</span>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Shadow (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Shadow</span>';
    html += '  <div class="tc-toggle-group">';
    Object.keys(SHADOW_STYLES).forEach(function (key) {
      var s = SHADOW_STYLES[key];
      html += '<button class="tc-toggle-btn tc-shadow-btn" data-shadow="' + key + '">' + escHtml(s.label) + '</button>';
    });
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Shadow Depth (slider: 50–100%) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Depth</span>';
    html += '  <div class="tc-depth-row">';
    html += '    <input type="range" class="tc-depth-slider" id="tc-depth" min="25" max="100" step="5" value="100">';
    html += '    <span class="tc-depth-value" id="tc-depth-val">100%</span>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Border Width (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Border</span>';
    html += '  <div class="tc-toggle-group">';
    html += '    <button class="tc-toggle-btn tc-border-btn" data-bw="sm">Sm</button>';
    html += '    <button class="tc-toggle-btn tc-border-btn" data-bw="md">Md</button>';
    html += '    <button class="tc-toggle-btn tc-border-btn" data-bw="lg">Lg</button>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Reset ── */
    html += '<button class="neo-btn neo-btn--xs neo-btn--outline tc-reset-btn" id="tc-reset">Reset</button>';

    html += '</div>'; /* end tc-bar-inner */

    el.innerHTML = html;
    document.body.appendChild(el);
    sheet = el;

    /* ── Bind events ── */
    on(sheet.querySelector('.tc-bar-close'), 'click', closeSheet);

    /* Mode buttons */
    sheet.querySelectorAll('.tc-mode-btn').forEach(function (btn) {
      on(btn, 'click', function () {
        var mode = btn.dataset.tcmode;
        if (window.ProtoKit && window.ProtoKit.theme) {
          window.ProtoKit.theme.setTheme(mode);
        }
        updateModeUI();
      });
    });

    /* Preset buttons */
    sheet.querySelectorAll('.tc-preset-btn').forEach(function (btn) {
      on(btn, 'click', function () { applyPreset(btn.dataset.preset); });
    });

    /* Radius slider */
    var slider = sheet.querySelector('#tc-radius');
    on(slider, 'input', function () {
      var v = slider.value + 'px';
      sheet.querySelector('#tc-radius-val').textContent = v;
      setTokenOverride('--radius', v);
      setTokenOverride('--radius-neo', v);
    });

    /* Shadow style buttons */
    sheet.querySelectorAll('.tc-shadow-btn').forEach(function (btn) {
      on(btn, 'click', function () {
        applyShadowStyle(btn.dataset.shadow);
      });
    });

    /* Shadow depth slider */
    var depthSlider = sheet.querySelector('#tc-depth');
    on(depthSlider, 'input', function () {
      var pct = parseInt(depthSlider.value);
      sheet.querySelector('#tc-depth-val').textContent = pct + '%';
      applyShadowDepth(pct / 100);
    });

    /* Border width buttons */
    sheet.querySelectorAll('.tc-border-btn').forEach(function (btn) {
      on(btn, 'click', function () {
        applyBorderWidth(btn.dataset.bw);
      });
    });

    /* Reset */
    on(sheet.querySelector('#tc-reset'), 'click', function () { applyPreset('neometric'); });

    if (window.lucide) window.lucide.createIcons();
    return sheet;
  }

  /* ================================================================
     SHEET OPEN / CLOSE
     ================================================================ */
  function openSheet() {
    buildSheet();
    updateModeUI();
    updatePresetUI();
    updateRadiusUI();
    updateShadowUI();
    updateDepthUI();
    updateBorderUI();
    sheet.setAttribute('aria-hidden', 'false');
    sheet.classList.add('is-open');
    if (trigger) trigger.style.display = 'none';
  }

  function closeSheet() {
    if (!sheet) return;
    sheet.setAttribute('aria-hidden', 'true');
    sheet.classList.remove('is-open');
    if (trigger) trigger.style.display = '';
  }

  /* ================================================================
     SYNC UI ← current state
     ================================================================ */
  function updateModeUI() {
    if (!sheet) return;
    var pref;
    try { pref = localStorage.getItem('theme-preference') || 'system'; } catch (e) { pref = 'system'; }
    sheet.querySelectorAll('.tc-mode-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tcmode === pref);
    });
  }

  function updatePresetUI() {
    if (!sheet) return;
    var active;
    try { active = localStorage.getItem(STORAGE_PRESET) || 'neometric'; } catch (e) { active = 'neometric'; }
    sheet.querySelectorAll('.tc-preset-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.preset === active);
    });
  }

  function updateRadiusUI() {
    if (!sheet) return;
    var val = getComputedToken('--radius').replace(/\s/g, '') || '2px';
    var num = parseInt(val) || 2;
    var slider = sheet.querySelector('#tc-radius');
    if (slider) slider.value = num;
    var label = sheet.querySelector('#tc-radius-val');
    if (label) label.textContent = num + 'px';
  }

  function updateShadowUI() {
    if (!sheet) return;
    var activeShadow = 'neo'; /* default */
    try {
      var stored = localStorage.getItem('neo-shadow-style');
      if (stored && SHADOW_STYLES[stored]) activeShadow = stored;
    } catch (e) {}
    sheet.querySelectorAll('.tc-shadow-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.shadow === activeShadow);
    });
  }

  /* ── Shadow depth scale (continuous 0.25–1.0) ─────────────── */

  /**
   * Scale a single CSS shadow value by a multiplier.
   * Handles both hard offsets ("4px 4px 0 var(--border)") and
   * soft multi-layer ("0 4px 12px -2px oklch(...)").
   * Floors every px value at minPx (1 by default) to avoid 0.
   * Non-shadow values like 'none' pass through unchanged.
   */
  function scaleShadowValue(val, multiplier, minPx) {
    if (!val || val === 'none') return val;
    if (multiplier === 1) return val;
    minPx = minPx || 1;
    /* Split multi-layer shadows on comma (but not inside parens) */
    var layers = [];
    var depth = 0;
    var cur = '';
    for (var i = 0; i < val.length; i++) {
      var c = val[i];
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (c === ',' && depth === 0) { layers.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    if (cur.trim()) layers.push(cur.trim());

    return layers.map(function (layer) {
      return layer.replace(/([-]?\d+(?:\.\d+)?)px/g, function (m, n) {
        var num = parseFloat(n);
        if (num === 0) return '0';
        var scaled = Math.round(num * multiplier);
        if (num > 0 && scaled < minPx) scaled = minPx;
        if (num < 0 && scaled > -minPx) scaled = -minPx;
        return scaled + 'px';
      });
    }).join(', ');
  }

  /**
   * Return scaled shadow values for a given style at a multiplier (0.25–1.0).
   * Only scales shadow tokens, passes border-width tokens through unchanged.
   */
  function getShadowValuesAtDepth(styleKey, mult) {
    var style = SHADOW_STYLES[styleKey];
    if (!style) return {};
    var result = {};
    Object.keys(style.values).forEach(function (k) {
      if (k.indexOf('--border-width') === 0) {
        result[k] = style.values[k];
      } else {
        result[k] = scaleShadowValue(style.values[k], mult, 1);
      }
    });
    return result;
  }

  /** Read stored depth multiplier (0.25–1.0), default 1 */
  function getActiveDepthMult() {
    try {
      var stored = parseFloat(localStorage.getItem('neo-shadow-depth'));
      if (!isNaN(stored) && stored >= 0.25 && stored <= 1) return stored;
    } catch (e) {}
    return 1;
  }

  /** Apply shadow depth at a given multiplier (0.25–1.0) */
  function applyShadowDepth(mult) {
    mult = Math.max(0.25, Math.min(1, mult));
    var activeStyle = 'neo';
    try {
      var stored = localStorage.getItem('neo-shadow-style');
      if (stored && SHADOW_STYLES[stored]) activeStyle = stored;
    } catch (e) {}
    var values = getShadowValuesAtDepth(activeStyle, mult);
    /* If user explicitly set a border scale, don't let depth change overwrite it */
    var userBorder = null;
    try { userBorder = localStorage.getItem('neo-border-scale'); } catch (e) {}
    var o = getOverrides();
    Object.keys(values).forEach(function (k) {
      if (userBorder && k.indexOf('--border-width') === 0) return; /* preserve user's border choice */
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
    });
    saveOverrides(o);
    try { localStorage.setItem('neo-shadow-depth', String(mult)); } catch (e) {}
    updateDepthUI();
  }

  function updateDepthUI() {
    if (!sheet) return;
    var mult = getActiveDepthMult();
    var pct = Math.round(mult * 100);
    var slider = sheet.querySelector('#tc-depth');
    if (slider) slider.value = pct;
    var label = sheet.querySelector('#tc-depth-val');
    if (label) label.textContent = pct + '%';
  }

  /* ── Border width scale ─────────────────────────────────── */
  var BORDER_SCALES = {
    sm: { '--border-width-sm': '0px', '--border-width-md': '1px', '--border-width-lg': '1px', '--border-width-thin': '1px', '--border-width-base': '1px' },
    md: { '--border-width-sm': '1px', '--border-width-md': '2px', '--border-width-lg': '2px', '--border-width-thin': '2px', '--border-width-base': '2px' },
    lg: { '--border-width-sm': '1px', '--border-width-md': '2px', '--border-width-lg': '3px', '--border-width-thin': '2px', '--border-width-base': '3px' },
  };

  function applyBorderWidth(key) {
    var scale = BORDER_SCALES[key];
    if (!scale) return;
    var o = getOverrides();
    Object.keys(scale).forEach(function (k) {
      document.documentElement.style.setProperty(k, scale[k]);
      o[k] = scale[k];
    });
    saveOverrides(o);
    try { localStorage.setItem('neo-border-scale', key); } catch (e) {}
    updateBorderUI();
  }

  function updateBorderUI() {
    if (!sheet) return;
    var active = 'lg'; /* default */
    try {
      var stored = localStorage.getItem('neo-border-scale');
      if (stored && BORDER_SCALES[stored]) active = stored;
    } catch (e) {}
    sheet.querySelectorAll('.tc-border-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.bw === active);
    });
  }

  /* ================================================================
     TOKEN OVERRIDES — apply / persist / clear
     ================================================================ */
  function getOverrides() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_OVERRIDES) || '{}');
    } catch (e) { return {}; }
  }

  function saveOverrides(obj) {
    try { localStorage.setItem(STORAGE_OVERRIDES, JSON.stringify(obj)); } catch (e) {}
  }

  function setTokenOverride(token, value) {
    document.documentElement.style.setProperty(token, value);
    var o = getOverrides();
    o[token] = value;
    saveOverrides(o);
  }

  function clearAllOverrides() {
    var o = getOverrides();
    Object.keys(o).forEach(function (k) {
      document.documentElement.style.removeProperty(k);
    });
    /* also clear font overrides */
    document.documentElement.style.removeProperty('--font-sans');
    document.documentElement.style.removeProperty('--font-stack-sans');
    document.documentElement.style.removeProperty('--font-mono');
    document.documentElement.style.removeProperty('--font-stack-mono');
    saveOverrides({});
    try { localStorage.removeItem(STORAGE_FONTS); } catch (e) {}
    try { localStorage.removeItem('neo-shadow-style'); } catch (e) {}
    try { localStorage.removeItem('neo-shadow-depth'); } catch (e) {}
    try { localStorage.removeItem('neo-border-scale'); } catch (e) {}
    /* remove any injected preset font link */
    var fl = document.getElementById('tc-preset-fonts');
    if (fl) fl.remove();
  }

  /** Apply stored overrides on load (called early, before paint) */
  function applyStoredOverrides() {
    var o = getOverrides();
    Object.keys(o).forEach(function (k) {
      document.documentElement.style.setProperty(k, o[k]);
    });
    /* restore font link if needed */
    try {
      var fonts = JSON.parse(localStorage.getItem(STORAGE_FONTS) || 'null');
      if (fonts && fonts.link) injectFontLink(fonts.link);
      if (fonts && fonts.sans) {
        document.documentElement.style.setProperty('--font-sans', fonts.sans);
        document.documentElement.style.setProperty('--font-stack-sans', fonts.sans);
      }
      if (fonts && fonts.mono) {
        document.documentElement.style.setProperty('--font-mono', fonts.mono);
        document.documentElement.style.setProperty('--font-stack-mono', fonts.mono);
      }
    } catch (e) {}
  }

  /* ================================================================
     SHADOW STYLE — apply a shadow preset
     ================================================================ */
  function applyShadowStyle(key) {
    var style = SHADOW_STYLES[key];
    if (!style) return;
    var mult = getActiveDepthMult();
    var values = getShadowValuesAtDepth(key, mult);
    /* If user explicitly set a border scale, don't let shadow overwrite it */
    var userBorder = null;
    try { userBorder = localStorage.getItem('neo-border-scale'); } catch (e) {}
    var o = getOverrides();
    Object.keys(values).forEach(function (k) {
      if (userBorder && k.indexOf('--border-width') === 0) return; /* preserve user's border choice */
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
    });
    saveOverrides(o);
    try { localStorage.setItem('neo-shadow-style', key); } catch (e) {}
    updateShadowUI();
  }

  /* ================================================================
     PRESETS — apply a full theme
     ================================================================ */
  function applyPreset(key) {
    var preset = PRESETS[key];
    if (!preset) return;

    /* 1. Clear existing overrides */
    clearAllOverrides();

    /* 2. If Neometric (default), we're done — tokens.css values apply */
    if (!preset.light && !preset.dark) {
      try { localStorage.setItem(STORAGE_PRESET, key); } catch (e) {}
      updatePresetUI();
      updateRadiusUI();
      updateShadowUI();
      updateDepthUI();
      updateBorderUI();
      return;
    }

    /* 3. Determine current mode */
    var isDark = document.documentElement.classList.contains('dark');
    var values = isDark ? preset.dark : preset.light;

    /* 4. Apply all token values + propagate to canonical proto-kit tokens */
    var overrides = {};
    if (values) {
      Object.keys(values).forEach(function (k) {
        document.documentElement.style.setProperty(k, values[k]);
        overrides[k] = values[k];
        /* Also set canonical token(s) so components.css picks them up */
        var canonical = SHADCN_TO_CANONICAL[k];
        if (canonical) {
          canonical.forEach(function (ck) {
            document.documentElement.style.setProperty(ck, values[k]);
            overrides[ck] = values[k];
          });
        }
      });
    }

    /* 4b. Compute and apply derivative proto-kit tokens */
    if (values) {
      var derivatives = computeDerivativeTokens(values);
      Object.keys(derivatives).forEach(function (dk) {
        document.documentElement.style.setProperty(dk, derivatives[dk]);
        overrides[dk] = derivatives[dk];
      });
    }

    /* 5. Radius */
    if (preset.radius) {
      document.documentElement.style.setProperty('--radius', preset.radius);
      document.documentElement.style.setProperty('--radius-neo', preset.radius);
      overrides['--radius'] = preset.radius;
      overrides['--radius-neo'] = preset.radius;
    }

    /* 6. Shadow (respects current depth) */
    if (preset.shadow && SHADOW_STYLES[preset.shadow]) {
      var depthMult = getActiveDepthMult();
      var sv = getShadowValuesAtDepth(preset.shadow, depthMult);
      Object.keys(sv).forEach(function (k) {
        document.documentElement.style.setProperty(k, sv[k]);
        overrides[k] = sv[k];
      });
      try { localStorage.setItem('neo-shadow-style', preset.shadow); } catch (e) {}
    }

    /* 7. Fonts */
    if (preset.fonts) {
      if (preset.fonts.link) injectFontLink(preset.fonts.link);
      if (preset.fonts.sans) {
        document.documentElement.style.setProperty('--font-sans', preset.fonts.sans);
        document.documentElement.style.setProperty('--font-stack-sans', preset.fonts.sans);
        overrides['--font-sans'] = preset.fonts.sans;
        overrides['--font-stack-sans'] = preset.fonts.sans;
      }
      if (preset.fonts.mono) {
        document.documentElement.style.setProperty('--font-mono', preset.fonts.mono);
        document.documentElement.style.setProperty('--font-stack-mono', preset.fonts.mono);
        overrides['--font-mono'] = preset.fonts.mono;
        overrides['--font-stack-mono'] = preset.fonts.mono;
      }
      try { localStorage.setItem(STORAGE_FONTS, JSON.stringify(preset.fonts)); } catch (e) {}
    }

    /* 8. Persist */
    saveOverrides(overrides);
    try { localStorage.setItem(STORAGE_PRESET, key); } catch (e) {}

    /* 9. Sync UI */
    updatePresetUI();
    updateRadiusUI();
    updateShadowUI();
    updateDepthUI();
    updateBorderUI();
  }

  function injectFontLink(href) {
    var existing = document.getElementById('tc-preset-fonts');
    if (existing) existing.remove();
    var link = document.createElement('link');
    link.id = 'tc-preset-fonts';
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  /* ================================================================
     LISTEN for theme-change to swap color tokens for new mode
     ================================================================ */
  function onThemeChange() {
    var presetKey;
    try { presetKey = localStorage.getItem(STORAGE_PRESET); } catch (e) {}
    if (!presetKey || !PRESETS[presetKey]) return;
    var preset = PRESETS[presetKey];
    if (!preset.light && !preset.dark) return; /* Neometric uses CSS defaults */

    var isDark = document.documentElement.classList.contains('dark');
    var values = isDark ? preset.dark : preset.light;
    if (!values) return;

    /* Only swap color tokens — leave shadow, depth, border, radius alone */
    var o = getOverrides();
    Object.keys(values).forEach(function (k) {
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
      var canonical = SHADCN_TO_CANONICAL[k];
      if (canonical) {
        canonical.forEach(function (ck) {
          document.documentElement.style.setProperty(ck, values[k]);
          o[ck] = values[k];
        });
      }
    });
    /* Recompute derivative tokens for new colors */
    var derivatives = computeDerivativeTokens(values);
    Object.keys(derivatives).forEach(function (dk) {
      document.documentElement.style.setProperty(dk, derivatives[dk]);
      o[dk] = derivatives[dk];
    });
    saveOverrides(o);
    updateModeUI();
  }

  /* ================================================================
     INIT / CLEANUP (SPA lifecycle)
     ================================================================ */
  function init() {
    applyStoredOverrides();
    buildTrigger();
    document.addEventListener('site-theme-change', onThemeChange);
  }

  function cleanup() {
    _handlers.forEach(function (h) { h.el.removeEventListener(h.evt, h.fn); });
    _handlers = [];
    document.removeEventListener('site-theme-change', onThemeChange);
    if (sheet) { sheet.remove(); sheet = null; }
    if (trigger) { trigger.remove(); trigger = null; }
  }

  /* Run on DOMContentLoaded */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* SPA lifecycle */
  document.addEventListener('proto-kit:page-loaded', init);
  document.addEventListener('proto-kit:before-page-unload', function cleanupHandler() {
    cleanup();
    document.removeEventListener('proto-kit:before-page-unload', cleanupHandler);
  });

  /* Public API */
  window.ProtoKit = window.ProtoKit || {};
  window.ProtoKit.themeCustomizer = {
    open: openSheet,
    close: closeSheet,
    applyPreset: applyPreset,
    reset: function () { applyPreset('neometric'); },
  };
})();
