import { describe, expect, it } from "vitest";
import { computeDeterministicAdvisory } from "@/lib/ai-advisor";
import type { AiAdvisoryRequest } from "@/types/weather";

const CLEAN_TORONTO_INPUT: AiAdvisoryRequest = {
  cityName: "Toronto",
  province: "Ontario",
  locale: "en",
  current: {
    temperatureC: 19,
    feelsLikeC: 19,
    humidity: 50,
    windSpeedKmh: 12,
    windDirectionDeg: 180,
    weatherCode: 0,
    isDay: true,
    uvIndex: 4,
    precipitationMm: 0,
    cloudCover: 10,
  },
  airQuality: {
    usAqi: 24,
    europeanAqi: 18,
    pollutants: {
      pm2_5: 5.2,
      pm10: 11.4,
      ozone: 48,
      nitrogenDioxide: 10,
      sulphurDioxide: 2,
      carbonMonoxide: 210,
    },
  },
  next24hPeakAqi: 30,
};

describe("computeDeterministicAdvisory", () => {
  it("returns a high outdoorScore and Ideal verdict for clean, mild conditions", () => {
    const advisory = computeDeterministicAdvisory(CLEAN_TORONTO_INPUT);
    expect(advisory.source).toBe("rule-based");
    expect(advisory.outdoorScore).toBeGreaterThanOrEqual(80);
    expect(advisory.verdict).toBe("Ideal");
    expect(advisory.summary).toContain("Toronto");
  });

  it("supports French locale with Canadian French phrasing", () => {
    const advisory = computeDeterministicAdvisory({
      ...CLEAN_TORONTO_INPUT,
      cityName: "Montréal",
      province: "Québec",
      locale: "fr",
    });
    expect(advisory.verdict).toBe("Idéal");
    expect(advisory.summary).toContain("Montréal");
    expect(advisory.healthAdvisory.length).toBeGreaterThan(20);
  });

  it("penalizes hazardous wildfire smoke + extreme cold and recommends parka and N95", () => {
    const advisory = computeDeterministicAdvisory({
      ...CLEAN_TORONTO_INPUT,
      cityName: "Yellowknife",
      province: "Northwest Territories",
      current: {
        ...CLEAN_TORONTO_INPUT.current,
        temperatureC: -22,
        feelsLikeC: -31,
        windSpeedKmh: 42,
      },
      airQuality: {
        usAqi: 175,
        europeanAqi: 120,
        pollutants: {
          pm2_5: 68,
          pm10: 92,
          ozone: 40,
          nitrogenDioxide: 15,
          sulphurDioxide: 5,
          carbonMonoxide: 900,
        },
      },
      next24hPeakAqi: 205,
    });

    expect(advisory.outdoorScore).toBeLessThan(50);
    expect(advisory.verdict).toBe("Limit Exposure");
    expect(advisory.commuteAndGear.toLowerCase()).toContain("parka");
    expect(advisory.commuteAndGear).toContain("N95");
  });
});
