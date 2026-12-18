"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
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
  Loader2,
  Search,
  ChevronDown,
  ChevronUp,
  LocateFixed,
  Map as MapIcon,
  X,
} from "lucide-react";
import type { CitySummary, FavoriteCityItem, Region } from "@/types/weather";
import {
  INITIAL_VISIBLE_CITIES,
  REGIONS,
  findNearestFeaturedCity,
  getCityDisplayName,
  getNextVisibleCount,
  getRegionDisplayName,
  isInsideMorocco,
  sliceVisibleCities,
} from "@/lib/cities";
import {
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { getHeroScene } from "@/lib/scenes";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { isPlainLeftClick } from "@/lib/navigation-state";
import { WeatherIcon } from "@/components/WeatherIcon";
import { AtmosphereLayer } from "@/components/AtmosphereLayer";
import { cn } from "@/lib/utils";

const MoroccoMap = dynamic(
  () => import("@/components/MoroccoMap").then((mod) => mod.MoroccoMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50/50 dark:border-teal-300/20 dark:bg-slate-900/50 sm:h-[420px]">
        <Loader2 className="h-6 w-6 animate-spin text-[#0284C7] dark:text-[#2DD4BF]" />
      </div>
    ),
  },
);

type SortOption = "aqi-asc" | "aqi-desc" | "temp-desc" | "temp-asc" | "name";

interface DashboardClientProps {
  initialCities: CitySummary[];
  initialError?: string | null;
}

export function DashboardClient({
  initialCities,
  initialError,
}: DashboardClientProps) {
  const {
    locale,
    units,
    theme,
    t,
    favorites,
    favoriteItems,
    toggleFavorite,
    isFavorite,
  } = usePreferences();
  const { isNavigating, navigatingSlug, startNavigation } =
    useNavigationProgress();
  const router = useRouter();

  const [cities, setCities] = useState<CitySummary[]>(initialCities);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedRegion, setSelectedRegion] = useState<"All" | Region>("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("aqi-asc");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_CITIES);
  const [showMap, setShowMap] = useState(true);

  const [locating, setLocating] = useState(false);
  const [geoToast, setGeoToast] = useState<string | null>(null);

  const heroScene = getHeroScene(theme);

  const citiesBySlug = useMemo(
    () => new Map(cities.map((c) => [c.city.slug, c])),
    [cities],
  );

  const handleFocusGlobalSearch = () => {
    const input = document.getElementById(
      "global-city-search",
    ) as HTMLInputElement | null;
    if (input) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        input.focus();
      }, 220);
    }
  };

  const handleNearMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoToast(t.nearMeDenied);
      return;
    }
    setLocating(true);
    setGeoToast(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        if (!isInsideMorocco(latitude, longitude)) {
          setGeoToast(t.nearMeOutsideMorocco);
          return;
        }
        const { city, distanceKm } = findNearestFeaturedCity(latitude, longitude);
        if (distanceKm <= 35) {
          startNavigation(city.slug);
          router.push(`/city/${city.slug}`);
        } else {
          const params = new URLSearchParams({
            lat: latitude.toFixed(4),
            lon: longitude.toFixed(4),
            name: getCityDisplayName(city, locale),
            region: city.regionName,
            tz: "Africa/Casablanca",
          });
          startNavigation("my-location");
          router.push(`/city/my-location?${params.toString()}`);
        }
      },
      () => {
        setLocating(false);
        setGeoToast(t.nearMeDenied);
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300_000 },
    );
  };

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
            return getCityDisplayName(a.city, locale).localeCompare(
              getCityDisplayName(b.city, locale),
              locale,
            );
        }
      });
  }, [cities, selectedRegion, favoritesOnly, favorites, sortBy, locale]);

  const {
    visible: visibleCities,
    hasMore,
    remainingCount,
    canShowLess,
  } = useMemo(
    () => sliceVisibleCities(filteredCities, visibleCount),
    [filteredCities, visibleCount],
  );

  const buildFavoriteHref = (fav: FavoriteCityItem): string => {
    if (citiesBySlug.has(fav.slug)) {
      return `/city/${fav.slug}`;
    }
    if (typeof fav.lat === "number" && typeof fav.lon === "number") {
      const params = new URLSearchParams({
        lat: fav.lat.toFixed(4),
        lon: fav.lon.toFixed(4),
        name: fav.name,
        region: fav.regionName || "Morocco",
        tz: fav.timezone || "Africa/Casablanca",
      });
      return `/city/${fav.slug}?${params.toString()}`;
    }
    return `/city/${fav.slug}`;
  };

  return (
    <div className="space-y-8">
      {/* Scenic High Atlas / Saharan Night Hero Banner */}
      <section className="group/hero relative overflow-hidden rounded-3xl border border-white/70 shadow-[0_18px_50px_rgba(15,30,46,0.12)] dark:border-teal-300/20 dark:shadow-[0_20px_60px_rgba(2,8,20,0.6)]">
        <div
          role="img"
          aria-label={heroScene.alt[locale]}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover/hero:scale-[1.03]"
          style={{
            backgroundImage: `url(${heroScene.imagePath}), ${heroScene.fallbackGradient}`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#0F1E2E]/55 via-[#0F1E2E]/40 to-[#0F1E2E]/75 dark:from-[#071220]/70 dark:via-[#071220]/45 dark:to-[#071220]/85" />

        <AtmosphereLayer
          effect={heroScene.effect}
          isDark={theme === "dark"}
        />

        <div className="relative z-10 space-y-6 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2 text-start">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#059669] ring-2 ring-white/60" />
                <span>{t.nationalOverview}</span>
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                {t.appTagline}
              </h1>
              <p className="text-sm text-sky-100/90">
                {t.dataSourceNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={handleNearMe}
                disabled={locating}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#0284C7]/80 px-4 py-2 text-xs font-bold text-white shadow-sm backdrop-blur-md transition-all hover:bg-[#0284C7] disabled:opacity-60"
              >
                {locating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5" />
                )}
                <span>{locating ? t.locating : t.nearMe}</span>
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/30 disabled:opacity-60"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                />
                <span>{t.refreshAdvisory}</span>
              </button>
            </div>
          </div>

          {/* Non-blocking Geolocation Toast */}
          {geoToast && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/50 bg-[#0F1E2E]/80 px-4 py-3 text-xs text-amber-100 backdrop-blur-md"
            >
              <span>{geoToast}</span>
              <div className="flex items-center gap-2">
                <Link
                  href="/city/rabat"
                  onClick={() => startNavigation("rabat")}
                  className="rounded-lg bg-amber-400 px-3 py-1 font-bold text-[#0F1E2E] hover:bg-amber-300"
                >
                  {t.jumpToRabat}
                </Link>
                <button
                  type="button"
                  onClick={() => setGeoToast(null)}
                  aria-label={t.cancel}
                  className="rounded p-1 text-amber-200 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {hasStale && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-500/20 px-4 py-2.5 text-xs text-amber-100 backdrop-blur-md">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{t.staleBanner}</span>
            </div>
          )}

          {/* Frosted KPI Cards */}
          {nationalStats && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/45 bg-white/80 p-4 text-start backdrop-blur-md transition-transform hover:-translate-y-0.5 dark:border-teal-300/20 dark:bg-slate-900/70">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>{t.cleanestAir}</span>
                  <Sparkles className="h-4 w-4 text-emerald-600 dark:text-[#2DD4BF]" />
                </div>
                {nationalStats.cleanest && (
                  <div className="mt-2">
                    <div className="font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
                      {getCityDisplayName(nationalStats.cleanest.city, locale)}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-[#2DD4BF]">
                      {t.usAqi} {nationalStats.cleanest.airQuality.usAqi} ·{" "}
                      {nationalStats.cleanest.city.regionCode}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/45 bg-white/80 p-4 text-start backdrop-blur-md transition-transform hover:-translate-y-0.5 dark:border-teal-300/20 dark:bg-slate-900/70">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>{t.highestAqi}</span>
                  <Activity className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                {nationalStats.highest && (
                  <div className="mt-2">
                    <div className="font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
                      {getCityDisplayName(nationalStats.highest.city, locale)}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {t.usAqi} {nationalStats.highest.airQuality.usAqi} ·{" "}
                      {nationalStats.highest.city.regionCode}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/45 bg-white/80 p-4 text-start backdrop-blur-md transition-transform hover:-translate-y-0.5 dark:border-teal-300/20 dark:bg-slate-900/70">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>{t.nationalAvgTemp}</span>
                  <Thermometer className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />
                </div>
                <div className="mt-2">
                  <div
                    dir="ltr"
                    className="inline-block font-mono text-lg font-bold tabular-nums text-[#0F1E2E] dark:text-white"
                  >
                    {formatTemperature(nationalStats.meanTempC, units)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {cities.length} {t.monitoredCities.toLowerCase()}
                  </div>
                </div>
              </div>

              <Link
                href="/compare"
                className="group flex flex-col justify-between rounded-2xl border border-white/45 bg-white/80 p-4 text-start backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#C2410C]/45 dark:border-teal-300/20 dark:bg-slate-900/70 dark:hover:border-[#2DD4BF]/50"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#0369A1] dark:text-[#2DD4BF]">
                  <span>{t.compareCities}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                </div>
                <div className="mt-2 line-clamp-2 text-xs text-slate-700 dark:text-slate-300">
                  {t.compareSubtitle}
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Pinned Favorite Cities Strip */}
      {favoriteItems.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
              {t.pinnedFavoritesTitle}
            </h2>
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
              {favoriteItems.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteItems.map((fav) => {
              const live = citiesBySlug.get(fav.slug);
              const favName = live
                ? getCityDisplayName(live.city, locale)
                : locale === "ar"
                  ? fav.nameAr || fav.name
                  : locale === "fr"
                    ? fav.nameFr || fav.name
                    : fav.name;
              const aqiCat = live ? classifyUsAqi(live.airQuality.usAqi) : null;
              const href = buildFavoriteHref(fav);

              return (
                <div
                  key={fav.slug}
                  className="glass-card relative flex items-center justify-between gap-2 p-3.5 transition-all hover:border-amber-400/60"
                >
                  <Link
                    href={href}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      if (isNavigating) {
                        e.preventDefault();
                        return;
                      }
                      startNavigation(fav.slug);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 after:absolute after:inset-0"
                  >
                    {live ? (
                      <WeatherIcon
                        code={live.current.weatherCode}
                        className="h-7 w-7 shrink-0"
                      />
                    ) : (
                      <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-400" />
                    )}
                    <div className="min-w-0 text-start">
                      <div className="truncate font-display text-sm font-bold text-[#0F1E2E] dark:text-white">
                        {favName}
                      </div>
                      {live && aqiCat ? (
                        <div className="flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                          <span dir="ltr">
                            {formatTemperature(live.current.temperatureC, units)}
                          </span>
                          <span>·</span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.2 text-[10px] font-bold",
                              aqiCat.pillClass,
                            )}
                          >
                            {live.airQuality.usAqi}
                          </span>
                        </div>
                      ) : (
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {fav.regionName || t.countryName}
                        </div>
                      )}
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(fav);
                    }}
                    aria-label={`${t.unpinCity} ${favName}`}
                    className="relative z-10 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Keyless Morocco Weather & AQI Map */}
      {cities.length > 0 && (
        <section className="glass-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-start">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-[#0284C7] dark:text-[#2DD4BF]">
                <MapIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
                  {t.mapTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.mapSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMap((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {showMap ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>{t.mapToggleHide}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>{t.mapToggleShow}</span>
                </>
              )}
            </button>
          </div>

          {showMap && (
            <div className="mt-4">
              <MoroccoMap cities={cities} />
            </div>
          )}
        </section>
      )}

      {/* Major Moroccan Cities Header + Search-Any-City Callout Hint */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-extrabold tracking-tight text-[#0F1E2E] dark:text-white sm:text-2xl">
              {t.majorCitiesHeading}
            </h2>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0369A1] dark:bg-slate-800 dark:text-[#2DD4BF]">
              {filteredCities.length}
            </span>
          </div>
        </div>

        {/* Subtle Search-Any-City Callout Hint */}
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-start text-xs text-[#0F1E2E] backdrop-blur-sm dark:border-teal-300/20 dark:bg-slate-900/60 dark:text-slate-200 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#0284C7] dark:text-[#2DD4BF]" />
            <span>{t.searchHintText}</span>
          </div>
          <button
            type="button"
            onClick={handleFocusGlobalSearch}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7] dark:bg-[#2DD4BF] dark:text-[#071220] dark:hover:bg-[#5EEAD4]"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{t.searchHintCta}</span>
          </button>
        </div>
      </section>

      {/* Filter & Sort Controls */}
      <section className="glass-card flex flex-col justify-between gap-3 p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            const label =
              region === "All" ? t.regionAll : t.regions[region];
            return (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setSelectedRegion(region);
                  setVisibleCount(INITIAL_VISIBLE_CITIES);
                }}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#0369A1] text-white shadow-sm ring-1 ring-[#C2410C]/30 dark:bg-[#2DD4BF] dark:text-[#071220] dark:ring-0"
                    : "text-[#0F1E2E]/80 hover:bg-sky-100/70 dark:text-slate-300 dark:hover:bg-slate-800/80",
                )}
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setFavoritesOnly((prev) => !prev);
              setVisibleCount(INITIAL_VISIBLE_CITIES);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
              favoritesOnly
                ? "border-[#C2410C]/35 bg-[#C2410C]/10 text-[#C2410C] dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300"
                : "border-transparent text-[#0F1E2E]/80 hover:bg-sky-100/70 dark:text-slate-300 dark:hover:bg-slate-800/80",
            )}
          >
            <Star
              className={cn(
                "h-3.5 w-3.5",
                favoritesOnly &&
                  "fill-[#C2410C] text-[#C2410C] dark:fill-amber-400 dark:text-amber-400",
              )}
            />
            <span>
              {t.favoritesOnly} ({favorites.length})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-auto">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <label htmlFor="sort-cities" className="sr-only">
            {t.sortLabel}
          </label>
          <select
            id="sort-cities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-sky-200/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
            className="rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369A1]"
          >
            {t.retry}
          </button>
        </div>
      )}

      {/* City Cards Grid (100% Full-Card Clickable) */}
      {visibleCities.length === 0 && !error ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {favoritesOnly
            ? locale === "ar"
              ? "لا توجد مدن محفوظة في المفضلة بعد. انقر على أيقونة النجمة لحفظ أي مدينة."
              : locale === "fr"
                ? "Aucune ville enregistrée dans vos favoris. Cliquez sur l'étoile d'une ville pour la sauvegarder."
                : "No bookmarked cities yet. Click the star icon on any city card to save it."
            : t.noSearchResults}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCities.map((item) => {
              const aqiCat = classifyUsAqi(item.airQuality.usAqi);
              const condition = getWeatherCondition(
                item.current.weatherCode,
                locale,
              );
              const fav = isFavorite(item.city.slug);
              const displayName = getCityDisplayName(item.city, locale);
              const displayRegion = getRegionDisplayName(item.city, locale);
              const isThisCardLoading =
                isNavigating && navigatingSlug === item.city.slug;
              const isDimmed = isNavigating && !isThisCardLoading;
              const showDustAlert =
                item.airQuality.pollutants.pm10 >= 65 ||
                (item.airQuality.pollutants.dust ?? 0) >= 80;
              const showUvAlert = item.current.uvIndex >= 7;

              return (
                <article
                  key={item.city.slug}
                  aria-busy={isThisCardLoading || undefined}
                  className={cn(
                    "glass-card-interactive group relative flex flex-col justify-between transition-opacity duration-200",
                    isThisCardLoading &&
                      "ring-2 ring-[#0284C7]/60 dark:ring-[#2DD4BF]/60",
                    isDimmed && "pointer-events-none opacity-60",
                  )}
                >
                  {/* Instant 0ms Click Preloader Overlay */}
                  {isThisCardLoading && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 rounded-2xl bg-white/85 backdrop-blur-sm dark:bg-[#071220]/85"
                    >
                      <div className="flex items-center gap-2 rounded-full border border-[#0284C7]/30 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#0369A1] shadow-sm dark:border-[#2DD4BF]/35 dark:bg-slate-900/95 dark:text-[#2DD4BF]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
                        <span>{t.loadingCity}</span>
                      </div>
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {displayName}
                      </span>
                    </div>
                  )}

                  {/* Favorite Star Button sits above stretched full-card link */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite({
                        slug: item.city.slug,
                        name: item.city.name,
                        nameFr: item.city.nameFr,
                        nameAr: item.city.nameAr,
                        regionName: item.city.regionName,
                        lat: item.city.lat,
                        lon: item.city.lon,
                        timezone: item.city.timezone,
                      });
                    }}
                    aria-label={fav ? t.removeFromFavorites : t.addToFavorites}
                    className="absolute end-3.5 top-3.5 z-20 rounded-lg bg-black/35 p-1.5 text-white/95 backdrop-blur-sm transition-colors hover:bg-black/55 hover:text-amber-300"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4",
                        fav && "fill-amber-400 text-amber-400",
                      )}
                    />
                  </button>

                  {/* Single Full-Card Clickable Link covering image + header + body */}
                  <Link
                    href={`/city/${item.city.slug}`}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      if (isNavigating) {
                        e.preventDefault();
                        return;
                      }
                      startNavigation(item.city.slug);
                    }}
                    aria-disabled={isNavigating || undefined}
                    className="flex flex-1 flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  >
                    {/* Authentic Moroccan City Scenic Thumbnail */}
                    <div className="relative h-28 w-full overflow-hidden">
                      <div
                        role="img"
                        aria-label={`${displayName}, ${displayRegion}`}
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                        style={{
                          backgroundImage: `url(${item.city.imagePath}), linear-gradient(135deg, #0369a1 0%, #c2410c 100%)`,
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E2E]/80 via-[#0F1E2E]/25 to-transparent" />

                      <div className="relative z-10 flex items-start gap-1.5 p-3.5 pe-12">
                        <span className="rounded-md border border-white/30 bg-black/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                          {t.regions[item.city.region]}
                        </span>
                        {showDustAlert && (
                          <span className="rounded-md bg-orange-500/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {t.dustAlertPill}
                          </span>
                        )}
                        {showUvAlert && (
                          <span className="rounded-md bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-bold text-[#0F1E2E]">
                            {t.uvAlertPill}
                          </span>
                        )}
                      </div>

                      <div className="absolute inset-x-3.5 bottom-2.5 z-10 text-start">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg font-bold tracking-tight text-white drop-shadow-sm">
                            {displayName}
                          </span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
                            {item.city.regionCode}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-sky-100/90">
                          {displayRegion}
                        </p>
                      </div>
                    </div>

                    {/* Card Telemetry Body */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <WeatherIcon
                            code={item.current.weatherCode}
                            className="h-9 w-9 shrink-0"
                          />
                          <div className="text-start">
                            <div
                              dir="ltr"
                              className="inline-block font-mono text-2xl font-bold tracking-tight tabular-nums text-[#0F1E2E] dark:text-white"
                            >
                              {formatTemperature(item.current.temperatureC, units)}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              {condition.label} · {t.feelsLike}{" "}
                              <span dir="ltr" className="inline-block font-mono tabular-nums">
                                {formatTemperature(item.current.feelsLikeC, units)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors duration-300",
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
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            PM2.5 {item.airQuality.pollutants.pm2_5} µg/m³
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-sky-200/60 pt-3 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
                        <div className="flex items-center gap-3 font-mono tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Wind className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
                            <span dir="ltr">
                              {formatWindSpeed(item.current.windSpeedKmh, units)}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Droplets className="h-3.5 w-3.5 text-cyan-600 dark:text-[#2DD4BF]" />
                            {item.current.humidity}%
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Sun className="h-3.5 w-3.5 text-amber-500" />
                            UV {item.current.uvIndex}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0369A1] transition-transform group-hover:translate-x-0.5 dark:text-[#2DD4BF]">
                          {isThisCardLoading ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" />
                              <span>{t.loadingCity}</span>
                            </>
                          ) : (
                            <>
                              {t.viewDetails}
                              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </section>

          {/* True Progressive "Show More" (6 -> 12 -> 18 -> 20) -> "Show Less" */}
          {(hasMore || canShowLess) && (
            <div className="flex flex-col items-center justify-center gap-3 pt-2">
              {hasMore ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      getNextVisibleCount(prev, filteredCities.length),
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-2xl border border-sky-300/80 bg-white/90 px-6 py-3 text-sm font-bold text-[#0369A1] shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#0284C7] hover:bg-sky-50 dark:border-teal-300/30 dark:bg-slate-900/80 dark:text-[#2DD4BF] dark:hover:bg-slate-800"
                >
                  <ChevronDown className="h-4 w-4" />
                  <span>
                    {t.showMoreCities} ({remainingCount} {t.remainingLabel})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVisibleCount(INITIAL_VISIBLE_CITIES)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300/80 bg-white/85 px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur-md transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronUp className="h-4 w-4" />
                  <span>{t.showLessCities}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
