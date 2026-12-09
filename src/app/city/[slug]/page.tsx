import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import {
  findFeaturedCityBySlug,
  resolveProvinceMeta,
} from "@/lib/cities";
import { fetchCityDetail } from "@/lib/open-meteo";
import { CityDetailClient } from "@/components/CityDetailClient";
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
    return (
      <div className="glass-card mx-auto max-w-lg space-y-4 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">
          Unable to load telemetry for {city.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Open-Meteo upstream data is temporarily unavailable. Please try again shortly.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>
    );
  }
}
