"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  Thermometer,
  Wind,
  Sparkles,
  Search,
  MapPin,
  Loader2,
  Compass,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type {
  CityDetailData,
  CitySummary,
  GeoSearchResult,
} from "@/types/weather";
import {
  findFeaturedCityBySlug,
  getCityDisplayName,
  getRegionDisplayName,
  slugifyCityName,
} from "@/lib/cities";
import {
  getSearchResultDisplayName,
  getSearchResultRegionName,
} from "@/lib/arabic-search";
import {
  celsiusToFahrenheit,
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { buildTravelComparisonVerdict } from "@/lib/morocco-insights";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { cn } from "@/lib/utils";

interface CompareClientProps {
  cities: CitySummary[];
  initialSlugA?: string;
  initialSlugB?: string;
}

const POPULAR_COMPARE_SLUGS = [
  "casablanca",
  "rabat",
  "marrakech",
  "tangier",
  "ifrane",
  "chefchaouen",
  "agadir",
  "dakhla",
];

interface HybridCityPickerProps {
  label: string;
  accentClass: string;
  selectedCity: CitySummary;
  featuredCities: CitySummary[];
  loading: boolean;
  onSelectFeatured: (slug: string) => void;
  onSelectSearched: (result: GeoSearchResult) => void;
}

function HybridCityPicker({
  label,
  accentClass,
  selectedCity,
  featuredCities,
  loading,
  onSelectFeatured,
  onSelectSearched,
}: HybridCityPickerProps) {
  const { locale, t } = usePreferences();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&lang=${locale}`,
          {
            signal: controller.signal,
          },
        );
        if (!res.ok) throw new Error("Search error");
        const data = (await res.json()) as { results?: GeoSearchResult[] };
        setResults(data.results ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") setResults([]);
      } finally {
        setSearching(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const popularItems = useMemo(
    () =>
      POPULAR_COMPARE_SLUGS.map((slug) =>
        featuredCities.find((c) => c.city.slug === slug),
      ).filter((c): c is CitySummary => Boolean(c)),
    [featuredCities],
  );

  return (
    <div ref={wrapperRef} className="flex-1 space-y-2.5 text-start">
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-bold", accentClass)}>
          {label}: {getCityDisplayName(selectedCity.city, locale)}
        </span>
        {loading && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7] dark:text-[#2DD4BF]" />
        )}
      </div>

      {/* Live Morocco-Wide Search Input */}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={t.compareSearchPlaceholder}
          className="w-full rounded-xl border border-sky-200/80 bg-white/95 py-2 pe-3 ps-9 text-start text-xs font-medium text-[#0F1E2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />

        {open && query.trim().length >= 2 && (
          <div className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-sky-200/80 bg-white/95 shadow-xl backdrop-blur-xl dark:border-teal-300/20 dark:bg-slate-900/95">
            {searching ? (
              <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7]" />
                <span>{t.searching}</span>
              </div>
            ) : results.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-slate-500">
                {t.noSearchResults}
              </div>
            ) : (
              <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {results.map((res) => (
                  <li key={res.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setQuery("");
                        const featured = findFeaturedCityBySlug(
                          slugifyCityName(res.name),
                        );
                        if (featured) {
                          onSelectFeatured(featured.slug);
                        } else {
                          onSelectSearched(res);
                        }
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-start text-xs transition-colors hover:bg-sky-50 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#0F1E2E] dark:text-slate-100">
                        <MapPin className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
                        <span>{getSearchResultDisplayName(res, locale)}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {getSearchResultRegionName(res, locale)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Quick-Select Popular Destination Chips */}
      <div className="flex flex-wrap gap-1.5">
        {popularItems.map((item) => {
          const active = item.city.slug === selectedCity.city.slug;
          return (
            <button
              key={item.city.slug}
              type="button"
              onClick={() => onSelectFeatured(item.city.slug)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                active
                  ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                  : "bg-slate-100 text-slate-700 hover:bg-sky-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
              )}
            >
              {getCityDisplayName(item.city, locale)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CompareClient({
  cities,
  initialSlugA,
  initialSlugB,
}: CompareClientProps) {
  const { locale, units, theme, t } = usePreferences();

  const initialA =
    cities.find((c) => c.city.slug === initialSlugA) ?? cities[0];
  const initialB =
    cities.find((c) => c.city.slug === initialSlugB) ??
    cities.find((c) => c.city.slug === "marrakech") ??
    cities[1] ??
    cities[0];

  const [cityA, setCityA] = useState<CitySummary | undefined>(initialA);
  const [cityB, setCityB] = useState<CitySummary | undefined>(initialB);
  const [detailA, setDetailA] = useState<CityDetailData | null>(null);
  const [detailB, setDetailB] = useState<CityDetailData | null>(null);
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);

  // Sync shareable URL query params when cities change
  useEffect(() => {
    if (!cityA || !cityB || typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("a", cityA.city.slug);
    params.set("b", cityB.city.slug);
    window.history.replaceState(null, "", `/compare?${params.toString()}`);
  }, [cityA, cityB]);

  // Load 7-day detail for both selected cities
  useEffect(() => {
    if (!cityA) return;
    let cancelled = false;
    const url = findFeaturedCityBySlug(cityA.city.slug)
      ? `/api/city?slug=${encodeURIComponent(cityA.city.slug)}`
      : `/api/city?lat=${cityA.city.lat}&lon=${cityA.city.lon}&name=${encodeURIComponent(cityA.city.name)}&region=${encodeURIComponent(cityA.city.regionName)}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: CityDetailData | null) => {
        if (!cancelled && d) setDetailA(d);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [cityA]);

  useEffect(() => {
    if (!cityB) return;
    let cancelled = false;
    const url = findFeaturedCityBySlug(cityB.city.slug)
      ? `/api/city?slug=${encodeURIComponent(cityB.city.slug)}`
      : `/api/city?lat=${cityB.city.lat}&lon=${cityB.city.lon}&name=${encodeURIComponent(cityB.city.name)}&region=${encodeURIComponent(cityB.city.regionName)}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: CityDetailData | null) => {
        if (!cancelled && d) setDetailB(d);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [cityB]);

  const handleSelectSearched = async (
    side: "A" | "B",
    result: GeoSearchResult,
  ) => {
    const setLoad = side === "A" ? setLoadingA : setLoadingB;
    const setCity = side === "A" ? setCityA : setCityB;
    const setDetail = side === "A" ? setDetailA : setDetailB;

    setLoad(true);
    try {
      const params = new URLSearchParams({
        lat: result.lat.toFixed(4),
        lon: result.lon.toFixed(4),
        name: result.name,
        region: result.regionName,
        tz: result.timezone || "Africa/Casablanca",
      });
      const res = await fetch(`/api/city?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load searched city");
      const data = (await res.json()) as CityDetailData;

      // Also resolve authentic dynamic photo if available
      try {
        const photoRes = await fetch(
          `/api/city-photo?name=${encodeURIComponent(result.name)}&region=${encodeURIComponent(result.regionName)}`,
        );
        if (photoRes.ok) {
          const photoData = (await photoRes.json()) as { imageUrl?: string };
          if (photoData.imageUrl) {
            data.city.imagePath = photoData.imageUrl;
          }
        }
      } catch {
        // keep region fallback image
      }

      setCity(data);
      setDetail(data);
    } finally {
      setLoad(false);
    }
  };

  if (!cityA || !cityB) {
    return (
      <div className="glass-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        {t.errorLoading}
      </div>
    );
  }

  const nameA = getCityDisplayName(cityA.city, locale);
  const nameB = getCityDisplayName(cityB.city, locale);

  const aqiCatA = classifyUsAqi(cityA.airQuality.usAqi);
  const aqiCatB = classifyUsAqi(cityB.airQuality.usAqi);

  const cleanerWinner =
    cityA.airQuality.usAqi < cityB.airQuality.usAqi
      ? nameA
      : cityB.airQuality.usAqi < cityA.airQuality.usAqi
        ? nameB
        : t.tie;

  const warmerWinner =
    cityA.current.temperatureC > cityB.current.temperatureC
      ? nameA
      : cityB.current.temperatureC > cityA.current.temperatureC
        ? nameB
        : t.tie;

  const breezierWinner =
    cityA.current.windSpeedKmh > cityB.current.windSpeedKmh
      ? nameA
      : cityB.current.windSpeedKmh > cityA.current.windSpeedKmh
        ? nameB
        : t.tie;

  const rawTempDiffC = Math.abs(
    cityA.current.temperatureC - cityB.current.temperatureC,
  );
  const tempDiffDisplay =
    units === "imperial"
      ? `${(celsiusToFahrenheit(rawTempDiffC) - 32).toFixed(1)}°F`
      : `${rawTempDiffC.toFixed(1)}°C`;

  const aqiDelta = Math.abs(cityA.airQuality.usAqi - cityB.airQuality.usAqi);
  const travelVerdict = buildTravelComparisonVerdict(cityA, cityB, locale);

  const pollutantChartData = [
    {
      pollutant: "PM2.5",
      [nameA]: cityA.airQuality.pollutants.pm2_5,
      [nameB]: cityB.airQuality.pollutants.pm2_5,
    },
    {
      pollutant: "PM10",
      [nameA]: cityA.airQuality.pollutants.pm10,
      [nameB]: cityB.airQuality.pollutants.pm10,
    },
    {
      pollutant: "O₃",
      [nameA]: cityA.airQuality.pollutants.ozone,
      [nameB]: cityB.airQuality.pollutants.ozone,
    },
    {
      pollutant: "NO₂",
      [nameA]: cityA.airQuality.pollutants.nitrogenDioxide,
      [nameB]: cityB.airQuality.pollutants.nitrogenDioxide,
    },
    {
      pollutant: "SO₂",
      [nameA]: cityA.airQuality.pollutants.sulphurDioxide,
      [nameB]: cityB.airQuality.pollutants.sulphurDioxide,
    },
  ];

  const sevenDayData =
    detailA && detailB
      ? detailA.daily.map((d, idx) => {
          const other = detailB.daily[idx];
          const valA =
            units === "imperial"
              ? Math.round(celsiusToFahrenheit(d.tempMaxC))
              : Math.round(d.tempMaxC);
          const valB = other
            ? units === "imperial"
              ? Math.round(celsiusToFahrenheit(other.tempMaxC))
              : Math.round(other.tempMaxC)
            : valA;
          return {
            day: d.date.slice(5),
            [nameA]: valA,
            [nameB]: valB,
          };
        })
      : [];

  const gridStroke = theme === "dark" ? "#1e293b" : "#e2e8f0";
  const axisTick = theme === "dark" ? "#94a3b8" : "#64748b";
  const tooltipBg = theme === "dark" ? "#0f172a" : "#ffffff";
  const tooltipBorder = theme === "dark" ? "#334155" : "#e2e8f0";

  const handleSwap = () => {
    setCityA(cityB);
    setCityB(cityA);
    setDetailA(detailB);
    setDetailB(detailA);
  };

  return (
    <div className="space-y-6">
      <div className="text-start">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.backToDashboard}</span>
        </Link>

        <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F1E2E] dark:text-white sm:text-3xl">
          {t.compareTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.compareSubtitle}
        </p>
      </div>

      {/* Universal Any-City Hybrid Pickers + Swap */}
      <section className="glass-card flex flex-col items-stretch gap-4 p-5 lg:flex-row lg:items-start">
        <HybridCityPicker
          label={t.cityA}
          accentClass="text-[#0284C7] dark:text-[#38BDF8]"
          selectedCity={cityA}
          featuredCities={cities}
          loading={loadingA}
          onSelectFeatured={(slug) => {
            const match = cities.find((c) => c.city.slug === slug);
            if (match) setCityA(match);
          }}
          onSelectSearched={(res) => void handleSelectSearched("A", res)}
        />

        <button
          type="button"
          onClick={handleSwap}
          aria-label={t.swapCities}
          title={t.swapCities}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 self-center rounded-xl border border-sky-200 bg-white px-3.5 text-xs font-bold text-[#0369A1] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-[#2DD4BF] dark:hover:bg-slate-800 lg:mt-6"
        >
          <ArrowLeftRight className="h-4 w-4" />
          <span className="lg:hidden">{t.swapCities}</span>
        </button>

        <HybridCityPicker
          label={t.cityB}
          accentClass="text-emerald-600 dark:text-[#2DD4BF]"
          selectedCity={cityB}
          featuredCities={cities}
          loading={loadingB}
          onSelectFeatured={(slug) => {
            const match = cities.find((c) => c.city.slug === slug);
            if (match) setCityB(match);
          }}
          onSelectSearched={(res) => void handleSelectSearched("B", res)}
        />
      </section>

      {/* Travel & Packing Verdict Banner */}
      <section className="glass-card flex items-start gap-3 border-s-4 border-s-[#0284C7] p-4 text-start dark:border-s-[#2DD4BF]">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-[#0284C7] dark:text-[#2DD4BF]">
          <Compass className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-[#0369A1] dark:text-[#2DD4BF]">
            {t.travelVerdictTitle}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[#0F1E2E] dark:text-slate-200">
            {travelVerdict}
          </p>
        </div>
      </section>

      {/* Winner & Delta Summary Strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-card p-4 text-start">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-[#2DD4BF]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.cleanerAir}</span>
          </div>
          <div className="mt-2 font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
            {cleanerWinner}
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            -{aqiDelta} AQI
          </div>
        </div>

        <div className="glass-card p-4 text-start">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Award className="h-3.5 w-3.5" />
            <span>{t.warmerWeather}</span>
          </div>
          <div className="mt-2 font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
            {warmerWinner}
          </div>
          <div dir="ltr" className="inline-block font-mono text-xs text-slate-500 dark:text-slate-400">
            +{tempDiffDisplay}
          </div>
        </div>

        <div className="glass-card p-4 text-start">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Wind className="h-3.5 w-3.5 text-[#0284C7]" />
            <span>{t.breezierCity}</span>
          </div>
          <div className="mt-2 font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
            {breezierWinner}
          </div>
        </div>

        <div className="glass-card p-4 text-start">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Thermometer className="h-3.5 w-3.5 text-indigo-500" />
            <span>{t.tempDelta}</span>
          </div>
          <div dir="ltr" className="mt-2 inline-block font-mono text-xl font-bold tabular-nums text-[#0F1E2E] dark:text-white">
            Δ {tempDiffDisplay}
          </div>
        </div>
      </section>

      {/* Side-by-Side Photo Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { item: cityA, name: nameA, aqiCat: aqiCatA, accent: "border-t-[#0284C7]" },
          { item: cityB, name: nameB, aqiCat: aqiCatB, accent: "border-t-emerald-500" },
        ].map(({ item, name, aqiCat, accent }) => {
          const cond = getWeatherCondition(item.current.weatherCode, locale);
          const detailHref = findFeaturedCityBySlug(item.city.slug)
            ? `/city/${item.city.slug}`
            : `/city/${item.city.slug}?lat=${item.city.lat.toFixed(4)}&lon=${item.city.lon.toFixed(4)}&name=${encodeURIComponent(item.city.name)}&region=${encodeURIComponent(item.city.regionName)}`;

          return (
            <div
              key={item.city.slug + accent}
              className={cn("glass-card overflow-hidden border-t-4", accent)}
            >
              {/* City Photo Strip */}
              <div className="relative h-28 w-full">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${item.city.imagePath}), linear-gradient(135deg, #0369a1 0%, #c2410c 100%)`,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E2E]/80 via-[#0F1E2E]/25 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between">
                  <div className="text-start">
                    <Link
                      href={detailHref}
                      className="font-display text-xl font-bold text-white hover:underline"
                    >
                      {name}
                    </Link>
                    <p className="text-xs text-sky-100/90">
                      {getRegionDisplayName(item.city, locale)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border bg-white/90 px-2.5 py-1 text-xs font-bold dark:bg-slate-900/90",
                      aqiCat.pillClass,
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)} />
                    {t.usAqi} {item.airQuality.usAqi}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="mb-4 flex items-center gap-3">
                  <WeatherIcon
                    code={item.current.weatherCode}
                    className="h-11 w-11"
                  />
                  <div className="text-start">
                    <div
                      dir="ltr"
                      className="inline-block font-mono text-3xl font-extrabold tabular-nums text-[#0F1E2E] dark:text-white"
                    >
                      {formatTemperature(item.current.temperatureC, units)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {cond.label} · {t.feelsLike}{" "}
                      <span dir="ltr" className="inline-block font-mono">
                        {formatTemperature(item.current.feelsLikeC, units)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-3 font-mono text-xs dark:border-slate-800">
                  <div>
                    <span className="block text-[10px] text-slate-500">{t.humidity}</span>
                    <strong className="text-[#0F1E2E] dark:text-slate-100">
                      {item.current.humidity}%
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">{t.wind}</span>
                    <strong dir="ltr" className="inline-block text-[#0F1E2E] dark:text-slate-100">
                      {formatWindSpeed(item.current.windSpeedKmh, units)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">{t.uvIndex}</span>
                    <strong className="text-[#0F1E2E] dark:text-slate-100">
                      {item.current.uvIndex}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 7-Day High Temperature Comparison Chart */}
      {sevenDayData.length > 0 && (
        <section className="glass-card p-5">
          <h2 className="mb-4 font-display text-base font-bold text-[#0F1E2E] dark:text-white">
            {t.sevenDayComparison}
          </h2>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={sevenDayData}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: axisTick }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: axisTick }}
                  tickLine={false}
                  axisLine={false}
                  unit={units === "imperial" ? "°F" : "°C"}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey={nameA}
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey={nameB}
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Pollutant Comparison Grouped Bar Chart */}
      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-[#0F1E2E] dark:text-white">
          {t.pollutantComparison}
        </h2>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pollutantChartData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="pollutant"
                tick={{ fontSize: 12, fill: axisTick }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
                unit=" µg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey={nameA} fill="#0284c7" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey={nameB} fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
