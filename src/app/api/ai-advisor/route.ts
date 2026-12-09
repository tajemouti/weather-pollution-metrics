import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getEnvironmentalAdvisory } from "@/lib/ai-advisor";

const AdvisorRequestSchema = z.object({
  cityName: z.string().min(1).max(120),
  province: z.string().min(1).max(120),
  locale: z.enum(["en", "fr"]).default("en"),
  current: z.object({
    temperatureC: z.number(),
    feelsLikeC: z.number(),
    humidity: z.number(),
    windSpeedKmh: z.number(),
    windDirectionDeg: z.number(),
    weatherCode: z.number(),
    isDay: z.boolean(),
    uvIndex: z.number(),
    precipitationMm: z.number(),
    cloudCover: z.number(),
  }),
  airQuality: z.object({
    usAqi: z.number(),
    europeanAqi: z.number(),
    pollutants: z.object({
      pm2_5: z.number(),
      pm10: z.number(),
      ozone: z.number(),
      nitrogenDioxide: z.number(),
      sulphurDioxide: z.number(),
      carbonMonoxide: z.number(),
    }),
  }),
  next24hPeakAqi: z.number().optional(),
  next24hMinTempC: z.number().optional(),
  next24hMaxTempC: z.number().optional(),
  next24hMaxPrecipProb: z.number().optional(),
});

// Lightweight in-memory sliding window rate guard per client IP
const ipHits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return false;
}

export async function POST(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = forwardedFor?.split(",")[0]?.trim() || "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please retry shortly." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body." },
      { status: 400 },
    );
  }

  const parsed = AdvisorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid advisory payload.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const advisory = await getEnvironmentalAdvisory(parsed.data);
  return NextResponse.json(advisory, {
    headers: {
      "Cache-Control": "private, max-age=600",
    },
  });
}
