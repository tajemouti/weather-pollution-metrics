"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  Scale,
  Droplets,
  Wind,
  Sun,
  Cloud,
  CloudRain,
  Activity,
  AlertTriangle,
} from "lucide-react";
import type { CityDetailData } from "@/types/weather";
import {
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
  windDirectionToCompass,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { AiAdvisorCard } from "@/components/AiAdvisorCard";
import { CityCharts } from "@/components/CityCharts";
import { SevenDayForecast } from "@/components/SevenDayForecast";
import { findFeaturedCityBySlug } from "@/lib/cities";
import { cn } from "@/lib/utils";

interface CityDetailClientProps {
  detail: CityDetailData;
}

export function CityDetailClient({ detail }: CityDetailClientProps) {
  const { locale, units, t, isFavorite, toggleFavorite } = usePreferences();

  const aqiCat = classifyUsAqi(detail.airQuality.usAqi);
  const condition = getWeatherCondition(detail.current.weatherCode, locale);
  const fav = isFavorite(detail.city.slug);
  const isFeatured = Boolean(findFeaturedCityBySlug(detail.city.slug));

  const displayName =
    locale === "fr" ? detail.city.nameFr : detail.city.name;
  const displayProvince =
    locale === "fr" ? detail.city.provinceFr : detail.city.province;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToDashboard}</span>
        </Link>

        <div className="flex items-center gap-2">
          {isFeatured && (
            <>
              <button
                type="button"
                onClick={() => toggleFavorite(detail.city.slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  fav
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300",
                )}
              >
                <Star
                  className={cn(
                    "h-3.5 w-3.5",
                    fav && "fill-amber-400 text-amber-400",
                  )}
                />
                <span>{fav ? t.removeFromFavorites : t.addToFavorites}</span>
              </button>

              <Link
                href={`/compare?a=${detail.city.slug}&b=${detail.city.slug === "toronto" ? "vancouver" : "toronto"}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>{t.compareCities}</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {detail.isStale && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t.staleBanner}</span>
        </div>
      )}

      {/* Hero Telemetry Card */}
      <section className="glass-card p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {displayName}
              </h1>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {detail.city.provinceCode}
              </span>
              <span className="rounded-lg bg-sky-500/10 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                {t.regions[detail.city.region]}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {displayProvince}, Canada ·{" "}
              <span className="font-mono text-xs">
                {detail.city.lat.toFixed(2)}°N, {Math.abs(detail.city.lon).toFixed(2)}°W
              </span>
            </p>

            <div className="flex items-center gap-4 pt-2">
              <WeatherIcon
                code={detail.current.weatherCode}
                className="h-14 w-14 shrink-0"
              />
              <div>
                <div className="font-mono text-5xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {formatTemperature(detail.current.temperatureC, units)}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  {condition.label} · {t.feelsLike}{" "}
                  <span className="font-mono font-semibold tabular-nums">
                    {formatTemperature(detail.current.feelsLikeC, units)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* AQI Highlight Box */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60 lg:min-w-[300px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.usAqi}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  aqiCat.pillClass,
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)} />
                {aqiCat.label[locale]}
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="font-mono text-4xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {detail.airQuality.usAqi}
              </span>
              <div className="text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                <div>
                  {t.euAqi}:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {detail.airQuality.europeanAqi}
                  </strong>
                </div>
                <div>
                  PM2.5:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {detail.airQuality.pollutants.pm2_5} µg/m³
                  </strong>
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {aqiCat.description[locale]}
            </p>
          </div>
        </div>

        {/* 6-Metric Bar */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-5 dark:border-slate-800/80 sm:grid-cols-3 lg:grid-cols-6">
          <MetricTile
            icon={<Droplets className="h-4 w-4 text-cyan-500" />}
            label={t.humidity}
            value={`${detail.current.humidity}%`}
          />
          <MetricTile
            icon={<Wind className="h-4 w-4 text-sky-500" />}
            label={t.wind}
            value={`${formatWindSpeed(detail.current.windSpeedKmh, units)} ${windDirectionToCompass(detail.current.windDirectionDeg)}`}
          />
          <MetricTile
            icon={<Sun className="h-4 w-4 text-amber-500" />}
            label={t.uvIndex}
            value={`${detail.current.uvIndex}`}
          />
          <MetricTile
            icon={<CloudRain className="h-4 w-4 text-indigo-500" />}
            label={t.precipitation}
            value={`${detail.current.precipitationMm} mm`}
          />
          <MetricTile
            icon={<Cloud className="h-4 w-4 text-slate-400" />}
            label={t.cloudCover}
            value={`${detail.current.cloudCover}%`}
          />
          <MetricTile
            icon={<Activity className="h-4 w-4 text-emerald-500" />}
            label="PM10"
            value={`${detail.airQuality.pollutants.pm10} µg/m³`}
          />
        </div>
      </section>

      {/* AI Environmental & Health Advisor */}
      <AiAdvisorCard detail={detail} />

      {/* Interactive Recharts Visualizations */}
      <CityCharts
        hourly={detail.hourly}
        pollutants={detail.airQuality.pollutants}
      />

      {/* 7-Day Forecast Strip */}
      <SevenDayForecast daily={detail.daily} />
    </div>
  );
}

function MetricTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 dark:border-slate-800/70 dark:bg-slate-950/40">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
        {value}
      </div>
    </div>
  );
}
