import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findFeaturedCityBySlug,
  getRegionFallbackImage,
  resolveMoroccanRegionMeta,
  slugifyCityName,
} from "@/lib/cities";
import { fetchCityDetail } from "@/lib/open-meteo";
import type { MoroccanCity } from "@/types/weather";

const CoordsQuerySchema = z.object({
  lat: z.coerce.number().min(20.5).max(36.2),
  lon: z.coerce.number().min(-17.5).max(-0.9),
  name: z.string().min(1).max(120).default("Moroccan Location"),
  region: z.string().max(120).optional(),
  timezone: z.string().max(80).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim();

  let targetCity: MoroccanCity | undefined;

  if (slug) {
    targetCity = findFeaturedCityBySlug(slug);
    if (!targetCity) {
      const latParam = searchParams.get("lat");
      const lonParam = searchParams.get("lon");
      if (!latParam || !lonParam) {
        return NextResponse.json(
          { error: `Unknown city slug "${slug}". Provide lat & lon coordinates.` },
          { status: 404 },
        );
      }
    }
  }

  if (!targetCity) {
    const parsed = CoordsQuerySchema.safeParse({
      lat: searchParams.get("lat"),
      lon: searchParams.get("lon"),
      name: searchParams.get("name") ?? undefined,
      region: searchParams.get("region") ?? undefined,
      timezone: searchParams.get("timezone") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid city query. Supply a valid featured slug or Moroccan lat/lon.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const regionName = parsed.data.region ?? "Morocco";
    const meta = resolveMoroccanRegionMeta(regionName);
    targetCity = {
      slug: slug || slugifyCityName(parsed.data.name),
      name: parsed.data.name,
      nameFr: parsed.data.name,
      nameAr: parsed.data.name,
      regionName,
      regionNameFr: meta.regionNameFr,
      regionNameAr: meta.regionNameAr,
      regionCode: meta.code,
      region: meta.region,
      lat: parsed.data.lat,
      lon: parsed.data.lon,
      timezone: parsed.data.timezone ?? "Africa/Casablanca",
      imagePath: getRegionFallbackImage(meta.region),
    };
  }

  try {
    const detail = await fetchCityDetail(targetCity);
    return NextResponse.json(detail, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch city telemetry";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
