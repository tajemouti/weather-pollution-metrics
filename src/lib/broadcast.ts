import type {
  CityDetailData,
  CitySummary,
  Locale,
  UnitSystem,
} from "@/types/weather";
import { getCityDisplayName } from "@/lib/cities";
import {
  celsiusToFahrenheit,
  classifyUsAqi,
  getWeatherCondition,
  kmhToMph,
} from "@/lib/aqi";

export type AlertKind =
  | "extreme-heat"
  | "chergui-dust"
  | "strong-wind"
  | "heavy-storm";

export interface MoroccoAlert {
  kind: AlertKind;
  severity: "warning" | "advisory";
  title: Record<Locale, string>;
  cities: CitySummary[];
}

const HEAVY_STORM_CODES = new Set([65, 82, 95, 96, 99]);

export function detectMoroccoAlerts(cities: CitySummary[]): MoroccoAlert[] {
  const heatCities = cities.filter((c) => c.current.temperatureC >= 38);
  const dustCities = cities.filter(
    (c) =>
      c.airQuality.pollutants.pm10 >= 75 ||
      (c.airQuality.pollutants.dust ?? 0) >= 90,
  );
  const windCities = cities.filter(
    (c) =>
      c.current.windSpeedKmh >= 50 || (c.current.windGustsKmh ?? 0) >= 65,
  );
  const stormCities = cities.filter(
    (c) =>
      HEAVY_STORM_CODES.has(c.current.weatherCode) ||
      c.current.precipitationMm >= 6,
  );

  const alerts: MoroccoAlert[] = [];

  if (stormCities.length > 0) {
    alerts.push({
      kind: "heavy-storm",
      severity: "warning",
      title: {
        en: "Heavy Rain / Storm Advisory",
        fr: "Alerte Pluies Fortes / Orages",
        ar: "تنبيه أمطار غزيرة وعواصف رعدية",
      },
      cities: stormCities,
    });
  }

  if (heatCities.length > 0) {
    alerts.push({
      kind: "extreme-heat",
      severity: "warning",
      title: {
        en: "Extreme Heat Advisory (≥ 38°C)",
        fr: "Vigilance Canicule (≥ 38 °C)",
        ar: "تنبيه موجة حر شديدة (≥ 38°C)",
      },
      cities: heatCities,
    });
  }

  if (dustCities.length > 0) {
    alerts.push({
      kind: "chergui-dust",
      severity: "advisory",
      title: {
        en: "Chergui / Saharan Dust Advisory",
        fr: "Alerte Chergui / Poussière Saharienne",
        ar: "تنبيه الشرگي والغبار الصحراوي",
      },
      cities: dustCities,
    });
  }

  if (windCities.length > 0) {
    alerts.push({
      kind: "strong-wind",
      severity: "advisory",
      title: {
        en: "Strong Coastal / Atlas Winds",
        fr: "Vents Forts Côtiers / Atlas",
        ar: "تنبيه رياح قوية بالسواحل والأطلس",
      },
      cities: windCities,
    });
  }

  return alerts;
}

export function buildSpokenBulletinScript(
  detail: CityDetailData,
  locale: Locale,
  units: UnitSystem = "metric",
): string {
  const cityName = getCityDisplayName(detail.city, locale);
  const condition = getWeatherCondition(detail.current.weatherCode, locale);
  const aqiCat = classifyUsAqi(detail.airQuality.usAqi);
  const tempVal =
    units === "imperial"
      ? Math.round(celsiusToFahrenheit(detail.current.temperatureC))
      : Math.round(detail.current.temperatureC);
  const windVal =
    units === "imperial"
      ? Math.round(kmhToMph(detail.current.windSpeedKmh))
      : Math.round(detail.current.windSpeedKmh);
  const hasDust = detail.airQuality.pollutants.pm10 >= 65;

  if (locale === "ar") {
    const unitTemp = units === "imperial" ? "درجة فهرنهايت" : "درجة مئوية";
    const unitWind = units === "imperial" ? "ميلاً في الساعة" : "كيلومتراً في الساعة";
    const tip = hasDust
      ? "يُنصح بالحذر من الغبار الصحراوي وإغلاق النوافذ."
      : detail.current.uvIndex >= 6
        ? "مؤشر الشمس مرتفع، يُنصح باستعمال واقي الشمس."
        : "الأجواء مناسبة جداً للتنزه والأنشطة الخارجية.";
    return `النشرة الجوية المباشرة لمدينة ${cityName}. الأجواء حالياً ${condition.label} مع حرارة تبلغ ${tempVal} ${unitTemp}، ورياح بسرعة ${windVal} ${unitWind}. جودة الهواء ${aqiCat.label.ar} بمؤشر ${detail.airQuality.usAqi}. ${tip}`;
  }

  if (locale === "fr") {
    const unitTemp = units === "imperial" ? "degrés Fahrenheit" : "degrés Celsius";
    const unitWind = units === "imperial" ? "miles par heure" : "kilomètres par heure";
    const tip = hasDust
      ? "Attention à la poussière saharienne, limitez les efforts intenses dehors."
      : detail.current.uvIndex >= 6
        ? "L'indice UV est élevé, pensez à la protection solaire."
        : "Les conditions sont agréables pour profiter de l'extérieur.";
    return `Bulletin météo en direct pour ${cityName}. Le temps est actuellement ${condition.label.toLowerCase()} avec ${tempVal} ${unitTemp} et un vent à ${windVal} ${unitWind}. La qualité de l'air est ${aqiCat.label.fr.toLowerCase()} avec un indice AQI de ${detail.airQuality.usAqi}. ${tip}`;
  }

  const unitTemp = units === "imperial" ? "degrees Fahrenheit" : "degrees Celsius";
  const unitWind = units === "imperial" ? "miles per hour" : "kilometers per hour";
  const tip = hasDust
    ? "Elevated Saharan dust is present; keep windows closed if sensitive."
    : detail.current.uvIndex >= 6
      ? "UV levels are high, so sunscreen and sunglasses are recommended."
      : "Conditions are comfortable for outdoor plans today.";
  return `Live weather bulletin for ${cityName}. Currently ${condition.label.toLowerCase()} at ${tempVal} ${unitTemp}, with winds at ${windVal} ${unitWind}. Air quality is ${aqiCat.label.en.toLowerCase()} with a US AQI of ${detail.airQuality.usAqi}. ${tip}`;
}

export interface RadarFrame {
  time: number;
  path: string;
  isForecast: boolean;
}

export interface ParsedRainViewerData {
  host: string;
  radarFrames: RadarFrame[];
  satelliteFrames: RadarFrame[];
}

export function parseRainViewerPayload(raw: unknown): ParsedRainViewerData | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const host =
    typeof obj.host === "string" && obj.host.startsWith("https://")
      ? obj.host
      : "https://tilecache.rainviewer.com";

  const parseList = (
    list: unknown,
    isForecast: boolean,
  ): RadarFrame[] => {
    if (!Array.isArray(list)) return [];
    return list
      .filter(
        (item): item is { time: number; path: string } =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as { time?: unknown }).time === "number" &&
          typeof (item as { path?: unknown }).path === "string",
      )
      .map((item) => ({
        time: item.time,
        path: item.path,
        isForecast,
      }));
  };

  const radarObj = obj.radar as Record<string, unknown> | undefined;
  const satObj = obj.satellite as Record<string, unknown> | undefined;

  const radarFrames = [
    ...parseList(radarObj?.past, false).slice(-8),
    ...parseList(radarObj?.nowcast, true).slice(0, 3),
  ];

  const satelliteFrames = parseList(satObj?.infrared, false).slice(-8);

  if (radarFrames.length === 0 && satelliteFrames.length === 0) {
    return null;
  }

  return { host, radarFrames, satelliteFrames };
}

export function buildRainViewerTileUrl(
  host: string,
  frame: RadarFrame,
  mode: "radar" | "satellite",
): string {
  const cleanHost = host.replace(/\/+$/, "");
  if (mode === "satellite") {
    return `${cleanHost}${frame.path}/256/{z}/{x}/{y}/0/0_0.png`;
  }
  return `${cleanHost}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
}

export function formatRadarTimestamp(
  unixSeconds: number,
  locale: Locale,
): string {
  const date = new Date(unixSeconds * 1000);
  const dateLocale =
    locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB";
  try {
    return new Intl.DateTimeFormat(dateLocale, {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}
