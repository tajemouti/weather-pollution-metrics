export type Region =
  | "Atlantic"
  | "Mediterranean"
  | "Imperial"
  | "Atlas"
  | "Sahara";

export type Locale = "en" | "fr" | "ar";

export type UnitSystem = "metric" | "imperial";

export interface MoroccanCity {
  slug: string;
  name: string;
  nameFr: string;
  nameAr: string;
  regionName: string;
  regionNameFr: string;
  regionNameAr: string;
  regionCode: string;
  region: Region;
  lat: number;
  lon: number;
  timezone: string;
  imagePath: string;
  population?: number;
}

export interface FavoriteCityItem {
  slug: string;
  name: string;
  nameFr?: string;
  nameAr?: string;
  regionName?: string;
  lat?: number;
  lon?: number;
  timezone?: string;
}

export interface PollutantMetrics {
  pm2_5: number;
  pm10: number;
  dust?: number;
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
  windGustsKmh?: number;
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
  windSpeedKmh?: number;
  uvIndex?: number;
  cloudCover?: number;
  pm2_5: number;
  pm10?: number;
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
  sunrise?: string;
  sunset?: string;
}

export interface CitySummary {
  city: MoroccanCity;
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
  nameFr?: string;
  nameAr?: string;
  regionName: string;
  regionNameAr?: string;
  countryCode: string;
  lat: number;
  lon: number;
  population?: number;
  timezone: string;
  region: Region;
}

export interface AiAdvisoryRequest {
  cityName: string;
  regionName: string;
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
