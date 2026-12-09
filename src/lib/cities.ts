import type { CanadianCity, Region } from "@/types/weather";

export const FEATURED_CITIES: CanadianCity[] = [
  {
    slug: "toronto",
    name: "Toronto",
    nameFr: "Toronto",
    province: "Ontario",
    provinceFr: "Ontario",
    provinceCode: "ON",
    region: "Central",
    lat: 43.6532,
    lon: -79.3832,
    timezone: "America/Toronto",
    population: 2794356,
  },
  {
    slug: "montreal",
    name: "Montreal",
    nameFr: "Montréal",
    province: "Quebec",
    provinceFr: "Québec",
    provinceCode: "QC",
    region: "Central",
    lat: 45.5017,
    lon: -73.5673,
    timezone: "America/Toronto",
    population: 1762949,
  },
  {
    slug: "vancouver",
    name: "Vancouver",
    nameFr: "Vancouver",
    province: "British Columbia",
    provinceFr: "Colombie-Britannique",
    provinceCode: "BC",
    region: "West",
    lat: 49.2827,
    lon: -123.1207,
    timezone: "America/Vancouver",
    population: 662248,
  },
  {
    slug: "calgary",
    name: "Calgary",
    nameFr: "Calgary",
    province: "Alberta",
    provinceFr: "Alberta",
    provinceCode: "AB",
    region: "Prairies",
    lat: 51.0447,
    lon: -114.0719,
    timezone: "America/Edmonton",
    population: 1306784,
  },
  {
    slug: "edmonton",
    name: "Edmonton",
    nameFr: "Edmonton",
    province: "Alberta",
    provinceFr: "Alberta",
    provinceCode: "AB",
    region: "Prairies",
    lat: 53.5461,
    lon: -113.4938,
    timezone: "America/Edmonton",
    population: 1010899,
  },
  {
    slug: "ottawa",
    name: "Ottawa",
    nameFr: "Ottawa",
    province: "Ontario",
    provinceFr: "Ontario",
    provinceCode: "ON",
    region: "Central",
    lat: 45.4215,
    lon: -75.6972,
    timezone: "America/Toronto",
    population: 1017449,
  },
  {
    slug: "winnipeg",
    name: "Winnipeg",
    nameFr: "Winnipeg",
    province: "Manitoba",
    provinceFr: "Manitoba",
    provinceCode: "MB",
    region: "Prairies",
    lat: 49.8951,
    lon: -97.1384,
    timezone: "America/Winnipeg",
    population: 749607,
  },
  {
    slug: "quebec-city",
    name: "Quebec City",
    nameFr: "Québec",
    province: "Quebec",
    provinceFr: "Québec",
    provinceCode: "QC",
    region: "Central",
    lat: 46.8139,
    lon: -71.208,
    timezone: "America/Toronto",
    population: 549459,
  },
  {
    slug: "halifax",
    name: "Halifax",
    nameFr: "Halifax",
    province: "Nova Scotia",
    provinceFr: "Nouvelle-Écosse",
    provinceCode: "NS",
    region: "Atlantic",
    lat: 44.6488,
    lon: -63.5752,
    timezone: "America/Halifax",
    population: 439819,
  },
  {
    slug: "victoria",
    name: "Victoria",
    nameFr: "Victoria",
    province: "British Columbia",
    provinceFr: "Colombie-Britannique",
    provinceCode: "BC",
    region: "West",
    lat: 48.4284,
    lon: -123.3656,
    timezone: "America/Vancouver",
    population: 91867,
  },
  {
    slug: "saskatoon",
    name: "Saskatoon",
    nameFr: "Saskatoon",
    province: "Saskatchewan",
    provinceFr: "Saskatchewan",
    provinceCode: "SK",
    region: "Prairies",
    lat: 52.1579,
    lon: -106.6702,
    timezone: "America/Regina",
    population: 266141,
  },
  {
    slug: "st-johns",
    name: "St. John's",
    nameFr: "St. John's",
    province: "Newfoundland and Labrador",
    provinceFr: "Terre-Neuve-et-Labrador",
    provinceCode: "NL",
    region: "Atlantic",
    lat: 47.5615,
    lon: -52.7126,
    timezone: "America/St_Johns",
    population: 110525,
  },
  {
    slug: "yellowknife",
    name: "Yellowknife",
    nameFr: "Yellowknife",
    province: "Northwest Territories",
    provinceFr: "Territoires du Nord-Ouest",
    provinceCode: "NT",
    region: "North",
    lat: 62.454,
    lon: -114.3718,
    timezone: "America/Yellowknife",
    population: 20340,
  },
  {
    slug: "whitehorse",
    name: "Whitehorse",
    nameFr: "Whitehorse",
    province: "Yukon",
    provinceFr: "Yukon",
    provinceCode: "YT",
    region: "North",
    lat: 60.7212,
    lon: -135.0568,
    timezone: "America/Whitehorse",
    population: 28201,
  },
];

export const REGIONS: Array<"All" | Region> = [
  "All",
  "West",
  "Prairies",
  "Central",
  "Atlantic",
  "North",
];

export function findFeaturedCityBySlug(slug: string): CanadianCity | undefined {
  return FEATURED_CITIES.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase(),
  );
}

const PROVINCE_TO_REGION: Record<string, { region: Region; code: string; fr: string }> = {
  "british columbia": { region: "West", code: "BC", fr: "Colombie-Britannique" },
  alberta: { region: "Prairies", code: "AB", fr: "Alberta" },
  saskatchewan: { region: "Prairies", code: "SK", fr: "Saskatchewan" },
  manitoba: { region: "Prairies", code: "MB", fr: "Manitoba" },
  ontario: { region: "Central", code: "ON", fr: "Ontario" },
  quebec: { region: "Central", code: "QC", fr: "Québec" },
  québec: { region: "Central", code: "QC", fr: "Québec" },
  "nova scotia": { region: "Atlantic", code: "NS", fr: "Nouvelle-Écosse" },
  "new brunswick": { region: "Atlantic", code: "NB", fr: "Nouveau-Brunswick" },
  "prince edward island": { region: "Atlantic", code: "PE", fr: "Île-du-Prince-Édouard" },
  "newfoundland and labrador": { region: "Atlantic", code: "NL", fr: "Terre-Neuve-et-Labrador" },
  yukon: { region: "North", code: "YT", fr: "Yukon" },
  "northwest territories": { region: "North", code: "NT", fr: "Territoires du Nord-Ouest" },
  nunavut: { region: "North", code: "NU", fr: "Nunavut" },
};

export function resolveProvinceMeta(province?: string): {
  region: Region;
  code: string;
  provinceFr: string;
} {
  if (!province) {
    return { region: "Central", code: "CA", provinceFr: "Canada" };
  }
  const match = PROVINCE_TO_REGION[province.trim().toLowerCase()];
  if (match) {
    return { region: match.region, code: match.code, provinceFr: match.fr };
  }
  return { region: "Central", code: "CA", provinceFr: province };
}

export function slugifyCityName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
