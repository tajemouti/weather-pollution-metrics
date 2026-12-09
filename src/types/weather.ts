export type Region = "West" | "Prairies" | "Central" | "Atlantic" | "North";

export type Locale = "en" | "fr";

export type UnitSystem = "metric" | "imperial";

export interface CanadianCity {
  slug: string;
  name: string;
  nameFr: string;
  province: string;
  provinceFr: string;
  provinceCode: string;
  region: Region;
  lat: number;
  lon: number;
  timezone: string;
  population?: number;
}

export interface PollutantMetrics {
  pm2_5: number;
  pm10: number;
  ozone: number;
  nitrogenDioxide: number;
  sulphurDioxide: number;
  carbonMonoxide: number;
}

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  weatherCode: number;
  isDay: boolean;
  uvIndex: number;
  precipitationMm: number;
  cloudCover: number;
}

export interface CurrentAirQuality {
  usAqi: number;
  europeanAqi: number;
  pollutants: PollutantMetrics;
}

export interface HourlyForecastPoint {
  time: string;
  temperatureC: number;
  precipitationProbability: number;
  precipitationMm: number;
  weatherCode: number;
  pm2_5: number;
  usAqi: number;
}

export interface DailyForecastPoint {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipitationProbabilityMax: number;
  uvIndexMax: number;
  windSpeedMaxKmh: number;
}

export interface CitySummary {
  city: CanadianCity;
  current: CurrentWeather;
  airQuality: CurrentAirQuality;
  fetchedAt: string;
  isStale?: boolean;
}

export interface CityDetailData extends CitySummary {
  hourly: HourlyForecastPoint[];
  daily: DailyForecastPoint[];
}

export interface GeoSearchResult {
  id: number;
  name: string;
  province: string;
  countryCode: string;
  lat: number;
  lon: number;
  population?: number;
  timezone: string;
  region: Region;
}

export interface AiAdvisoryRequest {
  cityName: string;
  province: string;
  locale: Locale;
  current: CurrentWeather;
  airQuality: CurrentAirQuality;
  next24hPeakAqi?: number;
  next24hMinTempC?: number;
  next24hMaxTempC?: number;
  next24hMaxPrecipProb?: number;
}

export interface AiAdvisory {
  summary: string;
  outdoorScore: number;
  verdict: string;
  healthAdvisory: string;
  commuteAndGear: string;
  airQualityOutlook: string;
  source: "ai" | "rule-based";
  model?: string;
  generatedAt: string;
}
