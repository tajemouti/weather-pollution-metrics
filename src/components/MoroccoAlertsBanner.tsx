"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { CitySummary } from "@/types/weather";
import { detectMoroccoAlerts } from "@/lib/broadcast";
import { getCityDisplayName } from "@/lib/cities";
import { isPlainLeftClick } from "@/lib/navigation-state";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { cn } from "@/lib/utils";

interface MoroccoAlertsBannerProps {
  cities: CitySummary[];
}

export function MoroccoAlertsBanner({ cities }: MoroccoAlertsBannerProps) {
  const { locale, t } = usePreferences();
  const { isNavigating, startNavigation } = useNavigationProgress();

  const alerts = useMemo(() => detectMoroccoAlerts(cities), [cities]);

  if (cities.length === 0) return null;

  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-start text-xs font-semibold text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>{t.alertsCalmMessage}</span>
      </div>
    );
  }

  return (
    <section
      aria-label={t.alertsActiveHeader}
      className="glass-card border-s-4 border-s-amber-500 p-4 text-start dark:border-s-amber-400"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-amber-800 dark:text-amber-300">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>{t.alertsActiveHeader}</span>
      </div>

      <div className="space-y-2.5">
        {alerts.map((alert) => (
          <div
            key={alert.kind}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2"
          >
            <span
              className={cn(
                "text-xs font-bold",
                alert.severity === "warning"
                  ? "text-rose-700 dark:text-rose-300"
                  : "text-amber-900 dark:text-amber-200",
              )}
            >
              {alert.title[locale]}
            </span>

            <div className="flex flex-wrap gap-1.5">
              {alert.cities.map((c) => (
                <Link
                  key={c.city.slug}
                  href={`/city/${c.city.slug}`}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    if (isNavigating) {
                      e.preventDefault();
                      return;
                    }
                    startNavigation(c.city.slug);
                  }}
                  className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-[#0F1E2E] shadow-sm transition-colors hover:bg-[#0369A1] hover:text-white dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-[#2DD4BF] dark:hover:text-[#071220]"
                >
                  {getCityDisplayName(c.city, locale)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
