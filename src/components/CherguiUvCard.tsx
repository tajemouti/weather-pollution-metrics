"use client";

import React from "react";
import { Sun, Wind } from "lucide-react";
import {
  evaluateCherguiDust,
  evaluateUvSafety,
} from "@/lib/morocco-insights";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface CherguiUvCardProps {
  pm10: number;
  dust?: number;
  currentUv: number;
  dailyMaxUv?: number;
}

export function CherguiUvCard({
  pm10,
  dust = 0,
  currentUv,
  dailyMaxUv,
}: CherguiUvCardProps) {
  const { locale, t } = usePreferences();

  const dustInfo = evaluateCherguiDust(pm10, dust);
  const uvInfo = evaluateUvSafety(currentUv, dailyMaxUv);

  return (
    <section className="glass-card p-6">
      <h2 className="mb-4 font-display text-base font-bold text-[#0F1E2E] dark:text-white">
        {t.cherguiUvTitle}
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Chergui / Saharan Dust Gauge */}
        <div className="rounded-2xl border border-slate-200/75 bg-slate-50/75 p-4 text-start dark:border-slate-800 dark:bg-slate-950/45">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Wind className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F1E2E] dark:text-white">
                  {t.cherguiDustLabel}
                </div>
                <div
                  dir="ltr"
                  className="font-mono text-[11px] text-slate-500 dark:text-slate-400"
                >
                  PM10 {pm10} µg/m³ · Dust {dust} µg/m³
                </div>
              </div>
            </div>

            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                dustInfo.badgeClass,
              )}
            >
              {dustInfo.label[locale]}
            </span>
          </div>

          <div className="my-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
            <div
              className={cn("h-full rounded-full transition-all duration-500", dustInfo.barClass)}
              style={{ width: `${dustInfo.percent}%` }}
            />
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {dustInfo.advice[locale]}
          </p>
        </div>

        {/* UV Sun-Safety Gauge */}
        <div className="rounded-2xl border border-slate-200/75 bg-slate-50/75 p-4 text-start dark:border-slate-800 dark:bg-slate-950/45">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/15 text-orange-600 dark:text-amber-300">
                <Sun className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F1E2E] dark:text-white">
                  {t.uvSafetyLabel}
                </div>
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  UV {currentUv}
                  {typeof dailyMaxUv === "number" ? ` · Max ${dailyMaxUv}` : ""} ·{" "}
                  {t.peakSunWindow}: {uvInfo.peakWindow[locale]}
                </div>
              </div>
            </div>

            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                uvInfo.badgeClass,
              )}
            >
              {uvInfo.label[locale]}
            </span>
          </div>

          <div className="my-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
            <div
              className={cn("h-full rounded-full transition-all duration-500", uvInfo.barClass)}
              style={{ width: `${uvInfo.percent}%` }}
            />
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {uvInfo.advice[locale]}
          </p>
        </div>
      </div>
    </section>
  );
}
