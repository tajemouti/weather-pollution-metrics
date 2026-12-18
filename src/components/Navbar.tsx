"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Compass,
  Search,
  Scale,
  Route,
  Sun,
  Moon,
  MapPin,
  Loader2,
  X,
  Menu,
} from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { MobileDrawer } from "@/components/MobileDrawer";
import type { GeoSearchResult, Locale } from "@/types/weather";
import { findFeaturedCityBySlug, slugifyCityName } from "@/lib/cities";
import {
  getSearchResultDisplayName,
  getSearchResultRegionName,
} from "@/lib/arabic-search";
import { cn } from "@/lib/utils";

const LOCALE_OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "ar", label: "عربي" },
];

export function Navbar() {
  const { locale, setLocale, units, toggleUnits, theme, toggleTheme, t } =
    usePreferences();
  const { startNavigation } = useNavigationProgress();
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&lang=${locale}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as { results?: GeoSearchResult[] };
        setResults(data.results ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const handleSelectResult = (item: GeoSearchResult) => {
    const slug = slugifyCityName(item.name);
    const featured = findFeaturedCityBySlug(slug);
    setOpen(false);
    setQuery("");
    startNavigation(featured ? featured.slug : slug);

    if (featured) {
      router.push(`/city/${featured.slug}`);
      return;
    }

    const params = new URLSearchParams({
      lat: item.lat.toFixed(4),
      lon: item.lon.toFixed(4),
      name: item.name,
      region: item.regionName,
      tz: item.timezone,
    });
    router.push(`/city/${slug}?${params.toString()}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/75 bg-white/80 backdrop-blur-xl dark:border-teal-300/15 dark:bg-[#071220]/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0C4A6E] via-[#0369A1] to-[#C2410C] text-white shadow-sm shadow-sky-700/20 transition-transform group-hover:scale-105 dark:from-[#0284C7] dark:via-[#2DD4BF] dark:to-[#F59E0B]">
            <Compass className="h-5 w-5" />
            <span className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#059669] dark:border-[#071220]" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 font-display text-sm font-bold tracking-tight text-[#0F1E2E] dark:text-white">
              <span>{t.appName}</span>
              <span className="rounded-md bg-[#C2410C]/12 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C2410C] dark:bg-amber-500/20 dark:text-amber-300">
                MA
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-600 dark:text-slate-400 sm:block">
              {t.appTagline}
            </p>
          </div>
        </Link>

        {/* Live Morocco-Wide Search */}
        <div
          ref={containerRef}
          className="relative order-3 w-full sm:order-2 sm:max-w-xs md:max-w-sm lg:max-w-md"
        >
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 h-4 w-4 text-slate-400" />
            <input
              id="global-city-search"
              type="text"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-xl border border-sky-200/80 bg-white/85 py-2 pe-8 ps-9 text-start text-sm text-[#0F1E2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2DD4BF] dark:focus:bg-slate-900"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                }}
                aria-label="Clear search"
                className="absolute end-2.5 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {open && query.trim().length >= 2 && (
            <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-sky-200/80 bg-white/95 shadow-xl backdrop-blur-xl dark:border-teal-300/20 dark:bg-slate-900/95">
              {loading ? (
                <div className="flex items-center gap-2 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7] dark:text-[#2DD4BF]" />
                  <span>{t.searching}</span>
                </div>
              ) : results.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {t.noSearchResults}
                </div>
              ) : (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectResult(item)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-start transition-colors hover:bg-sky-50/80 dark:hover:bg-slate-800/70"
                      >
                        <div className="flex items-center gap-2.5">
                          <MapPin className="h-4 w-4 shrink-0 text-[#0284C7] dark:text-[#2DD4BF]" />
                          <div>
                            <div className="text-sm font-medium text-[#0F1E2E] dark:text-slate-100">
                              {getSearchResultDisplayName(item, locale)}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {getSearchResultRegionName(item, locale)}
                            </div>
                          </div>
                        </div>
                        <span className="rounded-md bg-sky-100/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0369A1] dark:bg-slate-800 dark:text-[#2DD4BF]">
                          {t.regions[item.region]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Desktop Controls + Mobile Drawer Trigger */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3">
          <div className="hidden items-center gap-1.5 lg:flex">
            <Link
              href="/road-trip"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                pathname === "/road-trip"
                  ? "border-[#C2410C]/35 bg-[#C2410C]/10 text-[#C2410C] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]"
                  : "border-sky-200/80 bg-white/85 text-[#0F1E2E] hover:bg-sky-50 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800",
              )}
            >
              <Route className="h-3.5 w-3.5" />
              <span>{t.roadTripNav}</span>
            </Link>

            <Link
              href="/compare"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                pathname === "/compare"
                  ? "border-[#C2410C]/35 bg-[#C2410C]/10 text-[#C2410C] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]"
                  : "border-sky-200/80 bg-white/85 text-[#0F1E2E] hover:bg-sky-50 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800",
              )}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{t.compareCities}</span>
            </Link>

            <button
              type="button"
              onClick={toggleUnits}
              title="Toggle °C/km/h and °F/mph"
              className="rounded-lg border border-sky-200/80 bg-white/85 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {units === "metric" ? "°C" : "°F"}
            </button>

            {/* Trilingual Switcher: EN / FR / عربي */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-lg border border-sky-200/80 bg-white/85 p-0.5 dark:border-slate-700/80 dark:bg-slate-900/80"
            >
              {LOCALE_OPTIONS.map((opt) => {
                const active = locale === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLocale(opt.code)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-md px-2 py-1 text-xs font-bold transition-colors",
                      active
                        ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                        : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-400 dark:hover:text-white",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/80 bg-white/85 text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-[#0369A1]" />
              )}
            </button>
          </div>

          {/* Mobile Drawer Trigger (< lg) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.drawerMenuLabel}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/90 px-3 text-xs font-bold text-[#0F1E2E] shadow-sm transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 lg:hidden"
          >
            <Menu className="h-4 w-4" />
            <span>{t.drawerMenuLabel}</span>
          </button>
        </div>
      </div>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  );
}
