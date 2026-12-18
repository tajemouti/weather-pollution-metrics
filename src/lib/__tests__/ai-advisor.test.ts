import { describe, expect, it } from "vitest";
import { computeDeterministicAdvisory } from "@/lib/ai-advisor";
import type { AiAdvisoryRequest } from "@/types/weather";

const CLEAN_RABAT_INPUT: AiAdvisoryRequest = {
  cityName: "Rabat",
  regionName: "Rabat-Salé-Kénitra",
  locale: "en",
  current: {
    temperatureC: 22,
    feelsLikeC: 22,
    humidity: 58,
    windSpeedKmh: 14,
    windDirectionDeg: 315,
    weatherCode: 0,
    isDay: true,
    uvIndex: 5,
    precipitationMm: 0,
    cloudCover: 12,
  },
  airQuality: {
    usAqi: 26,
    europeanAqi: 20,
    pollutants: {
      pm2_5: 6.1,
      pm10: 14.2,
      ozone: 46,
      nitrogenDioxide: 9,
      sulphurDioxide: 2,
      carbonMonoxide: 195,
    },
  },
  next24hPeakAqi: 32,
};

describe("computeDeterministicAdvisory (Morocco)", () => {
  it("returns a high outdoorScore and Ideal verdict for clean, mild Atlantic conditions", () => {
    const advisory = computeDeterministicAdvisory(CLEAN_RABAT_INPUT);
    expect(advisory.source).toBe("rule-based");
    expect(advisory.outdoorScore).toBeGreaterThanOrEqual(80);
    expect(advisory.verdict).toBe("Ideal");
    expect(advisory.summary).toContain("Rabat");
  });

  it("supports French locale for Moroccan cities", () => {
    const advisory = computeDeterministicAdvisory({
      ...CLEAN_RABAT_INPUT,
      cityName: "Casablanca",
      regionName: "Casablanca-Settat",
      locale: "fr",
    });
    expect(advisory.verdict).toBe("Idéal");
    expect(advisory.summary).toContain("Casablanca");
    expect(advisory.healthAdvisory.length).toBeGreaterThan(20);
  });

  it("supports fluent Arabic locale fallback for Moroccan cities including Chergui dust", () => {
    const advisory = computeDeterministicAdvisory({
      ...CLEAN_RABAT_INPUT,
      cityName: "مراكش",
      regionName: "مراكش - آسفي",
      locale: "ar",
      current: {
        ...CLEAN_RABAT_INPUT.current,
        temperatureC: 37,
        feelsLikeC: 39,
        uvIndex: 9,
      },
      airQuality: {
        usAqi: 155,
        europeanAqi: 110,
        pollutants: {
          pm2_5: 38,
          pm10: 110,
          ozone: 60,
          nitrogenDioxide: 14,
          sulphurDioxide: 3,
          carbonMonoxide: 380,
        },
      },
    });
    expect(advisory.source).toBe("rule-based");
    expect(advisory.verdict).toBe("تقليل التعرض");
    expect(advisory.summary).toContain("مراكش");
    expect(advisory.commuteAndGear).toContain("الشرقي");
    expect(advisory.healthAdvisory.length).toBeGreaterThan(20);
  });

  it("penalizes Chergui / Saharan dust + extreme heat and recommends dust protection and shade", () => {
    const advisory = computeDeterministicAdvisory({
      ...CLEAN_RABAT_INPUT,
      cityName: "Ouarzazate",
      regionName: "Drâa-Tafilalet",
      current: {
        ...CLEAN_RABAT_INPUT.current,
        temperatureC: 39,
        feelsLikeC: 41,
        windSpeedKmh: 38,
        uvIndex: 10,
      },
      airQuality: {
        usAqi: 168,
        europeanAqi: 118,
        pollutants: {
          pm2_5: 42,
          pm10: 135,
          ozone: 64,
          nitrogenDioxide: 12,
          sulphurDioxide: 4,
          carbonMonoxide: 420,
        },
      },
      next24hPeakAqi: 195,
    });

    expect(advisory.outdoorScore).toBeLessThan(50);
    expect(advisory.verdict).toBe("Limit Exposure");
    expect(advisory.summary.toLowerCase()).toContain("dust");
    expect(advisory.commuteAndGear.toLowerCase()).toContain("chergui");
    expect(advisory.commuteAndGear.toLowerCase()).toContain("spf");
  });
});
