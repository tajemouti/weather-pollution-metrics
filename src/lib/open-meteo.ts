import { z } from "zod";
import type {
  CityDetailData,
  CitySummary,
  CurrentAirQuality,
  CurrentWeather,
  DailyForecastPoint,
  GeoSearchResult,
  HourlyForecastPoint,
  Locale,
  MoroccanCity,
} from "@/types/weather";
import { FEATURED_CITIES, resolveMoroccanRegionMeta } from "@/lib/cities";
import {
  hasArabicChars,
  resolveArabicAliasToLatin,
  searchLocalMoroccanCatalog,
} from "@/lib/arabic-search";

const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";
const AIR_QUALITY_BASE = "https://air-quality-api.open-meteo.com/v1/air-quality";
const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";

const REVALIDATE_SECONDS = 600;
const REQUEST_TIMEOUT_MS = 8500;

const numOrZero = z
  .number()
  .nullable()
  .optional()
  .transform((v) => (typeof v === "number" && Number.isFinite(v) ? v : 0));

const ForecastCurrentSchema = z.object({
  time: z.string().optional(),
  temperature_2m: numOrZero,
  relative_humidity_2m: numOrZero,
  apparent_temperature: numOrZero,
  is_day: numOrZero,
  precipitation: numOrZero,
  weather_code: numOrZero,
  cloud_cover: numOrZero,
  wind_speed_10m: numOrZero,
  wind_gusts_10m: numOrZero,
  wind_direction_10m: numOrZero,
});

const ForecastSummaryItemSchema = z.object({
  current: ForecastCurrentSchema,
});

const ForecastDetailSchema = z.object({
  current: ForecastCurrentSchema,
  hourly: z.object({
    time: z.array(z.string()),
    temperature_2m: z.array(numOrZero),
    precipitation_probability: z.array(numOrZero),
    precipitation: z.array(numOrZero),
    weather_code: z.array(numOrZero),
    wind_speed_10m: z.array(numOrZero).optional(),
    cloud_cover: z.array(numOrZero).optional(),
    uv_index: z.array(numOrZero).optional(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(numOrZero),
    temperature_2m_max: z.array(numOrZero),
    temperature_2m_min: z.array(numOrZero),
    uv_index_max: z.array(numOrZero),
    precipitation_probability_max: z.array(numOrZero),
    wind_speed_10m_max: z.array(numOrZero),
    sunrise: z.array(z.string()).optional(),
    sunset: z.array(z.string()).optional(),
  }),
});

const AirQualityCurrentSchema = z.object({
  us_aqi: numOrZero,
  european_aqi: numOrZero,
  pm10: numOrZero,
  pm2_5: numOrZero,
  dust: numOrZero,
  carbon_monoxide: numOrZero,
  nitrogen_dioxide: numOrZero,
  sulphur_dioxide: numOrZero,
  ozone: numOrZero,
  uv_index: numOrZero,
});

const AirQualitySummaryItemSchema = z.object({
  current: AirQualityCurrentSchema,
});

const AirQualityDetailSchema = z.object({
  current: AirQualityCurrentSchema,
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(numOrZero),
    pm10: z.array(numOrZero).optional(),
    us_aqi: z.array(numOrZero),
  }),
});

const GeocodingResponseSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country_code: z.string().default("MA"),
        admin1: z.string().optional(),
        population: z.number().optional(),
        timezone: z.string().optional(),
      }),
    )
    .optional(),
});

// Stale-safe in-memory fallback caches
const summaryCache = new Map<string, { data: CitySummary[]; cachedAt: number }>();
const detailCache = new Map<string, { data: CityDetailData; cachedAt: number }>();

async function fetchJsonWithTimeout(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status} for ${new URL(url).hostname}`);
    }
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeCurrentWeather(
  forecastCurrent: z.infer<typeof ForecastCurrentSchema>,
  uvIndex: number,
): CurrentWeather {
  return {
    temperatureC: Number(forecastCurrent.temperature_2m.toFixed(1)),
    feelsLikeC: Number(forecastCurrent.apparent_temperature.toFixed(1)),
    humidity: Math.round(forecastCurrent.relative_humidity_2m),
    windSpeedKmh: Number(forecastCurrent.wind_speed_10m.toFixed(1)),
    windGustsKmh: Number(forecastCurrent.wind_gusts_10m.toFixed(1)),
    windDirectionDeg: Math.round(forecastCurrent.wind_direction_10m),
    weatherCode: Math.round(forecastCurrent.weather_code),
    isDay: forecastCurrent.is_day === 1,
    uvIndex: Number(uvIndex.toFixed(1)),
    precipitationMm: Number(forecastCurrent.precipitation.toFixed(1)),
    cloudCover: Math.round(forecastCurrent.cloud_cover),
  };
}

function normalizeAirQuality(
  aqCurrent: z.infer<typeof AirQualityCurrentSchema>,
): CurrentAirQuality {
  return {
    usAqi: Math.round(aqCurrent.us_aqi),
    europeanAqi: Math.round(aqCurrent.european_aqi),
    pollutants: {
      pm2_5: Number(aqCurrent.pm2_5.toFixed(1)),
      pm10: Number(aqCurrent.pm10.toFixed(1)),
      dust: Number(aqCurrent.dust.toFixed(1)),
      ozone: Number(aqCurrent.ozone.toFixed(1)),
      nitrogenDioxide: Number(aqCurrent.nitrogen_dioxide.toFixed(1)),
      sulphurDioxide: Number(aqCurrent.sulphur_dioxide.toFixed(1)),
      carbonMonoxide: Number(aqCurrent.carbon_monoxide.toFixed(1)),
    },
  };
}

export async function fetchAllFeaturedCities(): Promise<CitySummary[]> {
  const cacheKey = "morocco-featured-cities-v1";
  const lats = FEATURED_CITIES.map((c) => c.lat).join(",");
  const lons = FEATURED_CITIES.map((c) => c.lon).join(",");

  const forecastParams = new URLSearchParams({
    latitude: lats,
    longitude: lons,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m",
    timezone: "Africa/Casablanca",
  });

  const aqParams = new URLSearchParams({
    latitude: lats,
    longitude: lons,
    current:
      "us_aqi,european_aqi,pm10,pm2_5,dust,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index",
    timezone: "Africa/Casablanca",
  });

  try {
    const [rawForecast, rawAq] = await Promise.all([
      fetchJsonWithTimeout(`${FORECAST_BASE}?${forecastParams.toString()}`),
      fetchJsonWithTimeout(`${AIR_QUALITY_BASE}?${aqParams.toString()}`),
    ]);

    const forecastList = z.array(ForecastSummaryItemSchema).parse(rawForecast);
    const aqList = z.array(AirQualitySummaryItemSchema).parse(rawAq);
    const fetchedAt = new Date().toISOString();

    const summaries: CitySummary[] = FEATURED_CITIES.map((city, idx) => {
      const fItem = forecastList[idx];
      const aqItem = aqList[idx];
      if (!fItem || !aqItem) {
        throw new Error(`Missing batched response entry for ${city.name}`);
      }
      return {
        city,
        current: normalizeCurrentWeather(fItem.current, aqItem.current.uv_index),
        airQuality: normalizeAirQuality(aqItem.current),
        fetchedAt,
      };
    });

    summaryCache.set(cacheKey, { data: summaries, cachedAt: Date.now() });
    return summaries;
  } catch (err) {
    const stale = summaryCache.get(cacheKey);
    if (stale) {
      return stale.data.map((item) => ({ ...item, isStale: true }));
    }
    throw err;
  }
}

export async function fetchCityDetail(city: MoroccanCity): Promise<CityDetailData> {
  const cacheKey = `${city.lat.toFixed(3)},${city.lon.toFixed(3)}`;

  const forecastParams = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m",
    hourly:
      "temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,cloud_cover,uv_index",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset",
    forecast_days: "7",
    timezone: city.timezone || "Africa/Casablanca",
  });

  const aqParams = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current:
      "us_aqi,european_aqi,pm10,pm2_5,dust,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index",
    hourly: "pm2_5,pm10,us_aqi",
    forecast_days: "2",
    timezone: city.timezone || "Africa/Casablanca",
  });

  try {
    const [rawForecast, rawAq] = await Promise.all([
      fetchJsonWithTimeout(`${FORECAST_BASE}?${forecastParams.toString()}`),
      fetchJsonWithTimeout(`${AIR_QUALITY_BASE}?${aqParams.toString()}`),
    ]);

    const forecast = ForecastDetailSchema.parse(rawForecast);
    const aq = AirQualityDetailSchema.parse(rawAq);

    const currentHourPrefix = forecast.current.time
      ? forecast.current.time.slice(0, 13)
      : "";
    let startIdx = forecast.hourly.time.findIndex((t) =>
      currentHourPrefix ? t.startsWith(currentHourPrefix) : false,
    );
    if (startIdx < 0) startIdx = 0;

    const aqByTime = new Map<
      string,
      { pm2_5: number; pm10: number; usAqi: number }
    >();
    aq.hourly.time.forEach((time, i) => {
      aqByTime.set(time, {
        pm2_5: aq.hourly.pm2_5[i] ?? 0,
        pm10: aq.hourly.pm10?.[i] ?? aq.current.pm10,
        usAqi: Math.round(aq.hourly.us_aqi[i] ?? aq.current.us_aqi),
      });
    });

    const hourly: HourlyForecastPoint[] = [];
    for (let i = startIdx; i < Math.min(startIdx + 24, forecast.hourly.time.length); i++) {
      const time = forecast.hourly.time[i];
      if (!time) continue;
      const aqPoint = aqByTime.get(time);
      hourly.push({
        time,
        temperatureC: Number((forecast.hourly.temperature_2m[i] ?? 0).toFixed(1)),
        precipitationProbability: Math.round(
          forecast.hourly.precipitation_probability[i] ?? 0,
        ),
        precipitationMm: Number((forecast.hourly.precipitation[i] ?? 0).toFixed(1)),
        weatherCode: Math.round(forecast.hourly.weather_code[i] ?? 0),
        windSpeedKmh: Number(
          (forecast.hourly.wind_speed_10m?.[i] ?? forecast.current.wind_speed_10m).toFixed(1),
        ),
        cloudCover: Math.round(
          forecast.hourly.cloud_cover?.[i] ?? forecast.current.cloud_cover,
        ),
        uvIndex: Number((forecast.hourly.uv_index?.[i] ?? 0).toFixed(1)),
        pm2_5: Number((aqPoint?.pm2_5 ?? aq.current.pm2_5).toFixed(1)),
        pm10: Number((aqPoint?.pm10 ?? aq.current.pm10).toFixed(1)),
        usAqi: aqPoint?.usAqi ?? Math.round(aq.current.us_aqi),
      });
    }

    const daily: DailyForecastPoint[] = forecast.daily.time.map((date, i) => ({
      date,
      weatherCode: Math.round(forecast.daily.weather_code[i] ?? 0),
      tempMaxC: Number((forecast.daily.temperature_2m_max[i] ?? 0).toFixed(1)),
      tempMinC: Number((forecast.daily.temperature_2m_min[i] ?? 0).toFixed(1)),
      precipitationProbabilityMax: Math.round(
        forecast.daily.precipitation_probability_max[i] ?? 0,
      ),
      uvIndexMax: Number((forecast.daily.uv_index_max[i] ?? 0).toFixed(1)),
      windSpeedMaxKmh: Number((forecast.daily.wind_speed_10m_max[i] ?? 0).toFixed(1)),
      sunrise: forecast.daily.sunrise?.[i],
      sunset: forecast.daily.sunset?.[i],
    }));

    const detail: CityDetailData = {
      city,
      current: normalizeCurrentWeather(forecast.current, aq.current.uv_index),
      airQuality: normalizeAirQuality(aq.current),
      hourly,
      daily,
      fetchedAt: new Date().toISOString(),
    };

    if (detailCache.size > 100) {
      const oldestKey = detailCache.keys().next().value;
      if (oldestKey) detailCache.delete(oldestKey);
    }
    detailCache.set(cacheKey, { data: detail, cachedAt: Date.now() });
    return detail;
  } catch (err) {
    const stale = detailCache.get(cacheKey);
    if (stale) {
      return { ...stale.data, isStale: true };
    }
    throw err;
  }
}

export async function searchMoroccanCities(
  query: string,
  lang: Locale = "en",
): Promise<GeoSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const localMatches = searchLocalMoroccanCatalog(trimmed);
  const queryHasArabic = hasArabicChars(trimmed);
  const apiLang = queryHasArabic || lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const fetchGeo = async (term: string, language: string): Promise<GeoSearchResult[]> => {
    const params = new URLSearchParams({
      name: term,
      count: "10",
      language,
      format: "json",
      countryCode: "MA",
    });
    const raw = await fetchJsonWithTimeout(`${GEOCODING_BASE}?${params.toString()}`);
    const parsed = GeocodingResponseSchema.parse(raw);
    return (parsed.results ?? [])
      .filter((item) => item.country_code.toUpperCase() === "MA")
      .map((item) => {
        const regionName = item.admin1 ?? "Morocco";
        const meta = resolveMoroccanRegionMeta(regionName);
        return {
          id: item.id,
          name: item.name,
          nameAr: language === "ar" ? item.name : undefined,
          regionName,
          regionNameAr: meta.regionNameAr,
          countryCode: item.country_code,
          lat: item.latitude,
          lon: item.longitude,
          population: item.population,
          timezone: item.timezone ?? "Africa/Casablanca",
          region: meta.region,
        };
      });
  };

  let remoteMatches: GeoSearchResult[] = [];
  try {
    remoteMatches = await fetchGeo(trimmed, apiLang);
    if (remoteMatches.length === 0 && queryHasArabic) {
      const latinAlias = resolveArabicAliasToLatin(trimmed);
      if (latinAlias) {
        remoteMatches = await fetchGeo(latinAlias, "en");
      }
    }
  } catch {
    remoteMatches = [];
  }

  // Merge local (with authentic AR/FR/EN names) + deduplicated remote matches
  const merged: GeoSearchResult[] = [...localMatches];
  for (const r of remoteMatches) {
    const isDup = merged.some(
      (m) =>
        Math.abs(m.lat - r.lat) < 0.08 && Math.abs(m.lon - r.lon) < 0.08,
    );
    if (!isDup) {
      merged.push(r);
    }
  }

  return merged.slice(0, 10);
}
