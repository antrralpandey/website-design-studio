# Responsive layout and inclusive interaction

## Design for available space

Use the viewport meta tag with width=device-width and initial-scale=1. Permit zoom. Make the layout readable before scripts run. Choose breakpoints when real text, controls or media collide. Use component container queries inside reusable panels. Treat these dimensions as test cases, never as device detection rules.

| Test viewport in CSS pixels | Likely constraint | Adaptation to verify |
| --- | --- | --- |
| 320 × 568 | Narrow reflow or high browser zoom | One task column, wrapping words and actions, simple header, no page-level side scroll. |
| 390 × 844 and 430 × 932 | One-handed browsing and gesture areas | Touch controls, portrait crops, safe-area padding, filter sheet, unobstructed form submit. |
| 844 × 390 | Short landscape and a keyboard | Disable tall pinned scenes. Keep navigation and dialog controls reachable by scrolling. |
| 768 × 1024 | Tablet portrait, touch and keyboard | Two useful columns where possible. Use a compact header, a detail sheet and explicit actions. |
| 1024 × 768 | Tablet landscape or small laptop | Keep touch support. Use an optional rail or master-detail split with enough reading width. |
| 1280 × 720 and 1366 × 768 | Laptop height, zoom and browser chrome | Check what appears above the fold. Limit hero height, protect focused controls and avoid double sticky bars. |
| 1440 × 900 and 1920 × 1080 | Desktop pointer and larger canvas | Widen the evidence or media, cap reading measure and align related actions. Check default and high-density imagery. |
| 2560 × 1440 | Extra-wide monitor | Keep a deliberate maximum line width and balanced negative space. Avoid stretching photos past useful resolution. |

### A starting CSS pattern

```css
*, *::before, *::after { box-sizing: border-box; }
:root { --gutter: clamp(1rem, 4vw, 4.75rem); }
body { margin: 0; line-height: 1.55; }
.shell { width: min(90rem, 100% - 2 * var(--gutter)); margin-inline: auto; }
.tiles { display:grid; gap:clamp(.8rem, 2vw, 2rem);
  grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr)); }
.tiles > * { min-inline-size:0; }
.media { aspect-ratio:4 / 3; }
.media img { inline-size:100%; block-size:100%; object-fit:cover; }
h1 { font-size:clamp(2.3rem,1.25rem + 5vw,6.7rem); text-wrap:balance; }
p, h1, a { overflow-wrap:anywhere; }
.action { min-block-size:2.75rem; padding:.65rem 1rem; }
:focus-visible { outline:3px solid var(--focus, #2475de); outline-offset:4px; }
.footer-actions { padding-bottom:max(.75rem, env(safe-area-inset-bottom)); }
```

Use the pattern selectively. Check focus rings against adjacent colours. Replace cover with contain for products and diagrams where cropping removes information. Constrain intrinsic size, min-width and long tokens at the offending element. Do not hide overflow on the page to mask a broken component.

## Adapt the interaction

- **Navigation.** Use semantic anchors and a real menu button with expanded state. Dismiss a temporary drawer with Escape, a close control and relevant navigation. Restore focus on dismissal. For modal behaviour use a native dialog or a correct focus boundary and inert background. Keep a visible Back path. Avoid intercepting edge swipes or browser history.
- **Commerce.** Keep applied filter count visible. Sync meaningful filters and sort with the URL. Preserve scroll and query when returning. Use full-width swatches big enough to hit, text names and visible selection. Recompute total and availability whenever a variant changes.
- **Forms.** Use persistent labels, autocomplete, correct input mode, instructions and a summary of errors linking to fields. Connect inline errors programmatically. Preserve non-sensitive values after a failed save. Put a keyboard focus target above a sticky footer and announce pending, failure and success once.
- **Tables and maps.** Preserve header relationships, captions, units and sorting states. Use horizontal scrolling inside a labelled, keyboard-accessible region only when comparison truly requires it. Offer a priority view with access to all fields. Pair any map or floor hotspot with a text list.
- **Language changes.** Keep the same item, filters, cart and return path when switching languages. Distinguish language from market. Revalidate prices, stock and shipping if the market changes and explain any changes before confirmation.
- **Viewport changes.** Reserve width and height for media. Test long translations, missing images, keyboard appearance, rotation mid-task, split screen, toolbar collapse and zoom. Prefer a minimum height with small viewport units for stable full-height sections. Use dynamic viewport units for panels that should track changes. Avoid locking all content to 100vh.

## Accessibility and speed

Aim at [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Run manual checks in addition to linting. Aim for at least 4.5 to 1 normal text contrast, 3 to 1 for qualifying large text and 3 to 1 for necessary UI boundaries and graphics. Measure actual backgrounds, including image overlays. The [AA minimum pointer target criterion](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) is 24 × 24 CSS px with specified exceptions including spacing. Use about 44–48 px for frequent touch actions when practical.

Test [320 px reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), 200% text resizing, keyboard-only completion, visible unobscured focus, meaningful landmarks, heading order, skip link, accessible names, forced colours, error recovery and motion preferences. Give drag actions a single-pointer alternative. Check an actual screen reader and real phone if available. Record what was simulated.

Use picture or srcset with accurate sizes and a default src, dimension attributes and a reserved aspect ratio. Keep the likely LCP image discoverable early. Avoid lazy loading it. Defer secondary media and large scripts, remove duplicate font loads and inspect the network trace. Do not start the 3D engine before it adds value.

Treat [Core Web Vitals](https://web.dev/articles/vitals) as field goals at the 75th percentile, split by mobile and desktop. Aim for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. Set page-specific budgets after measuring the baseline. Record compressed transfer sizes and main-thread time. A local run cannot certify field performance.

Further references include [responsive images](https://web.dev/articles/responsive-images), [LCP](https://web.dev/articles/optimize-lcp), [modal dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/).
