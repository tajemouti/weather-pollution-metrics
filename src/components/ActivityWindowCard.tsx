"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Footprints,
  Coffee,
  Wind,
  Umbrella,
  MoonStar,
} from "lucide-react";
import type { HourlyForecastPoint } from "@/types/weather";
import {
  computeActivityWindows,
  type SuitabilityLevel,
} from "@/lib/creative-insights";
import { formatTemperature } from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface ActivityWindowCardProps {
  hourly: HourlyForecastPoint[];
  isCoastal: boolean;
}

export function ActivityWindowCard({
  hourly,
  isCoastal,
}: ActivityWindowCardProps) {
  const { locale, units, t } = usePreferences();
  const [activeHourIdx, setActiveHourIdx] = useState<number | null>(null);

  const { activities, hourlyScores } = useMemo(
    () => computeActivityWindows(hourly, isCoastal),
    [hourly, isCoastal],
  );

  if (activities.length === 0) return null;

  const badgeStyle = (level: SuitabilityLevel) => {
    if (level === "ideal") {
      return "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    }
    if (level === "good") {
      return "border-sky-500/35 bg-sky-500/15 text-sky-700 dark:text-sky-300";
    }
    return "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300";
  };

  const badgeLabel = (level: SuitabilityLevel) => {
    if (level === "ideal") return t.suitabilityIdeal;
    if (level === "good") return t.suitabilityGood;
    return t.suitabilityCaution;
  };

  const barColor = (level: SuitabilityLevel) => {
    if (level === "ideal") return "bg-emerald-500";
    if (level === "good") return "bg-sky-500";
    return "bg-amber-500";
  };

  const activeSlot =
    activeHourIdx !== null ? hourlyScores[activeHourIdx] : null;

  return (
    <section className="glass-card p-6">
      <div className="mb-4 text-start">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-[#2DD4BF]">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
              {t.activityPlannerTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.activityPlannerSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* 4 Activity Window Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {activities.map((act) => {
          const title =
            act.key === "run"
              ? t.activityRun
              : act.key === "walk"
                ? t.activityWalk
                : act.key === "ventilation"
                  ? t.activityVentilation
                  : act.isStargazing
                    ? t.activityStargazing
                    : t.activityBeach;

          const icon =
            act.key === "run" ? (
              <Footprints className="h-4 w-4 text-emerald-600 dark:text-[#2DD4BF]" />
            ) : act.key === "walk" ? (
              <Coffee className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            ) : act.key === "ventilation" ? (
              <Wind className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />
            ) : act.isStargazing ? (
              <MoonStar className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            ) : (
              <Umbrella className="h-4 w-4 text-orange-500 dark:text-orange-400" />
            );

          return (
            <div
              key={act.key}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/75 bg-slate-50/75 p-4 text-start dark:border-slate-800 dark:bg-slate-950/45"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F1E2E] dark:text-white">
                    {icon}
                    <span>{title}</span>
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                      badgeStyle(act.level),
                    )}
                  >
                    {badgeLabel(act.level)}
                  </span>
                </div>

                <div
                  dir="ltr"
                  className="mt-2.5 inline-block rounded-lg bg-white/90 px-2.5 py-1 font-mono text-sm font-extrabold text-[#0369A1] shadow-sm dark:bg-slate-900 dark:text-[#2DD4BF]"
                >
                  {act.windowLabel}
                </div>
              </div>

              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                {act.note[locale]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive 24-Hour Mini Comfort Suitability Bar */}
      <div className="mt-5 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {t.hourlyComfortBarLabel}
          </span>
          {activeSlot && (
            <span dir="ltr" className="font-mono font-bold text-[#0369A1] dark:text-[#2DD4BF]">
              {activeSlot.hour} · {formatTemperature(activeSlot.tempC, units)} ·{" "}
              {activeSlot.score}/100
            </span>
          )}
        </div>

        <div className="flex h-12 items-end gap-1" dir="ltr">
          {hourlyScores.map((slot, idx) => (
            <button
              key={slot.hour + idx}
              type="button"
              onMouseEnter={() => setActiveHourIdx(idx)}
              onFocus={() => setActiveHourIdx(idx)}
              onClick={() => setActiveHourIdx(idx)}
              title={`${slot.hour}: ${slot.score}/100`}
              aria-label={`${slot.hour}: ${slot.score}/100`}
              className="group flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
            >
              <span
                className={cn(
                  "w-full rounded-t-sm transition-all duration-200",
                  barColor(slot.level),
                  activeHourIdx === idx ? "opacity-100 ring-1 ring-white" : "opacity-75 group-hover:opacity-100",
                )}
                style={{ height: `${Math.max(18, slot.score)}%` }}
              />
            </button>
          ))}
        </div>

        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400" dir="ltr">
          <span>{hourlyScores[0]?.hour}</span>
          <span>{hourlyScores[Math.floor(hourlyScores.length / 2)]?.hour}</span>
          <span>{hourlyScores[hourlyScores.length - 1]?.hour}</span>
        </div>
      </div>
    </section>
  );
}
