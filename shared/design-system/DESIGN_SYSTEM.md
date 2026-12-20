# Slate Workspace Pro — Design System (Phase UI-04)

This document is the shared visual and interaction specification for **Slate Workspace Pro**. It defines the editable dark graphite and restrained orange design system implemented in:

- **Tokens & reusable component standards**: `/apps/career-engine/public/apps/career-engine/workspace-pro-tokens.css`
- **Global administration shell stylesheet**: `/apps/career-engine/public/apps/career-engine/workspace-pro-shell.css`
- **Brand mark icon**: `/apps/career-engine/public/apps/career-engine/slate-workspace-pro-icon.svg`
- **Navigation & shell registry**: `/shared/contracts/application-tabs.json` (schema `1.4`)

All values below match the live CSS custom properties verbatim. The design system is loaded only by the administration shell and is **never injected broadly across embedded iframe boundaries**.

---

## 1. Design Direction

- **Surface discipline**: Flat dark graphite neutral layers with crisp 1px borders (`#35383c`) rather than drop shadows, excessive gradients, glowing borders, or decorative HUD effects.
- **60–30–10 visual balance**: Dark neutral canvas and surfaces dominate (~90%), while restrained orange (`#e58a45`) is reserved strictly for brand mark, active indicators, primary CTAs, checked toggles, and keyboard focus rings.
- **Semantic restraint**: Green, amber, and red appear only for meaningful operational status—always paired with readable text labels.
- **Dark-on-accent contrast**: Primary orange buttons, checked switches/checkboxes, and the topbar logo mark use dark ink (`#101113`), never white text, to guarantee WCAG AAA contrast (`7.24:1`+).

---

## 2. Color Palette & Contrast Ratios

### Core Neutral Surfaces

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--swp-bg` | `#101113` | Base application background, recessed inputs |
| `--swp-surface-app` | `#17191c` | Topbar, navigation rows, card and table surfaces, footer |
| `--swp-surface-panel` | `#222427` | Left/right side panels, secondary buttons, dialog bodies, table headers |
| `--swp-surface-elevated` | `#292c30` | Hover states, active row highlights, elevated controls |
| `--swp-surface-overlay` | `#2e3136` | Tooltips and floating popovers |
| `--swp-backdrop` | `rgba(16, 17, 19, 0.72)` | Modal/dialog backdrop scrim |

### Borders

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--swp-border-subtle` | `#2b2e32` | Interior table row dividers |
| `--swp-border` | `#35383c` | Default structural borders across chrome, panels, cards, inputs |
| `--swp-border-strong` | `#4b4f55` | Hover borders, checkboxes, switches, tooltip edges |
| `--swp-border-focus` | `#e58a45` | Focus border accent |

### Typography & Accent

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--swp-text` | `#e5e7eb` | Primary text |
| `--swp-text-secondary` | `#9ca3af` | Secondary labels, inactive nav items, descriptions |
| `--swp-text-muted` | `#848b96` | Placeholders and tertiary metadata |
| `--swp-text-on-accent` | `#101113` | High-contrast ink placed on `--swp-accent` fills |
| `--swp-accent` | `#e58a45` | Primary brand mark, active tab indicator, primary buttons, focus ring |
| `--swp-accent-hover` | `#ee9a59` | Hover state for primary accent buttons |
| `--swp-accent-active` | `#d97932` | Pressed state for primary accent buttons |
| `--swp-accent-soft` | `rgba(229, 138, 69, 0.14)` | Subtle wash for active selections and focus halos |
| `--swp-accent-border` | `rgba(229, 138, 69, 0.45)` | Accent border tint |

### Semantic Operational Status (Always Pair With Text)

| Status | Base Token | Soft Surface Token | Border Token | Label Text Color |
| --- | --- | --- | --- | --- |
| Success | `--swp-status-success` (`#22c55e`) | `--swp-status-success-soft` (`rgba(34, 197, 94, 0.14)`) | `--swp-status-success-border` (`rgba(34, 197, 94, 0.42)`) | `#86efac` |
| Warning | `--swp-status-warning` (`#f59e0b`) | `--swp-status-warning-soft` (`rgba(245, 158, 11, 0.14)`) | `--swp-status-warning-border` (`rgba(245, 158, 11, 0.42)`) | `#fcd34d` |
| Danger | `--swp-status-danger` (`#ef4444`) | `--swp-status-danger-soft` (`rgba(239, 68, 68, 0.14)`) | `--swp-status-danger-border` (`rgba(239, 68, 68, 0.42)`) | `#fca5a5` |

### Verified WCAG Contrast Ratios

| Pair | Foreground | Background | Ratio | Compliance |
| --- | --- | --- | --- | --- |
| Primary text / base | `#e5e7eb` | `#101113` | `15.26:1` | AAA |
| Primary text / app surface | `#e5e7eb` | `#17191c` | `14.23:1` | AAA |
| Primary text / panel surface | `#e5e7eb` | `#222427` | `12.57:1` | AAA |
| Primary text / elevated surface | `#e5e7eb` | `#292c30` | `11.33:1` | AAA |
| Secondary text / base | `#9ca3af` | `#101113` | `7.44:1` | AAA |
| Secondary text / app surface | `#9ca3af` | `#17191c` | `6.94:1` | AA (AAA large) |
| Secondary text / panel surface | `#9ca3af` | `#222427` | `6.13:1` | AA |
| Secondary text / elevated surface | `#9ca3af` | `#292c30` | `5.52:1` | AA |
| Muted text / base | `#848b96` | `#101113` | `5.50:1` | AA |
| Muted text / app surface | `#848b96` | `#17191c` | `5.13:1` | AA |
| Muted text / panel surface | `#848b96` | `#222427` | `4.53:1` | AA |
| Dark ink / primary accent | `#101113` | `#e58a45` | `7.24:1` | AAA |
| Dark ink / accent hover | `#101113` | `#ee9a59` | `8.46:1` | AAA |
| Accent / base | `#e58a45` | `#101113` | `7.24:1` | AAA |
| Accent / app surface | `#e58a45` | `#17191c` | `6.75:1` | AA |
| Accent / panel surface | `#e58a45` | `#222427` | `5.97:1` | AA |
| Success label / app surface | `#86efac` | `#17191c` | `12.54:1` | AAA |
| Warning label / app surface | `#fcd34d` | `#17191c` | `12.22:1` | AAA |
| Danger label / app surface | `#fca5a5` | `#17191c` | `9.28:1` | AAA |
| Danger label / panel surface | `#fca5a5` | `#222427` | `8.20:1` | AAA |

### Legacy Shell Variable Bridge

`workspace-pro-tokens.css` maps the compiled shell's legacy `--ce-*` variables (`--ce-bg`, `--ce-surface-1..3`, `--ce-ink*`, `--ce-border*`, `--ce-accent*`, `--ce-emerald`, `--ce-amber`, `--ce-rose`, `--font-sans`, `--font-mono`) directly to `--swp-*` tokens so native views inherit the unified palette without editing minified runtime bundles.

---

## 3. Typography

- **UI sans-serif (`--swp-font-sans`)**: `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Monospace (`--swp-font-mono`)**: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` — used for numeric table columns, footer metadata, versions, and status labels with `font-variant-numeric: tabular-nums`.

| Scale Token | Size | Weights Available | Leading Tokens |
| --- | --- | --- | --- |
| `--swp-text-xs` | `11px` | `--swp-weight-regular` (400) | `--swp-leading-tight` (`1.25`) |
| `--swp-text-sm` | `12px` | `--swp-weight-medium` (500) | `--swp-leading-normal` (`1.45`) |
| `--swp-text-base` | `13px` | `--swp-weight-semibold` (600) | `--swp-leading-relaxed` (`1.6`) |
| `--swp-text-md` | `14px` | `--swp-weight-bold` (700) | |
| `--swp-text-lg` | `16px` | | |
| `--swp-text-xl` | `20px` | | |

---

## 4. Spacing, Radii, Elevation & Layout Dimensions

### 4px Spacing Scale

| Token | Value | Token | Value |
| --- | --- | --- | --- |
| `--swp-space-0` | `0` | `--swp-space-4` | `16px` |
| `--swp-space-1` | `4px` | `--swp-space-5` | `20px` |
| `--swp-space-2` | `8px` | `--swp-space-6` | `24px` |
| `--swp-space-3` | `12px` | `--swp-space-8` | `32px` |

### Corner Radii

| Token | Value | Usage |
| --- | --- | --- |
| `--swp-radius-sm` | `4px` | Buttons, checkboxes, status indicators, tooltips |
| `--swp-radius-md` | `6px` | Inputs, selectors, cards, tables, panels, toolbars |
| `--swp-radius-lg` | `8px` | Dialogs and primary containers |
| `--swp-radius-full` | `9999px` | Switch tracks and thumbs only (no pill buttons/tags) |

### Elevation & Focus

- `--swp-shadow-none`: `none` (default for cards, panels, toolbars, shell chrome)
- `--swp-shadow-popover`: `0 8px 24px rgba(0, 0, 0, 0.42), 0 1px 0 rgba(255, 255, 255, 0.03) inset` (tooltips, dropdown menus)
- `--swp-shadow-dialog`: `0 16px 40px rgba(0, 0, 0, 0.56)` (dialogs)
- `--swp-focus-outline`: `2px solid var(--swp-accent)`
- `--swp-focus-ring`: `0 0 0 2px var(--swp-bg), 0 0 0 4px var(--swp-accent)`

### Control Heights & Shell Chrome Dimensions

| Token | Value | Usage |
| --- | --- | --- |
| `--swp-control-sm` | `28px` | Compact buttons |
| `--swp-control-md` | `32px` | Default buttons, inputs, selects, shell topbar actions, internal tabs |
| `--swp-control-lg` | `36px` | Large buttons, panel headers |
| `--swp-topbar-height` | `48px` | Global topbar |
| `--swp-nav-row-height` | `32px` | Department and application navigation rows |
| `--swp-footer-height` | `34px` | Global status footer |
| `--swp-panel-left-width` | `288px` | Left context panel (expanded) |
| `--swp-panel-right-width` | `300px` | Right operations panel (expanded) |

### Motion

- `--swp-ease`: `cubic-bezier(0.16, 1, 0.3, 1)`
- `--swp-duration-fast`: `140ms`
- `--swp-duration-normal`: `180ms`
- All transitions are disabled under `@media (prefers-reduced-motion: reduce)`.

---

## 5. Component Standards (`.swp-*`)

Defined as opt-in classes inside `workspace-pro-tokens.css` for future application-specific redesigns:

| Component | Classes | Key Spec |
| --- | --- | --- |
| Primary / Secondary / Ghost / Danger Buttons | `.swp-btn`, `.swp-btn-sm`, `.swp-btn-lg`, `.swp-btn-primary`, `.swp-btn-secondary`, `.swp-btn-ghost`, `.swp-btn-danger` | `28/32/36px` heights, `4px` radius, `#101113` ink on primary `#e58a45` |
| Text Inputs, Selectors & Textareas | `.swp-input`, `.swp-select`, `.swp-textarea` | `#101113` recessed surface, `32px` height (single-line), `#e58a45` focus border + soft ring |
| Search Bars | `.swp-search`, `.swp-search-icon` + `.swp-input` | Leading 14px icon, `32px` left padding |
| Checkboxes & Switches | `.swp-checkbox`, `.swp-switch` | `16px` checkbox, `34×20px` switch, `#e58a45` checked state with `#101113` mark/thumb |
| Data Tables | `.swp-table-wrap`, `.swp-table`, `.swp-num` | Sticky `#222427` uppercase `11px` headers, `40px` rows, hairline `#2b2e32` dividers, right-aligned tabular mono numerals |
| Dashboard Cards | `.swp-card`, `.swp-card-header`, `.swp-card-title`, `.swp-card-body` | Flat `#17191c`, 1px `#35383c` border, `16px` padding (avoid nested card boxes) |
| Collapsible Panels & Inspectors | `.swp-panel`, `.swp-inspector`, `.swp-panel-header`, `.swp-panel-body` | `#222427` body, `#17191c` header, 1px `#35383c` border |
| Internal Application Tabs | `.swp-tabs`, `.swp-tab` | Horizontal scroll container, `32px` height, `2px` `#e58a45` bottom border on active tab |
| Semantic Status Indicators | `.swp-status`, `.swp-status-success`, `.swp-status-warning`, `.swp-status-danger` | `22px` height, `4px` radius, monospace `11px`, always text-labeled |
| Dialogs | `.swp-dialog-backdrop`, `.swp-dialog`, `.swp-dialog-header`, `.swp-dialog-body`, `.swp-dialog-footer` | `max-width: 520px`, `8px` radius, `--swp-shadow-dialog` |
| Toolbars | `.swp-toolbar` | `min-height: 44px`, wrapping flex row, `#17191c` surface |
| Tooltips | `.swp-tooltip` | `#2e3136` overlay, `#4b4f55` border, `11px` text, `--swp-shadow-popover` |
| Loading / Empty / Unavailable States | `.swp-skeleton`, `.swp-empty`, `.swp-unavailable` | Restrained flat surface, clear explanatory copy, no decorative shimmer bloat |

---

## 6. Global Shell & Navigation Standards

- **Two-level sticky navigation** directly beneath the `48px` topbar:
  1. **Department bar** (`9` business departments, exact order: `COMMAND CENTER`, `PRODUCTIVITY & KNOWLEDGE`, `BUSINESS DEVELOPMENT`, `PROJECT MANAGEMENT`, `PERSONNEL & PROFESSIONAL DEVELOPMENT`, `COMMERCE & COMMUNICATIONS`, `RESOURCES & DATA`, `LEGAL & GOVERNANCE`, `SYSTEMS & SECURITY`).
  2. **Application tab bar** (`34` active tabs across the 9 departments; preserves `"Settings → APIs"` label and Notion link inside the `Slate Notes` header).
- **Active vs. inactive states**: Active department and application tabs use `#e5e7eb` text with a `2px` `#e58a45` bottom indicator (plus subtle accent wash where helpful); inactive tabs use `#9ca3af`.
- **State persistence**: Last active application per department is saved under `localStorage['workspace_pro_nav_state_v1']`; left/right panel visibility per application is saved under `localStorage['workspace_pro_layout_state_v1']`.
- **Context-sensitive side panels**: Independent `Left Panel` and `Right Panel` toggles sit alongside `Session Log` and `Settings` in the topbar (`32px` uniform height). The 11 career-context applications default to `{ left: true, right: true }`; the 23 general applications default to `{ left: false, right: false }`.
- **Truthful status footer**: Displays active department, active application, local-only status, shell version (`0.1.0`), and live `/api/health` result (showing `"Backend connections disabled"` when blocked by `/frames/local-only.js`).
- **Keyboard access**: Both navigation rows implement `role="tablist"` roving focus with Arrow, Home, and End keys.

---

## 7. Embedded Application Theme Integration Matrix

All 14 embedded frames under `/apps/career-engine/public/frames/` run in independent browsing contexts. Broad global CSS injection into iframes is intentionally **prohibited** because it can break minified utility classes, specificity layers, inline layouts, or canvas/editor components inside independent apps.

Instead, future per-application redesigns should adopt `workspace-pro-tokens.css` selectively according to how each frame is packaged:

| Frame Directory | Entry Point | Stylesheet / Packaging | CSS Vars Present | Recommended Integration Strategy |
| --- | --- | --- | --- | --- |
| `arduplan` | `arduplan.html` | Inline `<style>` (editable HTML, no external CSS bundle) | Yes | **Direct token adoption** — link `workspace-pro-tokens.css` and map inline CSS variables to `--swp-*`. |
| `shopify-control` | `index.html` | Inline `<style>` (editable HTML, no external CSS bundle) | Yes | **Direct token adoption** — link `workspace-pro-tokens.css` and map inline CSS variables to `--swp-*`. |
| `slate-asset-project-library` | `index.html` | Editable `./styles/vault.css` | Yes | **Direct token adoption** — import/link `workspace-pro-tokens.css` and re-map `vault.css` tokens to `--swp-*`. |
| `slate-regimen` | `index.html` | Pre-built `./assets/index-D9wrj6a3.css` + inline `<style>` | Yes | **Controlled theme adapter or source rebuild** — map frame CSS custom properties to `--swp-*` in an adapter or rebuild from source. |
| `slate-calendar` | `index.html` | Pre-built `./assets/index-H3DrEdub.css` | Yes | **Controlled theme adapter or source rebuild** — remap bundled CSS variables rather than injecting global selectors. |
| `slate-notes` | `reader.html` | Pre-built `./assets/reader-vx8LvB5O.css` | Yes | **Controlled theme adapter or source rebuild** — preserve reader typography and Notion header link while remapping tokens. |
| `slate-workspace` | `index.html` | Pre-built `./assets/index-D1dlApyc.css` | Yes | **Controlled theme adapter or source rebuild**. |
| `smart-sheets` | `index.html` | Pre-built `./assets/index-DDiaD0MR.css` | Yes | **Controlled theme adapter or source rebuild** — protect spreadsheet grid sizing and scrollbars. |
| `human-core` | `index.html` | Pre-built `./assets/index-BivLzpYs.css` | Yes | **Controlled theme adapter or source rebuild**. |
| `persona-messaging` | `index.html` | Pre-built `./assets/index-Cz0EE40r.css` | Yes | **Controlled theme adapter or source rebuild**. |
| `universal-preview` | `index.html` | Pre-built `./assets/index-DTZc-Mv0.css` | Yes | **Controlled theme adapter or source rebuild** — avoid altering document/media preview canvas backgrounds. |
| `lexstratum` | `index.html` | Pre-built `./assets/index-DzviP_G7.css` | Yes | **Controlled theme adapter or source rebuild**. |
| `slate-os` | `index.html` | Pre-built `./assets/index-BH70FiFr.css` | Yes | **Controlled theme adapter or source rebuild**. |
| `vpn-client-dashboard` | `index.html` | Pre-built `./assets/index-BVgF4Yls.css` | Yes | **Controlled theme adapter or source rebuild**. |

**Summary**: **3 editable frames** support direct token adoption (`arduplan`, `shopify-control`, `slate-asset-project-library`); **11 pre-built bundled frames** require a scoped CSS-variable adapter or source rebuild. No embedded frame internals are modified in Phase UI-04.

---

## 8. Accessibility & Quality Checklist

- Every text/background pair in the global shell meets WCAG AA (`>= 4.5:1`); primary text and accent button ink meet AAA (`>= 7.2:1`).
- Every interactive control provides a high-contrast `:focus-visible` indicator (`2px solid #e58a45`).
- Semantic status colors (green/amber/red) are never used as the sole indicator of meaning—always accompany with explicit status text.
- Transitions honor `@media (prefers-reduced-motion: reduce)`.
- Navigation strips and panels preserve horizontal overflow handling and prevent clipping at `1440×900`, `1280×800`, and `390×844`.
- Shell controls avoid decorative pills, gratuitous icons, fake metrics, or broad cross-frame style leaks.
