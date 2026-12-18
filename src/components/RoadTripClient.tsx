"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Route,
  Search,
  MapPin,
  Loader2,
  Wind,
  AlertTriangle,
  ShieldCheck,
  Navigation,
} from "lucide-react";
import type { CitySummary, GeoSearchResult } from "@/types/weather";
import {
  ROAD_TRIP_PRESETS,
  buildCustomRouteStops,
  estimateRoadDistanceKm,
  evaluateRoadTripHazards,
  type RoadTripStopInput,
} from "@/lib/creative-insights";
import {
  getSearchResultDisplayName,
  getSearchResultRegionName,
} from "@/lib/arabic-search";
import {
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { findFeaturedCityBySlug, slugifyCityName } from "@/lib/cities";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { cn } from "@/lib/utils";

interface StopPickerProps {
  label: string;
  selected: RoadTripStopInput;
  onSelect: (stop: RoadTripStopInput) => void;
}

function StopPicker({ label, selected, onSelect }: StopPickerProps) {
  const { locale, t } = usePreferences();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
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
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("search failed");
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

  const selectedLabel =
    locale === "ar"
      ? selected.nameAr || selected.name
      : locale === "fr"
        ? selected.nameFr || selected.name
        : selected.name;

  return (
    <div ref={ref} className="relative flex-1 space-y-1.5 text-start">
      <div className="text-xs font-bold text-[#0369A1] dark:text-[#2DD4BF]">
        {label}: {selectedLabel}
      </div>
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
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setQuery("");
                        const feat = findFeaturedCityBySlug(slugifyCityName(r.name));
                        onSelect({
                          name: r.name,
                          nameFr: r.nameFr ?? feat?.nameFr ?? r.name,
                          nameAr: r.nameAr ?? feat?.nameAr ?? r.name,
                          lat: r.lat,
                          lon: r.lon,
                          slug: feat?.slug,
                        });
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-start text-xs hover:bg-sky-50 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#0F1E2E] dark:text-slate-100">
                        <MapPin className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
                        <span>{getSearchResultDisplayName(r, locale)}</span>
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {getSearchResultRegionName(r, locale)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function RoadTripClient() {
  const { locale, units, t } = usePreferences();

  const defaultPreset = ROAD_TRIP_PRESETS[0]!;
  const [activePresetId, setActivePresetId] = useState<string | null>(
    defaultPreset.id,
  );
  const [stops, setStops] = useState<RoadTripStopInput[]>(defaultPreset.stops);
  const [stopData, setStopData] = useState<CitySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCorridor = useCallback(async (routeStops: RoadTripStopInput[]) => {
    setLoading(true);
    try {
      const results = await Promise.all(
        routeStops.map(async (stop) => {
          const url = stop.slug
            ? `/api/city?slug=${encodeURIComponent(stop.slug)}`
            : `/api/city?lat=${stop.lat.toFixed(4)}&lon=${stop.lon.toFixed(4)}&name=${encodeURIComponent(stop.name)}`;
          const res = await fetch(url);
          if (!res.ok) return null;
          const data = (await res.json()) as CitySummary;
          return {
            ...data,
            city: {
              ...data.city,
              nameFr: stop.nameFr ?? data.city.nameFr,
              nameAr: stop.nameAr ?? data.city.nameAr,
            },
          };
        }),
      );
      setStopData(results.filter((r): r is CitySummary => Boolean(r)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCorridor(stops);
  }, [stops, loadCorridor]);

  const originStop = stops[0]!;
  const destStop = stops[stops.length - 1]!;
  const distanceKm = estimateRoadDistanceKm(stops);
  const advisory = evaluateRoadTripHazards(stopData);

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

        <div className="mt-3 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 text-[#0284C7] dark:text-[#2DD4BF]">
            <Route className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F1E2E] dark:text-white sm:text-3xl">
              {t.roadTripTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.roadTripSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Iconic Moroccan Route Presets */}
      <section className="space-y-2.5 text-start">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.roadTripPresets}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ROAD_TRIP_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setActivePresetId(preset.id);
                  setStops(preset.stops);
                }}
                className={cn(
                  "glass-card p-4 text-start transition-all hover:-translate-y-0.5",
                  active &&
                    "border-[#0284C7] ring-2 ring-[#0284C7]/25 dark:border-[#2DD4BF] dark:ring-[#2DD4BF]/25",
                )}
              >
                <div className="font-display text-sm font-bold text-[#0F1E2E] dark:text-white">
                  {preset.title[locale]}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {preset.subtitle[locale]}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Origin & Destination Pickers */}
      <section className="glass-card flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <StopPicker
          label={t.roadTripOrigin}
          selected={originStop}
          onSelect={(newOrigin) => {
            setActivePresetId(null);
            setStops(buildCustomRouteStops(newOrigin, destStop));
          }}
        />
        <StopPicker
          label={t.roadTripDestination}
          selected={destStop}
          onSelect={(newDest) => {
            setActivePresetId(null);
            setStops(buildCustomRouteStops(originStop, newDest));
          }}
        />
        <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-2.5 text-center dark:border-teal-300/20 dark:bg-slate-900/70">
          <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t.roadTripEstimatedDist}
          </div>
          <div dir="ltr" className="font-mono text-lg font-extrabold text-[#0369A1] dark:text-[#2DD4BF]">
            ~{distanceKm} km
          </div>
        </div>
      </section>

      {/* Driving Advisory Banner */}
      {!loading && stopData.length > 0 && (
        <section
          className={cn(
            "glass-card flex items-start gap-3 border-s-4 p-5 text-start",
            advisory.level === "clear"
              ? "border-s-emerald-500"
              : advisory.level === "caution"
                ? "border-s-amber-500"
                : "border-s-rose-500",
          )}
        >
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              advisory.level === "clear"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : advisory.level === "caution"
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-400",
            )}
          >
            {advisory.level === "clear" ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {t.roadTripDrivingAdvisory}
            </div>
            <p className="text-sm font-medium text-[#0F1E2E] dark:text-slate-100">
              {advisory.summary[locale]}
            </p>
            {advisory.hazards.length > 0 && (
              <ul className="list-inside list-disc space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {advisory.hazards.map((h, idx) => (
                  <li key={idx}>{h[locale]}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Visual Route Weather Timeline */}
      {loading ? (
        <div className="glass-card flex items-center justify-center gap-3 p-12 text-sm text-slate-600 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#0284C7] dark:text-[#2DD4BF]" />
          <span>{t.roadTripLoading}</span>
        </div>
      ) : (
        <section className="relative space-y-4">
          {stopData.map((item, idx) => {
            const cond = getWeatherCondition(item.current.weatherCode, locale);
            const aqiCat = classifyUsAqi(item.airQuality.usAqi);
            const stopName =
              locale === "ar"
                ? item.city.nameAr || item.city.name
                : locale === "fr"
                  ? item.city.nameFr || item.city.name
                  : item.city.name;
            const href = findFeaturedCityBySlug(item.city.slug)
              ? `/city/${item.city.slug}`
              : `/city/${item.city.slug}?lat=${item.city.lat.toFixed(4)}&lon=${item.city.lon.toFixed(4)}&name=${encodeURIComponent(item.city.name)}`;

            return (
              <Link
                key={`${item.city.slug}-${idx}`}
                href={href}
                className="glass-card-interactive flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0369A1] font-mono text-sm font-extrabold text-white dark:bg-[#2DD4BF] dark:text-[#071220]">
                    {idx + 1}
                  </div>
                  <WeatherIcon
                    code={item.current.weatherCode}
                    className="h-10 w-10 shrink-0"
                  />
                  <div className="text-start">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
                        {stopName}
                      </span>
                      {idx === 0 && (
                        <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-[#0369A1] dark:text-[#38BDF8]">
                          {t.roadTripOrigin}
                        </span>
                      )}
                      {idx === stopData.length - 1 && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-[#2DD4BF]">
                          {t.roadTripDestination}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {cond.label} · PM10 {item.airQuality.pollutants.pm10} µg/m³
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                  <span
                    dir="ltr"
                    className="text-2xl font-extrabold tabular-nums text-[#0F1E2E] dark:text-white"
                  >
                    {formatTemperature(item.current.temperatureC, units)}
                  </span>

                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Wind className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                    <span dir="ltr">
                      {formatWindSpeed(
                        item.current.windGustsKmh ?? item.current.windSpeedKmh,
                        units,
                      )}
                    </span>
                  </span>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-bold",
                      aqiCat.pillClass,
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)} />
                    AQI {item.airQuality.usAqi}
                  </span>

                  <Navigation className="hidden h-4 w-4 text-slate-400 sm:block" />
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
