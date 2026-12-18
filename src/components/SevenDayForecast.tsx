"use client";

import React from "react";
import { Droplets, Wind } from "lucide-react";
import type { DailyForecastPoint } from "@/types/weather";
import {
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";

interface SevenDayForecastProps {
  daily: DailyForecastPoint[];
}

export function SevenDayForecast({ daily }: SevenDayForecastProps) {
  const { locale, units, t } = usePreferences();

  if (daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMinC));
  const weekMax = Math.max(...daily.map((d) => d.tempMaxC));
  const span = Math.max(1, weekMax - weekMin);

  const formatDayLabel = (isoDate: string, idx: number) => {
    if (idx === 0) {
      return locale === "ar" ? "اليوم" : locale === "fr" ? "Aujourd'hui" : "Today";
    }
    const date = new Date(`${isoDate}T12:00:00`);
    const dateLocale =
      locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB";
    return new Intl.DateTimeFormat(dateLocale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  return (
    <section className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {t.sevenDayOutlook}
        </h2>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {formatTemperature(weekMin, units)} — {formatTemperature(weekMax, units)}
        </span>
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
        {daily.map((day, idx) => {
          const leftPct = ((day.tempMinC - weekMin) / span) * 100;
          const widthPct = Math.max(
            8,
            ((day.tempMaxC - day.tempMinC) / span) * 100,
          );
          const condition = getWeatherCondition(day.weatherCode, locale);

          return (
            <div
              key={day.date}
              className="grid grid-cols-12 items-center gap-2 py-3 text-xs sm:gap-4"
            >
              <div className="col-span-4 font-semibold text-slate-800 dark:text-slate-200 sm:col-span-3">
                {formatDayLabel(day.date, idx)}
              </div>

              <div className="col-span-3 flex items-center gap-2 sm:col-span-3">
                <WeatherIcon code={day.weatherCode} className="h-5 w-5 shrink-0" />
                <span className="hidden truncate text-slate-500 dark:text-slate-400 sm:inline">
                  {condition.label}
                </span>
              </div>

              <div className="col-span-5 flex items-center gap-2 sm:col-span-4">
                <span className="w-9 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatTemperature(day.tempMinC, units)}
                </span>
                <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>
                <span className="w-9 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatTemperature(day.tempMaxC, units)}
                </span>
              </div>

              <div className="hidden items-center justify-end gap-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:col-span-2 sm:flex">
                <span className="inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400">
                  <Droplets className="h-3 w-3" />
                  {day.precipitationProbabilityMax}%
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Wind className="h-3 w-3" />
                  {formatWindSpeed(day.windSpeedMaxKmh, units)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
