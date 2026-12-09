import { NextResponse } from "next/server";
import { fetchAllFeaturedCities } from "@/lib/open-meteo";

export async function GET() {
  try {
    const cities = await fetchAllFeaturedCities();
    return NextResponse.json(
      {
        cities,
        count: cities.length,
        fetchedAt: cities[0]?.fetchedAt ?? new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch Canadian cities";
    return NextResponse.json(
      { error: message },
      { status: 502 },
    );
  }
}
