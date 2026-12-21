# MG Fitness GYM — Design System & Tokens

## Brand Direction

Derived directly from MG Fitness GYM's physical signage (`public/brand/mg-fitness-signage.jpg`):
- **Industrial Charcoal & Brushed Slate** dark surfaces for high readability and an athletic, focused tone.
- **Warm Ivory** foreground typography inspired by the signage's 3D lettering.
- **Amber Gold** primary accent inspired by the warm edge-lit signage glow.

## Color Tokens (`src/app/globals.css`)

| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#0b0c0d` | Page background |
| `--bg-surface` | `#141619` | Cards, header/footer, admin sidebar |
| `--bg-elevated` | `#1c1f24` | Hover states, secondary buttons |
| `--bg-slate` | `#282b29` | Brand badge / metallic surface accent |
| `--fg-primary` | `#f5f2ea` | Headings and primary copy |
| `--fg-secondary` | `#d4d0c5` | Navigation links and supporting copy |
| `--fg-muted` | `#a6a39a` | Helper text and captions |
| `--accent-primary` | `#e5a93c` | Primary CTAs, active highlights, focus rings |
| `--accent-primary-hover` | `#f2b94b` | Primary CTA hover |
| `--accent-foreground` | `#0b0c0d` | Text on accent buttons (~9.8:1 contrast) |
| `--border-subtle` | `#2a2d31` | Card & layout dividers |
| `--border-strong` | `#3e4246` | Inputs and outlined controls |

## Typography (`next/font/google`)

- **Display (`--font-display`):** `Barlow Condensed` (weights 600, 700, 800) — uppercase athletic headings.
- **Body (`--font-sans`):** `Plus Jakarta Sans` (weights 400, 500, 600, 700) — high-legibility UI and body copy.
- **Mono (`--font-mono`):** `JetBrains Mono` (weights 400, 600) — member codes, receipts, technical labels.

## Accessibility & Ergonomics

- Minimum `44x44 px` touch targets on mobile interactive controls (`min-h-11`).
- High-contrast focus rings (`2px solid var(--accent-primary)`).
- `prefers-reduced-motion: reduce` disables smooth scrolling and transitions.
- Semantic landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`) and skip-to-content link.
