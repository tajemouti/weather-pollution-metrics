"use client";

import React from "react";
import Link from "next/link";
import { Radio } from "lucide-react";
import type { CitySummary } from "@/types/weather";
import { getCityDisplayName } from "@/lib/cities";
import { classifyUsAqi, formatTemperature } from "@/lib/aqi";
import { isPlainLeftClick } from "@/lib/navigation-state";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { WeatherIcon } from "@/components/WeatherIcon";
import { cn } from "@/lib/utils";

interface WeatherBulletinTickerProps {
  cities: CitySummary[];
}

export function WeatherBulletinTicker({ cities }: WeatherBulletinTickerProps) {
  const { locale, units, t } = usePreferences();
  const { isNavigating, startNavigation } = useNavigationProgress();

  if (cities.length === 0) return null;

  // Duplicate list for seamless infinite marquee loop
  const looped = [...cities, ...cities];

  return (
    <div
      aria-label={t.tickerLiveLabel}
      className="ticker-viewport relative flex items-center overflow-hidden rounded-2xl border border-sky-200/80 bg-white/85 shadow-sm backdrop-blur-md dark:border-teal-300/20 dark:bg-slate-900/75"
    >
      {/* Fixed LIVE Broadcast Badge */}
      <div className="z-10 flex shrink-0 items-center gap-1.5 border-e border-sky-200/80 bg-[#0369A1] px-3 py-2 text-xs font-extrabold text-white dark:border-teal-300/20 dark:bg-[#0f2942] dark:text-[#2DD4BF]">
        <Radio className="h-3.5 w-3.5 animate-pulse text-rose-300 dark:text-[#2DD4BF]" />
        <span className="whitespace-nowrap">{t.tickerLiveLabel}</span>
      </div>

      {/* Scrolling Marquee Track */}
      <div className="flex-1 overflow-hidden motion-reduce:overflow-x-auto">
        <div className="ticker-track items-center gap-2 py-1.5">
          {looped.map((item, idx) => {
            const aqiCat = classifyUsAqi(item.airQuality.usAqi);
            const name = getCityDisplayName(item.city, locale);
            return (
              <Link
                key={`${item.city.slug}-${idx}`}
                href={`/city/${item.city.slug}`}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  if (isNavigating) {
                    e.preventDefault();
                    return;
                  }
                  startNavigation(item.city.slug);
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-1 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-100/80 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <WeatherIcon
                  code={item.current.weatherCode}
                  className="h-4 w-4 shrink-0"
                />
                <span>{name}</span>
                <span dir="ltr" className="font-mono font-bold text-[#0369A1] dark:text-[#38BDF8]">
                  {formatTemperature(item.current.temperatureC, units)}
                </span>
                <span
                  className={cn("h-2 w-2 rounded-full", aqiCat.dotClass)}
                  title={`${t.usAqi} ${item.airQuality.usAqi}`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
