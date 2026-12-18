"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";

interface CityErrorViewProps {
  cityName?: string;
  onRetry?: () => void;
}

export function CityErrorView({ cityName, onRetry }: CityErrorViewProps) {
  const { t } = usePreferences();
  const { stopNavigation } = useNavigationProgress();
  const router = useRouter();

  useEffect(() => {
    stopNavigation();
  }, [stopNavigation]);

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
  };

  return (
    <div
      role="alert"
      className="glass-card mx-auto my-8 max-w-lg space-y-4 p-8 text-center"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <AlertTriangle className="h-6 w-6" />
      </div>

      <h1 className="font-display text-lg font-bold text-[#0F1E2E] dark:text-white">
        {cityName ? `${t.cityErrorTitle} — ${cityName}` : t.cityErrorTitle}
      </h1>

      <p className="text-sm text-slate-600 dark:text-slate-400">
        {t.cityErrorSubtitle}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1] dark:bg-[#2DD4BF] dark:text-[#06111E] dark:hover:bg-[#5EEAD4]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.retry}</span>
        </button>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-4 py-2 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToDashboard}</span>
        </Link>
      </div>
    </div>
  );
}
