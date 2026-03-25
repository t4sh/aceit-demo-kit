/**
 * Theme Customizer — slide-out sheet with presets + live token editing
 *
 * Architecture:
 *   - Fixed btn trigger on right viewport edge
 *   - Right-edge sheet panel (320px) with backdrop
 *   - Preset themes (Neometric default + Basecoat: Luminist, Dietro, Stammi)
 *   - Mode toggle (light / dark / system)
 *   - Radius slider + preset chips
 *   - Shadow style selector (neo-brutalist / soft / none)
 *   - Persists overrides + active preset to localStorage
 *   - SPA-aware: atarikit:page-loaded / atarikit:before-page-unload
 *
 * Registers as window.AtariKit.themeCustomizer
 */
(function () {
  'use strict';

  /* ================================================================
     CONSTANTS
     ================================================================ */
  const STORAGE_OVERRIDES = 'neo-theme-overrides';
  const STORAGE_PRESET = 'neo-theme-preset';
  const STORAGE_FONTS = 'neo-theme-fonts';

  /* ── Propagation map: standard token → extended token(s) ──
     After the standard-default rename, core tokens map 1:1 so no reverse
     mapping is needed. Only remaining extended tokens that derive from
     standard tokens need entries here. */
  const SHADCN_TO_CANONICAL = {
    '--muted-foreground': ['--ink-subtle'],
    '--chart-1': ['--stats-card-1'],
    '--chart-2': ['--stats-card-2'],
    '--chart-3': ['--stats-card-3'],
    '--chart-4': ['--stats-card-4'],
    '--chart-5': ['--stats-bar'],
  };

  /* ================================================================
     SHARED OKLCH UTILITIES — used by derivation (L6) AND WCAG panel
     ================================================================ */

  /** Parse oklch(L C H) string → { l, c, h } or null */
  function parseOklch(v) {
    const m = v.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
    return m ? { l: parseFloat(m[1]), c: parseFloat(m[2]), h: parseFloat(m[3]) } : null;
  }

  /** oklch L → approximate relative luminance (Y ≈ L³) */
  function oklchLToLuminance(L) {
    return L * L * L;
  }

  /** WCAG 2.x contrast ratio from two relative luminances */
  function contrastRatio(Y1, Y2) {
    const lighter = Math.max(Y1, Y2);
    const darker = Math.min(Y1, Y2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Compute derivative atari-kit tokens that have no direct shadcn equivalent.
   * These are generated from the preset's core token values.
   * @param {Object} values - the light or dark token map from the preset
   * @returns {Object} additional token key→value pairs to apply
   */
  function computeDerivativeTokens(values) {
    const extras = {};
    const bg = values['--background'] || '';
    const fg = values['--foreground'] || '';
    const primary = values['--primary'] || '';
    const border = values['--border'] || '';
    const muted = values['--muted'] || '';
    const card = values['--card'] || '';

    /* v2: set a derived token only if the preset doesn't explicitly provide it.
       Explicit preset values always win over derivations.  Use this for
       non-critical tokens (headers, inverse, border-fg, dark base).
       L1 surface sanity and L2 border boost MUST override — they fix broken values. */
    function setIfMissing(key, value) {
      if (!values[key]) extras[key] = value;
    }

    /* Parse oklch lightness from a token value */
    function parseLightness(v) {
      const m = v.match(/oklch\(([\d.]+)/);
      return m ? parseFloat(m[1]) : null;
    }

    const bgL = parseLightness(bg);
    const isDark = bgL !== null && bgL < 0.5;

    /* ── Surface header variants (non-critical: setIfMissing) ── */
    /* surface-header-warm: background tinted slightly toward primary hue */
    if (bg) {
      if (isDark) {
        /* dark mode: slightly lighter than bg with subtle tint */
        setIfMissing('--surface-header-warm', muted || bg);
        setIfMissing('--surface-header-alt', card || bg);
      } else {
        /* light mode: very subtle tint of background */
        setIfMissing('--surface-header-warm', muted || bg);
        setIfMissing('--surface-header-alt', muted || bg);
      }
    }

    /* ── Border contrast boost ─────────────────────────────────────
       If the theme's --border is too close to --background (soft tweakcn
       themes), lerp ALL three oklch channels (L, C, H) toward --foreground
       so the border becomes the theme's own "dark" / "light" rather than
       a generic near-black/gray.
       Threshold 0.35 = minimum bg↔border lightness gap before boost.
       Light intensity 0.45 = moderate pull (border stays mid-tone, not near-black).
       Dark  intensity 0.75 = stronger pull (borders need to pop on dark bg).
       ────────────────────────────────────────────────────────────── */
    const MIN_BORDER_CONTRAST = 0.35;
    const BORDER_BOOST_LIGHT = 0.45;
    const BORDER_BOOST_DARK = 0.75;

    /* parseOklch() hoisted to IIFE scope — shared with WCAG preview panel */

    /* Lerp with shortest-arc hue interpolation (0–360) */
    function lerpHue(a, b, t) {
      let d = b - a;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      const h = a + d * t;
      return ((h % 360) + 360) % 360;
    }

    if (border && bg && fg) {
      const bParsed = parseOklch(border);
      const fgParsed = parseOklch(fg);
      if (bParsed && bgL !== null && fgParsed) {
        let bL = bParsed.l,
          bC = bParsed.c,
          bH = bParsed.h;

        const gap = Math.abs(bgL - bL);
        if (gap < MIN_BORDER_CONTRAST) {
          /* Lerp all three channels toward foreground */
          const t = isDark ? BORDER_BOOST_DARK : BORDER_BOOST_LIGHT;
          const boostedL = Math.max(0.05, Math.min(0.95, bL + (fgParsed.l - bL) * t));
          const boostedC = Math.max(0, bC + (fgParsed.c - bC) * t);
          const boostedH = lerpHue(bH, fgParsed.h, t);
          extras['--border'] =
            'oklch(' +
            boostedL.toFixed(3) +
            ' ' +
            boostedC.toFixed(3) +
            ' ' +
            boostedH.toFixed(2) +
            ')';
          /* Feed boosted values into subtle derivation below */
          bL = boostedL;
          bC = boostedC;
          bH = boostedH;
        }

        /* ── Border subtle: lighter variant of border ── */
        const subtleL = isDark ? Math.max(0.15, bL - 0.1) : Math.min(0.95, bL + 0.45);
        extras['--border-subtle'] =
          'oklch(' + subtleL.toFixed(3) + ' ' + bC.toFixed(3) + ' ' + bH.toFixed(2) + ')';
      }
    }

    /* ── L1: Surface sanity pass ──────────────────────────────────────
       Some tweakcn themes use surface tokens as contrast/button colors
       rather than background surfaces.  If a surface token's lightness
       is closer to --foreground than --background, it's on the wrong
       side and will produce a dark block when used as bg-secondary, etc.
       Fix: derive a proper surface tint from --background, keeping the
       token's original hue at low chroma.

       v2 guards:
       • Chroma gate (C > 0.08) — intentionally colored tokens are
         accents/highlights, not misplaced neutrals.  Skip correction.
       • Accent exemption — --accent is the most commonly repurposed
         token in tweakcn (designer's signature color).  Trust it.

       SURFACE_OFFSET = how far from bg lightness the surface sits.
       SURFACE_CHROMA  = max chroma for the derived surface tint.
       SURFACE_CHROMA_GATE = chroma above which the token is considered
                            intentionally colored and left untouched.
       ────────────────────────────────────────────────────────────── */
    const SURFACE_TOKENS = ['--secondary', '--muted', '--accent', '--card', '--popover'];
    const SURFACE_OFFSET = 0.04;
    const SURFACE_CHROMA = 0.02;
    const SURFACE_CHROMA_GATE = 0.08;

    if (bg && fg && bgL !== null) {
      const fgLs = parseLightness(fg);
      if (fgLs !== null) {
        SURFACE_TOKENS.forEach(function (tok) {
          const raw = values[tok];
          if (!raw) return;
          const parsed = parseOklch(raw);
          if (!parsed) return;

          /* v2: accent is designer's signature — trust it */
          if (tok === '--accent') return;

          /* v2: high-chroma tokens are intentional highlights, not misplaced */
          if (parsed.c > SURFACE_CHROMA_GATE) return;

          const distBg = Math.abs(parsed.l - bgL);
          const distFg = Math.abs(parsed.l - fgLs);

          /* Only fix if clearly on the fg side */
          if (distFg < distBg) {
            /* Derive a surface tint: slight offset from bg, token's hue, low chroma */
            const surfL = isDark
              ? Math.min(0.95, bgL + SURFACE_OFFSET)
              : Math.max(0.05, bgL - SURFACE_OFFSET);
            const surfC = Math.min(parsed.c, SURFACE_CHROMA);
            const surfH = parsed.h;
            extras[tok] =
              'oklch(' + surfL.toFixed(3) + ' ' + surfC.toFixed(3) + ' ' + surfH.toFixed(2) + ')';

            /* Also fix the paired -foreground token: flip to fg side */
            const fgTok = tok + '-foreground';
            if (values[fgTok]) {
              const fgParsedTok = parseOklch(values[fgTok]);
              if (fgParsedTok) {
                const fgDistBg = Math.abs(fgParsedTok.l - bgL);
                const fgDistFg = Math.abs(fgParsedTok.l - fgLs);
                /* If the foreground token is also on the bg side, flip it */
                if (fgDistBg < fgDistFg) {
                  extras[fgTok] = fg;
                }
              }
            }
          }
        });
      }
    }

    /* ── L1b: Surface ladder ─────────────────────────────────────────
       After L1 normalization, light-mode themes often collapse to 2-3
       perceptually identical surface tiers (all within bgL ±0.04).
       Dashboard UIs need 5+ distinct surface levels.
       If the total lightness range across surface tokens is less than
       SURFACE_LADDER_MIN_RANGE, redistribute them along fixed offsets
       from --background.
       ────────────────────────────────────────────────────────────── */
    const SURFACE_LADDER_MIN_RANGE = 0.15;
    const SURFACE_LADDER = {
      /* token:        [light offset, dark offset] */
      '--card': [-0.02, 0.03],
      '--popover': [-0.03, 0.05],
      '--accent': [-0.04, 0.06],
      '--secondary': [-0.06, 0.07],
      '--muted': [-0.1, 0.1],
    };

    if (bg && bgL !== null) {
      const surfEntries = [];
      SURFACE_TOKENS.forEach(function (tok) {
        const val = extras[tok] || values[tok];
        if (!val) return;
        const p = parseOklch(val);
        if (p) surfEntries.push({ tok: tok, l: p.l, c: p.c, h: p.h });
      });

      if (surfEntries.length >= 3) {
        const surfLs = surfEntries.map(function (e) {
          return e.l;
        });
        const surfMin = Math.min.apply(null, surfLs);
        const surfMax = Math.max.apply(null, surfLs);

        if (surfMax - surfMin < SURFACE_LADDER_MIN_RANGE) {
          surfEntries.forEach(function (entry) {
            const offsets = SURFACE_LADDER[entry.tok];
            if (!offsets) return;
            const offset = isDark ? offsets[1] : offsets[0];
            const newL = Math.max(0.05, Math.min(0.97, bgL + offset));
            /* Cap chroma low for surface tints, preserve hue */
            const newC = Math.min(entry.c, 0.03);
            extras[entry.tok] =
              'oklch(' + newL.toFixed(3) + ' ' + newC.toFixed(3) + ' ' + entry.h.toFixed(2) + ')';
          });
        }
      }
    }

    /* ── L4: Font role mapping ─────────────────────────────────────────
       tweakcn gives 3 category stacks (sans/serif/mono).  AtariKit needs
       2 role stacks (heading/body).  Detect if font-sans is actually
       monospace, serif, or script and assign roles accordingly.
       80% case: sans → unified (both heading and body).
       Outliers: mono/serif/script → smart split.

       SYSTEM_FALLBACK is used when the theme font isn't suitable for a role.
       ────────────────────────────────────────────────────────────── */
    const SYSTEM_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, sans-serif';

    const MONO_KEYWORDS = [
      'mono',
      'consolas',
      'courier',
      'fira code',
      'jetbrains',
      'source code',
      'cascadia',
    ];
    const SERIF_KEYWORDS = [
      'serif',
      'georgia',
      'playfair',
      'merriweather',
      'lora',
      'crimson',
      'garamond',
      'baskerville',
      'dm serif',
      'noto serif',
      'source serif',
    ];
    const SCRIPT_KEYWORDS = [
      'caveat',
      'patrick hand',
      'indie flower',
      'kalam',
      'dancing script',
      'pacifico',
      'satisfy',
      'cursive',
      'handwriting',
      'comic',
    ];
    const DISPLAY_SERIF = ['playfair', 'dm serif display', 'abril fatface', 'cormorant'];

    function fontContains(stack, keywords) {
      if (!stack) return false;
      const lower = stack.toLowerCase();
      return keywords.some(function (kw) {
        return lower.indexOf(kw) !== -1;
      });
    }

    const fontSans = values['--font-sans'] || '';

    if (fontSans) {
      if (fontContains(fontSans, MONO_KEYWORDS)) {
        /* Mono-as-sans: system headings, mono body */
        setIfMissing('--font-heading', SYSTEM_FALLBACK);
        setIfMissing('--font-body', fontSans);
      } else if (fontContains(fontSans, SCRIPT_KEYWORDS)) {
        /* Script-as-sans: script headings (decorative), system body */
        setIfMissing('--font-heading', fontSans);
        setIfMissing('--font-body', SYSTEM_FALLBACK);
        /* Guard: script/handwriting fonts are illegible below ~20px.
           Set --heading-min-size so CSS can enforce a floor. */
        setIfMissing('--heading-min-size', '1.25rem');
      } else if (fontContains(fontSans, SERIF_KEYWORDS)) {
        /* Serif-as-sans: serif headings always; body depends on display vs text */
        setIfMissing('--font-heading', fontSans);
        if (fontContains(fontSans, DISPLAY_SERIF)) {
          setIfMissing('--font-body', SYSTEM_FALLBACK);
        } else {
          setIfMissing('--font-body', fontSans);
        }
      } else {
        /* Standard sans: unified — both heading and body */
        setIfMissing('--font-heading', fontSans);
        setIfMissing('--font-body', fontSans);
      }
    }

    /* If theme provides a separate serif, expose it for editorial use */
    const fontSerif = values['--font-serif'] || '';
    if (fontSerif) {
      setIfMissing('--font-stack-serif', fontSerif);
    }

    /* ── L4b: Heading metrics adjustment ─────────────────────────────
       Detect font classification and adjust heading weight/tracking.
       Geometric (default) = no adjustment (matches Neometric baseline).
       Humanist = wider tracking, lighter weight.
       Mono heading (system fallback) = tighter tracking.
       ────────────────────────────────────────────────────────────── */
    const HUMANIST_KEYWORDS = [
      'open sans',
      'lato',
      'source sans',
      'merriweather',
      'lora',
      'noto sans',
      'pt sans',
      'fira sans',
    ];
    const GROTESQUE_KEYWORDS = ['helvetica', 'roboto', 'sf pro', 'arial'];

    if (fontSans) {
      if (fontContains(fontSans, HUMANIST_KEYWORDS) || fontContains(fontSans, SERIF_KEYWORDS)) {
        /* Humanist / serif: open tracking, step down weight */
        setIfMissing('--heading-weight-1', '800');
        setIfMissing('--heading-weight-2', '700');
        setIfMissing('--heading-weight-3', '800');
        setIfMissing('--heading-tracking-1', '-0.03em');
        setIfMissing('--heading-tracking-2', '-0.025em');
        setIfMissing('--heading-tracking-3', '-0.01em');
        setIfMissing('--heading-tracking-4', '-0.005em');
        setIfMissing('--heading-tracking-5', '0em');
      } else if (fontContains(fontSans, GROTESQUE_KEYWORDS)) {
        /* Neo-grotesque: slightly tighter tracking */
        setIfMissing('--heading-tracking-1', '-0.045em');
        setIfMissing('--heading-tracking-2', '-0.04em');
        setIfMissing('--heading-tracking-3', '-0.025em');
      } else if (fontContains(fontSans, MONO_KEYWORDS)) {
        /* Mono theme: headings use system fallback, tighten tracking */
        setIfMissing('--heading-tracking-1', '-0.05em');
        setIfMissing('--heading-tracking-2', '-0.045em');
        setIfMissing('--heading-tracking-3', '-0.03em');
      }
      /* Geometric / display sans = no adjustment needed (matches baseline) */
    }

    /* ── L3: Shadow tier scaling ──────────────────────────────────────
       If the theme provides a base shadow (--shadow), derive the full
       shadow ladder by scaling it.  The theme's shadow personality
       (hard offset, classic drop, diffuse float) is preserved at every
       tier because we scale geometry proportionally.

       Uses scaleShadowValue() which already handles multi-layer shadows,
       negative spread, and px rounding.

       Tier multipliers (relative to base):
         sm=0.5  md=0.75  base=1.0  hover=1.5  lg=2.0  hard=1.5
       ────────────────────────────────────────────────────────────── */
    const baseShadow = values['--shadow'] || '';
    if (baseShadow && baseShadow !== 'none') {
      const SHADOW_TIERS = {
        '--shadow-sm': 0.5,
        '--shadow-md': 0.75,
        '--shadow': 1.0,
        '--shadow-base': 1.0,
        '--shadow-hover': 1.5,
        '--shadow-lg': 2.0,
        '--shadow-hard': 1.5,
        /* neo-* aliases */
        '--shadow-neo-sm': 0.5,
        '--shadow-neo': 1.0,
        '--shadow-neo-md': 0.75,
        '--shadow-neo-hover': 1.5,
        '--shadow-neo-lg': 2.0,
      };

      Object.keys(SHADOW_TIERS).forEach(function (tok) {
        const mult = SHADOW_TIERS[tok];
        setIfMissing(tok, scaleShadowValue(baseShadow, mult, 1));
      });

      /* Accent shadow: same geometry as hard, but swap color to primary */
      if (primary) {
        const hardShadow = scaleShadowValue(baseShadow, 1.5, 1);
        /* Replace the color portion: last color-like segment in the shadow string.
           For solid shadows "Xpx Ypx 0 var(--border)" → swap last token.
           For soft shadows "0 Ypx Bpx Spx oklch(...)" → swap the oklch portion. */
        const accentShadow = hardShadow
          .replace(/var\(--border\)/g, 'var(--primary)')
          .replace(/oklch\([^)]+\)/g, 'var(--primary)');
        setIfMissing('--shadow-hard-accent', accentShadow);
      }
    }

    /* ── Surface inverse (non-critical: setIfMissing) ── */
    if (fg) {
      setIfMissing('--background-inverse', fg);
    }

    /* ── Border foreground (non-critical: setIfMissing) ── */
    setIfMissing('--border-fg', isDark ? 'oklch(0 0 0)' : 'oklch(1 0 0)');

    /* ── Dark base (non-critical: setIfMissing) ── */
    if (isDark && bg) {
      const darkL = Math.max(0.08, (bgL || 0.18) - 0.06);
      setIfMissing('--dark', 'oklch(' + darkL.toFixed(2) + ' 0 0)');
    }

    /* ── Hero backdrop/hatch: derive from primary hue ── */
    /* Only set if the preset didn't already provide explicit values */
    if (primary && !values['--hero-backdrop-right']) {
      const pm = primary.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
      if (pm) {
        const pC = parseFloat(pm[2]);
        const pH = parseFloat(pm[3]);
        if (isDark) {
          /* dark: deeper, richer version of primary hue */
          extras['--hero-backdrop-right'] =
            'oklch(0.50 ' + Math.min(0.3, pC * 1.3).toFixed(2) + ' ' + pH + ')';
          extras['--hero-hatch-right'] =
            'oklch(0.40 ' + Math.min(0.25, pC * 1.1).toFixed(2) + ' ' + pH + ' / 0.30)';
        } else {
          /* light: muted darker version of primary hue */
          extras['--hero-backdrop-right'] =
            'oklch(0.58 ' + Math.min(0.25, pC).toFixed(2) + ' ' + pH + ')';
          extras['--hero-hatch-right'] =
            'oklch(0.50 ' + Math.min(0.22, pC * 0.9).toFixed(2) + ' ' + pH + ' / 0.30)';
        }
      }
    }

    /* ── L6: WCAG Contrast Post-pass ────────────────────────────────
       Validates every text-on-surface pair meets WCAG AA:
       - 4.5:1 for normal text
       - 3:1 for large text / UI components
       If a pair fails, adjusts the text token's lightness until it passes.
       Preserves hue and chroma; only shifts L.
       ────────────────────────────────────────────────────────────── */

    /* oklchLToLuminance() + contrastRatio() hoisted to IIFE scope */

    /* Adjust text lightness to meet target contrast against surface.
       Returns new oklch L value, or null if already passing. */
    function fixContrast(textL, surfaceL, targetRatio) {
      const textY = oklchLToLuminance(textL);
      const surfaceY = oklchLToLuminance(surfaceL);
      const ratio = contrastRatio(textY, surfaceY);
      if (ratio >= targetRatio) return null; /* already passes */

      /* Decide direction: push text lighter or darker for maximum separation */
      let step = textL > surfaceL ? 0.02 : -0.02;
      let newL = textL;
      for (let i = 0; i < 50; i++) {
        newL = newL + step;
        if (newL > 1) newL = 1;
        if (newL < 0) newL = 0;
        const newY = oklchLToLuminance(newL);
        if (contrastRatio(newY, surfaceY) >= targetRatio) {
          return Math.round(newL * 100) / 100;
        }
        /* If we hit the boundary and still fail, try the opposite direction */
        if (
          (newL <= 0 || newL >= 1) &&
          contrastRatio(oklchLToLuminance(newL), surfaceY) < targetRatio
        ) {
          step = -step;
          newL = textL;
        }
      }
      return null; /* couldn't fix (shouldn't happen for reasonable inputs) */
    }

    /* Replace lightness in an oklch string */
    function replaceOklchLightness(str, newL) {
      return str.replace(/oklch\(([\d.]+)/, 'oklch(' + newL.toFixed(2));
    }

    /* Check pairs and fix. Each entry: [textToken, surfaceToken, ratio] */
    const WCAG_PAIRS = [
      ['--foreground', '--background', 4.5],
      ['--card-foreground', '--card', 4.5],
      ['--primary-foreground', '--primary', 4.5],
      ['--muted-foreground', '--background', 4.5],
      ['--destructive-foreground', '--destructive', 4.5],
      ['--border', '--background', 3.0] /* UI component threshold */,
    ];

    WCAG_PAIRS.forEach(function (pair) {
      const textKey = pair[0];
      const surfKey = pair[1];
      const target = pair[2];
      /* Use derived value if available, otherwise original */
      const textVal = extras[textKey] || values[textKey] || '';
      const surfVal = extras[surfKey] || values[surfKey] || '';
      if (!textVal || !surfVal) return;

      const textParsed = parseOklch(textVal);
      const surfParsed = parseOklch(surfVal);
      if (!textParsed || !surfParsed) return;

      const fixedL = fixContrast(textParsed.l, surfParsed.l, target);
      if (fixedL !== null) {
        extras[textKey] = replaceOklchLightness(textVal, fixedL);
        if (typeof console !== 'undefined' && console.log) {
          console.log(
            '[AtariKit WCAG] Fixed ' +
              textKey +
              ' on ' +
              surfKey +
              ': L ' +
              textParsed.l.toFixed(2) +
              ' → ' +
              fixedL.toFixed(2) +
              ' (target ratio ' +
              target +
              ':1)'
          );
        }
      }
    });

    return extras;
  }

  /* Shadow style presets */
  const SHADOW_STYLES = {
    neo: {
      label: 'Solid',
      values: {
        /* ── Basecoat / shadcn scale ── */
        '--shadow-sm': '2px 2px 0 var(--border)',
        '--shadow': '4px 4px 0 var(--border)',
        '--shadow-md': '3px 3px 0 var(--border)',
        '--shadow-lg': '8px 8px 0 oklch(0 0 0 / 0.2)',
        /* ── Atari-kit canonical aliases (components.css reads these) ── */
        '--shadow-base': '4px 4px 0 var(--border)',
        '--shadow-hover': '6px 6px 0 var(--border)',
        '--shadow-neo-sm': '2px 2px 0 var(--border)',
        '--shadow-neo': '4px 4px 0 var(--border)',
        '--shadow-neo-md': '3px 3px 0 var(--border)',
        '--shadow-neo-hover': '6px 6px 0 var(--border)',
        '--shadow-neo-lg': '8px 8px 0 oklch(0 0 0 / 0.2)',
        '--shadow-hard': '6px 6px 0 var(--border)',
        '--shadow-hard-accent': '6px 6px 0 var(--primary)',
        /* ── Border widths (thick for neo-brutalist) ── */
        '--border-width-sm': '1px',
        '--border-width-md': '2px',
        '--border-width-lg': '3px',
        '--border-width-thin': '2px',
        '--border-width-base': '3px',
      },
    },
    soft: {
      label: 'Soft',
      values: {
        '--shadow-sm': '0 1px 3px oklch(0 0 0 / 0.12), 0 1px 2px oklch(0 0 0 / 0.08)',
        '--shadow': '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-md': '0 4px 12px -2px oklch(0 0 0 / 0.16), 0 2px 4px oklch(0 0 0 / 0.10)',
        '--shadow-lg': '0 12px 24px -4px oklch(0 0 0 / 0.18), 0 4px 8px -2px oklch(0 0 0 / 0.10)',
        '--shadow-base': '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-hover': '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-neo-sm': '0 1px 3px oklch(0 0 0 / 0.12), 0 1px 2px oklch(0 0 0 / 0.08)',
        '--shadow-neo': '0 2px 6px oklch(0 0 0 / 0.14), 0 1px 3px oklch(0 0 0 / 0.10)',
        '--shadow-neo-md': '0 4px 12px -2px oklch(0 0 0 / 0.16), 0 2px 4px oklch(0 0 0 / 0.10)',
        '--shadow-neo-hover': '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-neo-lg':
          '0 12px 24px -4px oklch(0 0 0 / 0.18), 0 4px 8px -2px oklch(0 0 0 / 0.10)',
        '--shadow-hard': '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        '--shadow-hard-accent':
          '0 6px 16px -2px oklch(0 0 0 / 0.18), 0 3px 6px oklch(0 0 0 / 0.10)',
        /* ── Border widths (thinner for soft look) ── */
        '--border-width-sm': '0px',
        '--border-width-md': '1px',
        '--border-width-lg': '1px',
        '--border-width-thin': '1px',
        '--border-width-base': '1px',
      },
    },
    none: {
      label: 'None',
      values: {
        '--shadow-sm': 'none',
        '--shadow': 'none',
        '--shadow-md': 'none',
        '--shadow-lg': 'none',
        '--shadow-base': 'none',
        '--shadow-hover': 'none',
        '--shadow-neo-sm': 'none',
        '--shadow-neo': 'none',
        '--shadow-neo-md': 'none',
        '--shadow-neo-hover': 'none',
        '--shadow-neo-lg': 'none',
        '--shadow-hard': 'none',
        '--shadow-hard-accent': 'none',
        /* ── Border widths (minimal for flat look) ── */
        '--border-width-sm': '0px',
        '--border-width-md': '1px',
        '--border-width-lg': '1px',
        '--border-width-thin': '1px',
        '--border-width-base': '1px',
      },
    },
  };

  /* ================================================================
     PRESETS — baked-in Basecoat themes + Neometric default
     ================================================================ */
  const PRESETS = {
    neometric: {
      name: 'Neometric',
      swatch: 'oklch(0.70 0.19 55.15)',
      fonts: null /* uses default loaded fonts */,
      radius: '2px',
      shadow: 'neo',
      light: null /* null = clear overrides, use tokens.css defaults */,
      dark: null,
    },

    claude: {
      name: 'Luminist',
      swatch: 'oklch(0.62 0.125 52)',
      fonts: {
        sans: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        link: null,
      },
      radius: '0.5rem',
      shadow: 'soft',
      light: {
        '--background': 'oklch(0.982 0.005 95.1)',
        '--foreground': 'oklch(0.344 0.027 95.72)',
        '--card': 'oklch(0.982 0.005 95.1)',
        '--card-foreground': 'oklch(0.191 0.002 106.59)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.267 0.02 98.94)',
        '--primary': 'oklch(0.62 0.125 52)',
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
        '--ring': 'oklch(0.62 0.125 52)',
        '--chart-1': 'oklch(0.56 0.115 56)',
        '--chart-2': 'oklch(0.69 0.158 290.41)',
        '--chart-3': 'oklch(0.882 0.028 93.13)',
        '--chart-4': 'oklch(0.882 0.04 298.18)',
        '--chart-5': 'oklch(0.56 0.122 55)',
        '--sidebar': 'oklch(0.966 0.008 98.88)',
        '--sidebar-foreground': 'oklch(0.359 0.005 106.65)',
        '--sidebar-primary': 'oklch(0.62 0.125 52)',
        '--sidebar-primary-foreground': 'oklch(0.988 0 0)',
        '--sidebar-accent': 'oklch(0.925 0.014 92.99)',
        '--sidebar-accent-foreground': 'oklch(0.325 0 0)',
        '--sidebar-border': 'oklch(0.94 0 0)',
        '--sidebar-ring': 'oklch(0.773 0 0)',
        '--hero-backdrop-right': 'oklch(0.45 0.12 52)',
        '--hero-hatch-right': 'oklch(0.35 0.10 52 / 0.35)',
      },
      dark: {
        '--background': 'oklch(0.268 0.004 106.64)',
        '--foreground': 'oklch(0.807 0.014 93.01)',
        '--card': 'oklch(0.268 0.004 106.64)',
        '--card-foreground': 'oklch(0.982 0.005 95.1)',
        '--popover': 'oklch(0.308 0.004 106.6)',
        '--popover-foreground': 'oklch(0.921 0.004 106.48)',
        '--primary': 'oklch(0.67 0.145 50)',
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
        '--ring': 'oklch(0.67 0.145 50)',
        '--chart-1': 'oklch(0.56 0.14 54)',
        '--chart-2': 'oklch(0.69 0.158 290.41)',
        '--chart-3': 'oklch(0.213 0.008 95.42)',
        '--chart-4': 'oklch(0.307 0.052 289.32)',
        '--chart-5': 'oklch(0.56 0.148 53)',
        '--sidebar': 'oklch(0.236 0.002 67.71)',
        '--sidebar-foreground': 'oklch(0.807 0.014 93.01)',
        '--sidebar-primary': 'oklch(0.325 0 0)',
        '--sidebar-primary-foreground': 'oklch(0.988 0 0)',
        '--sidebar-accent': 'oklch(0.168 0.002 106.62)',
        '--sidebar-accent-foreground': 'oklch(0.807 0.014 93.01)',
        '--sidebar-border': 'oklch(0.94 0 0)',
        '--sidebar-ring': 'oklch(0.773 0 0)',
        '--hero-backdrop-right': 'oklch(0.40 0.14 50)',
        '--hero-hatch-right': 'oklch(0.28 0.12 50 / 0.35)',
      },
    },

    cyberpunk: {
      name: 'Dietro',
      swatch: 'oklch(0.66 0.27 355)',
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
        '--primary': 'oklch(0.66 0.27 355)',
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
        '--ring': 'oklch(0.66 0.27 355)',
        '--chart-1': 'oklch(0.66 0.27 355)',
        '--chart-2': 'oklch(0.54 0.28 313)',
        '--chart-3': 'oklch(0.844 0.146 209.29)',
        '--chart-4': 'oklch(0.89 0.174 171.27)',
        '--chart-5': 'oklch(0.917 0.192 101.41)',
        '--sidebar': 'oklch(0.96 0.02 286.02)',
        '--sidebar-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-primary': 'oklch(0.66 0.27 355)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.89 0.174 171.27)',
        '--sidebar-accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-border': 'oklch(0.92 0.009 225.09)',
        '--sidebar-ring': 'oklch(0.66 0.27 355)',
        '--hero-backdrop-right': 'oklch(0.42 0.24 355)',
        '--hero-hatch-right': 'oklch(0.32 0.20 355 / 0.35)',
      },
      dark: {
        '--background': 'oklch(0.165 0.035 281.83)',
        '--foreground': 'oklch(0.951 0.007 260.73)',
        '--card': 'oklch(0.254 0.061 281.14)',
        '--card-foreground': 'oklch(0.951 0.007 260.73)',
        '--popover': 'oklch(0.254 0.061 281.14)',
        '--popover-foreground': 'oklch(0.951 0.007 260.73)',
        '--primary': 'oklch(0.68 0.28 352)',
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
        '--ring': 'oklch(0.68 0.28 352)',
        '--chart-1': 'oklch(0.68 0.28 352)',
        '--chart-2': 'oklch(0.54 0.28 313)',
        '--chart-3': 'oklch(0.844 0.146 209.29)',
        '--chart-4': 'oklch(0.89 0.174 171.27)',
        '--chart-5': 'oklch(0.917 0.192 101.41)',
        '--sidebar': 'oklch(0.165 0.035 281.83)',
        '--sidebar-foreground': 'oklch(0.951 0.007 260.73)',
        '--sidebar-primary': 'oklch(0.68 0.28 352)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.89 0.174 171.27)',
        '--sidebar-accent-foreground': 'oklch(0.165 0.035 281.83)',
        '--sidebar-border': 'oklch(0.328 0.083 280.79)',
        '--sidebar-ring': 'oklch(0.68 0.28 352)',
        '--hero-backdrop-right': 'oklch(0.38 0.25 352)',
        '--hero-hatch-right': 'oklch(0.28 0.20 352 / 0.35)',
      },
    },

    twitter: {
      name: 'Stammi',
      swatch: 'oklch(0.66 0.155 258)',
      fonts: {
        sans: '"Open Sans", sans-serif',
        mono: 'Menlo, monospace',
        link: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700;800&display=swap',
      },
      radius: '1.3rem',
      shadow: 'soft',
      light: {
        '--background': 'oklch(1.0 0 0)',
        '--foreground': 'oklch(0.188 0.013 262)',
        '--card': 'oklch(0.978 0.001 210)',
        '--card-foreground': 'oklch(0.188 0.013 262)',
        '--popover': 'oklch(1.0 0 0)',
        '--popover-foreground': 'oklch(0.188 0.013 262)',
        '--primary': 'oklch(0.66 0.155 258)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.188 0.013 262)',
        '--secondary-foreground': 'oklch(1.0 0 0)',
        '--muted': 'oklch(0.922 0.001 286.37)',
        '--muted-foreground': 'oklch(0.188 0.013 262)',
        '--accent': 'oklch(0.939 0.017 264)',
        '--accent-foreground': 'oklch(0.66 0.155 258)',
        '--destructive': 'oklch(0.619 0.238 25.77)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.932 0.012 245)',
        '--input': 'oklch(0.981 0.003 242)',
        '--ring': 'oklch(0.67 0.152 256)',
        '--chart-1': 'oklch(0.66 0.155 258)',
        '--chart-2': 'oklch(0.691 0.155 160.35)',
        '--chart-3': 'oklch(0.821 0.16 82.53)',
        '--chart-4': 'oklch(0.706 0.182 151.71)',
        '--chart-5': 'oklch(0.592 0.219 10.58)',
        '--sidebar': 'oklch(0.978 0.001 210)',
        '--sidebar-foreground': 'oklch(0.188 0.013 262)',
        '--sidebar-primary': 'oklch(0.66 0.155 258)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.939 0.017 264)',
        '--sidebar-accent-foreground': 'oklch(0.66 0.155 258)',
        '--sidebar-border': 'oklch(0.927 0.01 252)',
        '--sidebar-ring': 'oklch(0.67 0.152 256)',
        '--hero-backdrop-right': 'oklch(0.42 0.15 258)',
        '--hero-hatch-right': 'oklch(0.32 0.13 258 / 0.35)',
      },
      dark: {
        '--background': 'oklch(0.0 0 0)',
        '--foreground': 'oklch(0.933 0.003 242)',
        '--card': 'oklch(0.21 0.008 288)',
        '--card-foreground': 'oklch(0.885 0 0)',
        '--popover': 'oklch(0.0 0 0)',
        '--popover-foreground': 'oklch(0.933 0.003 242)',
        '--primary': 'oklch(0.67 0.165 255)',
        '--primary-foreground': 'oklch(1.0 0 0)',
        '--secondary': 'oklch(0.962 0.004 233)',
        '--secondary-foreground': 'oklch(0.188 0.013 262)',
        '--muted': 'oklch(0.209 0 0)',
        '--muted-foreground': 'oklch(0.564 0.008 261)',
        '--accent': 'oklch(0.193 0.033 256)',
        '--accent-foreground': 'oklch(0.67 0.165 255)',
        '--destructive': 'oklch(0.619 0.238 25.77)',
        '--destructive-foreground': 'oklch(1.0 0 0)',
        '--border': 'oklch(0.267 0.005 261)',
        '--input': 'oklch(0.302 0.029 258)',
        '--ring': 'oklch(0.69 0.162 253)',
        '--chart-1': 'oklch(0.67 0.165 255)',
        '--chart-2': 'oklch(0.691 0.155 160.35)',
        '--chart-3': 'oklch(0.821 0.16 82.53)',
        '--chart-4': 'oklch(0.706 0.182 151.71)',
        '--chart-5': 'oklch(0.592 0.219 10.58)',
        '--sidebar': 'oklch(0.21 0.008 288)',
        '--sidebar-foreground': 'oklch(0.885 0 0)',
        '--sidebar-primary': 'oklch(0.69 0.162 253)',
        '--sidebar-primary-foreground': 'oklch(1.0 0 0)',
        '--sidebar-accent': 'oklch(0.193 0.033 256)',
        '--sidebar-accent-foreground': 'oklch(0.67 0.165 255)',
        '--sidebar-border': 'oklch(0.38 0.022 254)',
        '--sidebar-ring': 'oklch(0.69 0.162 253)',
        '--hero-backdrop-right': 'oklch(0.38 0.16 255)',
        '--hero-hatch-right': 'oklch(0.26 0.14 255 / 0.35)',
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
  let sheet = null;
  let trigger = null;
  let _handlers = [];

  function escHtml(str) {
    const d = document.createElement('div');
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
    trigger.className = 'theme-customizer-trigger btn';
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

    const el = document.createElement('div');
    el.id = 'theme-customizer';
    el.className = 'theme-customizer-bar';
    el.setAttribute('role', 'toolbar');
    el.setAttribute('aria-label', 'Theme Customizer');
    el.setAttribute('aria-hidden', 'true');

    let html = '<div class="tc-bar-inner">';

    /* ── Controls row: all sections in a wrapping flex row ── */
    html += '<div class="tc-controls">';

    /* ── Mode (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Mode</span>';
    html += '  <div class="tc-toggle-group">';
    html +=
      '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="system"><span class="tc-mode-icon"><i data-lucide="monitor" style="width:13px;height:13px"></i></span> System</button>';
    html +=
      '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="light"><span class="tc-mode-icon"><i data-lucide="sun" style="width:13px;height:13px"></i></span> Light</button>';
    html +=
      '    <button class="tc-toggle-btn tc-mode-btn" data-tcmode="dark"><span class="tc-mode-icon"><i data-lucide="moon" style="width:13px;height:13px"></i></span> Dark</button>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Presets (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Preset</span>';
    html += '  <div class="tc-toggle-group">';
    Object.keys(PRESETS).forEach(function (key) {
      const p = PRESETS[key];
      html += '<button class="tc-toggle-btn tc-preset-btn" data-preset="' + key + '">';
      html += '  <span class="tc-preset-swatch" style="background:' + p.swatch + '"></span>';
      html += '  ' + escHtml(p.name);
      html += '</button>';
    });
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Shadow (grouped toggle) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Shadow</span>';
    html += '  <div class="tc-toggle-group">';
    Object.keys(SHADOW_STYLES).forEach(function (key) {
      const s = SHADOW_STYLES[key];
      html +=
        '<button class="tc-toggle-btn tc-shadow-btn" data-shadow="' +
        key +
        '">' +
        escHtml(s.label) +
        '</button>';
    });
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── Shadow Depth (slider: 50–100%) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Depth</span>';
    html += '  <div class="tc-depth-row">';
    html +=
      '    <input type="range" class="tc-depth-slider" id="tc-depth" min="25" max="100" step="5" value="100">';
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

    /* ── Radius (after border) ── */
    html += '<div class="tc-section">';
    html += '  <span class="tc-section__title">Radius</span>';
    html += '  <div class="tc-radius-row">';
    html +=
      '    <input type="range" class="tc-radius-slider" id="tc-radius" min="0" max="16" step="1" value="2">';
    html += '    <span class="tc-radius-value" id="tc-radius-val">2px</span>';
    html += '  </div>';
    html += '</div>';
    html += '<div class="tc-divider"></div>';

    /* ── WCAG Preview ── */
    html += '<div class="tc-section tc-wcag-section">';
    html += '  <span class="tc-section__title">WCAG</span>';
    html += '  <div class="tc-wcag-grid" id="tc-wcag-grid">';
    html += '  </div>';
    html += '</div>';

    html += '</div>'; /* end tc-controls */

    /* ── Actions row: close + spacer + reset ── */
    html += '<div class="tc-actions">';
    html +=
      '<button class="btn btn--xs btn--outline tc-bar-close" aria-label="Close"><span class="tc-mode-icon"><i data-lucide="x" style="width:13px;height:13px"></i></span></button>';
    html += '<span class="tc-actions-spacer"></span>';
    html += '<button class="btn btn--xs btn--outline tc-reset-btn" id="tc-reset">Reset</button>';
    html += '</div>';

    html += '</div>'; /* end tc-bar-inner */

    el.innerHTML = html;
    document.body.appendChild(el);
    sheet = el;

    /* ── Bind events ── */
    on(sheet.querySelector('.tc-bar-close'), 'click', closeSheet);

    /* Mode buttons */
    sheet.querySelectorAll('.tc-mode-btn').forEach(function (btn) {
      on(btn, 'click', function () {
        const mode = btn.dataset.tcmode;
        if (window.AtariKit && window.AtariKit.theme) {
          window.AtariKit.theme.setTheme(mode);
        }
        updateModeUI();
        /* Delay WCAG update so computed styles reflect mode switch */
        setTimeout(updateWcagUI, 50);
      });
    });

    /* Preset buttons */
    sheet.querySelectorAll('.tc-preset-btn').forEach(function (btn) {
      on(btn, 'click', function () {
        applyPreset(btn.dataset.preset);
      });
    });

    /* Radius slider */
    const slider = sheet.querySelector('#tc-radius');
    on(slider, 'input', function () {
      const v = slider.value + 'px';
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
    const depthSlider = sheet.querySelector('#tc-depth');
    on(depthSlider, 'input', function () {
      const pct = parseInt(depthSlider.value);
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
    on(sheet.querySelector('#tc-reset'), 'click', function () {
      applyPreset('neometric');
    });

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
    updateWcagUI();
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
    let pref;
    try {
      pref = localStorage.getItem('theme-preference') || 'system';
    } catch (e) {
      pref = 'system';
    }
    sheet.querySelectorAll('.tc-mode-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tcmode === pref);
    });
  }

  function updatePresetUI() {
    if (!sheet) return;
    let active;
    try {
      active = localStorage.getItem(STORAGE_PRESET) || 'neometric';
    } catch (e) {
      active = 'neometric';
    }
    sheet.querySelectorAll('.tc-preset-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.preset === active);
    });
  }

  function updateRadiusUI() {
    if (!sheet) return;
    const val = getComputedToken('--radius').replace(/\s/g, '') || '2px';
    const num = parseInt(val) || 2;
    const slider = sheet.querySelector('#tc-radius');
    if (slider) slider.value = num;
    const label = sheet.querySelector('#tc-radius-val');
    if (label) label.textContent = num + 'px';
  }

  function updateShadowUI() {
    if (!sheet) return;
    let activeShadow = 'neo'; /* default */
    try {
      const stored = localStorage.getItem('neo-shadow-style');
      if (stored && SHADOW_STYLES[stored]) activeShadow = stored;
    } catch (e) {
      /* intentionally empty */
    }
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
    const layers = [];
    let depth = 0;
    let cur = '';
    for (let i = 0; i < val.length; i++) {
      const c = val[i];
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (c === ',' && depth === 0) {
        layers.push(cur.trim());
        cur = '';
      } else cur += c;
    }
    if (cur.trim()) layers.push(cur.trim());

    return layers
      .map(function (layer) {
        return layer.replace(/([-]?\d+(?:\.\d+)?)px/g, function (m, n) {
          const num = parseFloat(n);
          if (num === 0) return '0';
          let scaled = Math.round(num * multiplier);
          if (num > 0 && scaled < minPx) scaled = minPx;
          if (num < 0 && scaled > -minPx) scaled = -minPx;
          return scaled + 'px';
        });
      })
      .join(', ');
  }

  /**
   * Return scaled shadow values for a given style at a multiplier (0.25–1.0).
   * Only scales shadow tokens, passes border-width tokens through unchanged.
   */
  function getShadowValuesAtDepth(styleKey, mult) {
    const style = SHADOW_STYLES[styleKey];
    if (!style) return {};
    const result = {};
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
      const stored = parseFloat(localStorage.getItem('neo-shadow-depth'));
      if (!isNaN(stored) && stored >= 0.25 && stored <= 1) return stored;
    } catch (e) {
      /* intentionally empty */
    }
    return 1;
  }

  /** Apply shadow depth at a given multiplier (0.25–1.0) */
  function applyShadowDepth(mult) {
    mult = Math.max(0.25, Math.min(1, mult));
    let activeStyle = 'neo';
    try {
      const stored = localStorage.getItem('neo-shadow-style');
      if (stored && SHADOW_STYLES[stored]) activeStyle = stored;
    } catch (e) {
      /* intentionally empty */
    }
    const values = getShadowValuesAtDepth(activeStyle, mult);
    /* If user explicitly set a border scale, don't let depth change overwrite it */
    let userBorder = null;
    try {
      userBorder = localStorage.getItem('neo-border-scale');
    } catch (e) {
      /* intentionally empty */
    }
    const o = getOverrides();
    Object.keys(values).forEach(function (k) {
      if (userBorder && k.indexOf('--border-width') === 0) {
        return;
      } /* preserve user's border choice */
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
    });
    saveOverrides(o);
    try {
      localStorage.setItem('neo-shadow-depth', String(mult));
    } catch (e) {
      /* intentionally empty */
    }
    updateDepthUI();
  }

  function updateDepthUI() {
    if (!sheet) return;
    const mult = getActiveDepthMult();
    const pct = Math.round(mult * 100);
    const slider = sheet.querySelector('#tc-depth');
    if (slider) slider.value = pct;
    const label = sheet.querySelector('#tc-depth-val');
    if (label) label.textContent = pct + '%';
  }

  /* ── Border width scale ─────────────────────────────────── */
  const BORDER_SCALES = {
    sm: {
      '--border-width-sm': '0px',
      '--border-width-md': '1px',
      '--border-width-lg': '1px',
      '--border-width-thin': '1px',
      '--border-width-base': '1px',
    },
    md: {
      '--border-width-sm': '1px',
      '--border-width-md': '2px',
      '--border-width-lg': '2px',
      '--border-width-thin': '2px',
      '--border-width-base': '2px',
    },
    lg: {
      '--border-width-sm': '1px',
      '--border-width-md': '2px',
      '--border-width-lg': '3px',
      '--border-width-thin': '2px',
      '--border-width-base': '3px',
    },
  };

  function applyBorderWidth(key) {
    const scale = BORDER_SCALES[key];
    if (!scale) return;
    const o = getOverrides();
    Object.keys(scale).forEach(function (k) {
      document.documentElement.style.setProperty(k, scale[k]);
      o[k] = scale[k];
    });
    saveOverrides(o);
    try {
      localStorage.setItem('neo-border-scale', key);
    } catch (e) {
      /* intentionally empty */
    }
    updateBorderUI();
  }

  function updateBorderUI() {
    if (!sheet) return;
    let active = 'lg'; /* default */
    try {
      const stored = localStorage.getItem('neo-border-scale');
      if (stored && BORDER_SCALES[stored]) active = stored;
    } catch (e) {
      /* intentionally empty */
    }
    sheet.querySelectorAll('.tc-border-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.bw === active);
    });
  }

  /* ── WCAG Preview panel ─────────────────────────────────────────────
     Reads live computed token values from :root and displays contrast
     ratios for the 6 key text-on-surface pairs.  Updates on open and
     after every preset / mode change.
     ──────────────────────────────────────────────────────────────────── */
  const WCAG_PANEL_PAIRS = [
    { text: '--foreground', surface: '--background', label: 'fg / bg', target: 4.5 },
    { text: '--card-foreground', surface: '--card', label: 'card-fg / card', target: 4.5 },
    { text: '--primary-foreground', surface: '--primary', label: 'pri-fg / pri', target: 4.5 },
    { text: '--muted-foreground', surface: '--background', label: 'muted / bg', target: 4.5 },
    {
      text: '--destructive-foreground',
      surface: '--destructive',
      label: 'destr-fg / destr',
      target: 4.5,
    },
    { text: '--border', surface: '--background', label: 'border / bg', target: 3.0 },
  ];

  function updateWcagUI() {
    if (!sheet) return;
    const grid = sheet.querySelector('#tc-wcag-grid');
    if (!grid) return;

    const cs = getComputedStyle(document.documentElement);
    let rows = '';

    WCAG_PANEL_PAIRS.forEach(function (pair) {
      const textVal = cs.getPropertyValue(pair.text).trim();
      const surfVal = cs.getPropertyValue(pair.surface).trim();
      const textP = parseOklch(textVal);
      const surfP = parseOklch(surfVal);

      let ratio = '—';
      let pass = false;
      if (textP && surfP) {
        const r = contrastRatio(oklchLToLuminance(textP.l), oklchLToLuminance(surfP.l));
        ratio = r.toFixed(1) + ':1';
        pass = r >= pair.target;
      }

      rows += '<div class="tc-wcag-row">';
      rows += '  <span class="tc-wcag-label">' + pair.label + '</span>';
      rows +=
        '  <span class="tc-wcag-ratio ' +
        (pass ? 'tc-wcag-pass' : 'tc-wcag-fail') +
        '">' +
        ratio +
        '</span>';
      rows += '</div>';
    });

    grid.innerHTML = rows;
  }

  /* ================================================================
     TOKEN OVERRIDES — apply / persist / clear
     ================================================================ */
  function getOverrides() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_OVERRIDES) || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveOverrides(obj) {
    try {
      localStorage.setItem(STORAGE_OVERRIDES, JSON.stringify(obj));
    } catch (e) {
      /* intentionally empty */
    }
  }

  function setTokenOverride(token, value) {
    document.documentElement.style.setProperty(token, value);
    const o = getOverrides();
    o[token] = value;
    saveOverrides(o);
  }

  function clearAllOverrides() {
    const o = getOverrides();
    Object.keys(o).forEach(function (k) {
      document.documentElement.style.removeProperty(k);
    });
    /* also clear font overrides */
    document.documentElement.style.removeProperty('--font-sans');
    document.documentElement.style.removeProperty('--font-stack-sans');
    document.documentElement.style.removeProperty('--font-mono');
    document.documentElement.style.removeProperty('--font-stack-mono');
    saveOverrides({});
    try {
      localStorage.removeItem(STORAGE_FONTS);
    } catch (e) {
      /* intentionally empty */
    }
    try {
      localStorage.removeItem('neo-shadow-style');
    } catch (e) {
      /* intentionally empty */
    }
    try {
      localStorage.removeItem('neo-shadow-depth');
    } catch (e) {
      /* intentionally empty */
    }
    try {
      localStorage.removeItem('neo-border-scale');
    } catch (e) {
      /* intentionally empty */
    }
    /* remove any injected preset font link */
    const fl = document.getElementById('tc-preset-fonts');
    if (fl) fl.remove();
  }

  /** Apply stored overrides on load (called early, before paint) */
  function applyStoredOverrides() {
    const o = getOverrides();
    Object.keys(o).forEach(function (k) {
      document.documentElement.style.setProperty(k, o[k]);
    });
    /* restore font link if needed */
    try {
      const fonts = JSON.parse(localStorage.getItem(STORAGE_FONTS) || 'null');
      if (fonts && fonts.link) injectFontLink(fonts.link);
      if (fonts && fonts.sans) {
        document.documentElement.style.setProperty('--font-sans', fonts.sans);
        document.documentElement.style.setProperty('--font-stack-sans', fonts.sans);
      }
      if (fonts && fonts.mono) {
        document.documentElement.style.setProperty('--font-mono', fonts.mono);
        document.documentElement.style.setProperty('--font-stack-mono', fonts.mono);
      }
    } catch (e) {
      /* intentionally empty */
    }
  }

  /* ================================================================
     SHADOW STYLE — apply a shadow preset
     ================================================================ */
  function applyShadowStyle(key) {
    const style = SHADOW_STYLES[key];
    if (!style) return;
    const mult = getActiveDepthMult();
    const values = getShadowValuesAtDepth(key, mult);
    /* If user explicitly set a border scale, don't let shadow overwrite it */
    let userBorder = null;
    try {
      userBorder = localStorage.getItem('neo-border-scale');
    } catch (e) {
      /* intentionally empty */
    }
    const o = getOverrides();
    Object.keys(values).forEach(function (k) {
      if (userBorder && k.indexOf('--border-width') === 0) {
        return;
      } /* preserve user's border choice */
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
    });
    saveOverrides(o);
    try {
      localStorage.setItem('neo-shadow-style', key);
    } catch (e) {
      /* intentionally empty */
    }
    updateShadowUI();
  }

  /* ================================================================
     PRESETS — apply a full theme
     ================================================================ */
  function applyPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;

    /* 1. Clear existing overrides */
    clearAllOverrides();

    /* 2. If Neometric (default), we're done — tokens.css values apply */
    if (!preset.light && !preset.dark) {
      try {
        localStorage.setItem(STORAGE_PRESET, key);
      } catch (e) {
        /* intentionally empty */
      }
      updatePresetUI();
      updateRadiusUI();
      updateShadowUI();
      updateDepthUI();
      updateBorderUI();
      updateWcagUI();
      return;
    }

    /* 3. Determine current mode */
    const isDark = document.documentElement.classList.contains('dark');
    const values = isDark ? preset.dark : preset.light;

    /* 4. Apply all token values + propagate to canonical atari-kit tokens */
    const overrides = {};
    if (values) {
      Object.keys(values).forEach(function (k) {
        document.documentElement.style.setProperty(k, values[k]);
        overrides[k] = values[k];
        /* Also set canonical token(s) so components.css picks them up */
        const canonical = SHADCN_TO_CANONICAL[k];
        if (canonical) {
          canonical.forEach(function (ck) {
            document.documentElement.style.setProperty(ck, values[k]);
            overrides[ck] = values[k];
          });
        }
      });
    }

    /* 4b. Compute and apply derivative atari-kit tokens.
           Merge font info into values so L4 font role mapping can see it. */
    if (values) {
      const derivInput = {};
      Object.keys(values).forEach(function (k) {
        derivInput[k] = values[k];
      });
      if (preset.fonts && preset.fonts.sans) derivInput['--font-sans'] = preset.fonts.sans;
      if (preset.fonts && preset.fonts.serif) derivInput['--font-serif'] = preset.fonts.serif;
      const derivatives = computeDerivativeTokens(derivInput);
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
      const depthMult = getActiveDepthMult();
      const sv = getShadowValuesAtDepth(preset.shadow, depthMult);
      Object.keys(sv).forEach(function (k) {
        document.documentElement.style.setProperty(k, sv[k]);
        overrides[k] = sv[k];
      });
      try {
        localStorage.setItem('neo-shadow-style', preset.shadow);
      } catch (e) {
        /* intentionally empty */
      }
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
      try {
        localStorage.setItem(STORAGE_FONTS, JSON.stringify(preset.fonts));
      } catch (e) {
        /* intentionally empty */
      }
    }

    /* 8. Persist */
    saveOverrides(overrides);
    try {
      localStorage.setItem(STORAGE_PRESET, key);
    } catch (e) {
      /* intentionally empty */
    }

    /* 9. Sync UI */
    updatePresetUI();
    updateRadiusUI();
    updateShadowUI();
    updateDepthUI();
    updateBorderUI();
    updateWcagUI();
  }

  function injectFontLink(href) {
    const existing = document.getElementById('tc-preset-fonts');
    if (existing) existing.remove();
    const link = document.createElement('link');
    link.id = 'tc-preset-fonts';
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  /* ================================================================
     LISTEN for theme-change to swap color tokens for new mode
     ================================================================ */
  function onThemeChange() {
    let presetKey;
    try {
      presetKey = localStorage.getItem(STORAGE_PRESET);
    } catch (e) {
      /* intentionally empty */
    }
    if (!presetKey || !PRESETS[presetKey]) return;
    const preset = PRESETS[presetKey];
    if (!preset.light && !preset.dark) return; /* Neometric uses CSS defaults */

    const isDark = document.documentElement.classList.contains('dark');
    const values = isDark ? preset.dark : preset.light;
    if (!values) return;

    /* Only swap color tokens — leave shadow, depth, border, radius alone */
    const o = getOverrides();
    Object.keys(values).forEach(function (k) {
      document.documentElement.style.setProperty(k, values[k]);
      o[k] = values[k];
      const canonical = SHADCN_TO_CANONICAL[k];
      if (canonical) {
        canonical.forEach(function (ck) {
          document.documentElement.style.setProperty(ck, values[k]);
          o[ck] = values[k];
        });
      }
    });
    /* Recompute derivative tokens for new colors */
    const derivatives = computeDerivativeTokens(values);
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
    _handlers.forEach(function (h) {
      h.el.removeEventListener(h.evt, h.fn);
    });
    _handlers = [];
    document.removeEventListener('site-theme-change', onThemeChange);
    if (sheet) {
      sheet.remove();
      sheet = null;
    }
    if (trigger) {
      trigger.remove();
      trigger = null;
    }
  }

  /* Run on DOMContentLoaded */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* SPA lifecycle */
  document.addEventListener('atarikit:page-loaded', init);
  document.addEventListener('atarikit:before-page-unload', function cleanupHandler() {
    cleanup();
    document.removeEventListener('atarikit:before-page-unload', cleanupHandler);
  });

  /* Public API */
  window.AtariKit = window.AtariKit || {};
  window.AtariKit.themeCustomizer = {
    open: openSheet,
    close: closeSheet,
    applyPreset: applyPreset,
    reset: function () {
      applyPreset('neometric');
    },
  };
})();
