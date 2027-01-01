# EcoTrack Solutions — Household Carbon Footprint Tracker

A responsive, full-featured React + TypeScript sustainability analytics dashboard for tracking, analyzing, and reducing household greenhouse gas emissions with **GHG Protocol Scope 1, 2, and 3** accounting, **Firebase Authentication & Cloud Firestore** sync, offline-first persistence, and interactive visualizations.

---

## Features

- **Modern Bento Analytics Dashboard**
  - Solid forest-green **Total Emissions** card with month-over-month reduction trend.
  - **Scope Breakdown** classifying emissions into **Scope 1 (Direct)**, **Scope 2 (Indirect Energy)**, and **Scope 3 (Other Indirect)**.
  - Stacked rounded monthly **Carbon Footprint** bar chart with selectable date windows (`Last 6 Months`, `Last 3 Months`, `All Recorded`).
  - Dual donut analytics: **Top Emissions** (top 5 streams) and **Total Emissions / Offset** (solar, composting, and adopted quick-win savings).
  - Horizontal **Reduction Initiatives** carousel with one-click adoption.
- **8-Stream Activity Calculator** — Electricity, Cooking Gas (LPG), Petrol, Diesel, Air Travel, Natural Gas (PNG), Water Consumption, and Household Waste, plus solar net metering and composting credits.
- **Regional Grid Presets** — Built-in factors for India (CEA), Global Average (IEA), US (EPA eGRID), EU (EEA), UK (DEFRA), France (RTE), Brazil/Norway, Australia (NGA), and East/West Africa.
- **Authentication & Persistence** — Firebase Google Sign-In + Cloud Firestore household profile sync, paired with local offline persistence (`localStorage` + `IndexedDB`).
- **Global Search, Notifications & Dark Mode** — Header search across pages, streams, audits, and initiatives; insights popover; and seamless Light / Forest Night toggle.
- **Validation & Error Handling** — React `ErrorBoundary` fallback UI plus `validateActivityInputs()` sanitizing negative/non-finite numbers and flagging extreme outliers.
- **Exportable Reports & History** — Monthly audit history with accidental-delete undo bar, month-over-month variance comparison, and printable PDF report generation.
- **Automated Unit Tests** — Verified emission math, Scope 1/2/3 totals, offsets, unit conversions, and validation rules via Node's built-in test runner (`node:test`) and `tsx`.

---

## Emission Calculation Methodology

All activity values are stored internally in metric base units (`kg`, `litres`, `m³`, `kWh`, `km`) and converted on display between **Metric (SI)** and **Imperial (US)**.

| Scope | Included Sources | Key Emission Factors |
| --- | --- | --- |
| **Scope 1 – Direct** | LPG, PNG, heating oil/kerosene, biomass/firewood, petrol, diesel | LPG: `2.98 kg/kg` · PNG: `2.02 kg/m³` · Petrol: `2.31 kg/L` · Diesel: `2.68 kg/L` · Kerosene: `2.54 kg/L` · Biomass: `1.75 kg/kg` |
| **Scope 2 – Indirect Energy** | Net grid electricity (after solar net metering), heat pump/induction, EV charging | Regional grid factor (e.g. India `0.82`, US `0.37`, EU `0.23`, France `0.05 kg/kWh`) × `(1 - solarOffset%)` |
| **Scope 3 – Other Indirect** | Air travel, public transit, motorcycle, municipal water, net solid waste | Aviation: `0.115 kg/p-km` · Transit: `0.035 kg/km` · Water: `0.344 kg/m³` · Waste: `0.52 kg/kg` (composting credit: `-0.40 kg/kg`) |

**Offsets & Savings** displayed in the dashboard combine avoided grid CO₂e from solar net metering & solar offset %, avoided methane from composting, and adopted monthly quick-win plans.

*Guarantee:* `Scope 1 + Scope 2 + Scope 3 = Total Emissions` (verified by automated tests).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS 4
- **Charts & Motion**: Recharts 3, Framer Motion (`motion`), Lucide Icons
- **Routing**: React Router DOM 7
- **Backend / Sync**: Firebase Auth + Cloud Firestore, offline `localStorage` + `IndexedDB`
- **Testing**: `node:test` + `node:assert/strict` executed via `tsx`

---

## Project Structure

```text
src/
├── components/
│   ├── dashboard/                # Modular Bento dashboard widgets
│   │   ├── ScopeSummaryRow.tsx
│   │   ├── MonthlyStackedBarChart.tsx
│   │   ├── TopEmissionsCard.tsx
│   │   ├── EmissionsOffsetCard.tsx
│   │   └── ReductionInitiativesStrip.tsx
│   ├── ui/                       # Shared motion & counter primitives
│   ├── AppLayout.tsx             # Forest-green sidebar, search topbar & mobile drawer
│   └── ErrorBoundary.tsx         # Graceful runtime error fallback
├── context/CarbonContext.tsx     # Global state, theme, Firebase auth & profile sync
├── pages/                        # Route-level pages (Dashboard, Calculator, Reports, Profile, etc.)
├── services/carbonApi.ts         # Offline storage adapter + seeded 6-month trajectory
├── utils/
│   ├── calculations.ts           # Deterministic Scope 1/2/3 engine + input validation
│   ├── quickWins.ts              # Quantified household reduction initiatives
│   ├── themes.ts                 # Light (EcoTrack Forest) & Dark (Forest Night) themes
│   └── i18n.ts                   # Localization dictionary
└── firebase.ts                   # Firebase SDK initialization & Firestore helpers
tests/
└── calculations.test.ts          # Automated unit test suite
```

---

## Getting Started

### Prerequisites
- Node.js **20+** and `npm`

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional for Cloud Sync)
Copy `.env.example` (if present) or ensure `firebase-applet-config.json` is configured with your Firebase project values. The app runs fully out-of-the-box with offline `localStorage`/`IndexedDB` storage even without signing in.

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm test` | Run automated TypeScript unit tests (`tests/*.test.ts`) |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Deployment Instructions

### Option A: Firebase Hosting
1. Verify tests, types, and production build:
   ```bash
   npm test && npm run lint && npm run build
   ```
2. Install Firebase CLI (if not installed) and sign in:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
3. Initialize Hosting pointing `public` to `dist` with SPA rewrites (`**` -> `/index.html`), then deploy:
   ```bash
   firebase deploy --only hosting,firestore:rules
   ```

### Option B: Vercel / Netlify / Static Host
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **SPA rewrite**: Redirect all unknown routes to `/index.html`

### Firestore Security Rules
Security rules are defined in `firestore.rules` with default-deny access, verified-email owner checks, and strict field validation. Always deploy updated rules via `firebase deploy --only firestore:rules`. Note: ensure the `homeType` enum list in `firebase-blueprint.json` stays aligned with `firestore.rules` if modifying profile fields.
