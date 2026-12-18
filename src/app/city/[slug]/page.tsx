import { notFound } from "next/navigation";
import {
  findFeaturedCityBySlug,
  resolveMoroccanRegionMeta,
} from "@/lib/cities";
import { resolveDynamicCityPhoto } from "@/lib/city-photo";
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
    const dynamicPhoto = await resolveDynamicCityPhoto(name, meta.region);

    city = {
      slug,
      name,
      nameFr: name,
      nameAr: name,
      regionName,
      regionNameFr: meta.regionNameFr,
      regionNameAr: meta.regionNameAr,
      regionCode: meta.code,
      region: meta.region,
      lat,
      lon,
      timezone: query.tz?.trim() || "Africa/Casablanca",
      imagePath: dynamicPhoto.imageUrl,
    };
  }

  try {
    const detail = await fetchCityDetail(city);
    return <CityDetailClient detail={detail} />;
  } catch {
    return <CityErrorView cityName={city.name} />;
  }
}
