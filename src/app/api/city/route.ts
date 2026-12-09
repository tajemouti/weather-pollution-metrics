import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findFeaturedCityBySlug,
  resolveProvinceMeta,
  slugifyCityName,
} from "@/lib/cities";
import { fetchCityDetail } from "@/lib/open-meteo";
import type { CanadianCity } from "@/types/weather";

const CoordsQuerySchema = z.object({
  lat: z.coerce.number().min(41).max(84),
  lon: z.coerce.number().min(-142).max(-52),
  name: z.string().min(1).max(120).default("Canadian Location"),
  province: z.string().max(120).optional(),
  timezone: z.string().max(80).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.trim();

  let targetCity: CanadianCity | undefined;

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
      province: searchParams.get("province") ?? undefined,
      timezone: searchParams.get("timezone") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid city query. Supply a valid featured slug or Canadian lat/lon.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const province = parsed.data.province ?? "Canada";
    const meta = resolveProvinceMeta(province);
    targetCity = {
      slug: slug || slugifyCityName(parsed.data.name),
      name: parsed.data.name,
      nameFr: parsed.data.name,
      province,
      provinceFr: meta.provinceFr,
      provinceCode: meta.code,
      region: meta.region,
      lat: parsed.data.lat,
      lon: parsed.data.lon,
      timezone: parsed.data.timezone ?? "auto",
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
