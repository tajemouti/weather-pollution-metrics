import { notFound } from "next/navigation";
import {
  findFeaturedCityBySlug,
  getRegionFallbackImage,
  resolveMoroccanRegionMeta,
} from "@/lib/cities";
import { fetchCityDetail } from "@/lib/open-meteo";
import { CityDetailClient } from "@/components/CityDetailClient";
import { CityErrorView } from "@/components/CityErrorView";
import type { MoroccanCity } from "@/types/weather";

export const revalidate = 600;

interface CityPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    lat?: string;
    lon?: string;
    name?: string;
    region?: string;
    tz?: string;
  }>;
}

export default async function CityPage({ params, searchParams }: CityPageProps) {
  const { slug } = await params;
  const query = await searchParams;

  let city: MoroccanCity | undefined = findFeaturedCityBySlug(slug);

  if (!city) {
    const lat = Number(query.lat);
    const lon = Number(query.lon);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < 20.5 ||
      lat > 36.2 ||
      lon < -17.5 ||
      lon > -0.9
    ) {
      notFound();
    }

    const name = query.name?.trim() || slug;
    const regionName = query.region?.trim() || "Morocco";
    const meta = resolveMoroccanRegionMeta(regionName);

    city = {
      slug,
      name,
      nameFr: name,
      regionName,
      regionNameFr: meta.regionNameFr,
      regionCode: meta.code,
      region: meta.region,
      lat,
      lon,
      timezone: query.tz?.trim() || "Africa/Casablanca",
      imagePath: getRegionFallbackImage(meta.region),
    };
  }

  try {
    const detail = await fetchCityDetail(city);
    return <CityDetailClient detail={detail} />;
  } catch {
    return <CityErrorView cityName={city.name} />;
  }
}
