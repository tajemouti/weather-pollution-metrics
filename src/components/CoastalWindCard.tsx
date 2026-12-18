"use client";

import React from "react";
import { Waves, Droplets, Wind, Navigation2 } from "lucide-react";
import {
  evaluateCoastalWatersports,
  formatCompassDirection,
} from "@/lib/morocco-insights";
import { formatWindSpeed } from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface CoastalWindCardProps {
  slug: string;
  windSpeedKmh: number;
  windGustsKmh?: number;
  windDirectionDeg: number;
  humidity: number;
}

export function CoastalWindCard({
  slug,
  windSpeedKmh,
  windGustsKmh,
  windDirectionDeg,
  humidity,
}: CoastalWindCardProps) {
  const { locale, units, t } = usePreferences();

  const gusts = windGustsKmh ?? Math.round(windSpeedKmh * 1.3);
  const rating = evaluateCoastalWatersports(windSpeedKmh, gusts, slug);
  const compassLabel = formatCompassDirection(windDirectionDeg, locale);

  return (
    <section className="glass-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-[#0284C7] dark:text-[#2DD4BF]">
            <Waves className="h-4 w-4" />
          </div>
          <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
            {t.coastalWindTitle}
          </h2>
        </div>

        <span
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-bold",
            rating.badgeClass,
          )}
        >
          {rating.label[locale]}
        </span>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        {/* Animated Compass Rose */}
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-sky-200/90 bg-sky-50/70 dark:border-teal-400/25 dark:bg-slate-950/60">
          <span className="absolute top-1.5 font-mono text-[9px] font-bold text-slate-400">
            N
          </span>
          <span className="absolute bottom-1.5 font-mono text-[9px] font-bold text-slate-400">
            S
          </span>
          <span className="absolute right-2 font-mono text-[9px] font-bold text-slate-400">
            E
          </span>
          <span className="absolute left-2 font-mono text-[9px] font-bold text-slate-400">
            W
          </span>
          <div
            className="flex h-12 w-12 items-center justify-center transition-transform duration-700 motion-reduce:transition-none"
            style={{ transform: `rotate(${windDirectionDeg}deg)` }}
          >
            <Navigation2 className="h-7 w-7 fill-[#0284C7] text-[#0284C7] dark:fill-[#2DD4BF] dark:text-[#2DD4BF]" />
          </div>
        </div>

        {/* Metrics + Advice */}
        <div className="flex-1 space-y-3 text-start">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Wind className="h-3 w-3 text-[#0284C7] dark:text-[#38BDF8]" />
                <span>{t.wind}</span>
              </div>
              <div
                dir="ltr"
                className="mt-0.5 inline-block font-mono text-sm font-bold text-[#0F1E2E] dark:text-white"
              >
                {formatWindSpeed(windSpeedKmh, units)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {t.windGusts}
              </div>
              <div
                dir="ltr"
                className="mt-0.5 inline-block font-mono text-sm font-bold text-[#0F1E2E] dark:text-white"
              >
                {formatWindSpeed(gusts, units)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Droplets className="h-3 w-3 text-cyan-600 dark:text-[#2DD4BF]" />
                <span>{t.humidity}</span>
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-[#0F1E2E] dark:text-white">
                {humidity}% · {compassLabel}
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {rating.advice[locale]}
          </p>
        </div>
      </div>
    </section>
  );
}
