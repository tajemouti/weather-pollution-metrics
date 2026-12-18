import type { MoroccanCity, Region } from "@/types/weather";

export const FEATURED_CITIES: MoroccanCity[] = [
  {
    slug: "casablanca",
    name: "Casablanca",
    nameFr: "Casablanca",
    regionName: "Casablanca-Settat",
    regionNameFr: "Casablanca-Settat",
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
    regionName: "Rabat-Salé-Kénitra",
    regionNameFr: "Rabat-Salé-Kénitra",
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
    regionName: "Marrakech-Safi",
    regionNameFr: "Marrakech-Safi",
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
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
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
    regionName: "Fès-Meknès",
    regionNameFr: "Fès-Meknès",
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
    regionName: "Souss-Massa",
    regionNameFr: "Souss-Massa",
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
    regionName: "Tanger-Tétouan-Al Hoceïma",
    regionNameFr: "Tanger-Tétouan-Al Hoceïma",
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
    regionName: "Marrakech-Safi",
    regionNameFr: "Marrakech-Safi",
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
    regionName: "Drâa-Tafilalet",
    regionNameFr: "Drâa-Tafilalet",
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
    regionName: "Fès-Meknès",
    regionNameFr: "Fès-Meknès",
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
    regionName: "Dakhla-Oued Ed-Dahab",
    regionNameFr: "Dakhla-Oued Ed-Dahab",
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
    regionName: "Oriental",
    regionNameFr: "Oriental",
    regionCode: "OR",
    region: "Mediterranean",
    lat: 34.6814,
    lon: -1.9086,
    timezone: "Africa/Casablanca",
    imagePath: "/images/cities/oujda.jpg",
    population: 494252,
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
}> = [
  {
    keywords: ["casablanca", "settat", "el jadida", "mohammedia"],
    region: "Atlantic",
    code: "CS",
    fr: "Casablanca-Settat",
  },
  {
    keywords: ["rabat", "salé", "sale", "kénitra", "kenitra"],
    region: "Atlantic",
    code: "RSK",
    fr: "Rabat-Salé-Kénitra",
  },
  {
    keywords: ["marrakech", "marrakesh", "safi", "essaouira"],
    region: "Imperial",
    code: "MS",
    fr: "Marrakech-Safi",
  },
  {
    keywords: ["tanger", "tangier", "tétouan", "tetouan", "hoceima", "hoceïma"],
    region: "Mediterranean",
    code: "TTA",
    fr: "Tanger-Tétouan-Al Hoceïma",
  },
  {
    keywords: ["fès", "fes", "fez", "meknès", "meknes", "ifrane"],
    region: "Imperial",
    code: "FM",
    fr: "Fès-Meknès",
  },
  {
    keywords: ["souss", "massa", "agadir", "taroudant", "tiznit"],
    region: "Atlantic",
    code: "SM",
    fr: "Souss-Massa",
  },
  {
    keywords: ["oriental", "oujda", "nador", "berkane"],
    region: "Mediterranean",
    code: "OR",
    fr: "Oriental",
  },
  {
    keywords: ["béni mellal", "beni mellal", "khénifra", "khenifra"],
    region: "Atlas",
    code: "BMK",
    fr: "Béni Mellal-Khénifra",
  },
  {
    keywords: ["drâa", "draa", "tafilalet", "ouarzazate", "errachidia", "merzouga"],
    region: "Sahara",
    code: "DT",
    fr: "Drâa-Tafilalet",
  },
  {
    keywords: ["guelmim", "oued noun", "tan-tan"],
    region: "Sahara",
    code: "GON",
    fr: "Guelmim-Oued Noun",
  },
  {
    keywords: ["laâyoune", "laayoune", "sakia", "boujdour"],
    region: "Sahara",
    code: "LSH",
    fr: "Laâyoune-Sakia El Hamra",
  },
  {
    keywords: ["dakhla", "oued ed-dahab", "ed-dahab"],
    region: "Sahara",
    code: "DO",
    fr: "Dakhla-Oued Ed-Dahab",
  },
];

export function resolveMoroccanRegionMeta(adminRegion?: string): {
  region: Region;
  code: string;
  regionNameFr: string;
} {
  if (!adminRegion) {
    return { region: "Atlantic", code: "MA", regionNameFr: "Maroc" };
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
    };
  }
  return { region: "Imperial", code: "MA", regionNameFr: adminRegion };
}

export function slugifyCityName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
