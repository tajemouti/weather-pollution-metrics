import { notFound } from "next/navigation";
import {
  findFeaturedCityBySlug,
  resolveProvinceMeta,
} from "@/lib/cities";
import { fetchCityDetail } from "@/lib/open-meteo";
import { CityDetailClient } from "@/components/CityDetailClient";
import { CityErrorView } from "@/components/CityErrorView";
import type { CanadianCity } from "@/types/weather";

export const revalidate = 600;

interface CityPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    lat?: string;
    lon?: string;
    name?: string;
    province?: string;
    tz?: string;
  }>;
}

export default async function CityPage({ params, searchParams }: CityPageProps) {
  const { slug } = await params;
  const query = await searchParams;

  let city: CanadianCity | undefined = findFeaturedCityBySlug(slug);

  if (!city) {
    const lat = Number(query.lat);
    const lon = Number(query.lon);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < 41 ||
      lat > 84 ||
      lon < -142 ||
      lon > -52
    ) {
      notFound();
    }

    const name = query.name?.trim() || slug;
    const province = query.province?.trim() || "Canada";
    const meta = resolveProvinceMeta(province);

    city = {
      slug,
      name,
      nameFr: name,
      province,
      provinceFr: meta.provinceFr,
      provinceCode: meta.code,
      region: meta.region,
      lat,
      lon,
      timezone: query.tz?.trim() || "auto",
    };
  }

  try {
    const detail = await fetchCityDetail(city);
    return <CityDetailClient detail={detail} />;
  } catch {
    return <CityErrorView cityName={city.name} />;
  }
}
