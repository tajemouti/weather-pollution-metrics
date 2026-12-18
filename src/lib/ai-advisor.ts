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
  return new Date().toISOString().slice(0, 13);
}

function buildCacheKey(cityName: string, locale: Locale): string {
  return `${cityName.toLowerCase().trim()}:${locale}:${getHourBucket()}`;
}

export function computeDeterministicAdvisory(
  input: AiAdvisoryRequest,
): AiAdvisory {
  const { current, airQuality, locale, cityName } = input;
  const isFr = locale === "fr";
  const isAr = locale === "ar";
  const aqiCat = classifyUsAqi(airQuality.usAqi);
  const whoChecks = evaluatePollutantsAgainstWho(airQuality.pollutants);
  const exceeded = whoChecks.filter((p) => p.status === "exceeded");
  const condition = getWeatherCondition(current.weatherCode, locale);
  const hasSaharanDust = airQuality.pollutants.pm10 >= 65;

  let score = 100;

  if (airQuality.usAqi > 200) score -= 65;
  else if (airQuality.usAqi > 150) score -= 45;
  else if (airQuality.usAqi > 100) score -= 28;
  else if (airQuality.usAqi > 50) score -= 12;

  if (airQuality.pollutants.pm2_5 > 35) score -= 14;
  else if (airQuality.pollutants.pm2_5 > 15) score -= 6;

  if (airQuality.pollutants.pm10 > 90) score -= 14;
  else if (airQuality.pollutants.pm10 > 45) score -= 6;

  if (current.feelsLikeC >= 40) score -= 35;
  else if (current.feelsLikeC >= 35) score -= 24;
  else if (current.feelsLikeC >= 30) score -= 12;
  else if (current.feelsLikeC <= 2) score -= 18;
  else if (current.feelsLikeC <= 8) score -= 8;

  if (current.windSpeedKmh >= 48) score -= 16;
  else if (current.windSpeedKmh >= 32) score -= 8;

  if (current.precipitationMm >= 4) score -= 14;
  else if (current.precipitationMm > 0) score -= 6;

  if (current.uvIndex >= 9) score -= 10;
  else if (current.uvIndex >= 7) score -= 5;

  const outdoorScore = Math.max(5, Math.min(100, Math.round(score)));

  let verdict: string;
  if (outdoorScore >= 78) {
    verdict = isAr ? "مثالي" : isFr ? "Idéal" : "Ideal";
  } else if (outdoorScore >= 55) {
    verdict = isAr ? "حذر" : isFr ? "Prudence" : "Caution";
  } else {
    verdict = isAr
      ? "تقليل التعرض"
      : isFr
        ? "Limiter l'exposition"
        : "Limit Exposure";
  }

  // 2-sentence atmospheric brief
  const summary = isAr
    ? `تسجل مدينة ${cityName} حالياً ${Math.round(current.temperatureC)} درجة مئوية (${condition.label}، بإحساس ${Math.round(current.feelsLikeC)} درجة) مع مؤشر جودة هواء ${airQuality.usAqi} (${aqiCat.label.ar}). ${
        hasSaharanDust
          ? `تشهد الأجواء ارتفاعاً في الغبار الصحراوي (PM10 عند ${airQuality.pollutants.pm10} ميكروغرام/م³) متجاوزاً الحد المرجعي لمنظمة الصحة العالمية.`
          : exceeded.length > 0
            ? `تتجاوز مستويات ${exceeded.map((e) => e.label).join(" و")} الحدود اليومية الموصى بها من منظمة الصحة العالمية.`
            : "جميع الملوثات الجوية المرصودة تبقى ضمن الحدود الآمنة لمنظمة الصحة العالمية."
      }`
    : isFr
      ? `${cityName} affiche actuellement ${Math.round(current.temperatureC)} °C (${condition.label.toLowerCase()}, ressenti ${Math.round(current.feelsLikeC)} °C) avec un indice US AQI de ${airQuality.usAqi} (${aqiCat.label.fr.toLowerCase()}). ${
          hasSaharanDust
            ? `Les poussières désertiques (PM10 à ${airQuality.pollutants.pm10} µg/m³) dépassent les seuils de référence de l'OMS sur 24 h.`
            : exceeded.length > 0
              ? `Les niveaux de ${exceeded.map((e) => e.label).join(", ")} dépassent les seuils de référence de l'OMS sur 24 h.`
              : "Tous les principaux polluants atmosphériques restent dans les seuils de référence de l'OMS."
        }`
      : `${cityName} is currently ${Math.round(current.temperatureC)}°C (${condition.label.toLowerCase()}, feels like ${Math.round(current.feelsLikeC)}°C) with a US AQI of ${airQuality.usAqi} (${aqiCat.label.en.toLowerCase()}). ${
          hasSaharanDust
            ? `Elevated Saharan dust (PM10 at ${airQuality.pollutants.pm10} µg/m³) currently exceeds WHO 24-hour guideline limits.`
            : exceeded.length > 0
              ? `${exceeded.map((e) => e.label).join(", ")} levels currently exceed WHO 24-hour guideline thresholds.`
              : "All tracked air pollutants are currently within WHO 24-hour guideline limits."
        }`;

  // Health advisory
  let healthAdvisory: string;
  if (
    airQuality.usAqi > 150 ||
    airQuality.pollutants.pm2_5 > 35 ||
    airQuality.pollutants.pm10 > 120
  ) {
    healthAdvisory = isAr
      ? "يُنصح لمرضى الربو والحساسية ومشاكل التنفس بتجنب التمارين المجهدة في الخارج بسبب الغبار والجسيمات الدقيقة والبقاء في أماكن داخلية جيدة التهوية."
      : isFr
        ? "Les personnes souffrant d'asthme, d'allergies ou de troubles respiratoires devraient éviter les efforts intenses dehors en raison des poussières fines et privilégier un espace intérieur ventilé."
        : "People with asthma, allergies, or respiratory sensitivities should avoid strenuous outdoor exercise due to fine particulates or dust and stay in filtered indoor spaces.";
  } else if (airQuality.usAqi > 100 || exceeded.length > 0) {
    healthAdvisory = isAr
      ? "يُفضل للفئات الحساسة (مرضى الربو والعدائين والأطفال وكبار السن) ممارسة الأنشطة الخارجية في الصباح الباكر أو المساء عندما تنخفض مستويات الغبار والأوزون."
      : isFr
        ? "Les groupes sensibles (asthme, coureurs, enfants, aînés) devraient privilégier les sorties tôt le matin ou en soirée lorsque la poussière et l'ozone diminuent."
        : "Sensitive groups (asthma, runners, children, older adults) should favor early morning or evening outdoor sessions when dust and ozone levels ease.";
  } else if (airQuality.usAqi > 50) {
    healthAdvisory = isAr
      ? "جودة الهواء مناسبة عموماً للأنشطة الخارجية والرياضة، مع تفضيل تخفيف المجهود الطويل للأشخاص شديدي الحساسية."
      : isFr
        ? "Qualité de l'air globalement favorable pour le sport en plein air ; les personnes très sensibles peuvent modérer les efforts prolongés."
        : "Air quality is generally suitable for outdoor training; unusually sensitive individuals may prefer moderate-intensity sessions.";
  } else {
    healthAdvisory = isAr
      ? "ظروف تنفس ممتازة ونقية للجميع، بما في ذلك العدائين وراكبي الدراجات ومرضى الربو والحساسية الموسمية."
      : isFr
        ? "Excellentes conditions respiratoires pour tous, y compris les coureurs, cyclistes et personnes sujettes à l'asthme ou aux allergies."
        : "Clean breathing conditions for all groups, including runners, cyclists, and individuals managing asthma or seasonal allergies.";
  }

  // Morocco-specific commute & gear guidance
  const gearParts: string[] = [];
  if (current.feelsLikeC >= 34) {
    gearParts.push(
      isAr
        ? "ارتدِ ملابس قطنية أو كتانية خفيفة وفاتحة اللون، تجنب الشمس المباشرة وقت الذروة وأكثر من شرب الماء."
        : isFr
          ? "Portez des vêtements amples en coton ou lin clair, restez à l'ombre aux heures chaudes et hydratez-vous régulièrement."
          : "Wear loose, light-colored linen or cotton, seek shade during peak afternoon heat, and hydrate frequently.",
    );
  } else if (current.feelsLikeC >= 22) {
    gearParts.push(
      isAr
        ? "ملابس نهارية خفيفة ومريحة مثالية للأجواء، مع أخذ طبقة خفيفة لنسيم المساء الساحلي أو الصحراوي."
        : isFr
          ? "Tenue légère et respirante idéale pour la journée ; prévoyez une petite couche pour la brise du soir."
          : "Breathable daytime clothing is ideal; carry a light layer for the evening coastal or desert breeze.",
    );
  } else if (current.feelsLikeC >= 12) {
    gearParts.push(
      isAr
        ? "سترة خفيفة أو واقية من الرياح مناسبة جداً للنسيم الأطلسي أو المتوسطي."
        : isFr
          ? "Une veste légère ou un coupe-vent convient parfaitement à la brise atlantique ou méditerranéenne."
          : "A light jacket or windbreaker is well-suited for the Atlantic or Mediterranean breeze.",
    );
  } else {
    gearParts.push(
      isAr
        ? "أجواء باردة في مرتفعات الأطلس أو ليلاً: يُنصح بارتداء طبقات دافئة ومعطف شتوي."
        : isFr
          ? "Frais dans l'Atlas ou en soirée : prévoyez des couches chaudes et un manteau isolé."
          : "Chilly Atlas or night air: layer with a warm knit and insulated coat.",
    );
  }

  if (current.uvIndex >= 6) {
    gearParts.push(
      isAr
        ? "مؤشر الأشعة فوق البنفسجية مرتفع: استعمل واقي شمس +SPF 30 ونظارات شمسية."
        : isFr
          ? "Indice UV élevé : appliquez un écran solaire FPS 30+ et portez des lunettes de soleil."
          : "High UV exposure: apply SPF 30+ sunscreen and wear UV-blocking sunglasses.",
    );
  }

  if (current.precipitationMm > 0 || (input.next24hMaxPrecipProb ?? 0) >= 50) {
    gearParts.push(
      isAr
        ? "احمل معطفاً واقياً من المطر أو مظلة تحسباً للزخات المطرية المتوقعة."
        : isFr
          ? "Emportez un coupe-vent imperméable ou un parapluie pour les averses prévues."
          : "Pack a waterproof jacket or umbrella for expected rain showers.",
    );
  }

  if (hasSaharanDust || airQuality.usAqi >= 150) {
    gearParts.push(
      isAr
        ? "خلال هبوب رياح الشرقي أو الغبار الصحراوي، احمِ عينيك ويُستحسن وضع كمامة واقية عند الخروج."
        : isFr
          ? "En cas de vent Chergui ou de poussière saharienne, protégez vos yeux et envisagez un masque filtrant à l'extérieur."
          : "During Chergui wind or Saharan dust episodes, wear protective eyewear and consider a dust mask outdoors.",
    );
  }

  const commuteAndGear = gearParts.join(" ");

  // 24h Air quality outlook
  const peakAqi = input.next24hPeakAqi ?? airQuality.usAqi;
  const deltaAqi = peakAqi - airQuality.usAqi;
  let airQualityOutlook: string;
  if (deltaAqi >= 20) {
    airQualityOutlook = isAr
      ? `يُتوقع ارتفاع مؤشر جودة الهواء نحو ${peakAqi} خلال الساعات الـ 24 القادمة؛ خطط لأنشطتك الخارجية في وقت مبكر من اليوم.`
      : isFr
        ? `L'indice AQI pourrait grimper jusqu'à ${peakAqi} au cours des prochaines 24 heures ; planifiez vos activités extérieures plus tôt dans la journée.`
        : `AQI is projected to rise toward ${peakAqi} over the next 24 hours; schedule outdoor workouts earlier in the day.`;
  } else if (peakAqi <= 50) {
    airQualityOutlook = isAr
      ? `يُتوقع أن تبقى جودة الهواء مستقرة ونقية (بذروة قريبة من ${peakAqi} AQI) خلال الـ 24 ساعة القادمة.`
      : isFr
        ? `La qualité de l'air devrait rester stable et propre (pic prévu autour de ${peakAqi} US AQI) au cours des 24 prochaines heures.`
        : `Air quality is expected to remain steady and clean (peaking near ${peakAqi} US AQI) over the next 24 hours.`;
  } else {
    airQualityOutlook = isAr
      ? `تُرتقب مستويات متوسطة من الجسيمات (بذروة تقارب ${peakAqi} AQI) خلال 24 ساعة؛ وستساعد الرياح بسرعة ${Math.round(current.windSpeedKmh)} كم/س على تبديدها.`
      : isFr
        ? `Des concentrations modérées (pic prévu autour de ${peakAqi} US AQI) sont attendues sur 24 h ; les vents de ${Math.round(current.windSpeedKmh)} km/h favoriseront la dispersion.`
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
    const languageLabel =
      input.locale === "ar"
        ? "clear, natural Modern Standard Arabic (العربية الفصحى السلسة)"
        : input.locale === "fr"
          ? "French"
          : "English";

    const prompt = `You are a Moroccan environmental meteorologist and public health advisor.
Analyze the live atmospheric conditions below and return ONLY valid JSON matching the exact schema.
Respond STRICTLY in ${languageLabel} for every string value in the JSON. Tailor recommendations specifically to Moroccan climate factors (Atlantic coastal breeze/humidity, Mediterranean air, Atlas mountain chill, summer UV/heat, and Chergui / Saharan dust PM10 episodes).

City: ${input.cityName}, ${input.regionName}, Morocco
Weather: ${input.current.temperatureC}°C (feels like ${input.current.feelsLikeC}°C), ${condition.label}, Humidity ${input.current.humidity}%, Wind ${input.current.windSpeedKmh} km/h, UV Index ${input.current.uvIndex}, Precipitation ${input.current.precipitationMm} mm
Air Quality: US AQI ${input.airQuality.usAqi}, EU AQI ${input.airQuality.europeanAqi}, PM2.5 ${input.airQuality.pollutants.pm2_5} µg/m³, PM10 ${input.airQuality.pollutants.pm10} µg/m³, O3 ${input.airQuality.pollutants.ozone} µg/m³, NO2 ${input.airQuality.pollutants.nitrogenDioxide} µg/m³, SO2 ${input.airQuality.pollutants.sulphurDioxide} µg/m³, CO ${input.airQuality.pollutants.carbonMonoxide} µg/m³
Next 24h context: Peak US AQI ${input.next24hPeakAqi ?? input.airQuality.usAqi}, Temp range ${input.next24hMinTempC ?? input.current.temperatureC}°C to ${input.next24hMaxTempC ?? input.current.temperatureC}°C, Max precip probability ${input.next24hMaxPrecipProb ?? 0}%

Return JSON with these exact keys:
{
  "summary": "Concise 2-sentence atmospheric brief.",
  "outdoorScore": 0-100 integer,
  "verdict": "Short 1-3 word verdict (e.g. Ideal / Caution / Limit Exposure or French/Arabic equivalent)",
  "healthAdvisory": "Targeted advice for sensitive groups (asthma, allergies, runners, dust sensitivity).",
  "commuteAndGear": "Practical clothing and commute recommendation for Moroccan conditions.",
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
