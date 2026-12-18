import { NextRequest, NextResponse } from "next/server";
import { resolveDynamicCityPhoto } from "@/lib/city-photo";
import { resolveMoroccanRegionMeta } from "@/lib/cities";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim() ?? "";
  const regionParam = searchParams.get("region")?.trim();

  if (name.length < 2) {
    return NextResponse.json(
      { error: "City name is required." },
      { status: 400 },
    );
  }

  const meta = resolveMoroccanRegionMeta(regionParam);
  const result = await resolveDynamicCityPhoto(name, meta.region);

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=172800",
    },
  });
}
