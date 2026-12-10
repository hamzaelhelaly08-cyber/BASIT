---
name: "BASIT | باسط Design System"
description: "Mobile-first RTL Arabic Super App design system for BASIT (الشركة الوطنية اللوجستية للإعاشة والتموين), pairing vibrant magenta and royal purple with metallic gold accents, soft blush surfaces, and friendly rounded geometry."
---

## Overview

**BASIT | باسط** is the national logistics, catering, and supply Super App for the National Logistics Company for Catering & Supply (الشركة الوطنية اللوجستية للإعاشة والتموين). The interface blends high-energy hospitality with dependable enterprise logistics: crisp white surfaces rest over soft rose-blush canvases, anchored by vibrant magenta and royal purple brand signatures, energetic green action CTAs, and metallic gold accents reserved for the **Basit Benefits Card (كارت باسط / بطاقة المزايا)**.

The layout is strictly **RTL (`dir="rtl"`)**, mobile-first (`390px` base), and organized around scannable, touch-friendly cards with rounded tinted icon badges, clear typographic hierarchy, and zero visual clutter.

## Colors

The palette preserves BASIT's exact brand hexes alongside WCAG AA contrast-compliant light and dark semantic roles. Magenta (`#E91E78` / `#EC268F`) and Royal Purple (`#6A1B9A` / `#8E24AA`) lead brand identity and navigation highlights; Metallic Gold (`#D4AF37` / `#F3D06B`) frames VIP membership elements; Vibrant Green (`#2E9E44`) powers primary install and start CTAs; and Crimson Red (`#D32F2F`) signals 24/7 emergency meals.

```yaml
colors:
  brand-magenta: "#E91E78"
  brand-pink: "#EC268F"
  brand-purple: "#6A1B9A"
  brand-violet: "#8E24AA"
  brand-gold: "#D4AF37"
  brand-gold-light: "#F3D06B"
  brand-blush: "#FFF5F8"
  brand-green: "#2E9E44"
  brand-crimson: "#D32F2F"
  brand-coral: "#FF5A5F"
  brand-orange: "#F57C00"
  brand-teal: "#00897B"
  light:
    primary: "#B6005A"
    on-primary: "#FFFFFF"
    primary-container: "#E11372"
    on-primary-container: "#FFFFFF"
    secondary: "#6A1B9A"
    on-secondary: "#FFFFFF"
    secondary-container: "#F4D9FF"
    on-secondary-container: "#2F004B"
    tertiary: "#735C00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEFCC"
    on-tertiary-container: "#241A00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#FFF5F8"
    on-background: "#27171B"
    surface: "#FFFFFF"
    surface-dim: "#F9DBE1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF5F8"
    surface-container: "#FFE8EC"
    surface-container-high: "#FFE1E6"
    surface-container-highest: "#F9DBE1"
    on-surface: "#27171B"
    surface-variant: "#FFD9E1"
    on-surface-variant: "#5A3F46"
    outline: "#8E6F76"
    outline-variant: "#E2BDC5"
    action-green: "#006E25"
    on-action-green: "#FFFFFF"
    action-green-container: "#E6F7EA"
    on-action-green-container: "#002106"
    emergency-red: "#BA1A20"
    on-emergency-red: "#FFFFFF"
    emergency-red-container: "#FFDAD6"
    on-emergency-red-container: "#410003"
  dark:
    primary: "#FFB1C5"
    on-primary: "#65002F"
    primary-container: "#E91E78"
    on-primary-container: "#0E0E0E"
    secondary: "#E4B5FF"
    on-secondary: "#4E0078"
    secondary-container: "#6A1B9A"
    on-secondary-container: "#F4D9FF"
    tertiary: "#F3D06B"
    on-tertiary: "#3C2F00"
    tertiary-container: "#735C00"
    on-tertiary-container: "#FFEFCC"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1E0F13"
    on-background: "#F9DBE1"
    surface: "#27171B"
    surface-dim: "#1E0F13"
    surface-bright: "#473439"
    surface-container-lowest: "#180A0E"
    surface-container-low: "#27171B"
    surface-container: "#2B1B1F"
    surface-container-high: "#37252A"
    surface-container-highest: "#423034"
    on-surface: "#F9DBE1"
    surface-variant: "#5A3F46"
    on-surface-variant: "#E2BDC5"
    outline: "#AA8890"
    outline-variant: "#5A3F46"
    action-green: "#70DD7A"
    on-action-green: "#00390F"
    action-green-container: "#00531A"
    on-action-green-container: "#8CFA94"
    emergency-red: "#FFB3AC"
    on-emergency-red: "#680008"
    emergency-red-container: "#930010"
    on-emergency-red-container: "#FFDAD6"
```

## Typography

**Cairo** leads all headings, navigation titles, and hero banners with geometric Arabic clarity and bold presence. **Tajawal** handles body copy, card subtitles, and form labels for effortless legibility on mobile and tablet screens. **JetBrains Mono** formats membership IDs, serial numbers, and scratch activation codes with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Cairo"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 26px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Cairo"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cairo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Cairo"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Cairo"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Tajawal"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Tajawal"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Tajawal"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 1px
```

## Layout & Spacing

The layout uses a **Fluid Mobile-First Grid** (`390px` base width, scaling cleanly to tablet) with `16px` horizontal page padding and `12px` grid gutters. The primary service directory uses a strict **2-column × 3-row** CSS Grid (`grid-cols-2 gap-3`), keeping every tile balanced in height. Fixed top headers and bottom navigation bars sit at explicit `z-index` layers with matching scroll padding on `<main>`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 20px
  page-margin: 16px
```

## Elevation & Depth

Cards sit on a soft blush background (`#FFF5F8`) using crisp `#FFFFFF` surfaces with subtle hairline borders (`outline-variant` at low opacity) and soft rose-tinted ambient shadows (`0 4px 16px rgba(106, 27, 154, 0.06)`). The VIP Basit Benefits Card uses a rich purple-to-magenta gradient surface framed by a metallic gold border (`#D4AF37` / `#F3D06B`) to signal premium membership status.

## Shapes

Friendly, approachable rounded geometry defines every surface: `16px`–`20px` for service tiles and promotional banners, `24px` for hero photography cards and the VIP membership card, `12px` for tinted icon badges, and `9999px` (full pill) for CTAs, region badges, emergency alert bars, and active bottom navigation highlights.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile. Button presses and tile taps respond in `120ms` with subtle scale/opacity feedback, while tab switches and card reveals decelerate smoothly over `240ms`. All animations respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, hospitable, and confident — speaking directly to corporate clients, catering partners, and cardholders in clear Modern Standard Arabic with friendly Egyptian/Gulf service touches ("أبسط.. أذكى", "بسطناها على عينك").
- **Directionality:** Strict RTL (`dir="rtl"`, `lang="ar"`) on every screen, with numeric IDs, codes, and English brand marks ("BASIT", "EN", "KSA", "BASITZERO") rendered cleanly inline.
- **Action labels:** Direct, outcome-driven Arabic verbs ("تثبيت التطبيق", "سجّل مطعمك الآن", "تفعيل البطاقة", "ابدأ").
- **Numbers & IDs:** Always use `tabular-nums` for membership IDs (`BST-8842-1904-KSA`), percentages (`0%`), and 24/7 indicators.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
