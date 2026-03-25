# AtariKit Component Documentation

Core neo-brutalist primitives used across the design system. All components use design tokens from `tokens.css` and are wrapped in `@layer components`.

---

## Component: neo-card

### Description

Container for grouped content. 3px solid border, offset shadow, and lift-on-hover. Used for dashboard tiles, job listings, agent cards, governance panels, and any boxed content region.

### Variants

| Variant | Class | Use When |
|---------|-------|----------|
| Default | `.neo-card` | Standard content grouping |
| Highlight | `.neo-card--highlight` | Left-edge color strip to call attention (e.g., active item, status indicator) |

### Highlight Colors

Apply alongside `.neo-card--highlight` to change the accent strip:

`.neo-card--highlight-green`, `.neo-card--highlight-red`, `.neo-card--highlight-blue`, `.neo-card--highlight-orange`, `.neo-card--highlight-amber`, `.neo-card--highlight-purple`

Or set `--highlight-color` directly on the element.

### Tokens Used

| Token | Role |
|-------|------|
| `--border-width-base` (3px) | Border thickness |
| `--border` | Border color |
| `--radius-neo` | Corner radius |
| `--shadow-neo` | Resting shadow |
| `--shadow-neo-hover` | Hover shadow |
| `--surface-card` | Background fill |
| `--accent-*` | Highlight strip colors |

### States

| State | Visual | Behavior |
|-------|--------|----------|
| Default | 3px border, 4px offset shadow | Static |
| Hover | Lifts 2px up-left, shadow expands to 6px | `transform: translate(-2px, -2px)` |

### Accessibility

Cards are purely visual containers. Interactive cards should be wrapped in an `<a>` or `<button>` with proper `aria-label`. Focus ring inherits from the interactive element, not the card itself.

### Do's and Don'ts

| Do | Don't |
|----|-------|
| Use for any bounded content region | Nest neo-cards inside neo-cards |
| Apply highlight variants for status | Use background-color to override — use `--surface-card` token |
| Keep card content padded with `p-4` or `p-6` | Put shadows on child chips (they're suppressed inside cards) |

---

## Component: btn

### Description

Primary interactive button. Neo-brutalist offset shadow, bold type, lift-on-press. Used for form submissions, CTAs, navigation actions.

### Variants

| Variant | Class | Use When |
|---------|-------|----------|
| Default (outline) | `.btn` | Secondary actions, navigation |
| Primary | `.btn--primary` | Primary CTA, form submit |
| Outline | `.btn--outline` | Explicit outline-only (same as default) |

### Sizes

| Size | Class | Padding | Font |
|------|-------|---------|------|
| Base | `.btn` | 12px 24px | `--fs-btn` (14px) |
| Small | `.btn--sm` | 8px 16px | `--fs-btn` (14px) |
| Extra-small | `.btn--xs` | 8px 12px | `--fs-xs` (12px) |

### Tokens Used

| Token | Role |
|-------|------|
| `--border-width-base` (3px) | Border thickness |
| `--border` | Border + default text color |
| `--radius-neo` | Corner radius |
| `--shadow-neo` | Resting shadow |
| `--shadow-neo-hover` | Primary variant resting shadow |
| `--shadow-hard-accent` | Primary variant hover shadow |
| `--accent-primary` | Primary background, hover text/shadow |
| `--accent-primary-fg` | Primary text color |
| `--fs-btn`, `--fs-xs` | Font sizes |
| `--font-body` | Font family |

### States

| State | Visual | Behavior |
|-------|--------|----------|
| Default | 3px border, 4px offset shadow | Cursor: pointer |
| Hover (primary) | Background flips to `--ink`, text to `--accent-primary`, shadow turns accent-colored | Smooth 150ms transition |
| Active | Shadow collapses, button drops 2px | `transform: translate(2px, 2px)` |
| Disabled | 50% opacity, no shadow | `pointer-events: none` |
| Focus-visible | 3px outline at 2px offset | Browser default focus ring |

### Accessibility

- **Role**: Implicit `button` (or `a` with role)
- **Keyboard**: Tab to focus, Enter/Space to activate
- **Disabled**: Use `disabled` attribute or `aria-disabled="true"` — both are handled

### Do's and Don'ts

| Do | Don't |
|----|-------|
| Use `--primary` for the primary page action | Put more than one `--primary` button in a single view |
| Include icon + label for clarity | Use color alone to convey meaning |
| Use `--xs` for tight spaces like table rows | Override border with Tailwind — use token overrides |

---

## Component: neo-chip

### Description

Compact label for tags, statuses, filters, badges, and metadata. Supports four sizes, three intents, seven semantic colors, and auto-WCAG text contrast.

### Sizes

| Size | Class | Height | Padding | Font |
|------|-------|--------|---------|------|
| XS | `.neo-chip-xs` | 16px | 1px 6px | `--fs-micro` (8px) |
| SM | `.neo-chip-sm` | 20px | 2px 8px | `--fs-caption` (9px) |
| MD | `.neo-chip--md` (default) | 24px | 4px 10px | `--fs-label` (10px) |
| LG | `.neo-chip-lg` | 28px | 6px 12px | `--fs-chip` (11px) |

### Intents

| Intent | Class | Visual |
|--------|-------|--------|
| Outline (default) | `.neo-chip` | 2px border, transparent bg |
| Tinted | `.neo-chip--tinted` | Colored border + 10% tinted background |
| Solid | `.neo-chip--solid` | Filled background, border matches bg |

### Semantic Colors

Apply to any intent: `.neo-chip--red`, `.neo-chip--orange`, `.neo-chip--amber`, `.neo-chip--green`, `.neo-chip--blue`, `.neo-chip--yellow`, `.neo-chip--purple`

These set `--chip-color` and `--chip-bg` automatically. WCAG text contrast is auto-managed:

- **Solid chips**: `--chip-fg` is set per-color per-mode. Dark text (`--chip-fg-on-light`) on warm/bright backgrounds, light text (`--chip-fg-on-dark`) on cool/deep backgrounds.
- **Tinted chips (light mode)**: Text is darkened via `color-mix()` for 4.5:1 contrast on light fills.
- **Tinted chips (dark mode)**: Cool colors are brightened via `color-mix()` for contrast on dark fills.

### Special Variants

| Variant | Classes | Purpose |
|---------|---------|---------|
| Status badges | `.neo-chip-status` + `.neo-chip-status-{open,pending,error,...}` | Solid fill status indicators |
| Trust tiers | `.neo-chip-trust-{gold,certified,sandbox}` | Agent trust level badges |
| Priority | `.neo-chip-priority-{hot,trending,new,urgent}` | Job/task priority flags |

### Tokens Used

| Token | Role |
|-------|------|
| `--border-width-thin` (2px) | Border thickness |
| `--radius-neo` | Corner radius |
| `--shadow-neo-sm` | Small offset shadow (suppressed inside cards) |
| `--chip-fg-on-light` | Dark text for warm chip fills |
| `--chip-fg-on-dark` | Light text for cool chip fills |
| `--accent-*` | Semantic chip colors |
| `--fill-*` | Tinted chip backgrounds |
| `--trust-*-bg/fg/border` | Trust tier colors |
| `--font-body` | Default font (add `.font-mono` for codes) |
| `--fs-micro` through `--fs-chip` | Size-specific font sizes |

### Icons

Place a Lucide icon (`.lucide`) inside the chip. Icons auto-size per chip size (8px for xs up to 14px for lg). Gap is handled by the chip's `gap` property.

### Accessibility

Chips are presentational labels by default. If a chip is interactive (filter toggle, removable tag), wrap in or add `<button>` with `aria-label`. Removable chips should have an `aria-label="Remove this filter"` on the close button.

### Do's and Don'ts

| Do | Don't |
|----|-------|
| Use semantic color classes for meaning | Set `--chip-color` to a raw oklch value — use tokens |
| Use `.font-mono` for version numbers, codes | Override `--chip-fg` manually — the WCAG system handles it |
| Let shadow suppression work inside cards | Add `box-shadow` overrides on chips inside cards |
| Use `neo-chip--md` as default | Mix intent classes (`.neo-chip--tinted.neo-chip--solid`) |
