---
name: "Anywork Design System"
description: "Clean, trustworthy job-board design system pairing deep teal authority with warm amber highlights, built for clarity across global and African tech markets."
---

## Overview

Anywork connects job seekers and employers across Africa and the global remote market. The interface conveys **trustworthy clarity**, **approachable confidence**, and **focused efficiency** — avoiding clutter, loud gradients, and generic template chrome.

The visual style is **Corporate / Modern Minimalism**: generous whitespace, crisp 1px borders paired with subtle layered shadows, strong typographic hierarchy using **Plus Jakarta Sans** for headings and **DM Sans** for body copy, and restrained colour where deep teal anchors primary actions and warm amber highlights featured opportunities.

## Colors

The palette centres on a deep teal primary (`#0F766E`) that conveys stability and growth, paired with a warm amber accent (`#F59E0B`) used sparingly for featured roles and key highlights. Dark mode is crafted intentionally on deep slate (`#0B1120` / `#111827`) rather than inverted light mode, shifting primary interactive surfaces to bright teal (`#2DD4BF`) with dark teal text (`#042F2E`) for crisp legibility.

- **Primary:** Deep teal (`#0F766E`, hover `#115E59`, subtle `#F0FDFA`) in light mode; bright teal (`#2DD4BF`) in dark mode. Used for primary CTAs, active navigation, and brand mark.
- **Accent:** Warm amber (`#F59E0B`) used sparingly for "Featured" tags, closing-soon indicators, and key highlights.
- **Semantic:** Success (`#16A34A`), Warning (`#D97706`), Danger (`#DC2626`), and Info (`#0284C7`) with soft container tints for job-type and application-status badges.
- **Accessibility:** Every foreground/background pair clears WCAG AA (4.5:1 body text, 3:1 large text and UI controls). Colour is never the sole signal — badges always pair hue with text labels or icons.

```yaml
colors:
  accent: "#F59E0B"
  on-accent: "#0F172A"
  success: "#16A34A"
  on-success: "#272727"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  danger: "#DC2626"
  on-danger: "#FFFFFF"
  info: "#0284C7"
  on-info: "#131313"
  light:
    primary: "#0F766E"
    primary-hover: "#115E59"
    on-primary: "#FFFFFF"
    primary-subtle: "#F0FDFA"
    on-primary-subtle: "#115E59"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#FFFFFF"
    surface-subtle: "#F1F5F9"
    on-surface: "#0F172A"
    muted: "#5B697E"
    border: "#E2E8F0"
    success-subtle: "#DCFCE7"
    on-success-subtle: "#166534"
    warning-subtle: "#FEF3C7"
    on-warning-subtle: "#92400E"
    danger-subtle: "#FEE2E2"
    on-danger-subtle: "#991B1B"
    info-subtle: "#E0F2FE"
    on-info-subtle: "#075985"
  dark:
    primary: "#2DD4BF"
    primary-hover: "#14B8A6"
    on-primary: "#042F2E"
    primary-subtle: "#134E4A"
    on-primary-subtle: "#CCFBF1"
    background: "#0B1120"
    on-background: "#E5E7EB"
    surface: "#111827"
    surface-subtle: "#1F2937"
    on-surface: "#E5E7EB"
    muted: "#9CA3AF"
    border: "#1F2937"
    success-subtle: "#14532D"
    on-success-subtle: "#BBF7D0"
    warning-subtle: "#451A03"
    on-warning-subtle: "#FDE68A"
    danger-subtle: "#450A0A"
    on-danger-subtle: "#FECACA"
    info-subtle: "#0C4A6E"
    on-info-subtle: "#BAE6FD"
```

## Typography

A two-family pairing balances geometric authority with effortless reading: **Plus Jakarta Sans** handles all display, headline, title, and UI label roles with tight tracking, while **DM Sans** handles body copy at a comfortable `1.6` line-height. **JetBrains Mono** is reserved for tabular metrics, salary/ID codes, and timestamps where needed.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.96px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.64px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.72px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.48px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.45px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.24px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Anywork uses a **12-column responsive grid** bounded to `1280px` max-width on desktop, collapsing cleanly to 1 column at `360px` mobile and 2 columns on `768px` tablet. All spacing is built on a **4px base grid** — component internals use `4px–16px`, while page sections and layout gutters use `24px–48px`.

- **Mobile (360px):** Single column, `16px` horizontal page padding, 44px minimum touch targets, filter sidebar collapses into a slide-over drawer.
- **Desktop (1280px+):** Sticky `64px` top navigation bar, `24px` grid gutters, `280px` sticky filter sidebar on `/jobs`, and `360px` sticky Apply card on `/jobs/:job_id`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **surface contrast and 1px hairline borders** (`#E2E8F0` light / `#1F2937` dark), supported by soft, low-opacity layered shadows on interactive cards, sticky bars, and popovers (`0 1px 2px rgba(15, 23, 42, 0.05), 0 4px 12px rgba(15, 23, 42, 0.04)`). Sticky headers use a subtle frosted backdrop (`bg-light-surface/90 backdrop-blur-md`). Never pair heavy drop shadows with thick borders.

## Shapes

Corners are crisp and approachable: **8px** for form controls, buttons, and inputs; **12px** for cards, modals, and drawers; and **full pill (`9999px`)** for status badges, category chips, and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are fast, purposeful, and never block user input. Interactive state changes (hover, focus, toggle) complete in `150ms ease-out`; drawers, modals, and dropdowns enter in `200ms`. All animations respect `prefers-reduced-motion: reduce` and animate only `opacity`, `transform`, and color.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, encouraging, and practical. Write like a helpful career partner — no buzzwords ("reimagine", "synergy", "elevate").
- **Capitalisation:** Sentence case for headings, buttons, navigation links, and form labels ("Find jobs", "Post a job", "Apply now").
- **Action labels:** Specific verb phrases ("Apply now", "Save changes", "Withdraw application", "Clear all filters") — never generic "Submit" or "OK".
- **Empty & error states:** Always state what happened and offer one clear next step ("No matching roles found. Clear filters to see all open positions.").
- **Formatting:** Salaries display verbatim from the API (`salary_range`); dates show relative time ("2d ago") with full locale date on hover; counts use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** pair every job type and application status badge with a distinct semantic tint and clear text label.
- **Do** keep `44px` minimum height on all mobile interactive targets.
- **Don't** invent fake metrics, testimonials, or placeholder company logos — use clean initials avatars when no logo exists.
- **Don't** use emoji as UI icons — use consistent outline icons throughout.
- **Don't** nest bordered cards more than two levels deep.
