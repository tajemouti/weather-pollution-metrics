import { describe, expect, it } from "vitest";
import {
  FEATURED_CITIES,
  findNearestFeaturedCity,
  getNextVisibleCount,
  isCoastalMoroccanCity,
  isInsideMorocco,
} from "@/lib/cities";
import {
  buildTravelComparisonVerdict,
  computeSolarArc,
  evaluateCherguiDust,
  evaluateCoastalWatersports,
  evaluateUvSafety,
  formatCompassDirection,
  toggleFavoriteItem,
} from "@/lib/morocco-insights";
import type { CitySummary, FavoriteCityItem } from "@/types/weather";

describe("Progressive Show More & Geolocation helpers", () => {
  it("increments visibleCount in steps of 6 up to totalCount", () => {
    expect(getNextVisibleCount(6, 20)).toBe(12);
    expect(getNextVisibleCount(12, 20)).toBe(18);
    expect(getNextVisibleCount(18, 20)).toBe(20);
    expect(getNextVisibleCount(20, 20)).toBe(20);
  });

  it("detects coordinates inside vs outside Morocco and finds nearest city", () => {
    expect(isInsideMorocco(33.57, -7.59)).toBe(true);
    expect(isInsideMorocco(48.85, 2.35)).toBe(false);

    const nearest = findNearestFeaturedCity(34.02, -6.84);
    expect(nearest.city.slug).toBe("rabat");
    expect(nearest.distanceKm).toBeLessThan(5);
  });
});

describe("Chergui Dust & UV Safety classification", () => {
  it("classifies Chergui dust across all 4 tiers", () => {
    expect(evaluateCherguiDust(18, 10).level).toBe("low");
    expect(evaluateCherguiDust(42, 30).level).toBe("moderate");
    expect(evaluateCherguiDust(78, 95).level).toBe("elevated");
    expect(evaluateCherguiDust(140, 200).level).toBe("high");
    expect(evaluateCherguiDust(140, 200).label.ar).toContain("غبار");
  });

  it("classifies UV sun safety accurately", () => {
    expect(evaluateUvSafety(1.5).level).toBe("low");
    expect(evaluateUvSafety(4).level).toBe("moderate");
    expect(evaluateUvSafety(6.5).level).toBe("high");
    expect(evaluateUvSafety(9).level).toBe("very-high");
    expect(evaluateUvSafety(11.5).level).toBe("extreme");
  });
});

describe("Coastal & Wind suitability", () => {
  it("identifies coastal Moroccan cities vs inland cities", () => {
    const essaouira = FEATURED_CITIES.find((c) => c.slug === "essaouira")!;
    const marrakech = FEATURED_CITIES.find((c) => c.slug === "marrakech")!;
    expect(isCoastalMoroccanCity(essaouira)).toBe(true);
    expect(isCoastalMoroccanCity(marrakech)).toBe(false);
  });

  it("rates watersports conditions and localizes compass directions", () => {
    expect(evaluateCoastalWatersports(8, 12, "agadir").level).toBe("calm");
    expect(evaluateCoastalWatersports(28, 36, "essaouira").level).toBe("ideal-surf");
    expect(evaluateCoastalWatersports(48, 64, "dakhla").level).toBe("caution");
    expect(formatCompassDirection(0, "ar")).toBe("شمال");
    expect(formatCompassDirection(225, "fr")).toBe("SO");
  });
});

describe("Solar Arc & Golden Hour calculation", () => {
  it("computes daylight duration, golden hours, and daytime/nighttime progress", () => {
    const midday = computeSolarArc(
      "2026-12-18T07:20",
      "2026-12-18T17:24",
      12 * 60 + 22, // exact midpoint
    );
    expect(midday.sunriseLabel).toBe("07:20");
    expect(midday.sunsetLabel).toBe("17:24");
    expect(midday.daylightHours).toBe(10);
    expect(midday.daylightMinutes).toBe(4);
    expect(midday.morningGoldenStart).toBe("07:20");
    expect(midday.morningGoldenEnd).toBe("08:20");
    expect(midday.eveningGoldenStart).toBe("16:24");
    expect(midday.eveningGoldenEnd).toBe("17:24");
    expect(midday.isNight).toBe(false);
    expect(midday.progress).toBeCloseTo(0.5, 2);

    const night = computeSolarArc(
      "2026-12-18T07:20",
      "2026-12-18T17:24",
      22 * 60,
    );
    expect(night.isNight).toBe(true);
  });
});

describe("Favorites helper & Travel Comparison Verdict", () => {
  it("adds and removes favorite items cleanly", () => {
    const rabat: FavoriteCityItem = { slug: "rabat", name: "Rabat" };
    const added = toggleFavoriteItem([], rabat);
    expect(added).toHaveLength(1);
    const removed = toggleFavoriteItem(added, rabat);
    expect(removed).toHaveLength(0);
  });

  it("generates localized travel verdicts in EN, FR, and AR", () => {
    const rabatCity = FEATURED_CITIES.find((c) => c.slug === "rabat")!;
    const ifraneCity = FEATURED_CITIES.find((c) => c.slug === "ifrane")!;

    const summaryA: CitySummary = {
      city: rabatCity,
      current: {
        temperatureC: 21,
        feelsLikeC: 21,
        humidity: 68,
        windSpeedKmh: 16,
        windDirectionDeg: 315,
        weatherCode: 0,
        isDay: true,
        uvIndex: 5,
        precipitationMm: 0,
        cloudCover: 10,
      },
      airQuality: {
        usAqi: 38,
        europeanAqi: 28,
        pollutants: {
          pm2_5: 8,
          pm10: 18,
          ozone: 45,
          nitrogenDioxide: 10,
          sulphurDioxide: 2,
          carbonMonoxide: 200,
        },
      },
      fetchedAt: "2026-12-18T12:00:00Z",
    };

    const summaryB: CitySummary = {
      ...summaryA,
      city: ifraneCity,
      current: { ...summaryA.current, temperatureC: 11, feelsLikeC: 10 },
      airQuality: { ...summaryA.airQuality, usAqi: 18 },
    };

    const enVerdict = buildTravelComparisonVerdict(summaryA, summaryB, "en");
    expect(enVerdict).toContain("10°C cooler");
    expect(enVerdict).toContain("Ifrane");

    const frVerdict = buildTravelComparisonVerdict(summaryA, summaryB, "fr");
    expect(frVerdict).toContain("10°C de moins");

    const arVerdict = buildTravelComparisonVerdict(summaryA, summaryB, "ar");
    expect(arVerdict).toContain("إفران");
    expect(arVerdict).toContain("أبرد");
  });
});
