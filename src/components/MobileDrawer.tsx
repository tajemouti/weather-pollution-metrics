"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  X,
  Compass,
  LayoutGrid,
  Scale,
  Route,
  LocateFixed,
  Search,
  MapPin,
  Loader2,
  Star,
  Sun,
  Moon,
  Clock,
} from "lucide-react";
import type { GeoSearchResult, Locale } from "@/types/weather";
import {
  findFeaturedCityBySlug,
  findNearestFeaturedCity,
  getCityDisplayName,
  isInsideMorocco,
  slugifyCityName,
} from "@/lib/cities";
import {
  getSearchResultDisplayName,
  getSearchResultRegionName,
} from "@/lib/arabic-search";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { cn } from "@/lib/utils";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const LOCALE_OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "ar", label: "عربي" },
];

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const {
    locale,
    setLocale,
    units,
    toggleUnits,
    theme,
    toggleTheme,
    favoriteItems,
    t,
  } = usePreferences();
  const { startNavigation } = useNavigationProgress();
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [clockText, setClockText] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-close drawer whenever the route changes
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (open) {
        onClose();
      }
    }
  }, [pathname, open, onClose]);

  // Live Africa/Casablanca clock
  useEffect(() => {
    if (!open) return;
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat(
          locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB",
          {
            timeZone: "Africa/Casablanca",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          },
        ).format(new Date());
        setClockText(formatted);
      } catch {
        setClockText("");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [open, locale]);

  // Bulletproof body scroll lock + Escape key dismiss
  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  // Embedded instant search
  useEffect(() => {
    if (!open) return;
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
        if (!res.ok) throw new Error("search fail");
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
  }, [query, locale, open]);

  // Completely unmount portal when closed so zero hidden overlays ever block touch/scroll
  if (!mounted || !open) {
    return null;
  }

  const handleSelectResult = (item: GeoSearchResult) => {
    const slug = slugifyCityName(item.name);
    const featured = findFeaturedCityBySlug(slug);
    setQuery("");
    setResults([]);
    onClose();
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

  const handleNearMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(t.nearMeDenied);
      return;
    }
    setLocating(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        if (!isInsideMorocco(latitude, longitude)) {
          setGeoNotice(t.nearMeOutsideMorocco);
          return;
        }
        const { city } = findNearestFeaturedCity(latitude, longitude);
        onClose();
        startNavigation(city.slug);
        router.push(`/city/${city.slug}`);
      },
      () => {
        setLocating(false);
        setGeoNotice(t.nearMeDenied);
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300_000 },
    );
  };

  const navCards = [
    {
      href: "/",
      title: t.majorCitiesHeading,
      desc: t.drawerDashboardDesc,
      icon: <LayoutGrid className="h-5 w-5 text-[#0284C7] dark:text-[#2DD4BF]" />,
      active: pathname === "/",
    },
    {
      href: "/compare",
      title: t.compareCities,
      desc: t.drawerCompareDesc,
      icon: <Scale className="h-5 w-5 text-emerald-600 dark:text-[#2DD4BF]" />,
      active: pathname === "/compare",
    },
    {
      href: "/road-trip",
      title: t.roadTripTitle,
      desc: t.drawerRoadTripDesc,
      icon: <Route className="h-5 w-5 text-orange-500 dark:text-amber-400" />,
      active: pathname === "/road-trip",
    },
  ];

  return createPortal(
    <div className="lg:hidden">
      {/* Solid Darkened Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-sm"
      />

      {/* Fully Opaque High-Contrast Slide-Over Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t.drawerMenuLabel}
        className="fixed inset-y-0 start-0 z-[100] flex h-[100dvh] w-[86vw] max-w-[360px] flex-col border-e border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
      >
        {/* 1. Pinned Top Header Card */}
        <div className="shrink-0 p-4 pb-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#0C4A6E] via-[#0369A1] to-[#C2410C] p-4 text-white shadow-md dark:from-[#0f2942] dark:via-[#071220] dark:to-[#134e4a]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Compass className="h-5 w-5 text-white" />
                </div>
                <div className="text-start">
                  <div className="font-display text-sm font-bold">{t.appName}</div>
                  {clockText && (
                    <div
                      dir="ltr"
                      className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-sky-100/95"
                    >
                      <Clock className="h-3 w-3" />
                      <span>{clockText}</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.cancel}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleNearMe}
              disabled={locating}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/20 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/30 disabled:opacity-60"
            >
              {locating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LocateFixed className="h-4 w-4" />
              )}
              <span>{locating ? t.locating : t.nearMe}</span>
            </button>

            {geoNotice && (
              <p className="mt-2 rounded-lg bg-black/35 px-2.5 py-1.5 text-xs text-amber-200">
                {geoNotice}
              </p>
            )}
          </div>
        </div>

        {/* 2. Independently Scrollable Middle Content */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-2">
          {/* Embedded Instant City Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute start-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pe-3 ps-10 text-start text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0284C7] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            {query.trim().length >= 2 && (
              <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                {searching ? (
                  <div className="flex items-center gap-2 px-3.5 py-3 text-xs text-slate-600 dark:text-slate-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7]" />
                    <span>{t.searching}</span>
                  </div>
                ) : results.length === 0 ? (
                  <div className="px-3.5 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {t.noSearchResults}
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {results.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectResult(item)}
                          className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-start text-sm hover:bg-sky-50 dark:hover:bg-slate-800"
                        >
                          <span className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                            <MapPin className="h-4 w-4 text-[#0284C7] dark:text-[#2DD4BF]" />
                            <span>{getSearchResultDisplayName(item, locale)}</span>
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {getSearchResultRegionName(item, locale)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Visual Navigation Cards */}
          <nav className="space-y-2.5" aria-label="Mobile Navigation">
            {navCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                onClick={onClose}
                className={cn(
                  "flex min-h-[56px] items-center gap-3.5 rounded-2xl border p-3.5 text-start transition-colors",
                  card.active
                    ? "border-[#0284C7] bg-sky-50 dark:border-[#2DD4BF]/50 dark:bg-slate-900"
                    : "border-slate-200 bg-slate-50/70 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:bg-slate-800",
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-800">
                  {card.icon}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {card.title}
                  </div>
                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {card.desc}
                  </p>
                </div>
              </Link>
            ))}
          </nav>

          {/* Quick-Jump Pinned Favorites Strip */}
          {favoriteItems.length > 0 && (
            <div className="space-y-2 text-start">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{t.pinnedFavoritesTitle}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {favoriteItems.map((fav) => {
                  const featured = findFeaturedCityBySlug(fav.slug);
                  const label = featured
                    ? getCityDisplayName(featured, locale)
                    : locale === "ar"
                      ? fav.nameAr || fav.name
                      : fav.name;
                  return (
                    <Link
                      key={fav.slug}
                      href={`/city/${fav.slug}`}
                      onClick={() => {
                        onClose();
                        startNavigation(fav.slug);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
                    >
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 3. Pinned Bottom Tactile Controls */}
        <div className="shrink-0 space-y-3 border-t border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="space-y-1.5 text-start">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.drawerLanguageLabel}
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950">
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={cn(
                    "min-h-[44px] rounded-lg text-sm font-bold transition-colors",
                    locale === opt.code
                      ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                      : "text-slate-700 dark:text-slate-300",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4 text-amber-300" />
                  <span>{t.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#0369A1]" />
                  <span>{t.darkMode}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleUnits}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {units === "metric" ? "°C / km/h" : "°F / mph"}
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
