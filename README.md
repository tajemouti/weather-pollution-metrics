<p align="center">
  <a href="https://ajrass.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="public/brand/ajrass-logo-3d.svg" alt="Ajrass Tajemouti 3D Brand Logo" width="136" height="136" />
  </a>
</p>

<h1 align="center">AtlasAir Morocco — Weather &amp; Air Quality Intelligence Platform</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Open--Meteo-Live_Telemetry-0EA5E9?style=flat-square" alt="Open-Meteo" />
  <img src="https://img.shields.io/badge/Netlify-Ready-00C7B7?style=flat-square&logo=netlify&logoColor=white" alt="Netlify Ready" />
</p>

A full-stack **Next.js 15 (App Router)** web application delivering real-time Moroccan weather telemetry, WHO 2021 air quality benchmarking, Saharan dust & UV insights, interactive forecasts, side-by-side city comparisons, and AI-powered environmental health advisories.

---

## Key Features

- **12 Iconic Moroccan Cities Across 5 Climate Zones:** Live telemetry with authentic local photography for **Casablanca, Rabat, Marrakech, Tangier, Fes, Agadir, Chefchaouen, Essaouira, Ouarzazate, Ifrane, Dakhla, and Oujda** spanning Atlantic, Mediterranean, Imperial Cities, Atlas, and Sahara regions.
- **Morocco-Wide Live City Search:** Debounced geocoding search (`countryCode=MA`) allowing visitors to inspect real-time weather, air quality, and forecasts for *any* Moroccan city, town, or village (e.g., Meknes, Tetouan, Kenitra, Al Hoceima, Merzouga, Laayoune, Nador, Safi, El Jadida).
- **AI Environmental & Health Advisor (`POST /api/ai-advisor`):**
  - Integrates **Google Gemini (`@google/genai`)** to produce structured bilingual advisories tailored to Moroccan conditions (Atlantic breeze, Atlas chill, summer heat & UV, Chergui / Saharan dust PM10 advisories).
  - Includes hourly response caching, sliding-window rate protection, and a **zero-breakage deterministic WHO + Meteorological Rules fallback** when `GEMINI_API_KEY` is not set or unavailable.
- **Instant Click Feedback & Streaming Preloaders:**
  - 0ms inline spinner + loading overlay on city cards with duplicate-click protection.
  - Slim top viewport navigation progress bar and streaming city detail skeleton (`loading.tsx`) + graceful error/timeout retry recovery (`error.tsx`).
- **Interactive Data Visualizations (`recharts`):**
  - 24-Hour Temperature & Precipitation Probability area/bar chart.
  - Pollutants (`PM2.5`, `PM10`, `O₃`, `NO₂`, `SO₂`, `CO`) vs. WHO 2021 24-hour guideline thresholds bar chart.
  - 7-Day temperature range outlook strip.
- **Side-by-Side City Comparison (`/compare`):** Compare any two Moroccan cities with temperature delta, AQI delta, winner badges (`Cleaner Air` / `Warmer Weather`), and grouped pollutant charts.
- **Bilingual & Accessible UX:** Instant **EN / FR** language switcher, **Dark / Light** theme toggle, **Metric (`°C / km/h`) ↔ Imperial (`°F / mph`)** unit toggle, region filtering, sorting, PWA support, and `localStorage` bookmarked favorites.

---

## Architecture Highlights

- **Server-Side API Layer (`src/app/api/`):**
  - `GET /api/cities` — Batched multi-coordinate Open-Meteo weather + air quality fetch (`next: { revalidate: 600 }`) with stale-safe in-memory fallback.
  - `GET /api/city` — Full telemetry, 24h hourly, and 7d daily forecast by featured slug or Moroccan `(lat, lon)`.
  - `GET /api/search?q=...` — Morocco-wide geocoding search via Open-Meteo Geocoding API (`countryCode=MA`).
  - `POST /api/ai-advisor` — Zod-validated Gemini advisory endpoint with deterministic WHO fallback.
- **Strict Runtime & Compile-Time Safety:** TypeScript `strict: true` + `noUncheckedIndexedAccess: true` + **Zod** validation on all external API payloads and route inputs.

---

## Local Setup

```bash
git clone https://github.com/tajemouti/weather-pollution-metrics.git
cd weather-pollution-metrics
git checkout morocco-edition
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (Optional)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | — | Google Gemini API key for AI-generated advisories. Falls back to rule-based WHO analysis if unset. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID used by `/api/ai-advisor`. |

---

## Deployment (Netlify)

This repository includes [`netlify.toml`](./netlify.toml) pre-configured for **Netlify's Next.js Runtime** (App Router, ISR `revalidate`, and `/api/*` Route Handlers).

---

## Verification & Testing

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

---

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.
