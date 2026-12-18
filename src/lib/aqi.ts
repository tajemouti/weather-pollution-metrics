import type { Locale, PollutantMetrics, UnitSystem } from "@/types/weather";

export type AqiLevel =
  | "good"
  | "moderate"
  | "sensitive"
  | "unhealthy"
  | "very-unhealthy"
  | "hazardous";

export interface AqiCategory {
  level: AqiLevel;
  label: Record<Locale, string>;
  shortLabel: Record<Locale, string>;
  description: Record<Locale, string>;
  pillClass: string;
  accentHex: string;
  dotClass: string;
}

export function classifyUsAqi(aqi: number): AqiCategory {
  if (aqi <= 50) {
    return {
      level: "good",
      label: { en: "Good", fr: "Bon", ar: "جيد" },
      shortLabel: { en: "Good", fr: "Bon", ar: "جيد" },
      description: {
        en: "Air quality is satisfactory with minimal health risk.",
        fr: "La qualité de l'air est satisfaisante avec un risque minimal.",
        ar: "جودة الهواء ممتازة ولا تشكل أي خطر صحي يُذكر.",
      },
      pillClass:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      accentHex: "#10b981",
      dotClass: "bg-emerald-500",
    };
  }
  if (aqi <= 100) {
    return {
      level: "moderate",
      label: { en: "Moderate", fr: "Modéré", ar: "متوسط" },
      shortLabel: { en: "Moderate", fr: "Modéré", ar: "متوسط" },
      description: {
        en: "Acceptable air quality; unusually sensitive individuals may notice mild effects.",
        fr: "Qualité acceptable ; les personnes très sensibles peuvent ressentir de légers effets.",
        ar: "جودة الهواء مقبولة؛ قد يشعر الأشخاص شديدو الحساسية بأعراض خفيفة.",
      },
      pillClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      accentHex: "#f59e0b",
      dotClass: "bg-amber-500",
    };
  }
  if (aqi <= 150) {
    return {
      level: "sensitive",
      label: {
        en: "Unhealthy for Sensitive Groups",
        fr: "Malsain (groupes sensibles)",
        ar: "غير صحي للفئات الحساسة",
      },
      shortLabel: { en: "Sensitive", fr: "Sensible", ar: "للحساسين" },
      description: {
        en: "Sensitive groups should reduce prolonged or heavy outdoor exertion.",
        fr: "Les groupes sensibles devraient réduire les efforts prolongés à l'extérieur.",
        ar: "يُنصح للفئات الحساسة بتقليل المجهود البدني الطويل في الهواء الطلق.",
      },
      pillClass:
        "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
      accentHex: "#f97316",
      dotClass: "bg-orange-500",
    };
  }
  if (aqi <= 200) {
    return {
      level: "unhealthy",
      label: { en: "Unhealthy", fr: "Malsain", ar: "غير صحي" },
      shortLabel: { en: "Unhealthy", fr: "Malsain", ar: "غير صحي" },
      description: {
        en: "Everyone may begin to experience health effects; limit strenuous outdoor activity.",
        fr: "Tout le monde peut ressentir des effets ; limitez les activités intenses dehors.",
        ar: "قد يتأثر الجميع بجودة الهواء؛ يُفضل تقليل الأنشطة المجهدة بالخارج.",
      },
      pillClass:
        "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
      accentHex: "#f43f5e",
      dotClass: "bg-rose-500",
    };
  }
  if (aqi <= 300) {
    return {
      level: "very-unhealthy",
      label: { en: "Very Unhealthy", fr: "Très malsain", ar: "غير صحي للغاية" },
      shortLabel: { en: "Very Unhealthy", fr: "Très malsain", ar: "سيئ جداً" },
      description: {
        en: "Health alert: elevated risk of respiratory irritation for all groups.",
        fr: "Alerte sanitaire : risque accru d'irritation respiratoire pour tous.",
        ar: "تنبيه صحي: خطر مرتفع لتهيج الجهاز التنفسي لجميع الفئات.",
      },
      pillClass:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
      accentHex: "#a855f7",
      dotClass: "bg-purple-500",
    };
  }
  return {
    level: "hazardous",
    label: { en: "Hazardous", fr: "Dangereux", ar: "خطير" },
    shortLabel: { en: "Hazardous", fr: "Dangereux", ar: "خطير" },
    description: {
      en: "Emergency conditions: avoid outdoor exposure and keep windows sealed.",
      fr: "Conditions d'urgence : évitez l'extérieur et gardez les fenêtres fermées.",
      ar: "حالة طوارئ جوية: تجنب الخروج وأبقِ النوافذ مغلقة بإحكام.",
    },
    pillClass:
      "bg-red-700/20 text-red-800 dark:text-red-300 border-red-600/40",
    accentHex: "#dc2626",
    dotClass: "bg-red-600",
  };
}

/**
 * WHO 2021 Global Air Quality Guidelines (24-hour / 8-hour reference limits in µg/m³)
 */
export const WHO_THRESHOLDS = {
  pm2_5: { limit: 15, label: "PM2.5", fullName: "Fine Particulate Matter", unit: "µg/m³" },
  pm10: { limit: 45, label: "PM10", fullName: "Coarse Particulate Matter", unit: "µg/m³" },
  ozone: { limit: 100, label: "O₃", fullName: "Ground-Level Ozone", unit: "µg/m³" },
  nitrogenDioxide: { limit: 25, label: "NO₂", fullName: "Nitrogen Dioxide", unit: "µg/m³" },
  sulphurDioxide: { limit: 40, label: "SO₂", fullName: "Sulphur Dioxide", unit: "µg/m³" },
  carbonMonoxide: { limit: 4000, label: "CO", fullName: "Carbon Monoxide", unit: "µg/m³" },
} as const;

export type PollutantKey = keyof typeof WHO_THRESHOLDS;

export interface PollutantWhoEvaluation {
  key: PollutantKey;
  label: string;
  fullName: string;
  value: number;
  limit: number;
  unit: string;
  percentOfLimit: number;
  status: "safe" | "elevated" | "exceeded";
}

export function evaluatePollutantsAgainstWho(
  pollutants: PollutantMetrics,
): PollutantWhoEvaluation[] {
  const keys: PollutantKey[] = [
    "pm2_5",
    "pm10",
    "ozone",
    "nitrogenDioxide",
    "sulphurDioxide",
    "carbonMonoxide",
  ];

  return keys.map((key) => {
    const meta = WHO_THRESHOLDS[key];
    const value = Math.max(0, Number(pollutants[key].toFixed(1)));
    const percentOfLimit = Math.round((value / meta.limit) * 100);
    const status: PollutantWhoEvaluation["status"] =
      percentOfLimit <= 75
        ? "safe"
        : percentOfLimit <= 100
          ? "elevated"
          : "exceeded";

    return {
      key,
      label: meta.label,
      fullName: meta.fullName,
      value,
      limit: meta.limit,
      unit: meta.unit,
      percentOfLimit,
      status,
    };
  });
}

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function formatTemperature(tempC: number, units: UnitSystem): string {
  const value = units === "imperial" ? celsiusToFahrenheit(tempC) : tempC;
  return `${Math.round(value)}°${units === "imperial" ? "F" : "C"}`;
}

export function formatWindSpeed(kmh: number, units: UnitSystem): string {
  if (units === "imperial") {
    return `${Math.round(kmhToMph(kmh))} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function windDirectionToCompass(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return dirs[idx] ?? "N";
}

export interface WeatherConditionInfo {
  label: string;
  icon: "sun" | "cloud-sun" | "cloud" | "fog" | "drizzle" | "rain" | "snow" | "storm";
}

export function getWeatherCondition(
  code: number,
  locale: Locale = "en",
): WeatherConditionInfo {
  const pick = (en: string, fr: string, ar: string) =>
    locale === "ar" ? ar : locale === "fr" ? fr : en;

  if (code === 0) {
    return { label: pick("Clear Sky", "Ciel dégagé", "سماء صافية"), icon: "sun" };
  }
  if (code === 1 || code === 2) {
    return {
      label: pick("Partly Cloudy", "Partiellement nuageux", "غائم جزئياً"),
      icon: "cloud-sun",
    };
  }
  if (code === 3) {
    return { label: pick("Overcast", "Couvert", "غائم كلياً"), icon: "cloud" };
  }
  if (code === 45 || code === 48) {
    return { label: pick("Fog", "Brouillard", "ضباب"), icon: "fog" };
  }
  if (code >= 51 && code <= 57) {
    return { label: pick("Drizzle", "Bruine", "رذاذ خفيف"), icon: "drizzle" };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: pick("Rain", "Pluie", "أمطار"), icon: "rain" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: pick("Snow", "Neige", "ثلوج"), icon: "snow" };
  }
  if (code >= 95 && code <= 99) {
    return {
      label: pick("Thunderstorm", "Orage", "عاصفة رعدية"),
      icon: "storm",
    };
  }
  return { label: pick("Cloudy", "Nuageux", "غائم"), icon: "cloud" };
}
