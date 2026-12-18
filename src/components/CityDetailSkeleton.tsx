"use client";

import React from "react";
import { CloudSun, Loader2 } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

export function CityDetailSkeleton() {
  const { t } = usePreferences();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      {/* Top Breadcrumb Placeholder + Centered Branded Weather Preloader Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-5 w-36 animate-pulse rounded-lg bg-sky-200/70 motion-reduce:animate-none dark:bg-slate-800" />
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0284C7]/25 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#0369A1] shadow-sm backdrop-blur-md dark:border-[#2DD4BF]/30 dark:bg-slate-900/85 dark:text-[#2DD4BF]">
          <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
          <span>{t.loadingWeatherTitle}</span>
        </div>
        <div className="hidden h-8 w-44 animate-pulse rounded-xl bg-sky-200/60 motion-reduce:animate-none dark:bg-slate-800 sm:block" />
      </div>

      {/* Hero Scenic Card Skeleton */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* City Title + Temp Skeleton */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-48 animate-pulse rounded-xl bg-sky-200/80 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="h-6 w-10 animate-pulse rounded-lg bg-sky-200/60 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="h-6 w-16 animate-pulse rounded-lg bg-rose-200/60 motion-reduce:animate-none dark:bg-slate-800" />
            </div>
            <div className="h-4 w-56 animate-pulse rounded-md bg-sky-100 motion-reduce:animate-none dark:bg-slate-800/80" />

            <div className="flex items-center gap-4 pt-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100/90 text-[#0284C7] dark:bg-slate-800/90 dark:text-[#2DD4BF]">
                <CloudSun className="h-8 w-8 animate-pulse motion-reduce:animate-none" />
              </div>
              <div className="space-y-2">
                <div className="h-12 w-32 animate-pulse rounded-xl bg-sky-200/80 motion-reduce:animate-none dark:bg-slate-800" />
                <div className="h-4 w-44 animate-pulse rounded-md bg-sky-100 motion-reduce:animate-none dark:bg-slate-800/80" />
              </div>
            </div>
          </div>

          {/* AQI Highlight Box Skeleton */}
          <div className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-950/50 lg:min-w-[310px]">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-16 animate-pulse rounded bg-sky-200/70 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-emerald-200/60 motion-reduce:animate-none dark:bg-slate-800" />
            </div>
            <div className="flex items-baseline justify-between">
              <div className="h-10 w-16 animate-pulse rounded-lg bg-sky-200/80 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-20 animate-pulse rounded bg-sky-100 motion-reduce:animate-none dark:bg-slate-800" />
                <div className="h-3.5 w-24 animate-pulse rounded bg-sky-100 motion-reduce:animate-none dark:bg-slate-800" />
              </div>
            </div>
            <div className="h-3 w-full animate-pulse rounded bg-sky-100 motion-reduce:animate-none dark:bg-slate-800/70" />
          </div>
        </div>

        {/* Subtle Centered Status Caption */}
        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {t.loadingWeatherSubtitle}
        </p>

        {/* 6-Metric Bar Skeleton */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-sky-200/50 pt-5 dark:border-slate-800 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/60 bg-white/60 p-3 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div className="h-3 w-16 animate-pulse rounded bg-sky-100 motion-reduce:animate-none dark:bg-slate-800" />
              <div className="mt-2 h-5 w-14 animate-pulse rounded bg-sky-200/70 motion-reduce:animate-none dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </section>

      {/* AI Advisor Skeleton */}
      <section className="glass-card space-y-4 p-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-sky-200/70 motion-reduce:animate-none dark:bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-4 w-48 animate-pulse rounded bg-sky-200/80 motion-reduce:animate-none dark:bg-slate-800" />
            <div className="h-3 w-28 animate-pulse rounded bg-sky-100 motion-reduce:animate-none dark:bg-slate-800/70" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl bg-sky-100/70 motion-reduce:animate-none dark:bg-slate-800/60"
            />
          ))}
        </div>
      </section>

      {/* 2-Column Charts Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card h-80 animate-pulse p-5 motion-reduce:animate-none" />
        <div className="glass-card h-80 animate-pulse p-5 motion-reduce:animate-none" />
      </div>

      {/* 7-Day Forecast Skeleton */}
      <section className="glass-card space-y-3 p-5">
        <div className="h-5 w-40 animate-pulse rounded bg-sky-200/70 motion-reduce:animate-none dark:bg-slate-800" />
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-9 w-full animate-pulse rounded-lg bg-sky-100/60 motion-reduce:animate-none dark:bg-slate-800/50"
          />
        ))}
      </section>
    </div>
  );
}
