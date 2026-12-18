import { NextRequest, NextResponse } from "next/server";

const ALLOWED_LANGS = new Set(["ar", "fr", "en"]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = (searchParams.get("lang") ?? "en").trim().toLowerCase();
  const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : "en";
  const text = (searchParams.get("text") ?? "").trim().slice(0, 200);

  if (text.length < 2) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const ttsUrl = new URL("https://translate.google.com/translate_tts");
    ttsUrl.searchParams.set("ie", "UTF-8");
    ttsUrl.searchParams.set("client", "tw-ob");
    ttsUrl.searchParams.set("tl", lang);
    ttsUrl.searchParams.set("q", text);

    const upstream = await fetch(ttsUrl.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "TTS upstream unavailable" },
        { status: 502 },
      );
    }

    const audioBuffer = await upstream.arrayBuffer();
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "TTS request timed out" },
      { status: 504 },
    );
  } finally {
    clearTimeout(timer);
  }
}
