import { describe, expect, it } from "vitest";
import {
  hasArabicChars,
  normalizeArabic,
  resolveArabicAliasToLatin,
  searchLocalMoroccanCatalog,
} from "@/lib/arabic-search";
import {
  ROAD_TRIP_PRESETS,
  buildCustomRouteStops,
  computeActivityWindows,
  computeDailyLifestyle,
  computeMoroccoExtremes,
  estimateRoadDistanceKm,
  evaluateRoadTripHazards,
} from "@/lib/creative-insights";
import { FEATURED_CITIES } from "@/lib/cities";
import type {
  CityDetailData,
  CitySummary,
  HourlyForecastPoint,
} from "@/types/weather";

describe("Arabic text normalization & Moroccan Arabic city search", () => {
  it("normalizes hamza, ta marbuta, alif maqsura, and diacritics", () => {
    expect(hasArabicChars("الدار البيضاء")).toBe(true);
    expect(hasArabicChars("Casablanca")).toBe(false);
    expect(normalizeArabic("أَكادِير")).toBe("اكادير");
    expect(normalizeArabic("طنجة")).toBe("طنجه");
    expect(normalizeArabic("إفران")).toBe("افران");
  });

  it("matches major Moroccan cities and 40+ towns in Arabic including aliases", () => {
    expect(searchLocalMoroccanCatalog("الدار البيضاء")[0]?.name).toBe("Casablanca");
    expect(searchLocalMoroccanCatalog("كازا")[0]?.name).toBe("Casablanca");
    expect(searchLocalMoroccanCatalog("اكادير")[0]?.name).toBe("Agadir");
    expect(searchLocalMoroccanCatalog("افران")[0]?.name).toBe("Ifrane");
    expect(searchLocalMoroccanCatalog("بوزنيقة")[0]?.name).toBe("Bouznika");
    expect(searchLocalMoroccanCatalog("مرزوكة")[0]?.name).toBe("Merzouga");
    expect(resolveArabicAliasToLatin("بوزنيقة")).toBe("Bouznika");
  });
});

describe("Morocco Live Extremes calculation", () => {
  it("identifies warmest, coolest, cleanest AQI, and windiest cities", () => {
    const makeSummary = (
      slug: string,
      temp: number,
      aqi: number,
      wind: number,
    ): CitySummary => {
      const city = FEATURED_CITIES.find((c) => c.slug === slug)!;
      return {
        city,
        current: {
          temperatureC: temp,
          feelsLikeC: temp,
          humidity: 55,
          windSpeedKmh: wind,
          windDirectionDeg: 270,
          weatherCode: 0,
          isDay: true,
          uvIndex: 5,
          precipitationMm: 0,
          cloudCover: 10,
        },
        airQuality: {
          usAqi: aqi,
          europeanAqi: aqi,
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
    };

    const list = [
      makeSummary("marrakech", 34, 62, 12),
      makeSummary("ifrane", 6, 18, 10),
      makeSummary("essaouira", 21, 28, 38),
    ];

    const extremes = computeMoroccoExtremes(list)!;
    expect(extremes.warmest.city.slug).toBe("marrakech");
    expect(extremes.coolest.city.slug).toBe("ifrane");
    expect(extremes.cleanest.city.slug).toBe("ifrane");
    expect(extremes.windiest.city.slug).toBe("essaouira");
  });
});

describe("Activity Window Planner & Daily Lifestyle Guide", () => {
  const sampleHourly: HourlyForecastPoint[] = Array.from({ length: 24 }, (_, h) => ({
    time: `2026-12-18T${String(h).padStart(2, "0")}:00`,
    temperatureC: h >= 12 && h <= 16 ? 25 : 17,
    precipitationProbability: 5,
    precipitationMm: 0,
    weatherCode: 0,
    windSpeedKmh: 12,
    uvIndex: h >= 11 && h <= 15 ? 7 : 1,
    cloudCover: 10,
    pm2_5: 6,
    pm10: 15,
    usAqi: 24,
  }));

  it("computes 4 activity windows and switches beach vs stargazing by coastal status", () => {
    const coastal = computeActivityWindows(sampleHourly, true);
    expect(coastal.activities).toHaveLength(4);
    expect(coastal.hourlyScores).toHaveLength(24);
    expect(coastal.activities[3]?.isStargazing).toBe(false);

    const inland = computeActivityWindows(sampleHourly, false);
    expect(inland.activities[3]?.isStargazing).toBe(true);
  });

  it("warns on laundry & car wash when Saharan dust PM10 is elevated", () => {
    const city = FEATURED_CITIES.find((c) => c.slug === "ouarzazate")!;
    const detail: CityDetailData = {
      city,
      current: {
        temperatureC: 35,
        feelsLikeC: 36,
        humidity: 25,
        windSpeedKmh: 28,
        windDirectionDeg: 135,
        weatherCode: 0,
        isDay: true,
        uvIndex: 9,
        precipitationMm: 0,
        cloudCover: 5,
      },
      airQuality: {
        usAqi: 130,
        europeanAqi: 95,
        pollutants: {
          pm2_5: 25,
          pm10: 92,
          dust: 110,
          ozone: 55,
          nitrogenDioxide: 10,
          sulphurDioxide: 2,
          carbonMonoxide: 220,
        },
      },
      hourly: sampleHourly,
      daily: [
        {
          date: "2026-12-18",
          weatherCode: 0,
          tempMaxC: 36,
          tempMinC: 19,
          precipitationProbabilityMax: 5,
          uvIndexMax: 9,
          windSpeedMaxKmh: 30,
        },
      ],
      fetchedAt: "2026-12-18T12:00:00Z",
    };

    const guide = computeDailyLifestyle(detail);
    expect(guide.outfit.status).toBe("caution");
    expect(guide.laundry.status).toBe("caution");
    expect(guide.carWash.status).toBe("caution");
  });
});

describe("Morocco Road Trip Corridor distance & hazard evaluation", () => {
  it("estimates road distance and interpolates intermediate checkpoints", () => {
    const atlantic = ROAD_TRIP_PRESETS[0]!;
    const km = estimateRoadDistanceKm(atlantic.stops);
    expect(km).toBeGreaterThan(280);
    expect(km).toBeLessThan(450);

    const customStops = buildCustomRouteStops(
      { name: "Casablanca", lat: 33.5731, lon: -7.5898 },
      { name: "Agadir", lat: 30.4278, lon: -9.5981 },
    );
    expect(customStops.length).toBeGreaterThanOrEqual(3);
  });

  it("flags strong crosswinds and Chergui dust hazards along the corridor", () => {
    const city = FEATURED_CITIES.find((c) => c.slug === "essaouira")!;
    const windyStop: CitySummary = {
      city,
      current: {
        temperatureC: 20,
        feelsLikeC: 19,
        humidity: 60,
        windSpeedKmh: 44,
        windGustsKmh: 58,
        windDirectionDeg: 350,
        weatherCode: 0,
        isDay: true,
        uvIndex: 5,
        precipitationMm: 0,
        cloudCover: 10,
      },
      airQuality: {
        usAqi: 120,
        europeanAqi: 90,
        pollutants: {
          pm2_5: 20,
          pm10: 85,
          ozone: 45,
          nitrogenDioxide: 10,
          sulphurDioxide: 2,
          carbonMonoxide: 200,
        },
      },
      fetchedAt: "2026-12-18T12:00:00Z",
    };

    const assessment = evaluateRoadTripHazards([windyStop]);
    expect(assessment.level).toBe("warning");
    expect(assessment.hazards.length).toBeGreaterThanOrEqual(2);
  });
});
