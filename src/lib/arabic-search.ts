import type { GeoSearchResult, Region } from "@/types/weather";
import { FEATURED_CITIES, resolveMoroccanRegionMeta } from "@/lib/cities";

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;

export function hasArabicChars(text: string): boolean {
  return ARABIC_CHAR_REGEX.test(text);
}

export function normalizeArabic(text: string): string {
  return text
    .replace(ARABIC_DIACRITICS_REGEX, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function stripAlPrefix(normalized: string): string {
  return normalized.startsWith("ال") && normalized.length > 3
    ? normalized.slice(2)
    : normalized;
}

function normalizeLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const FEATURED_EXTRA_ALIASES: Record<string, string[]> = {
  casablanca: ["كازا", "كازابلانكا", "البيضاء", "دار البيضاء", "casa"],
  rabat: ["رباط"],
  marrakech: ["مراكش", "marrakesh"],
  tangier: ["طنجة", "طنجه", "tanger"],
  fes: ["فاس", "fez"],
  agadir: ["أكادير", "اكادير", "أغادير", "اغادير"],
  chefchaouen: ["شفشاون", "الشاون", "chaouen"],
  essaouira: ["الصويرة", "صويرة", "الصويره"],
  ouarzazate: ["ورزازات", "وارزازات"],
  ifrane: ["إفران", "افران"],
  dakhla: ["الداخلة", "داخلة", "الداخله"],
  oujda: ["وجدة", "وجده"],
  meknes: ["مكناس"],
  tetouan: ["تطوان"],
  kenitra: ["القنيطرة", "قنيطرة", "القنيطره"],
  "al-hoceima": ["الحسيمة", "حسيمة", "الحسيمه"],
  nador: ["الناظور", "ناظور"],
  safi: ["آسفي", "اسفي"],
  "el-jadida": ["الجديدة", "جديدة", "الجديده"],
  laayoune: ["العيون", "عيون"],
};

export interface MoroccanTownEntry {
  id: number;
  latin: string;
  arabic: string;
  altArabic?: string[];
  regionName: string;
  region: Region;
  lat: number;
  lon: number;
}

export const MOROCCAN_TOWN_ALIASES: MoroccanTownEntry[] = [
  { id: 900001, latin: "Bouznika", arabic: "بوزنيقة", regionName: "Casablanca-Settat", region: "Atlantic", lat: 33.7894, lon: -7.1597 },
  { id: 900002, latin: "Merzouga", arabic: "مرزوكة", altArabic: ["مرزوقة"], regionName: "Drâa-Tafilalet", region: "Sahara", lat: 31.0802, lon: -4.0134 },
  { id: 900003, latin: "Mohammedia", arabic: "المحمدية", regionName: "Casablanca-Settat", region: "Atlantic", lat: 33.6861, lon: -7.3829 },
  { id: 900004, latin: "Temara", arabic: "تمارة", regionName: "Rabat-Salé-Kénitra", region: "Atlantic", lat: 33.9287, lon: -6.9066 },
  { id: 900005, latin: "Sale", arabic: "سلا", regionName: "Rabat-Salé-Kénitra", region: "Atlantic", lat: 34.0531, lon: -6.7985 },
  { id: 900006, latin: "Skhirat", arabic: "الصخيرات", regionName: "Rabat-Salé-Kénitra", region: "Atlantic", lat: 33.8527, lon: -7.0317 },
  { id: 900007, latin: "Beni Mellal", arabic: "بني ملال", regionName: "Béni Mellal-Khénifra", region: "Atlas", lat: 32.3373, lon: -6.3498 },
  { id: 900008, latin: "Taza", arabic: "تازة", regionName: "Fès-Meknès", region: "Atlas", lat: 34.2133, lon: -4.0103 },
  { id: 900009, latin: "Khouribga", arabic: "خريبكة", regionName: "Béni Mellal-Khénifra", region: "Imperial", lat: 32.8811, lon: -6.9063 },
  { id: 900010, latin: "Settat", arabic: "سطات", regionName: "Casablanca-Settat", region: "Imperial", lat: 33.001, lon: -7.6166 },
  { id: 900011, latin: "Berrechid", arabic: "برشيد", regionName: "Casablanca-Settat", region: "Atlantic", lat: 33.2655, lon: -7.5875 },
  { id: 900012, latin: "Larache", arabic: "العرائش", regionName: "Tanger-Tétouan-Al Hoceïma", region: "Atlantic", lat: 35.1932, lon: -6.1557 },
  { id: 900013, latin: "Asilah", arabic: "أصيلة", regionName: "Tanger-Tétouan-Al Hoceïma", region: "Atlantic", lat: 35.465, lon: -6.0348 },
  { id: 900014, latin: "Taroudant", arabic: "تارودانت", regionName: "Souss-Massa", region: "Atlas", lat: 30.4703, lon: -8.877 },
  { id: 900015, latin: "Tiznit", arabic: "تيزنيت", regionName: "Souss-Massa", region: "Atlantic", lat: 29.6974, lon: -9.7316 },
  { id: 900016, latin: "Guelmim", arabic: "كلميم", regionName: "Guelmim-Oued Noun", region: "Sahara", lat: 28.987, lon: -10.0574 },
  { id: 900017, latin: "Errachidia", arabic: "الراشيدية", regionName: "Drâa-Tafilalet", region: "Sahara", lat: 31.9314, lon: -4.4244 },
  { id: 900018, latin: "Zagora", arabic: "زاكورة", regionName: "Drâa-Tafilalet", region: "Sahara", lat: 30.3324, lon: -5.8384 },
  { id: 900019, latin: "Taghazout", arabic: "تاغازوت", regionName: "Souss-Massa", region: "Atlantic", lat: 30.545, lon: -9.7112 },
  { id: 900020, latin: "Fnideq", arabic: "الفنيدق", regionName: "Tanger-Tétouan-Al Hoceïma", region: "Mediterranean", lat: 35.8491, lon: -5.3575 },
  { id: 900021, latin: "Martil", arabic: "مرتيل", regionName: "Tanger-Tétouan-Al Hoceïma", region: "Mediterranean", lat: 35.6166, lon: -5.2752 },
  { id: 900022, latin: "Berkane", arabic: "بركان", regionName: "Oriental", region: "Mediterranean", lat: 34.92, lon: -2.32 },
  { id: 900023, latin: "Tinghir", arabic: "تنغير", regionName: "Drâa-Tafilalet", region: "Sahara", lat: 31.5147, lon: -5.5328 },
  { id: 900024, latin: "Kelaat M'Gouna", arabic: "قلعة مكونة", regionName: "Drâa-Tafilalet", region: "Atlas", lat: 31.2457, lon: -6.1326 },
  { id: 900025, latin: "Azrou", arabic: "أزرو", regionName: "Fès-Meknès", region: "Atlas", lat: 33.4344, lon: -5.2213 },
  { id: 900026, latin: "Khenifra", arabic: "خنيفرة", regionName: "Béni Mellal-Khénifra", region: "Atlas", lat: 32.9391, lon: -5.6686 },
  { id: 900027, latin: "Ben Guerir", arabic: "بن جرير", regionName: "Marrakech-Safi", region: "Imperial", lat: 32.2359, lon: -7.9538 },
  { id: 900028, latin: "Ouazzane", arabic: "وزان", regionName: "Tanger-Tétouan-Al Hoceïma", region: "Atlas", lat: 34.7972, lon: -5.5822 },
  { id: 900029, latin: "Sidi Kacem", arabic: "سيدي قاسم", regionName: "Rabat-Salé-Kénitra", region: "Imperial", lat: 34.2214, lon: -5.7078 },
  { id: 900030, latin: "Sidi Slimane", arabic: "سيدي سليمان", regionName: "Rabat-Salé-Kénitra", region: "Imperial", lat: 34.2648, lon: -5.926 },
  { id: 900031, latin: "Youssoufia", arabic: "اليوسفية", regionName: "Marrakech-Safi", region: "Imperial", lat: 32.2463, lon: -8.5294 },
  { id: 900032, latin: "Smara", arabic: "السمارة", regionName: "Laâyoune-Sakia El Hamra", region: "Sahara", lat: 26.7384, lon: -11.6719 },
  { id: 900033, latin: "Boujdour", arabic: "بوجدور", regionName: "Laâyoune-Sakia El Hamra", region: "Sahara", lat: 26.1258, lon: -14.4847 },
  { id: 900034, latin: "Tan-Tan", arabic: "طانطان", regionName: "Guelmim-Oued Noun", region: "Sahara", lat: 28.438, lon: -11.1032 },
  { id: 900035, latin: "Midelt", arabic: "ميدلت", regionName: "Drâa-Tafilalet", region: "Atlas", lat: 32.6852, lon: -4.7451 },
  { id: 900036, latin: "Sefrou", arabic: "صفرو", regionName: "Fès-Meknès", region: "Atlas", lat: 33.8319, lon: -4.828 },
  { id: 900037, latin: "Imouzzer", arabic: "إيموزار", regionName: "Fès-Meknès", region: "Atlas", lat: 33.7333, lon: -5.0167 },
  { id: 900038, latin: "Oualidia", arabic: "الوليدية", regionName: "Casablanca-Settat", region: "Atlantic", lat: 32.7347, lon: -9.0306 },
  { id: 900039, latin: "Moulay Bousselham", arabic: "مولاي بوسلهام", regionName: "Rabat-Salé-Kénitra", region: "Atlantic", lat: 34.8786, lon: -6.2933 },
  { id: 900040, latin: "Tafraoute", arabic: "تافراوت", regionName: "Souss-Massa", region: "Atlas", lat: 29.7245, lon: -8.9747 },
  { id: 900041, latin: "Saidia", arabic: "السعيدية", regionName: "Oriental", region: "Mediterranean", lat: 35.0867, lon: -2.2317 },
  { id: 900042, latin: "Mirleft", arabic: "ميرلفت", regionName: "Guelmim-Oued Noun", region: "Atlantic", lat: 29.5806, lon: -10.0361 },
];

function matchesArabicCandidate(queryNorm: string, queryNoAl: string, candidate: string): boolean {
  const cNorm = normalizeArabic(candidate);
  const cNoAl = stripAlPrefix(cNorm);
  return (
    cNorm.includes(queryNorm) ||
    cNoAl.includes(queryNoAl) ||
    (queryNoAl.length >= 2 && cNorm.includes(queryNoAl))
  );
}

export function searchLocalMoroccanCatalog(query: string): GeoSearchResult[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const isArabic = hasArabicChars(trimmed);
  const qArNorm = isArabic ? normalizeArabic(trimmed) : "";
  const qArNoAl = isArabic ? stripAlPrefix(qArNorm) : "";
  const qLat = normalizeLatin(trimmed);

  const results: GeoSearchResult[] = [];
  const seen = new Set<string>();

  // 1. Featured 20 major Moroccan cities first
  FEATURED_CITIES.forEach((city, idx) => {
    const aliases = FEATURED_EXTRA_ALIASES[city.slug] ?? [];
    const matched = isArabic
      ? matchesArabicCandidate(qArNorm, qArNoAl, city.nameAr) ||
        aliases.some((a) => matchesArabicCandidate(qArNorm, qArNoAl, a))
      : normalizeLatin(city.name).includes(qLat) ||
        normalizeLatin(city.nameFr).includes(qLat) ||
        aliases.some((a) => normalizeLatin(a).includes(qLat));

    if (matched && !seen.has(city.slug)) {
      seen.add(city.slug);
      results.push({
        id: 800000 + idx,
        name: city.name,
        nameFr: city.nameFr,
        nameAr: city.nameAr,
        regionName: city.regionName,
        regionNameAr: city.regionNameAr,
        countryCode: "MA",
        lat: city.lat,
        lon: city.lon,
        population: city.population,
        timezone: city.timezone,
        region: city.region,
      });
    }
  });

  // 2. Built-in 42+ Moroccan towns dictionary
  for (const town of MOROCCAN_TOWN_ALIASES) {
    const arList = [town.arabic, ...(town.altArabic ?? [])];
    const matched = isArabic
      ? arList.some((a) => matchesArabicCandidate(qArNorm, qArNoAl, a))
      : normalizeLatin(town.latin).includes(qLat);

    const key = normalizeLatin(town.latin);
    if (matched && !seen.has(key)) {
      seen.add(key);
      const meta = resolveMoroccanRegionMeta(town.regionName);
      results.push({
        id: town.id,
        name: town.latin,
        nameFr: town.latin,
        nameAr: town.arabic,
        regionName: town.regionName,
        regionNameAr: meta.regionNameAr,
        countryCode: "MA",
        lat: town.lat,
        lon: town.lon,
        timezone: "Africa/Casablanca",
        region: town.region,
      });
    }
  }

  return results;
}

export function resolveArabicAliasToLatin(query: string): string | null {
  if (!hasArabicChars(query)) return null;
  const local = searchLocalMoroccanCatalog(query);
  return local[0]?.name ?? null;
}

export function getSearchResultDisplayName(
  item: GeoSearchResult,
  locale: "en" | "fr" | "ar",
): string {
  if (locale === "ar" && item.nameAr) return item.nameAr;
  if (locale === "fr" && item.nameFr) return item.nameFr;
  return item.name;
}

export function getSearchResultRegionName(
  item: GeoSearchResult,
  locale: "en" | "fr" | "ar",
): string {
  if (locale === "ar" && item.regionNameAr) return item.regionNameAr;
  return item.regionName;
}
