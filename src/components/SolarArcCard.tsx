"use client";

import React from "react";
import { Sunrise, Sunset, Sparkles } from "lucide-react";
import { computeSolarArc } from "@/lib/morocco-insights";
import { usePreferences } from "@/components/PreferencesProvider";

interface SolarArcCardProps {
  sunrise?: string;
  sunset?: string;
}

export function SolarArcCard({ sunrise, sunset }: SolarArcCardProps) {
  const { locale, t } = usePreferences();

  if (!sunrise || !sunset) return null;

  const solar = computeSolarArc(sunrise, sunset);

  // Semicircle geometry: center (140, 108), radius 96, angle from PI (left) to 0 (right)
  const cx = 140;
  const cy = 108;
  const r = 92;
  const angle = Math.PI * (1 - solar.progress);
  const sunX = cx + r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);

  const daylightLabel =
    locale === "ar"
      ? `${solar.daylightHours} س ${String(solar.daylightMinutes).padStart(2, "0")} د`
      : `${solar.daylightHours}h ${String(solar.daylightMinutes).padStart(2, "0")}m`;

  return (
    <section className="glass-card p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
          {t.solarArcTitle}
        </h2>
        <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
          {t.daylightDuration}: {daylightLabel}
        </span>
      </div>

      {/* Semicircular SVG Solar Arc */}
      <div className="flex flex-col items-center">
        <svg
          viewBox="0 0 280 126"
          className="h-32 w-full max-w-[320px] overflow-visible"
          role="img"
          aria-label={`${t.sunrise} ${solar.sunriseLabel}, ${t.sunset} ${solar.sunsetLabel}`}
        >
          <defs>
            <linearGradient id="solarArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>

          {/* Horizon baseline */}
          <line
            x1="24"
            y1={cy}
            x2="256"
            y2={cy}
            stroke="currentColor"
            className="text-slate-300 dark:text-slate-700"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />

          {/* Full solar path track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Active daylight arc */}
          {!solar.isNight && (
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${sunX.toFixed(1)} ${sunY.toFixed(1)}`}
              fill="none"
              stroke="url(#solarArcGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}

          {/* Sun indicator dot */}
          <circle
            cx={solar.isNight ? cx : sunX}
            cy={solar.isNight ? cy + 10 : sunY}
            r={solar.isNight ? 6 : 8}
            className={
              solar.isNight
                ? "fill-slate-400/70 dark:fill-slate-500"
                : "fill-amber-400"
            }
          />
          {!solar.isNight && (
            <circle
              cx={sunX}
              cy={sunY}
              r="14"
              className="fill-amber-400/25"
            />
          )}
        </svg>

        {solar.isNight && (
          <span className="-mt-1 mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.belowHorizon}
          </span>
        )}
      </div>

      {/* Sunrise / Sunset Row */}
      <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sunrise className="h-4 w-4 text-amber-500" />
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.sunrise}
            </div>
            <div dir="ltr" className="font-mono font-bold text-[#0F1E2E] dark:text-white">
              {solar.sunriseLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-end">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.sunset}
            </div>
            <div dir="ltr" className="font-mono font-bold text-[#0F1E2E] dark:text-white">
              {solar.sunsetLabel}
            </div>
          </div>
          <Sunset className="h-4 w-4 text-orange-500" />
        </div>
      </div>

      {/* Golden Hour Pills */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t.morningGoldenHour}
          </span>
          <span dir="ltr" className="font-mono font-bold text-amber-900 dark:text-amber-200">
            {solar.morningGoldenStart} – {solar.morningGoldenEnd}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-orange-500/25 bg-orange-500/10 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-orange-800 dark:text-orange-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t.eveningGoldenHour}
          </span>
          <span dir="ltr" className="font-mono font-bold text-orange-900 dark:text-orange-200">
            {solar.eveningGoldenStart} – {solar.eveningGoldenEnd}
          </span>
        </div>
      </div>
    </section>
  );
}
