import type { Locale, MoroccanCity, Region } from "@/types/weather";

export const INITIAL_VISIBLE_CITIES = 6;
export const SHOW_MORE_STEP = 6;

export const FEATURED_CITIES: MoroccanCity[] = [
  {
    slug: "casablanca",
    name: "Casablanca",
    nameFr: "Casablanca",
    nameAr: "الدار البيضاء",
    regionName: "Casablanca-Settat",
    regionNameFr: "Casablanca-Settat",
    regionNameAr: "الدار البيضاء - سطات",
    regionCode: "CS",
    region: "Atlantic",
    lat: 33.5731,
    lon: -7.5898,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/casablanca.jpg",
    population: 3359818,
  },
  {
    slug: "rabat",
    name: "Rabat",
    nameFr: "Rabat",
    nameAr: "الرباط",
    regionName: "Rabat-Salé-Kénitra",
    regionNameFr: "Rabat-Salé-Kénitra",
    regionNameAr: "الرباط - سلا - القنيطرة",
    regionCode: "RSK",
    region: "Atlantic",
    lat: 34.0209,
    lon: -6.8416,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/rabat.jpg",
    population: 577827,
  },
  {
    slug: "marrakech",
    name: "Marrakech",
    nameFr: "Marrakech",
    nameAr: "مراكش",
    regionName: "Marrakech-Safi",
    regionNameFr: "Marrakech-Safi",
    regionNameAr: "مراكش - آسفي",
    regionCode: "MS",
    region: "Imperial",
    lat: 31.6295,
    lon: -7.9811,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/marrakech.jpg",
    population: 928850,
  },
  {
    slug: "tangier",
    name: "Tangier",
    nameFr: "Tanger",
    nameAr: "طنجة",
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
    regionNameAr: "طنجة - تطوان - الحسيمة",
    regionCode: "TTA",
    region: "Mediterranean",
    lat: 35.7595,
    lon: -5.834,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/tangier.jpg",
    population: 947952,
  },
  {
    slug: "fes",
    name: "Fes",
    nameFr: "Fès",
    nameAr: "فاس",
    regionName: "Fès-Meknès",
    regionNameFr: "Fès-Meknès",
    regionNameAr: "فاس - مكناس",
    regionCode: "FM",
    region: "Imperial",
    lat: 34.0181,
    lon: -5.0078,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/fes.jpg",
    population: 1112072,
  },
  {
    slug: "agadir",
    name: "Agadir",
    nameFr: "Agadir",
    nameAr: "أكادير",
    regionName: "Souss-Massa",
    regionNameFr: "Souss-Massa",
    regionNameAr: "سوس - ماسة",
    regionCode: "SM",
    region: "Atlantic",
    lat: 30.4278,
    lon: -9.5981,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/agadir.jpg",
    population: 421844,
  },
  {
    slug: "chefchaouen",
    name: "Chefchaouen",
    nameFr: "Chefchaouen",
    nameAr: "شفشاون",
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
    regionNameAr: "طنجة - تطوان - الحسيمة",
    regionCode: "TTA",
    region: "Atlas",
    lat: 35.1688,
    lon: -5.2636,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/chefchaouen.jpg",
    population: 42786,
  },
  {
    slug: "essaouira",
    name: "Essaouira",
    nameFr: "Essaouira",
    nameAr: "الصويرة",
    regionName: "Marrakech-Safi",
    regionNameFr: "Marrakech-Safi",
    regionNameAr: "مراكش - آسفي",
    regionCode: "MS",
    region: "Atlantic",
    lat: 31.5085,
    lon: -9.7595,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/essaouira.jpg",
    population: 77966,
  },
  {
    slug: "ouarzazate",
    name: "Ouarzazate",
    nameFr: "Ouarzazate",
    nameAr: "ورزازات",
    regionName: "Drâa-Tafilalet",
    regionNameFr: "Drâa-Tafilalet",
    regionNameAr: "درعة - تافيلالت",
    regionCode: "DT",
    region: "Sahara",
    lat: 30.9335,
    lon: -6.937,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/ouarzazate.jpg",
    population: 71067,
  },
  {
    slug: "ifrane",
    name: "Ifrane",
    nameFr: "Ifrane",
    nameAr: "إفران",
    regionName: "Fès-Meknès",
    regionNameFr: "Fès-Meknès",
    regionNameAr: "فاس - مكناس",
    regionCode: "FM",
    region: "Atlas",
    lat: 33.5228,
    lon: -5.111,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/ifrane.jpg",
    population: 14659,
  },
  {
    slug: "dakhla",
    name: "Dakhla",
    nameFr: "Dakhla",
    nameAr: "الداخلة",
    regionName: "Dakhla-Oued Ed-Dahab",
    regionNameFr: "Dakhla-Oued Ed-Dahab",
    regionNameAr: "الداخلة - وادي الذهب",
    regionCode: "DO",
    region: "Sahara",
    lat: 23.6848,
    lon: -15.958,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/dakhla.jpg",
    population: 106277,
  },
  {
    slug: "oujda",
    name: "Oujda",
    nameFr: "Oujda",
    nameAr: "وجدة",
    regionName: "Oriental",
    regionNameFr: "Oriental",
    regionNameAr: "الشرق",
    regionCode: "OR",
    region: "Mediterranean",
    lat: 34.6814,
    lon: -1.9086,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/oujda.jpg",
    population: 494252,
  },
  // Additional 8 Major Moroccan Cities (revealed via "Show More")
  {
    slug: "meknes",
    name: "Meknes",
    nameFr: "Meknès",
    nameAr: "مكناس",
    regionName: "Fès-Meknès",
    regionNameFr: "Fès-Meknès",
    regionNameAr: "فاس - مكناس",
    regionCode: "FM",
    region: "Imperial",
    lat: 33.8935,
    lon: -5.5473,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/meknes.jpg",
    population: 632079,
  },
  {
    slug: "tetouan",
    name: "Tetouan",
    nameFr: "Tétouan",
    nameAr: "تطوان",
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
    regionNameAr: "طنجة - تطوان - الحسيمة",
    regionCode: "TTA",
    region: "Mediterranean",
    lat: 35.5889,
    lon: -5.3626,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/tetouan.jpg",
    population: 380787,
  },
  {
    slug: "kenitra",
    name: "Kenitra",
    nameFr: "Kénitra",
    nameAr: "القنيطرة",
    regionName: "Rabat-Salé-Kénitra",
    regionNameFr: "Rabat-Salé-Kénitra",
    regionNameAr: "الرباط - سلا - القنيطرة",
    regionCode: "RSK",
    region: "Atlantic",
    lat: 34.261,
    lon: -6.5802,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/kenitra.jpg",
    population: 431282,
  },
  {
    slug: "al-hoceima",
    name: "Al Hoceima",
    nameFr: "Al Hoceïma",
    nameAr: "الحسيمة",
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
    regionNameAr: "طنجة - تطوان - الحسيمة",
    regionCode: "TTA",
    region: "Mediterranean",
    lat: 35.2517,
    lon: -3.9372,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/al-hoceima.jpg",
    population: 56716,
  },
  {
    slug: "nador",
    name: "Nador",
    nameFr: "Nador",
    nameAr: "الناظور",
    regionName: "Oriental",
    regionNameFr: "Oriental",
    regionNameAr: "الشرق",
    regionCode: "OR",
    region: "Mediterranean",
    lat: 35.1681,
    lon: -2.9335,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/nador.jpg",
    population: 161726,
  },
  {
    slug: "safi",
    name: "Safi",
    nameFr: "Safi",
    nameAr: "آسفي",
    regionName: "Marrakech-Safi",
    regionNameFr: "Marrakech-Safi",
    regionNameAr: "مراكش - آسفي",
    regionCode: "MS",
    region: "Atlantic",
    lat: 32.2994,
    lon: -9.2372,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/safi.jpg",
    population: 308508,
  },
  {
    slug: "el-jadida",
    name: "El Jadida",
    nameFr: "El Jadida",
    nameAr: "الجديدة",
    regionName: "Casablanca-Settat",
    regionNameFr: "Casablanca-Settat",
    regionNameAr: "الدار البيضاء - سطات",
    regionCode: "CS",
    region: "Atlantic",
    lat: 33.2316,
    lon: -8.5007,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/el-jadida.jpg",
    population: 194934,
  },
  {
    slug: "laayoune",
    name: "Laayoune",
    nameFr: "Laâyoune",
    nameAr: "العيون",
    regionName: "Laâyoune-Sakia El Hamra",
    regionNameFr: "Laâyoune-Sakia El Hamra",
    regionNameAr: "العيون - الساقية الحمراء",
    regionCode: "LSH",
    region: "Sahara",
    lat: 27.1536,
    lon: -13.2033,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/laayoune.jpg",
    population: 217732,
  },
];

export const REGIONS: Array<"All" | Region> = [
  "All",
  "Atlantic",
  "Mediterranean",
  "Imperial",
  "Atlas",
  "Sahara",
];

export function findFeaturedCityBySlug(slug: string): MoroccanCity | undefined {
  return FEATURED_CITIES.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase(),
  );
}

export function getCityDisplayName(city: MoroccanCity, locale: Locale): string {
  if (locale === "ar") return city.nameAr;
  if (locale === "fr") return city.nameFr;
  return city.name;
}

export function getRegionDisplayName(city: MoroccanCity, locale: Locale): string {
  if (locale === "ar") return city.regionNameAr;
  if (locale === "fr") return city.regionNameFr;
  return city.regionName;
}

export function getNextVisibleCount(
  currentCount: number,
  totalCount: number,
  step = SHOW_MORE_STEP,
): number {
  return Math.min(totalCount, currentCount + step);
}

export function sliceVisibleCities<T>(
  items: T[],
  visibleCount: number,
): {
  visible: T[];
  hasMore: boolean;
  remainingCount: number;
  canShowLess: boolean;
} {
  const clamped = Math.max(INITIAL_VISIBLE_CITIES, visibleCount);
  if (items.length <= clamped) {
    return {
      visible: items,
      hasMore: false,
      remainingCount: 0,
      canShowLess: items.length > INITIAL_VISIBLE_CITIES,
    };
  }
  return {
    visible: items.slice(0, clamped),
    hasMore: true,
    remainingCount: items.length - clamped,
    canShowLess: false,
  };
}

export function isInsideMorocco(lat: number, lon: number): boolean {
  return lat >= 20.5 && lat <= 36.2 && lon >= -17.5 && lon <= -0.9;
}

export function findNearestFeaturedCity(
  lat: number,
  lon: number,
): { city: MoroccanCity; distanceKm: number } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let best = FEATURED_CITIES[0]!;
  let minDist = Infinity;

  for (const city of FEATURED_CITIES) {
    const dLat = toRad(city.lat - lat);
    const dLon = toRad(city.lon - lon);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat)) *
        Math.cos(toRad(city.lat)) *
        Math.sin(dLon / 2) ** 2;
    const dist = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < minDist) {
      minDist = dist;
      best = city;
    }
  }
  return { city: best, distanceKm: Math.round(minDist) };
}

const COASTAL_CITY_SLUGS = new Set([
  "casablanca",
  "rabat",
  "tangier",
  "agadir",
  "essaouira",
  "dakhla",
  "kenitra",
  "al-hoceima",
  "nador",
  "safi",
  "el-jadida",
  "laayoune",
  "tetouan",
  "bouznika",
  "mohammedia",
  "asilah",
  "martil",
  "fnideq",
  "taghazout",
  "larache",
  "mehdia",
  "skhirat",
  "temara",
  "salé",
  "sale",
  "saidia",
  "mirleft",
  "sidi-ifni",
]);

export function isCoastalMoroccanCity(city: MoroccanCity): boolean {
  if (COASTAL_CITY_SLUGS.has(city.slug.toLowerCase())) return true;
  if (city.region === "Atlantic" || city.region === "Mediterranean") {
    return city.slug !== "oujda";
  }
  return false;
}

const REGION_FALLBACK_IMAGES: Record<Region, string> = {
  Atlantic: "/images/cities/casablanca.jpg",
  Mediterranean: "/images/cities/tangier.jpg",
  Imperial: "/images/cities/marrakech.jpg",
  Atlas: "/images/cities/ifrane.jpg",
  Sahara: "/images/cities/ouarzazate.jpg",
};

export function getRegionFallbackImage(region: Region): string {
  return REGION_FALLBACK_IMAGES[region];
}

const ADMIN_REGION_MAP: Array<{
  keywords: string[];
  region: Region;
  code: string;
  fr: string;
  ar: string;
}> = [
  {
    keywords: ["casablanca", "settat", "el jadida", "mohammedia"],
    region: "Atlantic",
    code: "CS",
    fr: "Casablanca-Settat",
    ar: "الدار البيضاء - سطات",
  },
  {
    keywords: ["rabat", "salé", "sale", "kénitra", "kenitra", "bouznika"],
    region: "Atlantic",
    code: "RSK",
    fr: "Rabat-Salé-Kénitra",
    ar: "الرباط - سلا - القنيطرة",
  },
  {
    keywords: ["marrakech", "marrakesh", "safi", "essaouira"],
    region: "Imperial",
    code: "MS",
    fr: "Marrakech-Safi",
    ar: "مراكش - آسفي",
  },
  {
    keywords: ["tanger", "tangier", "tétouan", "tetouan", "hoceima", "hoceïma"],
    region: "Mediterranean",
    code: "TTA",
    fr: "Tanger-Tétouan-Al Hoceïma",
    ar: "طنجة - تطوان - الحسيمة",
  },
  {
    keywords: ["fès", "fes", "fez", "meknès", "meknes", "ifrane", "taza"],
    region: "Imperial",
    code: "FM",
    fr: "Fès-Meknès",
    ar: "فاس - مكناس",
  },
  {
    keywords: ["souss", "massa", "agadir", "taroudant", "tiznit"],
    region: "Atlantic",
    code: "SM",
    fr: "Souss-Massa",
    ar: "سوس - ماسة",
  },
  {
    keywords: ["oriental", "oujda", "nador", "berkane"],
    region: "Mediterranean",
    code: "OR",
    fr: "Oriental",
    ar: "الشرق",
  },
  {
    keywords: ["béni mellal", "beni mellal", "khénifra", "khenifra"],
    region: "Atlas",
    code: "BMK",
    fr: "Béni Mellal-Khénifra",
    ar: "بني ملال - خنيفرة",
  },
  {
    keywords: ["drâa", "draa", "tafilalet", "ouarzazate", "errachidia", "merzouga"],
    region: "Sahara",
    code: "DT",
    fr: "Drâa-Tafilalet",
    ar: "درعة - تافيلالت",
  },
  {
    keywords: ["guelmim", "oued noun", "tan-tan"],
    region: "Sahara",
    code: "GON",
    fr: "Guelmim-Oued Noun",
    ar: "كلميم - واد نون",
  },
  {
    keywords: ["laâyoune", "laayoune", "sakia", "boujdour"],
    region: "Sahara",
    code: "LSH",
    fr: "Laâyoune-Sakia El Hamra",
    ar: "العيون - الساقية الحمراء",
  },
  {
    keywords: ["dakhla", "oued ed-dahab", "ed-dahab"],
    region: "Sahara",
    code: "DO",
    fr: "Dakhla-Oued Ed-Dahab",
    ar: "الداخلة - وادي الذهب",
  },
];

export function resolveMoroccanRegionMeta(adminRegion?: string): {
  region: Region;
  code: string;
  regionNameFr: string;
  regionNameAr: string;
} {
  if (!adminRegion) {
    return {
      region: "Atlantic",
      code: "MA",
      regionNameFr: "Maroc",
      regionNameAr: "المغرب",
    };
  }
  const normalized = adminRegion.trim().toLowerCase();
  const match = ADMIN_REGION_MAP.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw)),
  );
  if (match) {
    return {
      region: match.region,
      code: match.code,
      regionNameFr: match.fr,
      regionNameAr: match.ar,
    };
  }
  return {
    region: "Imperial",
    code: "MA",
    regionNameFr: adminRegion,
    regionNameAr: adminRegion,
  };
}

export function slugifyCityName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
