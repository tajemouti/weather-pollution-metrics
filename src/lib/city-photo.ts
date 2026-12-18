import type { Region } from "@/types/weather";
import {
  findFeaturedCityBySlug,
  getRegionFallbackImage,
  slugifyCityName,
} from "@/lib/cities";

const WIKI_SUMMARY_BASE = "https://en.wikipedia.org/api/rest_v1/page/summary";
const REQUEST_TIMEOUT_MS = 3500;

const photoCache = new Map<string, string>();
const MAX_CACHE_SIZE = 200;

const BLOCKED_IMAGE_PATTERNS = [
  ".svg",
  "flag_of",
  "coat_of_arms",
  "locator",
  "location_map",
  "map_of",
  "emblem",
  "blason",
];

interface WikiSummaryResponse {
  thumbnail?: { source?: string; width?: number; height?: number };
  originalimage?: { source?: string; width?: number; height?: number };
}

export function isSuitableLandscapePhoto(
  url: string | undefined,
  width?: number,
  height?: number,
): boolean {
  if (!url || !url.startsWith("https://")) return false;
  const lower = url.toLowerCase();
  if (BLOCKED_IMAGE_PATTERNS.some((pat) => lower.includes(pat))) {
    return false;
  }
  if (width && height && height > width * 1.15) {
    return false;
  }
  return true;
}

async function fetchWikipediaSummaryPhoto(
  title: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetchImpl(
      `${WIKI_SUMMARY_BASE}/${encodeURIComponent(title.replace(/\s+/g, "_"))}`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "AtlasAirMorocco/1.0 (https://github.com/tajemouti)",
          Accept: "application/json",
        },
        next: { revalidate: 86400 },
      },
    );
    if (!res.ok) return null;

    const data = (await res.json()) as WikiSummaryResponse;
    const orig = data.originalimage;
    if (isSuitableLandscapePhoto(orig?.source, orig?.width, orig?.height)) {
      return orig!.source!;
    }
    const thumb = data.thumbnail;
    if (isSuitableLandscapePhoto(thumb?.source, thumb?.width, thumb?.height)) {
      return thumb!.source!;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function resolveDynamicCityPhoto(
  cityName: string,
  region: Region = "Imperial",
  fetchImpl: typeof fetch = fetch,
): Promise<{ imageUrl: string; source: "bundled" | "wikimedia" | "fallback" }> {
  const slug = slugifyCityName(cityName);
  const featured = findFeaturedCityBySlug(slug);
  if (featured) {
    return { imageUrl: featured.imagePath, source: "bundled" };
  }

  const cacheKey = slug || cityName.trim().toLowerCase();
  const cached = photoCache.get(cacheKey);
  if (cached) {
    return {
      imageUrl: cached,
      source: cached.startsWith("https://") ? "wikimedia" : "fallback",
    };
  }

  const cleanName = cityName.trim();
  if (cleanName.length >= 2) {
    const candidates = [`${cleanName}, Morocco`, cleanName];
    for (const candidate of candidates) {
      const found = await fetchWikipediaSummaryPhoto(candidate, fetchImpl);
      if (found) {
        storePhoto(cacheKey, found);
        return { imageUrl: found, source: "wikimedia" };
      }
    }
  }

  const fallback = getRegionFallbackImage(region) || "/images/scenes/atlas-day.jpg";
  storePhoto(cacheKey, fallback);
  return { imageUrl: fallback, source: "fallback" };
}

function storePhoto(key: string, url: string): void {
  if (photoCache.size >= MAX_CACHE_SIZE) {
    const oldest = photoCache.keys().next().value;
    if (oldest) photoCache.delete(oldest);
  }
  photoCache.set(key, url);
}
