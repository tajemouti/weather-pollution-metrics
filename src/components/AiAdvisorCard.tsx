"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Sparkles,
  ShieldCheck,
  HeartPulse,
  Compass,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import type { AiAdvisory, CityDetailData } from "@/types/weather";
import { getCityDisplayName, getRegionDisplayName } from "@/lib/cities";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface AiAdvisorCardProps {
  detail: CityDetailData;
}

export function AiAdvisorCard({ detail }: AiAdvisorCardProps) {
  const { locale, t } = usePreferences();
  const [advisory, setAdvisory] = useState<AiAdvisory | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAdvisory = useCallback(async () => {
    setLoading(true);
    try {
      const next24hPeakAqi = detail.hourly.reduce(
        (max, h) => Math.max(max, h.usAqi),
        detail.airQuality.usAqi,
      );
      const next24hMinTempC = detail.hourly.reduce(
        (min, h) => Math.min(min, h.temperatureC),
        detail.current.temperatureC,
      );
      const next24hMaxTempC = detail.hourly.reduce(
        (max, h) => Math.max(max, h.temperatureC),
        detail.current.temperatureC,
      );
      const next24hMaxPrecipProb = detail.hourly.reduce(
        (max, h) => Math.max(max, h.precipitationProbability),
        0,
      );

      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityName: getCityDisplayName(detail.city, locale),
          regionName: getRegionDisplayName(detail.city, locale),
          locale,
          current: detail.current,
          airQuality: detail.airQuality,
          next24hPeakAqi,
          next24hMinTempC,
          next24hMaxTempC,
          next24hMaxPrecipProb,
        }),
      });

      if (!res.ok) throw new Error("Advisor request failed");
      const data = (await res.json()) as AiAdvisory;
      setAdvisory(data);
    } catch {
      setAdvisory(null);
    } finally {
      setLoading(false);
    }
  }, [detail, locale]);

  useEffect(() => {
    void fetchAdvisory();
  }, [fetchAdvisory]);

  const scoreColor =
    !advisory
      ? "text-slate-400"
      : advisory.outdoorScore >= 78
        ? "text-emerald-500"
        : advisory.outdoorScore >= 55
          ? "text-amber-500"
          : "text-rose-500";

  const scoreBarBg =
    !advisory
      ? "bg-slate-400"
      : advisory.outdoorScore >= 78
        ? "bg-emerald-500"
        : advisory.outdoorScore >= 55
          ? "bg-amber-500"
          : "bg-rose-500";

  return (
    <section className="glass-card relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10 blur-3xl dark:bg-sky-500/15" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.aiAdvisorTitle}
            </h2>
            {advisory && (
              <div className="mt-0.5 flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    advisory.source === "ai"
                      ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                  )}
                >
                  {advisory.source === "ai" ? (
                    <Sparkles className="h-2.5 w-2.5" />
                  ) : (
                    <ShieldCheck className="h-2.5 w-2.5" />
                  )}
                  {advisory.source === "ai" ? t.aiPowered : t.ruleBased}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchAdvisory()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
          <span>{t.refreshAdvisory}</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-3">
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          </div>
        </div>
      ) : advisory ? (
        <div className="mt-5 space-y-5">
          {/* Score & Summary Row */}
          <div className="flex flex-col gap-5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 text-start dark:border-slate-800/80 dark:bg-slate-950/40 md:flex-row md:items-center">
            <div className="flex shrink-0 items-center gap-4 md:border-e md:border-slate-200/80 md:pe-6 dark:md:border-slate-800">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.outdoorScore}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span
                    className={cn(
                      "font-mono text-3xl font-extrabold tabular-nums",
                      scoreColor,
                    )}
                  >
                    {advisory.outdoorScore}
                  </span>
                  <span className="font-mono text-xs text-slate-400">/100</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="inline-block rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-950">
                  {advisory.verdict}
                </span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={cn("h-full rounded-full transition-all", scoreBarBg)}
                    style={{ width: `${advisory.outdoorScore}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {advisory.summary}
            </p>
          </div>

          {/* 3 Advisory Pillars */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/50">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                <HeartPulse className="h-4 w-4" />
                <span>{t.healthAdvisory}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {advisory.healthAdvisory}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/50">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-600 dark:text-sky-400">
                <Compass className="h-4 w-4" />
                <span>{t.commuteAndGear}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {advisory.commuteAndGear}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/50">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-4 w-4" />
                <span>{t.airQualityOutlook}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {advisory.airQualityOutlook}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          {t.errorLoading}
        </p>
      )}
    </section>
  );
}
