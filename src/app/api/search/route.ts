import { NextRequest, NextResponse } from "next/server";
import { searchMoroccanCities } from "@/lib/open-meteo";
import type { Locale } from "@/types/weather";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const langParam = searchParams.get("lang")?.trim().toLowerCase();
  const lang: Locale =
    langParam === "ar" || langParam === "fr" ? langParam : "en";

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
    const results = await searchMoroccanCities(q, lang);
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
      error instanceof Error ? error.message : "Failed to search Moroccan locations";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
