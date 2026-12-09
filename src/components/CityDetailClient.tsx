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
import { resolveCityScene } from "@/lib/scenes";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { AtmosphereLayer } from "@/components/AtmosphereLayer";
import { AiAdvisorCard } from "@/components/AiAdvisorCard";
import { CityCharts } from "@/components/CityCharts";
import { SevenDayForecast } from "@/components/SevenDayForecast";
import { findFeaturedCityBySlug } from "@/lib/cities";
import { cn } from "@/lib/utils";

interface CityDetailClientProps {
  detail: CityDetailData;
}

export function CityDetailClient({ detail }: CityDetailClientProps) {
  const { locale, units, theme, t, isFavorite, toggleFavorite } =
    usePreferences();

  const aqiCat = classifyUsAqi(detail.airQuality.usAqi);
  const condition = getWeatherCondition(detail.current.weatherCode, locale);
  const fav = isFavorite(detail.city.slug);
  const isFeatured = Boolean(findFeaturedCityBySlug(detail.city.slug));

  const scene = resolveCityScene({
    region: detail.city.region,
    weatherCode: detail.current.weatherCode,
    temperatureC: detail.current.temperatureC,
    theme,
  });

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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1E2E]/80 transition-colors hover:text-[#0284C7] dark:text-slate-300 dark:hover:text-[#2DD4BF]"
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
                    ? "border-[#DC2626]/35 bg-[#DC2626]/10 text-[#DC2626] dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300"
                    : "border-sky-200/80 bg-white/85 text-[#0F1E2E] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
                )}
              >
                <Star
                  className={cn(
                    "h-3.5 w-3.5",
                    fav && "fill-[#DC2626] text-[#DC2626] dark:fill-amber-400 dark:text-amber-400",
                  )}
                />
                <span>{fav ? t.removeFromFavorites : t.addToFavorites}</span>
              </button>

              <Link
                href={`/compare?a=${detail.city.slug}&b=${detail.city.slug === "toronto" ? "vancouver" : "toronto"}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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

      {/* Dynamic Weather-Matched Scenic Hero Card */}
      <section className="group/city relative overflow-hidden rounded-3xl border border-white/70 shadow-[0_18px_50px_rgba(15,30,46,0.12)] dark:border-teal-300/20 dark:shadow-[0_20px_60px_rgba(2,8,20,0.6)]">
        {/* Scenic Photography + CSS Gradient Fallback */}
        <div
          role="img"
          aria-label={scene.alt[locale]}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover/city:scale-[1.03]"
          style={{
            backgroundImage: `url(${scene.imagePath}), ${scene.fallbackGradient}`,
          }}
        />

        {/* Editorial Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F1E2E]/55 via-[#0F1E2E]/45 to-[#0F1E2E]/80 dark:from-[#06111E]/70 dark:via-[#06111E]/55 dark:to-[#06111E]/88" />

        {/* Live Weather-Reactive Atmosphere */}
        <AtmosphereLayer
          effect={scene.effect}
          isDark={theme === "dark"}
        />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                  {displayName}
                </h1>
                <span className="rounded-lg border border-white/30 bg-white/15 px-2 py-0.5 font-mono text-xs font-bold text-white backdrop-blur-md">
                  {detail.city.provinceCode}
                </span>
                <span className="rounded-lg bg-[#DC2626]/85 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
                  {t.regions[detail.city.region]}
                </span>
              </div>
              <p className="text-sm text-sky-100/90">
                {displayProvince}, Canada ·{" "}
                <span className="font-mono text-xs">
                  {detail.city.lat.toFixed(2)}°N, {Math.abs(detail.city.lon).toFixed(2)}°W
                </span>
              </p>

              <div className="flex items-center gap-4 pt-2">
                <WeatherIcon
                  code={detail.current.weatherCode}
                  className="h-14 w-14 shrink-0 drop-shadow"
                />
                <div>
                  <div className="font-mono text-5xl font-extrabold tracking-tight tabular-nums text-white drop-shadow-sm">
                    {formatTemperature(detail.current.temperatureC, units)}
                  </div>
                  <div className="text-sm text-sky-100/95">
                    {condition.label} · {t.feelsLike}{" "}
                    <span className="font-mono font-semibold tabular-nums">
                      {formatTemperature(detail.current.feelsLikeC, units)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Frosted Glacial-Glass AQI Highlight Box */}
            <div className="flex flex-col gap-3 rounded-2xl border border-white/45 bg-white/85 p-5 backdrop-blur-md dark:border-teal-300/20 dark:bg-slate-900/75 lg:min-w-[310px]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {t.usAqi}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
                    aqiCat.pillClass,
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)} />
                  {aqiCat.label[locale]}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-mono text-4xl font-extrabold tabular-nums text-[#0F1E2E] dark:text-white">
                  {detail.airQuality.usAqi}
                </span>
                <div className="text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                  <div>
                    {t.euAqi}:{" "}
                    <strong className="text-[#0F1E2E] dark:text-white">
                      {detail.airQuality.europeanAqi}
                    </strong>
                  </div>
                  <div>
                    PM2.5:{" "}
                    <strong className="text-[#0F1E2E] dark:text-white">
                      {detail.airQuality.pollutants.pm2_5} µg/m³
                    </strong>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {aqiCat.description[locale]}
              </p>
            </div>
          </div>

          {/* 6-Metric Frosted Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/25 pt-5 sm:grid-cols-3 lg:grid-cols-6">
            <MetricTile
              icon={<Droplets className="h-4 w-4 text-cyan-600 dark:text-[#2DD4BF]" />}
              label={t.humidity}
              value={`${detail.current.humidity}%`}
            />
            <MetricTile
              icon={<Wind className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />}
              label={t.wind}
              value={`${formatWindSpeed(detail.current.windSpeedKmh, units)} ${windDirectionToCompass(detail.current.windDirectionDeg)}`}
            />
            <MetricTile
              icon={<Sun className="h-4 w-4 text-amber-500" />}
              label={t.uvIndex}
              value={`${detail.current.uvIndex}`}
            />
            <MetricTile
              icon={<CloudRain className="h-4 w-4 text-indigo-500 dark:text-[#818CF8]" />}
              label={t.precipitation}
              value={`${detail.current.precipitationMm} mm`}
            />
            <MetricTile
              icon={<Cloud className="h-4 w-4 text-slate-500 dark:text-slate-300" />}
              label={t.cloudCover}
              value={`${detail.current.cloudCover}%`}
            />
            <MetricTile
              icon={<Activity className="h-4 w-4 text-emerald-600 dark:text-[#2DD4BF]" />}
              label="PM10"
              value={`${detail.airQuality.pollutants.pm10} µg/m³`}
            />
          </div>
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
    <div className="rounded-xl border border-white/40 bg-white/80 p-3 backdrop-blur-md dark:border-teal-300/15 dark:bg-slate-900/70">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#0F1E2E] dark:text-white">
        {value}
      </div>
    </div>
  );
}
