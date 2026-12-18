import type {
  CitySummary,
  FavoriteCityItem,
  Locale,
} from "@/types/weather";
import { getCityDisplayName } from "@/lib/cities";

export interface RiskAssessment {
  level: "low" | "moderate" | "elevated" | "high";
  percent: number;
  label: Record<Locale, string>;
  advice: Record<Locale, string>;
  badgeClass: string;
  barClass: string;
}

export function evaluateCherguiDust(
  pm10: number,
  dust = 0,
): RiskAssessment {
  const effectiveDust = Math.max(pm10, dust * 0.7);

  if (effectiveDust >= 120) {
    return {
      level: "high",
      percent: 96,
      label: {
        en: "High Dust Storm",
        fr: "Forte tempête de poussière",
        ar: "عاصفة غبار قوية",
      },
      advice: {
        en: "Keep windows closed, avoid strenuous outdoor workouts, hydrate, and wear a mask if sensitive.",
        fr: "Gardez les fenêtres fermées, évitez le sport dehors, hydratez-vous et portez un masque si sensible.",
        ar: "أغلق النوافذ وتجنب الرياضة في الهواء الطلق وأكثر من شرب الماء وضع كمامة للفئات الحساسة.",
      },
      badgeClass:
        "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300",
      barClass: "bg-rose-500",
    };
  }
  if (effectiveDust >= 65) {
    return {
      level: "elevated",
      percent: 74,
      label: {
        en: "Elevated Chergui",
        fr: "Chergui élevé",
        ar: "شرگي وغبار مرتفع",
      },
      advice: {
        en: "Saharan dust is elevated; shorten prolonged outdoor exercise and rinse eyes after windy commutes.",
        fr: "Poussière saharienne élevée : limitez les efforts prolongés dehors et protégez vos yeux.",
        ar: "مستوى الغبار الصحراوي مرتفع؛ قلل المجهود الطويل بالخارج واحمِ عينيك أثناء التنقل.",
      },
      badgeClass:
        "border-orange-500/35 bg-orange-500/15 text-orange-700 dark:text-orange-300",
      barClass: "bg-orange-500",
    };
  }
  if (effectiveDust >= 35) {
    return {
      level: "moderate",
      percent: 46,
      label: {
        en: "Moderate Dust",
        fr: "Poussière modérée",
        ar: "غبار متوسط",
      },
      advice: {
        en: "Light airborne desert particulates; generally fine for most people, mild caution for asthma.",
        fr: "Légères particules désertiques ; globalement favorable, légère prudence en cas d'asthme.",
        ar: "جزيئات غبار خفيفة؛ الأجواء مناسبة للعموم مع حذر خفيف لمرضى الربو.",
      },
      badgeClass:
        "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      barClass: "bg-amber-500",
    };
  }
  return {
    level: "low",
    percent: Math.max(12, Math.round((effectiveDust / 35) * 32)),
    label: {
      en: "Low Dust",
      fr: "Faible poussière",
      ar: "غبار منخفض",
    },
    advice: {
      en: "Clear desert-free visibility and fresh air — ideal for open windows and outdoor activities.",
      fr: "Visibilité claire et air frais sans poussière — idéal pour aérer et sortir.",
      ar: "رؤية واضحة وهواء نقي خالٍ من الغبار — مثالي للتهوية والأنشطة الخارجية.",
    },
    badgeClass:
      "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    barClass: "bg-emerald-500",
  };
}

export interface UvSafetyAssessment {
  level: "low" | "moderate" | "high" | "very-high" | "extreme";
  percent: number;
  label: Record<Locale, string>;
  advice: Record<Locale, string>;
  peakWindow: Record<Locale, string>;
  badgeClass: string;
  barClass: string;
}

export function evaluateUvSafety(
  currentUv: number,
  dailyMaxUv?: number,
): UvSafetyAssessment {
  const effective = Math.max(currentUv, dailyMaxUv ?? 0);
  const percent = Math.min(100, Math.max(8, Math.round((effective / 11) * 100)));

  if (effective >= 11) {
    return {
      level: "extreme",
      percent: 100,
      label: { en: "Extreme (11+)", fr: "Extrême (11+)", ar: "شديد جداً (11+)" },
      advice: {
        en: "Avoid midday sun; SPF 50+, hat, sunglasses, and shaded routes are essential.",
        fr: "Évitez le soleil de midi ; FPS 50+, chapeau, lunettes et ombre indispensables.",
        ar: "تجنب الشمس المباشرة ظهراً؛ واقي شمس +SPF 50 وقبعة ونظارات شمسية ضرورية.",
      },
      peakWindow: {
        en: "11:30 – 16:00",
        fr: "11h30 – 16h00",
        ar: "11:30 – 16:00",
      },
      badgeClass:
        "border-purple-500/35 bg-purple-500/15 text-purple-700 dark:text-purple-300",
      barClass: "bg-purple-500",
    };
  }
  if (effective >= 8) {
    return {
      level: "very-high",
      percent,
      label: { en: "Very High (8–10)", fr: "Très élevé (8–10)", ar: "مرتفع جداً (8–10)" },
      advice: {
        en: "Apply SPF 50+ every 2 hours, wear sunglasses, and seek shade during early afternoon.",
        fr: "Appliquez un FPS 50+ toutes les 2 h, portez des lunettes et privilégiez l'ombre.",
        ar: "استعمل واقي شمس +SPF 50 كل ساعتين والنظارات الشمسية وابحث عن الظل ظهراً.",
      },
      peakWindow: {
        en: "12:00 – 15:30",
        fr: "12h00 – 15h30",
        ar: "12:00 – 15:30",
      },
      badgeClass:
        "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300",
      barClass: "bg-rose-500",
    };
  }
  if (effective >= 6) {
    return {
      level: "high",
      percent,
      label: { en: "High (6–7)", fr: "Élevé (6–7)", ar: "مرتفع (6–7)" },
      advice: {
        en: "Use SPF 30+ sunscreen and UV sunglasses; limit direct midday sun exposure.",
        fr: "Utilisez un écran FPS 30+ et des lunettes UV ; limitez le soleil direct à midi.",
        ar: "ضع واقي شمس +SPF 30 ونظارات شمسية وقلل التعرض المباشر وقت الظهيرة.",
      },
      peakWindow: {
        en: "12:00 – 15:00",
        fr: "12h00 – 15h00",
        ar: "12:00 – 15:00",
      },
      badgeClass:
        "border-orange-500/35 bg-orange-500/15 text-orange-700 dark:text-orange-300",
      barClass: "bg-orange-500",
    };
  }
  if (effective >= 3) {
    return {
      level: "moderate",
      percent,
      label: { en: "Moderate (3–5)", fr: "Modéré (3–5)", ar: "متوسط (3–5)" },
      advice: {
        en: "Comfortable sunshine; SPF 30+ recommended for extended beach or medina walks.",
        fr: "Ensoleillement agréable ; FPS 30+ conseillé pour les longues balades.",
        ar: "أشعة شمس معتدلة؛ يُنصح بواقي شمس +SPF 30 عند المشي الطويل أو على الشاطئ.",
      },
      peakWindow: {
        en: "12:30 – 14:30",
        fr: "12h30 – 14h30",
        ar: "12:30 – 14:30",
      },
      badgeClass:
        "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      barClass: "bg-amber-500",
    };
  }
  return {
    level: "low",
    percent,
    label: { en: "Low (0–2)", fr: "Faible (0–2)", ar: "منخفض (0–2)" },
    advice: {
      en: "Minimal UV risk — enjoy outdoor promenades and coastal breezes comfortably.",
      fr: "Risque UV minimal — profitez librement des promenades et de la brise.",
      ar: "خطر أشعة فوق بنفسجية منخفض — استمتع بالتجول والنسيم المنعش بأمان.",
    },
    peakWindow: {
      en: "Low all day",
      fr: "Faible toute la journée",
      ar: "منخفض طوال اليوم",
    },
    badgeClass:
      "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    barClass: "bg-emerald-500",
  };
}

export interface CoastalWatersportsAssessment {
  level: "calm" | "ideal-surf" | "breezy" | "caution";
  label: Record<Locale, string>;
  advice: Record<Locale, string>;
  badgeClass: string;
}

const WATERSPORT_HOTSPOTS = new Set(["essaouira", "dakhla", "taghazout", "agadir"]);

export function evaluateCoastalWatersports(
  windKmh: number,
  gustsKmh = windKmh,
  slug = "",
): CoastalWatersportsAssessment {
  const isHotspot = WATERSPORT_HOTSPOTS.has(slug.toLowerCase());

  if (windKmh >= 42 || gustsKmh >= 58) {
    return {
      level: "caution",
      label: {
        en: "Strong Coastal Winds — Caution",
        fr: "Vents côtiers forts — Prudence",
        ar: "رياح ساحلية قوية — حذر",
      },
      advice: {
        en: "Gusty surf and chop along the shore; experienced watersports riders only.",
        fr: "Rafales soutenues et mer agitée ; réservé aux pratiquants expérimentés.",
        ar: "هبات رياح قوية وأمواج هائجة؛ السباحة والرياضات البحرية للمحترفين فقط.",
      },
      badgeClass:
        "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    };
  }

  if (windKmh >= 20 && windKmh <= 41) {
    return {
      level: "ideal-surf",
      label: {
        en: "Ideal for Surfing & Kitesurfing",
        fr: "Idéal pour Surf & Kitesurf",
        ar: "مثالي لركوب الأمواج والكيت سورف",
      },
      advice: {
        en: isHotspot
          ? "Prime Moroccan trade-wind sweet spot (20–40 km/h) for kitesurfing, windsurfing, and clean swell."
          : "Steady coastal breeze (20–40 km/h) delivering great conditions for surfing and wind sports.",
        fr: isHotspot
          ? "Alizés parfaits (20–40 km/h) pour le kitesurf, la planche à voile et une belle houle."
          : "Brise côtière régulière (20–40 km/h) idéale pour le surf et les sports nautiques.",
        ar: isHotspot
          ? "رياح تجارية مثالية (20–40 كم/س) لركوب الأمواج والكيت سورف على الساحل المغربي."
          : "نسيم ساحلي منتظم (20–40 كم/س) يوفر ظروفاً رائعة للرياضات البحرية.",
      },
      badgeClass:
        "border-sky-500/35 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    };
  }

  if (windKmh >= 12) {
    return {
      level: "breezy",
      label: {
        en: "Refreshing Beach Breeze",
        fr: "Brise de plage agréable",
        ar: "نسيم شاطئي منعش",
      },
      advice: {
        en: "Pleasant coastal airflow for swimming, beach walks, and beginner surf sessions.",
        fr: "Air marin agréable pour la baignade, les balades et le surf débutant.",
        ar: "نسيم بحري لطيف مناسب للسباحة والمشي على الكورنيش والمبتدئين في السورف.",
      },
      badgeClass:
        "border-teal-500/35 bg-teal-500/15 text-teal-700 dark:text-teal-300",
    };
  }

  return {
    level: "calm",
    label: {
      en: "Calm Beach Day",
      fr: "Plage calme et sereine",
      ar: "يوم شاطئي هادئ",
    },
    advice: {
      en: "Gentle winds and smooth coastal water — great for swimming, paddleboarding, and sunset walks.",
      fr: "Vent léger et mer calme — parfait pour la baignade, le paddle et les couchers de soleil.",
      ar: "رياح خفيفة وبحر هادئ — مثالي للسباحة والتجديف والمشي وقت الغروب.",
    },
    badgeClass:
      "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  };
}

export function formatCompassDirection(deg: number, locale: Locale): string {
  const dirsEn = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
  const dirsFr = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"] as const;
  const dirsAr = [
    "شمال",
    "شمال شرق",
    "شرق",
    "جنوب شرق",
    "جنوب",
    "جنوب غرب",
    "غرب",
    "شمال غرب",
  ] as const;

  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  if (locale === "ar") return dirsAr[idx] ?? "شمال";
  if (locale === "fr") return dirsFr[idx] ?? "N";
  return dirsEn[idx] ?? "N";
}

export interface SolarArcInfo {
  sunriseLabel: string;
  sunsetLabel: string;
  daylightHours: number;
  daylightMinutes: number;
  morningGoldenStart: string;
  morningGoldenEnd: string;
  eveningGoldenStart: string;
  eveningGoldenEnd: string;
  progress: number;
  isNight: boolean;
}

function parseLocalIsoMinutes(iso: string): number {
  const timePart = iso.split("T")[1] ?? "06:00";
  const [hStr, mStr] = timePart.split(":");
  const h = Number(hStr ?? 0);
  const m = Number(mStr ?? 0);
  return h * 60 + m;
}

function formatMinutesAsHHMM(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getCasablancaNowMinutes(date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h * 60 + m;
  } catch {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }
}

export function computeSolarArc(
  sunriseIso: string,
  sunsetIso: string,
  nowMinutes?: number,
): SolarArcInfo {
  const sunriseMin = parseLocalIsoMinutes(sunriseIso);
  const sunsetMin = parseLocalIsoMinutes(sunsetIso);
  const currentMin = nowMinutes ?? getCasablancaNowMinutes();

  const daylightTotal = Math.max(60, sunsetMin - sunriseMin);
  const daylightHours = Math.floor(daylightTotal / 60);
  const daylightMinutes = daylightTotal % 60;

  const isNight = currentMin < sunriseMin || currentMin > sunsetMin;
  const rawProgress = (currentMin - sunriseMin) / daylightTotal;
  const progress = Math.max(0, Math.min(1, rawProgress));

  return {
    sunriseLabel: formatMinutesAsHHMM(sunriseMin),
    sunsetLabel: formatMinutesAsHHMM(sunsetMin),
    daylightHours,
    daylightMinutes,
    morningGoldenStart: formatMinutesAsHHMM(sunriseMin),
    morningGoldenEnd: formatMinutesAsHHMM(sunriseMin + 60),
    eveningGoldenStart: formatMinutesAsHHMM(sunsetMin - 60),
    eveningGoldenEnd: formatMinutesAsHHMM(sunsetMin),
    progress,
    isNight,
  };
}

export function toggleFavoriteItem(
  list: FavoriteCityItem[],
  item: FavoriteCityItem,
): FavoriteCityItem[] {
  const exists = list.some((entry) => entry.slug === item.slug);
  if (exists) {
    return list.filter((entry) => entry.slug !== item.slug);
  }
  return [item, ...list];
}

export function buildTravelComparisonVerdict(
  cityA: CitySummary,
  cityB: CitySummary,
  locale: Locale,
): string {
  const nameA = getCityDisplayName(cityA.city, locale);
  const nameB = getCityDisplayName(cityB.city, locale);
  const tempDiff = Math.round(cityB.current.temperatureC - cityA.current.temperatureC);
  const absDiff = Math.abs(tempDiff);
  const aqiDiff = cityB.airQuality.usAqi - cityA.airQuality.usAqi;
  const windDiff = Math.round(cityB.current.windSpeedKmh - cityA.current.windSpeedKmh);

  if (locale === "ar") {
    const tempPart =
      absDiff <= 2
        ? `درجات الحرارة متقاربة جداً بين ${nameA} و${nameB}.`
        : tempDiff > 0
          ? `الانتقال من ${nameA} إلى ${nameB} يعني طقساً أدفأ بحوالي ${absDiff}°C — اختر ملابس خفيفة.`
          : `الانتقال من ${nameA} إلى ${nameB} يعني أجواء أبرد بحوالي ${absDiff}°C — أحضر سترة دافئة.`;
    const aqiPart =
      Math.abs(aqiDiff) >= 12
        ? aqiDiff < 0
          ? ` جودة الهواء أنقى في ${nameB} (بفارق ${Math.abs(aqiDiff)} نقطة AQI).`
          : ` جودة الهواء أنقى في ${nameA} (بفارق ${Math.abs(aqiDiff)} نقطة AQI).`
        : "";
    const windPart =
      Math.abs(windDiff) >= 10
        ? windDiff > 0
          ? ` كما أن ${nameB} أكثر تهوية ورياحاً.`
          : ` كما أن ${nameA} أكثر تهوية ورياحاً.`
        : "";
    return `${tempPart}${aqiPart}${windPart}`;
  }

  if (locale === "fr") {
    const tempPart =
      absDiff <= 2
        ? `Les températures sont très proches entre ${nameA} et ${nameB}.`
        : tempDiff > 0
          ? `En voyageant de ${nameA} vers ${nameB}, attendez-vous à +${absDiff}°C de plus — privilégiez des vêtements légers.`
          : `En voyageant de ${nameA} vers ${nameB}, prévoyez ${absDiff}°C de moins — emportez une veste chaude.`;
    const aqiPart =
      Math.abs(aqiDiff) >= 12
        ? aqiDiff < 0
          ? ` L'air est plus pur à ${nameB} (-${Math.abs(aqiDiff)} AQI).`
          : ` L'air est plus pur à ${nameA} (-${Math.abs(aqiDiff)} AQI).`
        : "";
    const windPart =
      Math.abs(windDiff) >= 10
        ? windDiff > 0
          ? ` ${nameB} est aussi plus venteuse.`
          : ` ${nameA} est aussi plus venteuse.`
        : "";
    return `${tempPart}${aqiPart}${windPart}`;
  }

  const tempPart =
    absDiff <= 2
      ? `Temperatures are closely matched between ${nameA} and ${nameB}.`
      : tempDiff > 0
        ? `Heading from ${nameA} to ${nameB}? Expect ${absDiff}°C warmer weather — pack light, breathable layers.`
        : `Heading from ${nameA} to ${nameB}? Expect ${absDiff}°C cooler air — pack a warm jacket.`;
  const aqiPart =
    Math.abs(aqiDiff) >= 12
      ? aqiDiff < 0
        ? ` Air quality is cleaner in ${nameB} (-${Math.abs(aqiDiff)} AQI).`
        : ` Air quality is cleaner in ${nameA} (-${Math.abs(aqiDiff)} AQI).`
      : "";
  const windPart =
    Math.abs(windDiff) >= 10
      ? windDiff > 0
        ? ` Expect breezier conditions in ${nameB}.`
        : ` Expect breezier conditions in ${nameA}.`
      : "";
  return `${tempPart}${aqiPart}${windPart}`;
}
