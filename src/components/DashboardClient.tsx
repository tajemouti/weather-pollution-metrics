"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Star,
  ArrowUpRight,
  Wind,
  Droplets,
  Sun,
  AlertTriangle,
  RefreshCw,
  SlidersHorizontal,
  Activity,
  Thermometer,
  Sparkles,
} from "lucide-react";
import type { CitySummary, Region } from "@/types/weather";
import { REGIONS } from "@/lib/cities";
import {
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { cn } from "@/lib/utils";

type SortOption = "aqi-asc" | "aqi-desc" | "temp-desc" | "temp-asc" | "name";

interface DashboardClientProps {
  initialCities: CitySummary[];
  initialError?: string | null;
}

export function DashboardClient({
  initialCities,
  initialError,
}: DashboardClientProps) {
  const { locale, units, t, favorites, toggleFavorite, isFavorite } =
    usePreferences();

  const [cities, setCities] = useState<CitySummary[]>(initialCities);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedRegion, setSelectedRegion] = useState<"All" | Region>("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("aqi-asc");

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/cities");
      if (!res.ok) throw new Error("Failed to refresh");
      const data = (await res.json()) as { cities: CitySummary[] };
      setCities(data.cities);
    } catch {
      setError(t.errorLoading);
    } finally {
      setRefreshing(false);
    }
  };

  const hasStale = cities.some((c) => c.isStale);

  const nationalStats = useMemo(() => {
    if (cities.length === 0) return null;
    const sortedByAqi = [...cities].sort(
      (a, b) => a.airQuality.usAqi - b.airQuality.usAqi,
    );
    const cleanest = sortedByAqi[0];
    const highest = sortedByAqi[sortedByAqi.length - 1];
    const meanTempC =
      cities.reduce((acc, c) => acc + c.current.temperatureC, 0) / cities.length;
    return { cleanest, highest, meanTempC };
  }, [cities]);

  const filteredCities = useMemo(() => {
    return cities
      .filter((item) => {
        if (selectedRegion !== "All" && item.city.region !== selectedRegion) {
          return false;
        }
        if (favoritesOnly && !favorites.includes(item.city.slug)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "aqi-asc":
            return a.airQuality.usAqi - b.airQuality.usAqi;
          case "aqi-desc":
            return b.airQuality.usAqi - a.airQuality.usAqi;
          case "temp-desc":
            return b.current.temperatureC - a.current.temperatureC;
          case "temp-asc":
            return a.current.temperatureC - b.current.temperatureC;
          case "name":
            return a.city.name.localeCompare(b.city.name);
        }
      });
  }, [cities, selectedRegion, favoritesOnly, favorites, sortBy]);

  return (
    <div className="space-y-8">
      {/* Hero Header & National Snapshot */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              <span>{t.nationalOverview}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.appTagline}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.dataSourceNote}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 md:self-auto"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
            />
            <span>{t.refreshAdvisory}</span>
          </button>
        </div>

        {hasStale && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{t.staleBanner}</span>
          </div>
        )}

        {/* KPI Cards */}
        {nationalStats && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="glass-card p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.cleanestAir}</span>
                <Sparkles className="h-4 w-4 text-emerald-500" />
              </div>
              {nationalStats.cleanest && (
                <div className="mt-2">
                  <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {locale === "fr"
                      ? nationalStats.cleanest.city.nameFr
                      : nationalStats.cleanest.city.name}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-emerald-600 dark:text-emerald-400">
                    {t.usAqi} {nationalStats.cleanest.airQuality.usAqi} ·{" "}
                    {nationalStats.cleanest.city.provinceCode}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.highestAqi}</span>
                <Activity className="h-4 w-4 text-amber-500" />
              </div>
              {nationalStats.highest && (
                <div className="mt-2">
                  <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {locale === "fr"
                      ? nationalStats.highest.city.nameFr
                      : nationalStats.highest.city.name}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-amber-600 dark:text-amber-400">
                    {t.usAqi} {nationalStats.highest.airQuality.usAqi} ·{" "}
                    {nationalStats.highest.city.provinceCode}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{t.nationalAvgTemp}</span>
                <Thermometer className="h-4 w-4 text-sky-500" />
              </div>
              <div className="mt-2">
                <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatTemperature(nationalStats.meanTempC, units)}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {cities.length} {t.monitoredCities.toLowerCase()}
                </div>
              </div>
            </div>

            <Link
              href="/compare"
              className="glass-card group flex flex-col justify-between p-4 hover:border-sky-500/40"
            >
              <div className="flex items-center justify-between text-xs font-medium text-sky-600 dark:text-sky-400">
                <span>{t.compareCities}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                {locale === "fr"
                  ? "Comparez deux villes canadiennes côte à côte"
                  : "Compare any two Canadian cities side-by-side"}
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* Filter & Sort Controls */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/75 bg-white/70 p-3 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/50 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            const label =
              region === "All" ? t.regionAll : t.regions[region];
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                )}
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
              favoritesOnly
                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
            )}
          >
            <Star
              className={cn(
                "h-3.5 w-3.5",
                favoritesOnly && "fill-amber-400 text-amber-400",
              )}
            />
            <span>
              {t.favoritesOnly} ({favorites.length})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-auto">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          <label htmlFor="sort-cities" className="sr-only">
            {t.sortLabel}
          </label>
          <select
            id="sort-cities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="aqi-asc">{t.sortCleanest}</option>
            <option value="aqi-desc">{t.sortMostPolluted}</option>
            <option value="temp-desc">{t.sortWarmest}</option>
            <option value="temp-asc">{t.sortColdest}</option>
            <option value="name">{t.sortName}</option>
          </select>
        </div>
      </section>

      {/* Error State */}
      {error && cities.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center gap-3 p-10 text-center">
          <AlertTriangle className="h-8 w-8 text-amber-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600"
          >
            {t.retry}
          </button>
        </div>
      )}

      {/* City Cards Grid */}
      {filteredCities.length === 0 && !error ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {favoritesOnly
            ? locale === "fr"
              ? "Aucune ville enregistrée dans vos favoris. Cliquez sur l'étoile d'une ville pour la sauvegarder."
              : "No bookmarked cities yet. Click the star icon on any city card to save it."
            : t.noSearchResults}
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCities.map((item) => {
            const aqiCat = classifyUsAqi(item.airQuality.usAqi);
            const condition = getWeatherCondition(
              item.current.weatherCode,
              locale,
            );
            const fav = isFavorite(item.city.slug);
            const displayName =
              locale === "fr" ? item.city.nameFr : item.city.name;
            const displayProvince =
              locale === "fr" ? item.city.provinceFr : item.city.province;

            return (
              <div
                key={item.city.slug}
                className="glass-card group relative flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md dark:hover:border-sky-500/40"
              >
                {/* Top Row */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/city/${item.city.slug}`}
                        className="text-lg font-bold tracking-tight text-slate-900 after:absolute after:inset-0 dark:text-white"
                      >
                        {displayName}
                      </Link>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {item.city.provinceCode}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {displayProvince} · {t.regions[item.city.region]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(item.city.slug);
                    }}
                    aria-label={fav ? t.removeFromFavorites : t.addToFavorites}
                    className="relative z-10 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4",
                        fav && "fill-amber-400 text-amber-400",
                      )}
                    />
                  </button>
                </div>

                {/* Middle Weather + AQI */}
                <div className="my-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <WeatherIcon
                      code={item.current.weatherCode}
                      className="h-10 w-10 shrink-0"
                    />
                    <div>
                      <div className="font-mono text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                        {formatTemperature(item.current.temperatureC, units)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {condition.label} · {t.feelsLike}{" "}
                        <span className="font-mono tabular-nums">
                          {formatTemperature(item.current.feelsLikeC, units)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                        aqiCat.pillClass,
                      )}
                    >
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)}
                      />
                      <span className="font-mono tabular-nums">
                        {item.airQuality.usAqi}
                      </span>
                      <span>{aqiCat.shortLabel[locale]}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      PM2.5 {item.airQuality.pollutants.pm2_5} µg/m³
                    </span>
                  </div>
                </div>

                {/* Bottom Telemetry Strip */}
                <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Wind className="h-3.5 w-3.5 text-sky-500" />
                      {formatWindSpeed(item.current.windSpeedKmh, units)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5 text-cyan-500" />
                      {item.current.humidity}%
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sun className="h-3.5 w-3.5 text-amber-500" />
                      UV {item.current.uvIndex}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-600 transition-transform group-hover:translate-x-0.5 dark:text-sky-400">
                    {t.viewDetails}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
