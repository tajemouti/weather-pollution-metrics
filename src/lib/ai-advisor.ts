import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { AiAdvisory, AiAdvisoryRequest, Locale } from "@/types/weather";
import {
  classifyUsAqi,
  evaluatePollutantsAgainstWho,
  getWeatherCondition,
} from "@/lib/aqi";

const AiStructuredPayloadSchema = z.object({
  summary: z.string().min(10).max(500),
  outdoorScore: z.number().min(0).max(100),
  verdict: z.string().min(2).max(60),
  healthAdvisory: z.string().min(10).max(500),
  commuteAndGear: z.string().min(10).max(500),
  airQualityOutlook: z.string().min(10).max(500),
});

interface CacheEntry {
  advisory: AiAdvisory;
  createdAt: number;
}

const advisoryCache = new Map<string, CacheEntry>();
const MAX_CACHE_ENTRIES = 200;

function getHourBucket(): string {
  return new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
}

function buildCacheKey(cityName: string, locale: Locale): string {
  return `${cityName.toLowerCase().trim()}:${locale}:${getHourBucket()}`;
}

export function computeDeterministicAdvisory(
  input: AiAdvisoryRequest,
): AiAdvisory {
  const { current, airQuality, locale, cityName } = input;
  const isFr = locale === "fr";
  const aqiCat = classifyUsAqi(airQuality.usAqi);
  const whoChecks = evaluatePollutantsAgainstWho(airQuality.pollutants);
  const exceeded = whoChecks.filter((p) => p.status === "exceeded");
  const condition = getWeatherCondition(current.weatherCode, locale);

  // Score calculation starting from 100
  let score = 100;

  // Air quality penalty
  if (airQuality.usAqi > 200) score -= 65;
  else if (airQuality.usAqi > 150) score -= 45;
  else if (airQuality.usAqi > 100) score -= 28;
  else if (airQuality.usAqi > 50) score -= 12;

  if (airQuality.pollutants.pm2_5 > 35) score -= 15;
  else if (airQuality.pollutants.pm2_5 > 15) score -= 6;

  // Thermal comfort penalty (Canadian climate)
  if (current.feelsLikeC <= -25) score -= 35;
  else if (current.feelsLikeC <= -15) score -= 22;
  else if (current.feelsLikeC <= -5) score -= 10;
  else if (current.feelsLikeC >= 35) score -= 25;
  else if (current.feelsLikeC >= 30) score -= 12;

  // Wind & precipitation & UV
  if (current.windSpeedKmh >= 50) score -= 18;
  else if (current.windSpeedKmh >= 35) score -= 8;

  if (current.precipitationMm >= 4) score -= 15;
  else if (current.precipitationMm > 0) score -= 7;

  if (current.uvIndex >= 8) score -= 8;

  const outdoorScore = Math.max(5, Math.min(100, Math.round(score)));

  let verdict: string;
  if (outdoorScore >= 78) {
    verdict = isFr ? "Idéal" : "Ideal";
  } else if (outdoorScore >= 55) {
    verdict = isFr ? "Prudence" : "Caution";
  } else {
    verdict = isFr ? "Limiter l'exposition" : "Limit Exposure";
  }

  // 2-sentence summary
  const summary = isFr
    ? `${cityName} affiche actuellement ${Math.round(current.temperatureC)} °C (${condition.label.toLowerCase()}, ressenti ${Math.round(current.feelsLikeC)} °C) avec un indice US AQI de ${airQuality.usAqi} (${aqiCat.label.fr.toLowerCase()}). ${
        exceeded.length > 0
          ? `Les niveaux de ${exceeded.map((e) => e.label).join(", ")} dépassent les seuils de référence de l'OMS sur 24 h.`
          : "Tous les principaux polluants atmosphériques restent dans les seuils de référence de l'OMS."
      }`
    : `${cityName} is currently ${Math.round(current.temperatureC)}°C (${condition.label.toLowerCase()}, feels like ${Math.round(current.feelsLikeC)}°C) with a US AQI of ${airQuality.usAqi} (${aqiCat.label.en.toLowerCase()}). ${
        exceeded.length > 0
          ? `${exceeded.map((e) => e.label).join(", ")} levels currently exceed WHO 24-hour guideline thresholds.`
          : "All tracked air pollutants are currently within WHO 24-hour guideline limits."
      }`;

  // Health advisory
  let healthAdvisory: string;
  if (airQuality.usAqi > 150 || airQuality.pollutants.pm2_5 > 35) {
    healthAdvisory = isFr
      ? "Les personnes souffrant d'asthme, de maladies cardiaques ou d'allergies devraient éviter les exercices intenses à l'extérieur et privilégier un air intérieur filtré."
      : "People with asthma, cardiovascular conditions, or allergies should avoid strenuous outdoor workouts and stay in filtered indoor spaces.";
  } else if (airQuality.usAqi > 100 || exceeded.length > 0) {
    healthAdvisory = isFr
      ? "Les groupes sensibles (asthme, coureurs, aînés) devraient raccourcir les séances extérieures prolongées et surveiller les symptômes respiratoires."
      : "Sensitive groups (asthma, runners, older adults) should shorten prolonged outdoor exertion and monitor for respiratory irritation.";
  } else if (airQuality.usAqi > 50) {
    healthAdvisory = isFr
      ? "La qualité de l'air est généralement favorable pour la course et les activités extérieures ; les personnes très sensibles peuvent préférer des efforts modérés."
      : "Air quality is generally suitable for running and outdoor activity; unusually sensitive individuals may prefer moderate-intensity sessions.";
  } else {
    healthAdvisory = isFr
      ? "Excellentes conditions respiratoires pour tous, y compris les coureurs, les cyclistes et les personnes souffrant d'asthme ou d'allergies."
      : "Clean breathing conditions for all groups, including runners, cyclists, and individuals managing asthma or seasonal allergies.";
  }

  // Commute and gear
  const gearParts: string[] = [];
  if (current.feelsLikeC <= -15) {
    gearParts.push(
      isFr
        ? "Portez une parka isolée, une tuque, des mitaines et protégez la peau exposée contre le refroidissement éolien."
        : "Wear an insulated winter parka, toque, mitts, and cover exposed skin against wind chill.",
    );
  } else if (current.feelsLikeC <= 2) {
    gearParts.push(
      isFr
        ? "Prévoyez des couches thermiques et un manteau coupe-vent pour les déplacements."
        : "Layer with a thermal base and wind-resistant coat for the commute.",
    );
  } else if (current.feelsLikeC <= 14) {
    gearParts.push(
      isFr
        ? "Une veste légère ou un chandail respirant suffit pour les déplacements."
        : "A light jacket or breathable mid-layer is well-suited for commuting.",
    );
  } else {
    gearParts.push(
      isFr
        ? "Habillez-vous de vêtements légers et restez bien hydraté."
        : "Opt for lightweight, breathable clothing and carry water.",
    );
  }

  if (current.precipitationMm > 0 || (input.next24hMaxPrecipProb ?? 0) >= 50) {
    gearParts.push(
      isFr
        ? "Emportez un imperméable ou des bottes étanches en raison des précipitations."
        : "Pack waterproof outerwear or footwear for expected precipitation.",
    );
  }

  if (current.uvIndex >= 6) {
    gearParts.push(
      isFr
        ? "Appliquez un écran solaire FPS 30+ et portez des lunettes de soleil."
        : "Apply SPF 30+ sunscreen and wear UV-blocking sunglasses.",
    );
  }

  if (airQuality.pollutants.pm2_5 >= 35 || airQuality.usAqi >= 150) {
    gearParts.push(
      isFr
        ? "Envisagez un masque N95 ajusté si vous devez marcher longtemps dehors."
        : "Consider a well-fitted N95 mask for extended outdoor walking due to fine particulates.",
    );
  }

  const commuteAndGear = gearParts.join(" ");

  // Air quality outlook
  const peakAqi = input.next24hPeakAqi ?? airQuality.usAqi;
  const deltaAqi = peakAqi - airQuality.usAqi;
  let airQualityOutlook: string;
  if (deltaAqi >= 20) {
    airQualityOutlook = isFr
      ? `L'indice AQI pourrait grimper jusqu'à ${peakAqi} au cours des prochaines 24 heures ; planifiez vos activités extérieures plus tôt dans la journée.`
      : `AQI is projected to rise toward ${peakAqi} over the next 24 hours; schedule outdoor workouts earlier in the day.`;
  } else if (peakAqi <= 50) {
    airQualityOutlook = isFr
      ? `La qualité de l'air devrait rester stable et propre (pic prévu autour de ${peakAqi} US AQI) au cours des 24 prochaines heures.`
      : `Air quality is expected to remain steady and clean (peaking near ${peakAqi} US AQI) over the next 24 hours.`;
  } else {
    airQualityOutlook = isFr
      ? `Des concentrations modérées (pic prévu autour de ${peakAqi} US AQI) sont attendues sur 24 h ; les vents de ${Math.round(current.windSpeedKmh)} km/h aideront à la dispersion.`
      : `Moderate particulate levels (peaking near ${peakAqi} US AQI) are forecast over the next 24h; ${Math.round(current.windSpeedKmh)} km/h winds will assist dispersion.`;
  }

  return {
    summary,
    outdoorScore,
    verdict,
    healthAdvisory,
    commuteAndGear,
    airQualityOutlook,
    source: "rule-based",
    generatedAt: new Date().toISOString(),
  };
}

export async function getEnvironmentalAdvisory(
  input: AiAdvisoryRequest,
): Promise<AiAdvisory> {
  const cacheKey = buildCacheKey(input.cityName, input.locale);
  const cached = advisoryCache.get(cacheKey);
  if (cached) {
    return cached.advisory;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    const fallback = computeDeterministicAdvisory(input);
    storeInCache(cacheKey, fallback);
    return fallback;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const condition = getWeatherCondition(input.current.weatherCode, input.locale);
    const languageLabel = input.locale === "fr" ? "French (Canadian French)" : "English";

    const prompt = `You are a Canadian environmental meteorologist and public health advisor.
Analyze the live atmospheric conditions below and return ONLY valid JSON matching the exact schema.
Respond entirely in ${languageLabel}.

City: ${input.cityName}, ${input.province}, Canada
Weather: ${input.current.temperatureC}°C (feels like ${input.current.feelsLikeC}°C), ${condition.label}, Humidity ${input.current.humidity}%, Wind ${input.current.windSpeedKmh} km/h, UV Index ${input.current.uvIndex}, Precipitation ${input.current.precipitationMm} mm
Air Quality: US AQI ${input.airQuality.usAqi}, EU AQI ${input.airQuality.europeanAqi}, PM2.5 ${input.airQuality.pollutants.pm2_5} µg/m³, PM10 ${input.airQuality.pollutants.pm10} µg/m³, O3 ${input.airQuality.pollutants.ozone} µg/m³, NO2 ${input.airQuality.pollutants.nitrogenDioxide} µg/m³, SO2 ${input.airQuality.pollutants.sulphurDioxide} µg/m³, CO ${input.airQuality.pollutants.carbonMonoxide} µg/m³
Next 24h context: Peak US AQI ${input.next24hPeakAqi ?? input.airQuality.usAqi}, Temp range ${input.next24hMinTempC ?? input.current.temperatureC}°C to ${input.next24hMaxTempC ?? input.current.temperatureC}°C, Max precip probability ${input.next24hMaxPrecipProb ?? 0}%

Return JSON with these exact keys:
{
  "summary": "Concise 2-sentence atmospheric brief.",
  "outdoorScore": 0-100 integer,
  "verdict": "Short 1-3 word verdict (e.g. Ideal / Caution / Limit Exposure or French equivalent)",
  "healthAdvisory": "Targeted advice for sensitive groups (asthma, allergies, runners).",
  "commuteAndGear": "Practical clothing and commute recommendation for Canadian conditions.",
  "airQualityOutlook": "Brief trend insight based on the next 24h forecast."
}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error("Empty response from Gemini");
    }

    const parsedJson = JSON.parse(rawText) as unknown;
    const validated = AiStructuredPayloadSchema.parse(parsedJson);

    const advisory: AiAdvisory = {
      ...validated,
      outdoorScore: Math.round(validated.outdoorScore),
      source: "ai",
      model,
      generatedAt: new Date().toISOString(),
    };

    storeInCache(cacheKey, advisory);
    return advisory;
  } catch {
    const fallback = computeDeterministicAdvisory(input);
    storeInCache(cacheKey, fallback);
    return fallback;
  }
}

function storeInCache(key: string, advisory: AiAdvisory): void {
  if (advisoryCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = advisoryCache.keys().next().value;
    if (oldestKey) advisoryCache.delete(oldestKey);
  }
  advisoryCache.set(key, { advisory, createdAt: Date.now() });
}
