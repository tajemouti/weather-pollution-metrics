<p align="center">
  <a href="https://ajrass.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="public/brand/ajrass-logo-3d.svg" alt="Ajrass Tajemouti 3D Brand Logo" width="136" height="136" />
  </a>
</p>

<h1 align="center">AeroNorth Canada — Weather &amp; Air Quality Intelligence Platform</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Open--Meteo-Live_Telemetry-0EA5E9?style=flat-square" alt="Open-Meteo" />
  <img src="https://img.shields.io/badge/Netlify-Ready-00C7B7?style=flat-square&logo=netlify&logoColor=white" alt="Netlify Ready" />
</p>

A full-stack **Next.js 15 (App Router)** web application delivering real-time Canadian weather telemetry, WHO 2021 air quality benchmarking, interactive forecasts, side-by-side city comparisons, and AI-powered environmental health advisories.

> Modernized from a legacy Create React App + Redux student capstone into a production-grade TypeScript platform powered by zero-key **Open-Meteo** APIs and **Google Gemini**.

---

## Key Features

- **14 Featured Canadian Cities Across All 5 Regions:** Live telemetry for Toronto, Montreal, Vancouver, Calgary, Edmonton, Ottawa, Winnipeg, Quebec City, Halifax, Victoria, Saskatoon, St. John's, Yellowknife, and Whitehorse.
- **Canada-Wide Live City Search:** Debounced geocoding search (`countryCode=CA`) allowing visitors to inspect real-time weather, air quality, and forecasts for *any* Canadian city or town.
- **AI Environmental & Health Advisor (`POST /api/ai-advisor`):**
  - Integrates **Google Gemini (`@google/genai`)** to produce structured bilingual advisories (`summary`, `outdoorScore`, `verdict`, `healthAdvisory`, `commuteAndGear`, `airQualityOutlook`).
  - Includes hourly response caching, sliding-window rate protection, and a **zero-breakage deterministic WHO + Meteorological Rules fallback** when `GEMINI_API_KEY` is not set or unavailable.
- **Interactive Data Visualizations (`recharts`):**
  - 24-Hour Temperature & Precipitation Probability area/bar chart.
  - Pollutants (`PM2.5`, `PM10`, `O₃`, `NO₂`, `SO₂`, `CO`) vs. WHO 2021 24-hour guideline thresholds bar chart.
  - 7-Day temperature range outlook strip.
- **Side-by-Side City Comparison (`/compare`):** Compare any two Canadian cities with temperature delta, AQI delta, winner badges (`Cleaner Air` / `Warmer Weather`), and grouped pollutant charts.
- **Bilingual & Accessible UX:** Instant **EN / FR** language switcher, **Dark / Light** theme toggle, **Metric (`°C / km/h`) ↔ Imperial (`°F / mph`)** unit toggle, region filtering, sorting, and `localStorage` bookmarked favorites.

---

## Architecture Highlights

- **Server-Side API Layer (`src/app/api/`):**
  - `GET /api/cities` — Batched multi-coordinate Open-Meteo weather + air quality fetch (`next: { revalidate: 600 }`) with stale-safe in-memory fallback.
  - `GET /api/city` — Full telemetry, 24h hourly, and 7d daily forecast by featured slug or Canadian `(lat, lon)`.
  - `GET /api/search?q=...` — Canadian geocoding search via Open-Meteo Geocoding API.
  - `POST /api/ai-advisor` — Zod-validated Gemini advisory endpoint with deterministic fallback.
- **Strict Runtime & Compile-Time Safety:** TypeScript `strict: true` + `noUncheckedIndexedAccess: true` + **Zod** validation on all external API payloads and route inputs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS, Lucide Icons, Glassmorphic Atmospheric UI |
| Charts | Recharts |
| Validation | Zod |
| AI | Google Gemini (`@google/genai`) + Deterministic WHO Rules Fallback |
| Data Sources | Open-Meteo Forecast, Air Quality & Geocoding APIs (zero API key required) |
| Testing | Vitest |

---

## Local Setup

### Prerequisites
- Node.js 20+ and npm

### Installation
```bash
git clone https://github.com/tajemouti/weather-pollution-metrics.git
cd weather-pollution-metrics
npm install
```

### Environment Variables
Copy `.env.example` to `.env.local` (optional — the platform runs fully without any API keys):

```bash
cp .env.example .env.local
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | — | Google Gemini API key for AI-generated advisories. Falls back to rule-based WHO analysis if unset. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID used by `/api/ai-advisor`. |

### Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Netlify)

This repository includes a pre-configured [`netlify.toml`](./netlify.toml) for **Netlify's Next.js Runtime** (App Router, ISR `revalidate`, and `/api/*` Route Handlers):

1. Import this GitHub repository in the [Netlify Dashboard](https://app.netlify.com/).
2. Netlify automatically reads `netlify.toml` (`command = "npm run build"`, `publish = ".next"`, `NODE_VERSION = "20"`).
3. *(Optional)* Under **Site configuration → Environment variables**, add:
   - `GEMINI_API_KEY` — Enables live Google Gemini environmental advisories (if omitted, the app runs seamlessly using its deterministic WHO + meteorological rules engine).
   - `GEMINI_MODEL` — Optional model override (defaults to `gemini-2.5-flash`).
4. Trigger a deploy — no additional build plugins or Vercel-specific settings are required.

---

## Verification & Testing

```bash
# TypeScript strict check
npx tsc --noEmit

# ESLint
npm run lint

# Vitest unit tests (AQI classification, WHO thresholds, unit conversions, advisor fallback)
npm test

# Production build
npm run build
```

---

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.
