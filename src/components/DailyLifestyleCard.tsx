"use client";

import React, { useMemo } from "react";
import { Shirt, Moon, Wind, Car } from "lucide-react";
import type { CityDetailData } from "@/types/weather";
import {
  computeDailyLifestyle,
  type LifestyleRecommendation,
} from "@/lib/creative-insights";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface DailyLifestyleCardProps {
  detail: CityDetailData;
}

export function DailyLifestyleCard({ detail }: DailyLifestyleCardProps) {
  const { locale, t } = usePreferences();

  const guide = useMemo(() => computeDailyLifestyle(detail), [detail]);

  const statusPill = (status: LifestyleRecommendation["status"]) => {
    if (status === "great") {
      return "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    }
    if (status === "moderate") {
      return "border-sky-500/35 bg-sky-500/15 text-sky-700 dark:text-sky-300";
    }
    return "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300";
  };

  const tiles = [
    {
      key: "outfit",
      title: t.lifestyleOutfit,
      icon: <Shirt className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />,
      data: guide.outfit,
    },
    {
      key: "sleep",
      title: t.lifestyleSleep,
      icon: <Moon className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />,
      data: guide.sleep,
    },
    {
      key: "laundry",
      title: t.lifestyleLaundry,
      icon: <Wind className="h-4 w-4 text-teal-600 dark:text-[#2DD4BF]" />,
      data: guide.laundry,
    },
    {
      key: "carWash",
      title: t.lifestyleCarWash,
      icon: <Car className="h-4 w-4 text-orange-500 dark:text-amber-400" />,
      data: guide.carWash,
    },
  ];

  return (
    <section className="glass-card p-6">
      <h2 className="mb-4 text-start font-display text-base font-bold text-[#0F1E2E] dark:text-white">
        {t.lifestyleTitle}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div
            key={tile.key}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/75 bg-slate-50/75 p-4 text-start dark:border-slate-800 dark:bg-slate-950/45"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F1E2E] dark:text-white">
                {tile.icon}
                <span>{tile.title}</span>
              </div>
              <span
                className={cn(
                  "mt-2.5 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                  statusPill(tile.data.status),
                )}
              >
                {tile.data.badge[locale]}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {tile.data.detail[locale]}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
