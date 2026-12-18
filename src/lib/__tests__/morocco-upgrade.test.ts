import { describe, expect, it } from "vitest";
import {
  FEATURED_CITIES,
  INITIAL_VISIBLE_CITIES,
  getCityDisplayName,
  sliceVisibleCities,
} from "@/lib/cities";
import { ALL_TRANSLATIONS, getTranslations } from "@/lib/i18n";
import {
  isSuitableLandscapePhoto,
  resolveDynamicCityPhoto,
} from "@/lib/city-photo";
import { classifyUsAqi, getWeatherCondition } from "@/lib/aqi";

describe("Arabic (AR) i18n dictionary & RTL completeness", () => {
  it("has identical, non-empty keys across EN, FR, and AR", () => {
    const enKeys = Object.keys(ALL_TRANSLATIONS.en).sort();
    const frKeys = Object.keys(ALL_TRANSLATIONS.fr).sort();
    const arKeys = Object.keys(ALL_TRANSLATIONS.ar).sort();

    expect(frKeys).toEqual(enKeys);
    expect(arKeys).toEqual(enKeys);

    const ar = getTranslations("ar");
    expect(ar.majorCitiesHeading).toBe("المدن المغربية الكبرى");
    expect(ar.regions.Atlantic).toBe("الأطلسي");
    expect(ar.regions.Mediterranean).toBe("المتوسطي");
    expect(ar.regions.Imperial).toBe("المدن الإمبراطورية");
    expect(ar.regions.Atlas).toBe("الأطلس");
    expect(ar.regions.Sahara).toBe("الصحراء");
  });

  it("provides Arabic AQI ratings and weather condition labels", () => {
    expect(classifyUsAqi(20).label.ar).toBe("جيد");
    expect(classifyUsAqi(80).label.ar).toBe("متوسط");
    expect(getWeatherCondition(0, "ar").label).toBe("سماء صافية");
    expect(getWeatherCondition(61, "ar").label).toBe("أمطار");
  });
});

describe("Expanded 20 major Moroccan cities & Show More pagination", () => {
  it("contains 20 unique Moroccan cities with EN/FR/AR names and Africa/Casablanca timezone", () => {
    expect(FEATURED_CITIES).toHaveLength(20);
    const slugs = new Set(FEATURED_CITIES.map((c) => c.slug));
    expect(slugs.size).toBe(20);

    for (const city of FEATURED_CITIES) {
      expect(city.timezone).toBe("Africa/Casablanca");
      expect(city.name.length).toBeGreaterThan(1);
      expect(city.nameFr.length).toBeGreaterThan(1);
      expect(city.nameAr.length).toBeGreaterThan(1);
      expect(city.imagePath.startsWith("/images/cities/")).toBe(true);
    }

    const meknes = FEATURED_CITIES.find((c) => c.slug === "meknes");
    expect(meknes).toBeDefined();
    expect(getCityDisplayName(meknes!, "ar")).toBe("مكناس");
  });

  it("slices the initial 12 cities cleanly and expands to all 20 on Show More", () => {
    const collapsed = sliceVisibleCities(FEATURED_CITIES, false);
    expect(collapsed.visible).toHaveLength(INITIAL_VISIBLE_CITIES);
    expect(collapsed.hasMore).toBe(true);
    expect(collapsed.remainingCount).toBe(8);

    const expanded = sliceVisibleCities(FEATURED_CITIES, true);
    expect(expanded.visible).toHaveLength(20);
    expect(expanded.hasMore).toBe(false);
    expect(expanded.remainingCount).toBe(0);
  });
});

describe("Dynamic city photo resolver", () => {
  it("returns bundled local photo immediately for featured Moroccan cities", async () => {
    const res = await resolveDynamicCityPhoto("Marrakech", "Imperial");
    expect(res.source).toBe("bundled");
    expect(res.imageUrl).toBe("/images/cities/marrakech.jpg");
  });

  it("filters out SVG flags/maps and portrait-only images", () => {
    expect(
      isSuitableLandscapePhoto("https://upload.wikimedia.org/flag_of_morocco.svg"),
    ).toBe(false);
    expect(
      isSuitableLandscapePhoto("https://upload.wikimedia.org/photo.jpg", 400, 900),
    ).toBe(false);
    expect(
      isSuitableLandscapePhoto("https://upload.wikimedia.org/photo.jpg", 1200, 800),
    ).toBe(true);
  });

  it("resolves Wikimedia photo for a dynamically searched Moroccan town and falls back cleanly on error", async () => {
    const mockSuccessFetch = (async () =>
      new Response(
        JSON.stringify({
          originalimage: {
            source: "https://upload.wikimedia.org/wikipedia/commons/bouznika.jpg",
            width: 1600,
            height: 900,
          },
        }),
        { status: 200 },
      )) as unknown as typeof fetch;

    const ok = await resolveDynamicCityPhoto(
      "Bouznika",
      "Atlantic",
      mockSuccessFetch,
    );
    expect(ok.source).toBe("wikimedia");
    expect(ok.imageUrl).toContain("bouznika.jpg");

    const mockFailFetch = (async () =>
      new Response(null, { status: 404 })) as unknown as typeof fetch;

    const fallback = await resolveDynamicCityPhoto(
      "SmallAtlasVillageXYZ",
      "Atlas",
      mockFailFetch,
    );
    expect(fallback.source).toBe("fallback");
    expect(fallback.imageUrl).toBe("/images/cities/ifrane.jpg");
  });
});
