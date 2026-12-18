import { describe, expect, it } from "vitest";
import {
  buildRainViewerTileUrl,
  buildSpokenBulletinScript,
  detectMoroccoAlerts,
  parseRainViewerPayload,
} from "@/lib/broadcast";
import { FEATURED_CITIES } from "@/lib/cities";
import type { CityDetailData, CitySummary } from "@/types/weather";

function makeCitySummary(
  slug: string,
  overrides: {
    temp?: number;
    wind?: number;
    gusts?: number;
    pm10?: number;
    dust?: number;
    code?: number;
    precip?: number;
  } = {},
): CitySummary {
  const city = FEATURED_CITIES.find((c) => c.slug === slug)!;
  return {
    city,
    current: {
      temperatureC: overrides.temp ?? 22,
      feelsLikeC: overrides.temp ?? 22,
      humidity: 55,
      windSpeedKmh: overrides.wind ?? 14,
      windGustsKmh: overrides.gusts ?? 18,
      windDirectionDeg: 270,
      weatherCode: overrides.code ?? 0,
      isDay: true,
      uvIndex: 5,
      precipitationMm: overrides.precip ?? 0,
      cloudCover: 10,
    },
    airQuality: {
      usAqi: 35,
      europeanAqi: 28,
      pollutants: {
        pm2_5: 8,
        pm10: overrides.pm10 ?? 20,
        dust: overrides.dust ?? 15,
        ozone: 45,
        nitrogenDioxide: 10,
        sulphurDioxide: 2,
        carbonMonoxide: 200,
      },
    },
    fetchedAt: "2026-12-18T12:00:00Z",
  };
}

describe("detectMoroccoAlerts", () => {
  it("returns an empty array when nationwide conditions are calm", () => {
    const calmCities = [
      makeCitySummary("rabat"),
      makeCitySummary("casablanca"),
    ];
    expect(detectMoroccoAlerts(calmCities)).toHaveLength(0);
  });

  it("detects extreme heat, Chergui dust, strong wind, and heavy storm alerts", () => {
    const cities = [
      makeCitySummary("marrakech", { temp: 40 }),
      makeCitySummary("ouarzazate", { pm10: 95, dust: 120 }),
      makeCitySummary("essaouira", { wind: 54, gusts: 70 }),
      makeCitySummary("tangier", { code: 95, precip: 9 }),
    ];
    const alerts = detectMoroccoAlerts(cities);
    const kinds = alerts.map((a) => a.kind);

    expect(kinds).toContain("extreme-heat");
    expect(kinds).toContain("chergui-dust");
    expect(kinds).toContain("strong-wind");
    expect(kinds).toContain("heavy-storm");
  });
});

describe("buildSpokenBulletinScript", () => {
  it("generates natural spoken weather bulletins in EN, FR, and AR", () => {
    const summary = makeCitySummary("casablanca", { temp: 24, wind: 18 });
    const detail: CityDetailData = {
      ...summary,
      hourly: [],
      daily: [],
    };

    const en = buildSpokenBulletinScript(detail, "en", "metric");
    expect(en).toContain("Casablanca");
    expect(en).toContain("24 degrees Celsius");

    const fr = buildSpokenBulletinScript(detail, "fr", "metric");
    expect(fr).toContain("Bulletin météo");
    expect(fr).toContain("Casablanca");

    const ar = buildSpokenBulletinScript(detail, "ar", "metric");
    expect(ar).toContain("النشرة الجوية");
    expect(ar).toContain("الدار البيضاء");
  });
});

describe("RainViewer satellite & radar frame parser and URL builder", () => {
  it("parses valid RainViewer payloads and builds exact tile URLs", () => {
    const parsed = parseRainViewerPayload({
      host: "https://tilecache.rainviewer.com",
      radar: {
        past: [{ time: 1700000000, path: "/v2/radar/1700000000" }],
        nowcast: [{ time: 1700000600, path: "/v2/radar/1700000600" }],
      },
      satellite: {
        infrared: [{ time: 1700000000, path: "/v2/satellite/1700000000" }],
      },
    });

    expect(parsed).not.toBeNull();
    expect(parsed!.radarFrames).toHaveLength(2);
    expect(parsed!.radarFrames[1]?.isForecast).toBe(true);
    expect(parsed!.satelliteFrames).toHaveLength(1);

    const radarUrl = buildRainViewerTileUrl(
      parsed!.host,
      parsed!.radarFrames[0]!,
      "radar",
    );
    expect(radarUrl).toBe(
      "https://tilecache.rainviewer.com/v2/radar/1700000000/256/{z}/{x}/{y}/2/1_1.png",
    );

    const satUrl = buildRainViewerTileUrl(
      parsed!.host,
      parsed!.satelliteFrames[0]!,
      "satellite",
    );
    expect(satUrl).toBe(
      "https://tilecache.rainviewer.com/v2/satellite/1700000000/256/{z}/{x}/{y}/0/0_0.png",
    );
  });

  it("returns null safely on malformed or empty payloads", () => {
    expect(parseRainViewerPayload(null)).toBeNull();
    expect(parseRainViewerPayload({})).toBeNull();
  });
});
