import { describe, expect, it } from "vitest";
import {
  celsiusToFahrenheit,
  classifyUsAqi,
  evaluatePollutantsAgainstWho,
  formatTemperature,
  formatWindSpeed,
  kmhToMph,
  windDirectionToCompass,
} from "@/lib/aqi";

describe("classifyUsAqi", () => {
  it("classifies all US AQI tiers accurately", () => {
    expect(classifyUsAqi(22).level).toBe("good");
    expect(classifyUsAqi(50).level).toBe("good");
    expect(classifyUsAqi(75).level).toBe("moderate");
    expect(classifyUsAqi(125).level).toBe("sensitive");
    expect(classifyUsAqi(175).level).toBe("unhealthy");
    expect(classifyUsAqi(250).level).toBe("very-unhealthy");
    expect(classifyUsAqi(350).level).toBe("hazardous");
  });

  it("provides bilingual EN and FR labels", () => {
    const good = classifyUsAqi(18);
    expect(good.label.en).toBe("Good");
    expect(good.label.fr).toBe("Bon");
  });
});

describe("evaluatePollutantsAgainstWho", () => {
  it("computes WHO 24h reference percentages and statuses correctly", () => {
    const results = evaluatePollutantsAgainstWho({
      pm2_5: 7.5, // 50% of 15 -> safe
      pm10: 40.5, // 90% of 45 -> elevated
      ozone: 120, // 120% of 100 -> exceeded
      nitrogenDioxide: 12.5, // 50% of 25 -> safe
      sulphurDioxide: 10, // 25% of 40 -> safe
      carbonMonoxide: 400, // 10% of 4000 -> safe
    });

    const byKey = Object.fromEntries(results.map((r) => [r.key, r]));

    expect(byKey.pm2_5?.percentOfLimit).toBe(50);
    expect(byKey.pm2_5?.status).toBe("safe");

    expect(byKey.pm10?.percentOfLimit).toBe(90);
    expect(byKey.pm10?.status).toBe("elevated");

    expect(byKey.ozone?.percentOfLimit).toBe(120);
    expect(byKey.ozone?.status).toBe("exceeded");
  });
});

describe("unit conversions & formatting", () => {
  it("converts Celsius to Fahrenheit accurately", () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
    expect(celsiusToFahrenheit(100)).toBe(212);
    expect(celsiusToFahrenheit(-40)).toBe(-40);
  });

  it("converts km/h to mph accurately", () => {
    expect(kmhToMph(100)).toBeCloseTo(62.137, 2);
  });

  it("formats temperature and wind speed per unit system", () => {
    expect(formatTemperature(20, "metric")).toBe("20°C");
    expect(formatTemperature(20, "imperial")).toBe("68°F");
    expect(formatWindSpeed(16, "metric")).toBe("16 km/h");
    expect(formatWindSpeed(16, "imperial")).toBe("10 mph");
  });

  it("maps degrees to compass directions", () => {
    expect(windDirectionToCompass(0)).toBe("N");
    expect(windDirectionToCompass(90)).toBe("E");
    expect(windDirectionToCompass(225)).toBe("SW");
    expect(windDirectionToCompass(360)).toBe("N");
  });
});
