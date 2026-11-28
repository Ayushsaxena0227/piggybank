# piggybank™ Design System & UI Reference

A reusable design reference capturing the Rovor-inspired dark aesthetic, **Plus Jakarta Sans** typography, **tabular numbers**, sleek pink & light-blue accents, button shapes, spacing, and component patterns used in **piggybank™**.

---

## 1. Design Philosophy

* **Deep Charcoal Canvas (`#111214`)** instead of pure `#000000` — softer on the eyes while keeping high contrast for `#ffffff` text.
* **Hairline Translucent Borders** (`rgba(255, 255, 255, 0.08)`) define card edges cleanly without heavy drop shadows.
* **Dual Accent System:** **Pink (`#f472b6`)** + **Light Blue (`#7dd3fc`)** used sparingly for primary CTAs, active pills, progress bars, chart highlights, and ambient top glows.
* **Zero Clutter:** Generous breathing room, uppercase tracked micro-labels (`12px`), `tabular-nums` on every financial figure, and mobile-first responsive containers (`overflow-x-hidden`).

---

## 2. Color Tokens & CSS Variables

```css
:root {
  --background: #111214;
  --foreground: #ffffff;
  --surface: #17181c;
  --surface-elevated: #1d1f24;
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(255, 255, 255, 0.16);
  --muted: #94a3b8;
  --accent-pink: #f472b6;
  --accent-blue: #7dd3fc;
  --font-merriweather: "Merriweather", Georgia, serif;
  --font-plus-jakarta: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
}
```

### Palette Reference

| Role | Hex / Value | Usage |
| :--- | :--- | :--- |
| **Page Background** | `#111214` | Root canvas, input backgrounds, progress track |
| **Card Surface** | `#17181c` | KPI cards, chart cards, modals, navbar pills |
| **Primary Text** | `#ffffff` | Headings, hero numbers, active labels |
| **Secondary Text** | `#cbd5e1` (`slate-300`) | Currency values in lists, secondary values |
| **Muted Text** | `#94a3b8` (`slate-400`) | Subtitles, card labels, inactive tabs |
| **Subtle Hint** | `#64748b` (`slate-500`) | Placeholders, footer credits, empty states |
| **Primary Pink** | `#f472b6` | Brand `™` mark, gradient start, highlights, currency icon |
| **Primary Light Blue** | `#7dd3fc` | Gradient end, daily average KPI, focus borders, links |
| **Danger / Delete** | `#fb7185` / `#fda4af` | Over-budget alert, delete hover, error banners |
| **Border (Default)** | `rgba(255, 255, 255, 0.08)` | Cards, inputs, dividers (`white/[0.08]`) |
| **Border (Hover)** | `rgba(255, 255, 255, 0.16)` | Interactive cards and pill hovers |
| **Text Selection** | `rgba(244, 114, 182, 0.3)` | `selection:bg-[#f472b6]/30 selection:text-white` |

### Category / Data Swatches

```ts
export const ACCENT_SWATCHES = [
  '#f472b6', // Pink
  '#7dd3fc', // Light Blue
  '#fb7185', // Rose
  '#38bdf8', // Sky
  '#f9a8d4', // Soft Pink
  '#93c5fd', // Soft Blue
  '#c084fc', // Lavender
  '#67e8f9', // Cyan
];
```

### Ambient Background Glow

Subtle top-corner radial wash behind the main content:

```css
.ambient-glow {
  background:
    radial-gradient(600px circle at 15% 0%, rgba(244, 114, 182, 0.07), transparent 60%),
    radial-gradient(600px circle at 85% 5%, rgba(125, 211, 252, 0.07), transparent 60%);
}
```

---

## 3. Typography & Number Styling

### Google Fonts Setup (`index.html`)

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

> **Note:** **Plus Jakarta Sans** (`font-sans-ui`) is used across all headings, body text, buttons, and financial numbers for a crisp, unified SaaS look.

### Type Scale & Number Rules

| Element | Classes | Notes |
| :--- | :--- | :--- |
| **Brand Title (`piggybank™`)** | `font-sans-ui text-xl sm:text-2xl font-semibold tracking-tight text-white` | `™` superscript in `text-xs text-[#f472b6] ml-0.5` |
| **Auth Hero Brand** | `text-3xl font-bold tracking-tight text-white` | `™` in `text-sm font-sans-ui text-[#f472b6]` |
| **Section / Card Headings** | `font-sans-ui text-base font-semibold tracking-tight text-white` | Used for chart titles, `Category Split`, `Transactions` |
| **Modal Headings** | `font-sans-ui text-lg font-semibold tracking-tight text-white` | Paired with `text-xs text-slate-400 mt-0.5` subtitle |
| **KPI Hero Numbers** | `font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight` | `text-white` for totals/budget, `text-[#7dd3fc]` for daily avg |
| **KPI Micro-Labels** | `text-xs font-medium text-slate-400 uppercase tracking-wider` | Uppercase wide tracking above hero numbers |
| **Transaction Amounts** | `font-sans-ui tabular-nums text-sm sm:text-base font-semibold text-white whitespace-nowrap` | `tabular-nums` keeps digits aligned vertically |
| **Input Amount Field** | `font-sans-ui tabular-nums text-base font-semibold text-white` | `inputMode="decimal"` for mobile numeric keypad |
| **Subtitles & Meta** | `text-xs text-slate-400` or `text-[11px] text-slate-400` | Period labels, entry counts, budget status |

---

## 4. Layout, Spacing & Surfaces

### Page Container & Sticky Header

* **Root Wrapper:** `min-h-screen bg-[#111214] ambient-glow text-white overflow-x-hidden`
* **Sticky Navbar:**
  `sticky top-0 z-30 border-b border-white/[0.07] bg-[#111214]/85 backdrop-blur-md`
* **Navbar Inner:**
  `max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3`
* **Main Content Grid:**
  `max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6`

### Card Surface

```css
.card-surface {
  background-color: var(--surface); /* #17181c */
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
}
```

* **Card Padding:** `p-5` for compact KPI/quick-add cards; `p-4 sm:p-6` for chart & transaction cards.
* **Grid Gaps:** `gap-4` for KPI grid (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`), `gap-6` for 12-col chart layout (`lg:col-span-7` + `lg:col-span-5`).

---

## 5. Buttons, Pills & Form Controls

### Primary Gradient Button (CTAs: Add, Sign In, Save)

* **Shape:** `rounded-xl` (`12px` radius)
* **Colors:** Pink-to-Light-Blue gradient with dark `#111214` text for sharp legibility:
  ```html
  class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-sm px-5 py-2.5 transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
  ```

### Secondary Ghost / Outline Button (Navbar Actions, Cancel)

```html
class="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-white/[0.07] border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
```

### Danger Hover Button (Logout, Delete)

```html
<!-- Logout -->
class="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-[#fb7185]/10 border border-white/[0.08] hover:border-[#fb7185]/40 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-[#fda4af] transition-colors cursor-pointer"

<!-- Icon Delete -->
class="p-1.5 rounded-lg text-slate-400 hover:text-[#fb7185] hover:bg-[#fb7185]/10 transition-all cursor-pointer"
```

### Segmented Timeframe Pill Switcher (`Day | Week | Month | Year`)

* **Outer Track:** `inline-flex p-1 rounded-2xl bg-[#17181c] border border-white/[0.08]`
* **Active Tab:** `px-4 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214]`
* **Inactive Tab:** `px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white`

### Category Filter Pills

* **Base Pill:** `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer`
* **Selected State:** Inline style `borderColor: cat.color`, `backgroundColor: ${cat.color}18` (`~10%` tint) + `text-white`
* **Unselected State:** `bg-[#111214] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/[0.15]`
* **Dashed Action Pill (`Manage`):** `border border-dashed border-white/[0.16] text-slate-400 hover:text-[#7dd3fc] hover:border-[#7dd3fc]/50`

### Form Inputs

```html
class="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
```
* Date inputs include `[color-scheme:dark]` so native browser calendar popups match the dark theme.

---

## 6. Charts & Progress Bars (Recharts)

* **Progress Bar Track:** `h-1.5 w-full rounded-full bg-[#111214] overflow-hidden`
* **Progress Bar Fill:** `h-full rounded-full bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] transition-all duration-500` (switches to `bg-[#fb7185]` when over budget).
* **Bar Chart:**
  * Grid: `<CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />`
  * Axes: `axisLine={false} tickLine={false}`, X ticks `#94a3b8` (`11px`), Y ticks `#64748b` (`11px`)
  * Bars: `radius={[6, 6, 0, 0]} maxBarSize={36}`, alternating `#7dd3fc` and `#f472b6`, `fillOpacity={0.85}` (`0.2` for zero values, `1` for highlighted)
* **Donut Chart (`PieChart`):**
  * `innerRadius={48} outerRadius={74} paddingAngle={3} stroke="none"`
* **Dark Tooltip Rule (Important):**
  Always set `contentStyle`, `labelStyle`, and `itemStyle` explicitly so Recharts never falls back to black text:
  ```tsx
  <Tooltip
    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
    contentStyle={{
      backgroundColor: '#111214',
      border: '1px solid rgba(255,255,255,0.14)',
      borderRadius: '12px',
      fontSize: '12px',
      color: '#ffffff',
    }}
    labelStyle={{ color: '#94a3b8', fontWeight: 500, marginBottom: '2px' }}
    itemStyle={{ color: '#ffffff', fontWeight: 600 }}
  />
  ```

---

## 7. Modals & Mobile-First Toasts

### Responsive Modal Pattern
* Slides from bottom on mobile (`items-end`) and centers on desktop (`sm:items-center`), never overflowing small screens:
  ```html
  <!-- Backdrop -->
  <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
    <!-- Dialog -->
    <div class="w-full max-w-md card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">
      ...
    </div>
  </div>
  ```

### Top-Positioned Toasts
* Sits at the top on mobile so it never collides with thumbs or on-screen keyboards:
  ```html
  <!-- Container -->
  <div class="fixed top-3 left-3 right-3 sm:left-auto sm:top-5 sm:right-5 sm:w-80 z-[60] flex flex-col gap-2 pointer-events-none">
    <!-- Toast Card -->
    <div class="pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl bg-[#17181c]/95 backdrop-blur-md border border-[#f472b6]/30 px-3.5 py-2.5 shadow-2xl text-xs text-white">
      ...
    </div>
  </div>
  ```

---

## 8. Quick Starter CSS (`index.css`)

Copy this into any new React + Tailwind v4 project to reproduce the exact base theme:

```css
@import "tailwindcss";

:root {
  --background: #111214;
  --foreground: #ffffff;
  --surface: #17181c;
  --surface-elevated: #1d1f24;
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(255, 255, 255, 0.16);
  --muted: #94a3b8;
  --accent-pink: #f472b6;
  --accent-blue: #7dd3fc;
  --font-plus-jakarta: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-plus-jakarta);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.font-sans-ui {
  font-family: var(--font-plus-jakarta);
}

.ambient-glow {
  background:
    radial-gradient(600px circle at 15% 0%, rgba(244, 114, 182, 0.07), transparent 60%),
    radial-gradient(600px circle at 85% 5%, rgba(125, 211, 252, 0.07), transparent 60%);
}

.card-surface {
  background-color: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #111214;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.14);
  border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.24);
}
```
