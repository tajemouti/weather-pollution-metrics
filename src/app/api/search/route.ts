import { NextRequest, NextResponse } from "next/server";
import { searchCanadianCities } from "@/lib/open-meteo";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  if (q.length > 80) {
    return NextResponse.json(
      { error: "Search query is too long." },
      { status: 400 },
    );
  }

  try {
    const results = await searchCanadianCities(q);
    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
        },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to search Canadian locations";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
