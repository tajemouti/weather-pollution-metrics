"use client";

import React from "react";
import Link from "next/link";
import { Flame, Snowflake, Sparkles, Wind } from "lucide-react";
import type { CitySummary } from "@/types/weather";
import { computeMoroccoExtremes } from "@/lib/creative-insights";
import { getCityDisplayName } from "@/lib/cities";
import { formatTemperature, formatWindSpeed } from "@/lib/aqi";
import { isPlainLeftClick } from "@/lib/navigation-state";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";

interface MoroccoExtremesBarProps {
  cities: CitySummary[];
}

export function MoroccoExtremesBar({ cities }: MoroccoExtremesBarProps) {
  const { locale, units, t } = usePreferences();
  const { isNavigating, startNavigation } = useNavigationProgress();

  const extremes = computeMoroccoExtremes(cities);
  if (!extremes) return null;

  const cards = [
    {
      key: "warmest",
      label: t.extremesWarmest,
      city: extremes.warmest.city,
      value: formatTemperature(extremes.warmest.current.temperatureC, units),
      icon: <Flame className="h-4 w-4 text-orange-500" />,
      pillBg: "bg-orange-500/12 text-orange-700 dark:text-orange-300",
    },
    {
      key: "coolest",
      label: t.extremesCoolest,
      city: extremes.coolest.city,
      value: formatTemperature(extremes.coolest.current.temperatureC, units),
      icon: <Snowflake className="h-4 w-4 text-sky-500" />,
      pillBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
    },
    {
      key: "cleanest",
      label: t.extremesCleanest,
      city: extremes.cleanest.city,
      value: `AQI ${extremes.cleanest.airQuality.usAqi}`,
      icon: <Sparkles className="h-4 w-4 text-emerald-500" />,
      pillBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    },
    {
      key: "windiest",
      label: t.extremesWindiest,
      city: extremes.windiest.city,
      value: formatWindSpeed(extremes.windiest.current.windSpeedKmh, units),
      icon: <Wind className="h-4 w-4 text-teal-500" />,
      pillBg: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
    },
  ];

  return (
    <section
      aria-label="Morocco Live Extremes"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {cards.map((card) => (
        <Link
          key={card.key}
          href={`/city/${card.city.slug}`}
          onClick={(e) => {
            if (!isPlainLeftClick(e)) return;
            if (isNavigating) {
              e.preventDefault();
              return;
            }
            startNavigation(card.city.slug);
          }}
          className="glass-card-interactive flex items-center justify-between gap-2 p-3.5 text-start"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {card.icon}
              <span className="truncate">{card.label}</span>
            </div>
            <div className="mt-1 truncate font-display text-sm font-bold text-[#0F1E2E] dark:text-white">
              {getCityDisplayName(card.city, locale)}
            </div>
          </div>
          <span
            dir="ltr"
            className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-bold tabular-nums ${card.pillBg}`}
          >
            {card.value}
          </span>
        </Link>
      ))}
    </section>
  );
}
