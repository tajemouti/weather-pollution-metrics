import type {
  CityDetailData,
  CitySummary,
  HourlyForecastPoint,
  Locale,
} from "@/types/weather";
import { findNearestFeaturedCity } from "@/lib/cities";

export interface MoroccoExtremes {
  warmest: CitySummary;
  coolest: CitySummary;
  cleanest: CitySummary;
  windiest: CitySummary;
}

export function computeMoroccoExtremes(
  cities: CitySummary[],
): MoroccoExtremes | null {
  if (cities.length === 0) return null;
  const first = cities[0]!;
  let warmest = first;
  let coolest = first;
  let cleanest = first;
  let windiest = first;

  for (const c of cities) {
    if (c.current.temperatureC > warmest.current.temperatureC) warmest = c;
    if (c.current.temperatureC < coolest.current.temperatureC) coolest = c;
    if (c.airQuality.usAqi < cleanest.airQuality.usAqi) cleanest = c;
    if (c.current.windSpeedKmh > windiest.current.windSpeedKmh) windiest = c;
  }

  return { warmest, coolest, cleanest, windiest };
}

export type ActivityKey = "run" | "walk" | "ventilation" | "leisure";
export type SuitabilityLevel = "ideal" | "good" | "caution";

export interface ActivityWindowResult {
  key: ActivityKey;
  isStargazing?: boolean;
  windowLabel: string;
  score: number;
  level: SuitabilityLevel;
  note: Record<Locale, string>;
}

export interface HourlyComfortSlot {
  hour: string;
  score: number;
  level: SuitabilityLevel;
  tempC: number;
  precipProb: number;
}

function toLevel(score: number): SuitabilityLevel {
  if (score >= 76) return "ideal";
  if (score >= 52) return "good";
  return "caution";
}

function formatWindowRange(
  hourly: HourlyForecastPoint[],
  startIdx: number,
  span = 2,
): string {
  const startHour = hourly[startIdx]?.time.slice(11, 16) ?? "08:00";
  const endIdx = Math.min(hourly.length - 1, startIdx + span);
  const endHour = hourly[endIdx]?.time.slice(11, 16) ?? "10:00";
  return `${startHour} – ${endHour}`;
}

export function computeActivityWindows(
  hourly: HourlyForecastPoint[],
  isCoastal: boolean,
): { activities: ActivityWindowResult[]; hourlyScores: HourlyComfortSlot[] } {
  if (hourly.length === 0) {
    return { activities: [], hourlyScores: [] };
  }

  const scoreHour = (
    pt: HourlyForecastPoint,
    kind: "run" | "walk" | "ventilation" | "beach" | "stargazing",
  ): number => {
    let s = 100;
    const hourNum = Number(pt.time.slice(11, 13));
    const wind = pt.windSpeedKmh ?? 12;
    const uv = pt.uvIndex ?? 2;
    const pm10 = pt.pm10 ?? 20;
    const clouds = pt.cloudCover ?? 20;

    // Shared precipitation & AQI penalties
    if (pt.precipitationProbability >= 60) s -= 45;
    else if (pt.precipitationProbability >= 30) s -= 22;

    if (pt.usAqi > 150) s -= 50;
    else if (pt.usAqi > 100) s -= 30;
    else if (pt.usAqi > 60) s -= 12;

    if (pm10 > 80) s -= 25;
    else if (pm10 > 45) s -= 10;

    if (kind === "run") {
      if (pt.temperatureC > 30) s -= 35;
      else if (pt.temperatureC > 25) s -= 15;
      else if (pt.temperatureC < 6) s -= 18;
      if (uv >= 7) s -= 20;
      if (wind >= 35) s -= 15;
    } else if (kind === "walk") {
      if (pt.temperatureC > 33) s -= 30;
      else if (pt.temperatureC < 10) s -= 18;
      if (uv >= 8) s -= 15;
      if (wind >= 38) s -= 18;
    } else if (kind === "ventilation") {
      if (pm10 > 55) s -= 35;
      if (pt.temperatureC > 32 || pt.temperatureC < 8) s -= 18;
      if (wind >= 40) s -= 15;
    } else if (kind === "beach") {
      if (hourNum < 9 || hourNum > 18) s -= 40;
      if (pt.temperatureC < 18) s -= 32;
      else if (pt.temperatureC > 36) s -= 18;
      if (wind >= 40) s -= 22;
      if (clouds > 75) s -= 15;
    } else if (kind === "stargazing") {
      const isNightHour = hourNum >= 20 || hourNum <= 4;
      if (!isNightHour) s -= 65;
      if (clouds > 60) s -= 45;
      else if (clouds > 30) s -= 20;
      if (pt.temperatureC < 0) s -= 15;
    }

    return Math.max(5, Math.min(100, Math.round(s)));
  };

  const findBestWindow = (
    kind: "run" | "walk" | "ventilation" | "beach" | "stargazing",
  ): { startIdx: number; score: number } => {
    let bestIdx = 0;
    let bestAvg = -1;
    const windowSize = Math.min(3, hourly.length);

    for (let i = 0; i <= hourly.length - windowSize; i++) {
      let sum = 0;
      for (let j = 0; j < windowSize; j++) {
        sum += scoreHour(hourly[i + j]!, kind);
      }
      const avg = Math.round(sum / windowSize);
      if (avg > bestAvg) {
        bestAvg = avg;
        bestIdx = i;
      }
    }
    return { startIdx: bestIdx, score: Math.max(5, bestAvg) };
  };

  const runBest = findBestWindow("run");
  const walkBest = findBestWindow("walk");
  const ventBest = findBestWindow("ventilation");
  const leisureKind = isCoastal ? "beach" : "stargazing";
  const leisureBest = findBestWindow(leisureKind);

  const activities: ActivityWindowResult[] = [
    {
      key: "run",
      windowLabel: formatWindowRange(hourly, runBest.startIdx),
      score: runBest.score,
      level: toLevel(runBest.score),
      note: {
        en: runBest.score >= 76 ? "Coolest air & lowest UV window" : "Hydrate well & pace intensity",
        fr: runBest.score >= 76 ? "Air frais et UV faibles" : "Hydratez-vous et modérez l'effort",
        ar: runBest.score >= 76 ? "أفضل فترة بهواء معتدل وأشعة منخفضة" : "أكثر من الماء وخفف شدة التمرين",
      },
    },
    {
      key: "walk",
      windowLabel: formatWindowRange(hourly, walkBest.startIdx),
      score: walkBest.score,
      level: toLevel(walkBest.score),
      note: {
        en: walkBest.score >= 76 ? "Pleasant temperature & light breeze" : "Bring sunglasses or light layer",
        fr: walkBest.score >= 76 ? "Température douce et brise légère" : "Prévoyez lunettes ou veste légère",
        ar: walkBest.score >= 76 ? "حرارة لطيفة ونسيم مريح للتنزه" : "احمل نظارات شمسية أو سترة خفيفة",
      },
    },
    {
      key: "ventilation",
      windowLabel: formatWindowRange(hourly, ventBest.startIdx),
      score: ventBest.score,
      level: toLevel(ventBest.score),
      note: {
        en: ventBest.score >= 76 ? "Lowest dust & cleanest indoor airflow" : "Keep ventilation brief due to dust/AQI",
        fr: ventBest.score >= 76 ? "Air le plus pur pour aérer" : "Aération brève conseillée",
        ar: ventBest.score >= 76 ? "أنقى هواء وأقل غبار لتهوية المنزل" : "اجعل التهوية قصيرة بسبب الغبار",
      },
    },
    {
      key: "leisure",
      isStargazing: !isCoastal,
      windowLabel: formatWindowRange(hourly, leisureBest.startIdx),
      score: leisureBest.score,
      level: toLevel(leisureBest.score),
      note: isCoastal
        ? {
            en: leisureBest.score >= 76 ? "Prime sunshine & coastal comfort" : "Breezy or cooler beach conditions",
            fr: leisureBest.score >= 76 ? "Ensoleillement idéal sur la côte" : "Conditions côtières plus fraîches",
            ar: leisureBest.score >= 76 ? "أجواء شاطئية مشمسة ومثالية" : "نسيم بارد أو رياح نشطة على الشاطئ",
          }
        : {
            en: leisureBest.score >= 76 ? "Clear night skies for stargazing" : "Partial clouds expected tonight",
            fr: leisureBest.score >= 76 ? "Ciel nocturne clair pour les étoiles" : "Passage nuageux cette nuit",
            ar: leisureBest.score >= 76 ? "سماء ليلية صافية لمراقبة النجوم" : "سحب متفرقة متوقعة هذه الليلة",
          },
    },
  ];

  const hourlyScores: HourlyComfortSlot[] = hourly.map((pt) => {
    const score = scoreHour(pt, "walk");
    return {
      hour: pt.time.slice(11, 16),
      score,
      level: toLevel(score),
      tempC: pt.temperatureC,
      precipProb: pt.precipitationProbability,
    };
  });

  return { activities, hourlyScores };
}

export interface LifestyleRecommendation {
  status: "great" | "moderate" | "caution";
  badge: Record<Locale, string>;
  detail: Record<Locale, string>;
}

export interface DailyLifestyleGuide {
  outfit: LifestyleRecommendation;
  sleep: LifestyleRecommendation;
  laundry: LifestyleRecommendation;
  carWash: LifestyleRecommendation;
}

export function computeDailyLifestyle(
  detail: CityDetailData,
): DailyLifestyleGuide {
  const { current, airQuality, hourly, daily } = detail;
  const tonightMin = daily[0]?.tempMinC ?? current.temperatureC - 6;
  const next12h = hourly.slice(0, 12);
  const maxPrecip12h = next12h.reduce(
    (m, h) => Math.max(m, h.precipitationProbability),
    0,
  );
  const maxPrecip48h = daily
    .slice(0, 2)
    .reduce((m, d) => Math.max(m, d.precipitationProbabilityMax), 0);
  const pm10 = airQuality.pollutants.pm10;
  const eveningDrop = current.temperatureC - tonightMin;

  // 1. Outfit
  let outfit: LifestyleRecommendation;
  if (current.feelsLikeC >= 32) {
    outfit = {
      status: "caution",
      badge: { en: "Light Linen + Shade", fr: "Lin léger + Ombre", ar: "قطن خفيف + نظارات" },
      detail: {
        en: "Breathable cotton or linen, sunglasses, and SPF 30+ for strong Moroccan sun.",
        fr: "Coton ou lin respirant, lunettes de soleil et FPS 30+ contre la chaleur.",
        ar: "ملابس قطنية خفيفة وفاتحة مع نظارات شمسية وواقي شمس ضد الحرارة.",
      },
    };
  } else if (current.feelsLikeC >= 20) {
    outfit = {
      status: "great",
      badge: {
        en: eveningDrop >= 8 ? "Light + Evening Layer" : "Breathable Casual",
        fr: eveningDrop >= 8 ? "Léger + Couche soir" : "Tenue légère",
        ar: eveningDrop >= 8 ? "خفيف + سترة للمساء" : "لباس مريح وخفيف",
      },
      detail: {
        en:
          eveningDrop >= 8
            ? "Comfortable daytime wear; pack a light jacket for the cooler evening breeze."
            : "T-shirt or light shirt with sunglasses — pleasant all day.",
        fr:
          eveningDrop >= 8
            ? "Agréable en journée ; prévoyez une veste légère pour la fraîcheur du soir."
            : "Tenue légère et lunettes de soleil — confortable toute la journée.",
        ar:
          eveningDrop >= 8
            ? "لباس نهاري مريح مع سترة خفيفة لنسيم المساء المنعش."
            : "قميص خفيف ونظارات شمسية — أجواء مريحة طوال اليوم.",
      },
    };
  } else if (current.feelsLikeC >= 11) {
    outfit = {
      status: "moderate",
      badge: { en: "Light Jacket", fr: "Veste légère", ar: "سترة خفيفة" },
      detail: {
        en: "Mid-layer or windbreaker ideal for brisk coastal air or cool mornings.",
        fr: "Veste légère ou coupe-vent adaptée à la brise côtière ou aux matinées fraîches.",
        ar: "سترة خفيفة أو واقية من الرياح مناسبة لبرودة الصباح والنسيم الساحلي.",
      },
    };
  } else {
    outfit = {
      status: "caution",
      badge: { en: "Warm Atlas Coat", fr: "Manteau chaud", ar: "معطف دافئ" },
      detail: {
        en: "Chilly Atlas air — wear warm layers, knitwear, and an insulated coat.",
        fr: "Fraîcheur de l'Atlas — superposez des couches chaudes et un manteau isolé.",
        ar: "أجواء أطلسية باردة — ارتدِ طبقات دافئة ومعطفاً شتوياً.",
      },
    };
  }

  // 2. Overnight Sleep Comfort
  let sleep: LifestyleRecommendation;
  if (tonightMin >= 24) {
    sleep = {
      status: "caution",
      badge: { en: "Warm Night", fr: "Nuit chaude", ar: "ليلة دافئة" },
      detail: {
        en: `Overnight low around ${Math.round(tonightMin)}°C — light bedding and airflow recommended.`,
        fr: `Minimale autour de ${Math.round(tonightMin)} °C — draps légers et ventilation conseillés.`,
        ar: `الصغرى ليلاً حوالي ${Math.round(tonightMin)}°C — يُنصح بأغطية خفيفة وتهوية جيدة.`,
      },
    };
  } else if (tonightMin >= 13) {
    sleep = {
      status: "great",
      badge: { en: "Cool & Restful", fr: "Nuit reposante", ar: "نوم مريح ومنعش" },
      detail: {
        en: `Ideal sleeping temperature (~${Math.round(tonightMin)}°C) with ${current.humidity}% humidity.`,
        fr: `Température nocturne idéale (~${Math.round(tonightMin)} °C) avec ${current.humidity}% d'humidité.`,
        ar: `درجة حرارة مثالية للنوم (~${Math.round(tonightMin)}°C) مع رطوبة ${current.humidity}%.`,
      },
    };
  } else {
    sleep = {
      status: "moderate",
      badge: { en: "Crisp & Chilly", fr: "Nuit fraîche", ar: "ليلة باردة" },
      detail: {
        en: `Drops to ~${Math.round(tonightMin)}°C tonight — keep a warm blanket handy.`,
        fr: `Descend vers ~${Math.round(tonightMin)} °C cette nuit — prévoyez une couverture chaude.`,
        ar: `تنخفض الحرارة نحو ~${Math.round(tonightMin)}°C ليلاً — جهز غطاءً دافئاً.`,
      },
    };
  }

  // 3. Laundry Drying Index
  let laundry: LifestyleRecommendation;
  if (maxPrecip12h >= 40 || pm10 >= 65) {
    laundry = {
      status: "caution",
      badge: { en: "Avoid — Dust or Rain", fr: "Éviter — Pluie/Poussière", ar: "تجنب — غبار أو مطر" },
      detail: {
        en:
          pm10 >= 65
            ? "Elevated Saharan dust (PM10) may settle on clothes; dry indoors today."
            : "Rain showers likely over the next 12h; better to dry laundry indoors.",
        fr:
          pm10 >= 65
            ? "Poussière saharienne élevée (PM10) : séchez votre linge à l'intérieur."
            : "Averses probables d'ici 12 h : privilégiez le séchage en intérieur.",
        ar:
          pm10 >= 65
            ? "ارتفاع الغبار الصحراوي قد يلوث الملابس؛ يُفضل التجفيف بالداخل."
            : "احتمال أمطار خلال 12 ساعة؛ يُفضل تجفيف الغسيل بالداخل.",
      },
    };
  } else if (current.humidity >= 78) {
    laundry = {
      status: "moderate",
      badge: { en: "Slow — Humid Air", fr: "Lent — Air humide", ar: "تجفيف بطيء — رطوبة" },
      detail: {
        en: "High coastal humidity slows drying; hang in a sunny, breezy spot.",
        fr: "Humidité côtière élevée : étendez au soleil et dans un courant d'air.",
        ar: "الرطوبة الساحلية تبطئ التجفيف؛ انشر الملابس في مكان مشمس ومهوّى.",
      },
    };
  } else {
    laundry = {
      status: "great",
      badge: { en: "Fast Dry — Clear Air", fr: "Séchage rapide", ar: "تجفيف سريع — جو نقي" },
      detail: {
        en: "Dry, low-dust air with light breeze — outdoor laundry will dry quickly.",
        fr: "Air sec et propre avec brise légère — séchage rapide en extérieur.",
        ar: "هواء جاف ونقي مع نسيم خفيف — سيجف الغسيل بسرعة بالخارج.",
      },
    };
  }

  // 4. Car Wash Forecast
  let carWash: LifestyleRecommendation;
  if (maxPrecip48h >= 45 || pm10 >= 65) {
    carWash = {
      status: "caution",
      badge: { en: "Wait — Rain/Dust Soon", fr: "Attendre — Pluie/Poussière", ar: "انتظر — مطر أو غبار" },
      detail: {
        en: "Rain or Saharan dust expected within 48h — hold off on washing your car.",
        fr: "Pluie ou poussière saharienne attendue sous 48 h — reportez le lavage.",
        ar: "يُتوقع مطر أو غبار صحراوي خلال 48 ساعة — الأفضل تأجيل غسل السيارة.",
      },
    };
  } else {
    carWash = {
      status: "great",
      badge: { en: "Great Day — Clear 48h", fr: "Idéal — 48 h claires", ar: "يوم مثالي — 48 ساعة صافية" },
      detail: {
        en: "Clear skies and low dust forecast for the next 48 hours.",
        fr: "Ciel dégagé et faible poussière prévus pour les 48 prochaines heures.",
        ar: "أجواء صافية وغبار منخفض متوقع خلال الـ 48 ساعة القادمة.",
      },
    };
  }

  return { outfit, sleep, laundry, carWash };
}

export interface RoadTripStopInput {
  name: string;
  nameFr?: string;
  nameAr?: string;
  lat: number;
  lon: number;
  slug?: string;
}

export interface RoadTripPreset {
  id: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  stops: RoadTripStopInput[];
}

export const ROAD_TRIP_PRESETS: RoadTripPreset[] = [
  {
    id: "atlantic-corridor",
    title: {
      en: "Atlantic Corridor",
      fr: "Corridor Atlantique",
      ar: "المحور الأطلسي",
    },
    subtitle: {
      en: "Casablanca → Rabat → Kenitra → Tangier",
      fr: "Casablanca → Rabat → Kénitra → Tanger",
      ar: "الدار البيضاء ← الرباط ← القنيطرة ← طنجة",
    },
    stops: [
      { name: "Casablanca", nameFr: "Casablanca", nameAr: "الدار البيضاء", lat: 33.5731, lon: -7.5898, slug: "casablanca" },
      { name: "Rabat", nameFr: "Rabat", nameAr: "الرباط", lat: 34.0209, lon: -6.8416, slug: "rabat" },
      { name: "Kenitra", nameFr: "Kénitra", nameAr: "القنيطرة", lat: 34.261, lon: -6.5802, slug: "kenitra" },
      { name: "Tangier", nameFr: "Tanger", nameAr: "طنجة", lat: 35.7595, lon: -5.834, slug: "tangier" },
    ],
  },
  {
    id: "atlas-crossing",
    title: {
      en: "Atlas Crossing",
      fr: "Traversée de l'Atlas",
      ar: "عبور جبال الأطلس",
    },
    subtitle: {
      en: "Marrakech → Ouarzazate → Merzouga",
      fr: "Marrakech → Ouarzazate → Merzouga",
      ar: "مراكش ← ورزازات ← مرزوكة",
    },
    stops: [
      { name: "Marrakech", nameFr: "Marrakech", nameAr: "مراكش", lat: 31.6295, lon: -7.9811, slug: "marrakech" },
      { name: "Ouarzazate", nameFr: "Ouarzazate", nameAr: "ورزازات", lat: 30.9335, lon: -6.937, slug: "ouarzazate" },
      { name: "Merzouga", nameFr: "Merzouga", nameAr: "مرزوكة", lat: 31.0802, lon: -4.0134 },
    ],
  },
  {
    id: "imperial-cedar",
    title: {
      en: "Imperial & Cedar Route",
      fr: "Route Impériale & Cèdres",
      ar: "الطريق الإمبراطوري والأرز",
    },
    subtitle: {
      en: "Rabat → Meknes → Fes → Ifrane",
      fr: "Rabat → Meknès → Fès → Ifrane",
      ar: "الرباط ← مكناس ← فاس ← إفران",
    },
    stops: [
      { name: "Rabat", nameFr: "Rabat", nameAr: "الرباط", lat: 34.0209, lon: -6.8416, slug: "rabat" },
      { name: "Meknes", nameFr: "Meknès", nameAr: "مكناس", lat: 33.8935, lon: -5.5473, slug: "meknes" },
      { name: "Fes", nameFr: "Fès", nameAr: "فاس", lat: 34.0181, lon: -5.0078, slug: "fes" },
      { name: "Ifrane", nameFr: "Ifrane", nameAr: "إفران", lat: 33.5228, lon: -5.111, slug: "ifrane" },
    ],
  },
  {
    id: "southern-coast",
    title: {
      en: "Southern Atlantic Coast",
      fr: "Côte Atlantique Sud",
      ar: "الساحل الأطلسي الجنوبي",
    },
    subtitle: {
      en: "Agadir → Essaouira → Safi → Casablanca",
      fr: "Agadir → Essaouira → Safi → Casablanca",
      ar: "أكادير ← الصويرة ← آسفي ← الدار البيضاء",
    },
    stops: [
      { name: "Agadir", nameFr: "Agadir", nameAr: "أكادير", lat: 30.4278, lon: -9.5981, slug: "agadir" },
      { name: "Essaouira", nameFr: "Essaouira", nameAr: "الصويرة", lat: 31.5085, lon: -9.7595, slug: "essaouira" },
      { name: "Safi", nameFr: "Safi", nameAr: "آسفي", lat: 32.2994, lon: -9.2372, slug: "safi" },
      { name: "Casablanca", nameFr: "Casablanca", nameAr: "الدار البيضاء", lat: 33.5731, lon: -7.5898, slug: "casablanca" },
    ],
  },
];

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateRoadDistanceKm(stops: RoadTripStopInput[]): number {
  if (stops.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!;
    const b = stops[i + 1]!;
    total += haversineKm(a.lat, a.lon, b.lat, b.lon) * 1.25;
  }
  return Math.round(total);
}

export function buildCustomRouteStops(
  origin: RoadTripStopInput,
  destination: RoadTripStopInput,
): RoadTripStopInput[] {
  const directKm = haversineKm(origin.lat, origin.lon, destination.lat, destination.lon);
  if (directKm < 140) {
    return [origin, destination];
  }

  const fractions = directKm > 380 ? [0.33, 0.66] : [0.5];
  const intermediates: RoadTripStopInput[] = [];

  for (const f of fractions) {
    const midLat = origin.lat + (destination.lat - origin.lat) * f;
    const midLon = origin.lon + (destination.lon - origin.lon) * f;
    const nearest = findNearestFeaturedCity(midLat, midLon);
    if (
      nearest.distanceKm <= 85 &&
      nearest.city.name !== origin.name &&
      nearest.city.name !== destination.name &&
      !intermediates.some((s) => s.name === nearest.city.name)
    ) {
      intermediates.push({
        name: nearest.city.name,
        nameFr: nearest.city.nameFr,
        nameAr: nearest.city.nameAr,
        lat: nearest.city.lat,
        lon: nearest.city.lon,
        slug: nearest.city.slug,
      });
    } else {
      intermediates.push({
        name: `Midpoint (${midLat.toFixed(1)}°N)`,
        nameFr: `Étape (${midLat.toFixed(1)}°N)`,
        nameAr: `نقطة وسطى (${midLat.toFixed(1)}°N)`,
        lat: Number(midLat.toFixed(4)),
        lon: Number(midLon.toFixed(4)),
      });
    }
  }

  return [origin, ...intermediates, destination];
}

export interface DrivingHazardAssessment {
  level: "clear" | "caution" | "warning";
  hazards: Array<Record<Locale, string>>;
  summary: Record<Locale, string>;
}

export function evaluateRoadTripHazards(
  stops: CitySummary[],
): DrivingHazardAssessment {
  const hazards: Array<Record<Locale, string>> = [];

  const maxWind = Math.max(...stops.map((s) => s.current.windGustsKmh ?? s.current.windSpeedKmh), 0);
  const hasRain = stops.some((s) => s.current.precipitationMm > 0 || (s.current.weatherCode >= 51 && s.current.weatherCode <= 82));
  const minTemp = Math.min(...stops.map((s) => s.current.temperatureC), 20);
  const maxPm10 = Math.max(...stops.map((s) => s.airQuality.pollutants.pm10), 0);

  if (maxWind >= 45) {
    hazards.push({
      en: `Strong crosswinds up to ${Math.round(maxWind)} km/h`,
      fr: `Vents latéraux forts jusqu'à ${Math.round(maxWind)} km/h`,
      ar: `رياح جانبية قوية تصل إلى ${Math.round(maxWind)} كم/س`,
    });
  }
  if (hasRain) {
    hazards.push({
      en: "Wet roads & rain showers along the route",
      fr: "Chaussée humide et averses sur le trajet",
      ar: "طرقات مبللة وزخات مطرية على المسار",
    });
  }
  if (minTemp <= 3) {
    hazards.push({
      en: `Cold Atlas air (${Math.round(minTemp)}°C) — watch for frost at passes`,
      fr: `Froid de l'Atlas (${Math.round(minTemp)} °C) — risque de verglas en altitude`,
      ar: `برد أطلسي (${Math.round(minTemp)}°C) — انتبه للصقيع في المرتفعات`,
    });
  }
  if (maxPm10 >= 65) {
    hazards.push({
      en: `Chergui dust haze (PM10 ${Math.round(maxPm10)} µg/m³) reducing visibility`,
      fr: `Brume de poussière Chergui (PM10 ${Math.round(maxPm10)} µg/m³) réduisant la visibilité`,
      ar: `غبار الشرگي (PM10 ${Math.round(maxPm10)} µg/m³) قد يقلل مدى الرؤية`,
    });
  }

  if (hazards.length === 0) {
    return {
      level: "clear",
      hazards: [],
      summary: {
        en: "Smooth driving conditions across the entire corridor with clear visibility and manageable winds.",
        fr: "Conditions de conduite fluides sur tout l'itinéraire avec bonne visibilité.",
        ar: "ظروف قيادة ممتازة على طول المسار مع رؤية واضحة ورياح معتدلة.",
      },
    };
  }

  return {
    level: hazards.length >= 2 || maxPm10 >= 120 || maxWind >= 60 ? "warning" : "caution",
    hazards,
    summary: {
      en: "Stay alert for localized weather shifts along this Moroccan corridor.",
      fr: "Restez vigilant face aux changements météo localisés sur cet axe.",
      ar: "يُرجى توخي الحذر من التغيرات الجوية المحلية على هذا المسار.",
    },
  };
}
