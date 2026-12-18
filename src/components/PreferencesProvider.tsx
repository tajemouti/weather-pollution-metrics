"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { FavoriteCityItem, Locale, UnitSystem } from "@/types/weather";
import { getTranslations, type Translations } from "@/lib/i18n";
import { findFeaturedCityBySlug } from "@/lib/cities";
import { toggleFavoriteItem } from "@/lib/morocco-insights";

type Theme = "dark" | "light";

interface PreferencesContextValue {
  locale: Locale;
  isRtl: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  units: UnitSystem;
  setUnits: (units: UnitSystem) => void;
  toggleUnits: () => void;
  theme: Theme;
  toggleTheme: () => void;
  favorites: string[];
  favoriteItems: FavoriteCityItem[];
  toggleFavorite: (slugOrItem: string | FavoriteCityItem) => void;
  isFavorite: (slug: string) => boolean;
  t: Translations;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const STORAGE_KEYS = {
  locale: "atlasair_locale",
  units: "atlasair_units",
  theme: "atlasair_theme",
  favoritesV1: "atlasair_favorites_v1",
  favoritesLegacy: "atlasair_favorites",
} as const;

function applyDocumentLocale(next: Locale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
}

function hydrateFavoriteFromSlug(slug: string): FavoriteCityItem {
  const featured = findFeaturedCityBySlug(slug);
  if (featured) {
    return {
      slug: featured.slug,
      name: featured.name,
      nameFr: featured.nameFr,
      nameAr: featured.nameAr,
      regionName: featured.regionName,
      lat: featured.lat,
      lon: featured.lon,
      timezone: featured.timezone,
    };
  }
  return { slug, name: slug };
}

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [units, setUnitsState] = useState<UnitSystem>("metric");
  const [theme, setThemeState] = useState<Theme>("light");
  const [favoriteItems, setFavoriteItems] = useState<FavoriteCityItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem(STORAGE_KEYS.locale);
      if (savedLocale === "en" || savedLocale === "fr" || savedLocale === "ar") {
        setLocaleState(savedLocale);
        applyDocumentLocale(savedLocale);
      } else {
        applyDocumentLocale("en");
      }

      const savedUnits = localStorage.getItem(STORAGE_KEYS.units);
      if (savedUnits === "metric" || savedUnits === "imperial") {
        setUnitsState(savedUnits);
      }

      const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      } else {
        document.documentElement.classList.remove("dark");
      }

      const savedV1 = localStorage.getItem(STORAGE_KEYS.favoritesV1);
      if (savedV1) {
        const parsed = JSON.parse(savedV1) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is FavoriteCityItem =>
              typeof item === "object" &&
              item !== null &&
              typeof (item as FavoriteCityItem).slug === "string" &&
              typeof (item as FavoriteCityItem).name === "string",
          );
          setFavoriteItems(valid);
        }
      } else {
        const legacy = localStorage.getItem(STORAGE_KEYS.favoritesLegacy);
        if (legacy) {
          const parsed = JSON.parse(legacy) as unknown;
          if (Array.isArray(parsed)) {
            const migrated = parsed
              .filter((s): s is string => typeof s === "string")
              .map(hydrateFavoriteFromSlug);
            setFavoriteItems(migrated);
            localStorage.setItem(
              STORAGE_KEYS.favoritesV1,
              JSON.stringify(migrated),
            );
          }
        }
      }
    } catch {
      // Ignore storage read errors in restricted environments
    } finally {
      setHydrated(true);
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    applyDocumentLocale(next);
    try {
      localStorage.setItem(STORAGE_KEYS.locale, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    const order: Locale[] = ["en", "fr", "ar"];
    const next = order[(order.indexOf(locale) + 1) % order.length] ?? "en";
    setLocale(next);
  }, [locale, setLocale]);

  const setUnits = useCallback((next: UnitSystem) => {
    setUnitsState(next);
    try {
      localStorage.setItem(STORAGE_KEYS.units, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleUnits = useCallback(() => {
    setUnits(units === "metric" ? "imperial" : "metric");
  }, [units, setUnits]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleFavorite = useCallback((slugOrItem: string | FavoriteCityItem) => {
    const item =
      typeof slugOrItem === "string"
        ? hydrateFavoriteFromSlug(slugOrItem)
        : slugOrItem;
    setFavoriteItems((prev) => {
      const next = toggleFavoriteItem(prev, item);
      try {
        localStorage.setItem(STORAGE_KEYS.favoritesV1, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const favorites = hydrated ? favoriteItems.map((i) => i.slug) : [];

  const isFavorite = useCallback(
    (slug: string) =>
      hydrated ? favoriteItems.some((item) => item.slug === slug) : false,
    [favoriteItems, hydrated],
  );

  const t = getTranslations(locale);

  return (
    <PreferencesContext.Provider
      value={{
        locale,
        isRtl: locale === "ar",
        setLocale,
        toggleLocale,
        units,
        setUnits,
        toggleUnits,
        theme,
        toggleTheme,
        favorites,
        favoriteItems: hydrated ? favoriteItems : [],
        toggleFavorite,
        isFavorite,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
