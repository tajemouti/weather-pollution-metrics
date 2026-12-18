"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Share2, Download, X, Check } from "lucide-react";
import type { CityDetailData } from "@/types/weather";
import {
  getCityDisplayName,
  getRegionDisplayName,
} from "@/lib/cities";
import {
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { computeSolarArc } from "@/lib/morocco-insights";
import { usePreferences } from "@/components/PreferencesProvider";

interface ShareWeatherCardButtonProps {
  detail: CityDetailData;
  backdropImage: string;
}

export function ShareWeatherCardButton({
  detail,
  backdropImage,
}: ShareWeatherCardButtonProps) {
  const { locale, units, t } = usePreferences();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cityName = getCityDisplayName(detail.city, locale);
  const regionName = getRegionDisplayName(detail.city, locale);
  const condition = getWeatherCondition(detail.current.weatherCode, locale);
  const aqiCat = classifyUsAqi(detail.airQuality.usAqi);
  const tempText = formatTemperature(detail.current.temperatureC, units);
  const windText = formatWindSpeed(detail.current.windSpeedKmh, units);

  const drawPostcard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;

    // 1. Rich Moroccan Atlas/Sahara fallback gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#0c4a6e");
    bgGrad.addColorStop(0.55, "#071220");
    bgGrad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Attempt to draw city photo (graceful fallback if cross-origin tainted)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("img load fail"));
        el.src = backdropImage;
      });
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } catch {
      // Gradient already rendered cleanly
    }

    // 3. Editorial dark contrast scrim
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, "rgba(7, 18, 32, 0.55)");
    scrim.addColorStop(0.45, "rgba(7, 18, 32, 0.40)");
    scrim.addColorStop(1, "rgba(7, 18, 32, 0.88)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    const isRtl = locale === "ar";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.textAlign = isRtl ? "right" : "left";
    const xEdge = isRtl ? W - 84 : 84;
    const fontFamily = isRtl
      ? "Cairo, sans-serif"
      : "Outfit, Plus Jakarta Sans, system-ui, sans-serif";

    // Date & Live Casablanca Time
    const nowFormatted = new Intl.DateTimeFormat(
      locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB",
      {
        timeZone: "Africa/Casablanca",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      },
    ).format(new Date());

    ctx.fillStyle = "rgba(224, 242, 254, 0.92)";
    ctx.font = `600 32px ${fontFamily}`;
    ctx.fillText(nowFormatted, xEdge, 120);

    // City & Region
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 88px ${fontFamily}`;
    ctx.fillText(cityName, xEdge, 230);

    ctx.fillStyle = "rgba(186, 230, 253, 0.92)";
    ctx.font = `600 36px ${fontFamily}`;
    ctx.fillText(`${regionName} · ${t.countryName}`, xEdge, 290);

    // Giant Temperature & Condition
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 170px ui-monospace, SFMono-Regular, monospace`;
    ctx.fillText(tempText, xEdge, 580);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = `700 44px ${fontFamily}`;
    ctx.fillText(condition.label, xEdge, 650);

    // Frosted Glass Telemetry Card
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, 740, W - 144, 370, 32);
    ctx.fill();
    ctx.stroke();

    // AQI Badge inside Card
    ctx.fillStyle = aqiCat.accentHex;
    ctx.font = `800 46px ${fontFamily}`;
    ctx.fillText(
      `${t.usAqi}: ${detail.airQuality.usAqi} · ${aqiCat.label[locale]}`,
      isRtl ? W - 120 : 120,
      830,
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = `600 34px ${fontFamily}`;
    ctx.fillText(
      `${t.wind}: ${windText}   ·   ${t.humidity}: ${detail.current.humidity}%   ·   UV: ${detail.current.uvIndex}`,
      isRtl ? W - 120 : 120,
      925,
    );

    const today = detail.daily[0];
    if (today?.sunrise && today?.sunset) {
      const solar = computeSolarArc(today.sunrise, today.sunset);
      ctx.fillStyle = "#fcd34d";
      ctx.font = `600 32px ${fontFamily}`;
      ctx.fillText(
        `${t.sunrise}: ${solar.sunriseLabel}   ·   ${t.sunset}: ${solar.sunsetLabel}`,
        isRtl ? W - 120 : 120,
        1020,
      );
    }

    // Editorial Footer Branding
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = `700 32px ${fontFamily}`;
    ctx.fillText(t.appName, xEdge, H - 105);

    ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
    ctx.font = `500 24px ${fontFamily}`;
    ctx.fillText("Open-Meteo Live Telemetry · WHO 2021 Guidelines", xEdge, H - 62);
  }, [
    backdropImage,
    cityName,
    regionName,
    condition.label,
    aqiCat.accentHex,
    aqiCat.label,
    tempText,
    windText,
    detail,
    locale,
    t,
  ]);

  useEffect(() => {
    if (open) {
      void drawPostcard();
    }
  }, [open, drawPostcard]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `atlasair-${detail.city.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleShare = async () => {
    const shareText = `${cityName}: ${tempText} (${condition.label}) · ${t.usAqi} ${detail.airQuality.usAqi} — ${t.appName}`;
    const canvas = canvasRef.current;

    if (typeof navigator !== "undefined" && navigator.share && canvas) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
        if (blob) {
          const file = new File([blob], `atlasair-${detail.city.slug}.png`, {
            type: "image/png",
          });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({
              title: `${cityName} — ${t.appName}`,
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: `${cityName} — ${t.appName}`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or unsupported file share -> fallback copy
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Share2 className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
        <span>{t.shareCardBtn}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.shareCardTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="glass-card flex max-h-[92vh] w-full max-w-md flex-col gap-4 overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
                {t.shareCardTitle}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.cancel}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-lg dark:border-slate-700">
              <canvas
                ref={canvasRef}
                className="block h-auto w-full"
              />
            </div>

            {copied && (
              <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                <span>{t.copiedToast}</span>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7] dark:bg-[#2DD4BF] dark:text-[#071220]"
              >
                <Download className="h-4 w-4" />
                <span>{t.downloadPng}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Share2 className="h-4 w-4" />
                <span>{t.shareAction}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
