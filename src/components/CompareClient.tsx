"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  Thermometer,
  Wind,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { CitySummary } from "@/types/weather";
import { getCityDisplayName, getRegionDisplayName } from "@/lib/cities";
import {
  celsiusToFahrenheit,
  classifyUsAqi,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { cn } from "@/lib/utils";

interface CompareClientProps {
  cities: CitySummary[];
  initialSlugA?: string;
  initialSlugB?: string;
}

export function CompareClient({
  cities,
  initialSlugA,
  initialSlugB,
}: CompareClientProps) {
  const { locale, units, theme, t } = usePreferences();

  const defaultA =
    cities.find((c) => c.city.slug === initialSlugA)?.city.slug ??
    cities[0]?.city.slug ??
    "casablanca";
  const defaultB =
    cities.find((c) => c.city.slug === initialSlugB)?.city.slug ??
    cities.find((c) => c.city.slug === "marrakech")?.city.slug ??
    cities[1]?.city.slug ??
    "marrakech";

  const [slugA, setSlugA] = useState(defaultA);
  const [slugB, setSlugB] = useState(defaultB);

  const cityA = useMemo(
    () => cities.find((c) => c.city.slug === slugA) ?? cities[0],
    [cities, slugA],
  );
  const cityB = useMemo(
    () => cities.find((c) => c.city.slug === slugB) ?? cities[1] ?? cities[0],
    [cities, slugB],
  );

  if (!cityA || !cityB) {
    return (
      <div className="glass-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        {t.errorLoading}
      </div>
    );
  }

  const nameA = getCityDisplayName(cityA.city, locale);
  const nameB = getCityDisplayName(cityB.city, locale);

  const aqiCatA = classifyUsAqi(cityA.airQuality.usAqi);
  const aqiCatB = classifyUsAqi(cityB.airQuality.usAqi);

  const cleanerWinner =
    cityA.airQuality.usAqi < cityB.airQuality.usAqi
      ? nameA
      : cityB.airQuality.usAqi < cityA.airQuality.usAqi
        ? nameB
        : t.tie;

  const warmerWinner =
    cityA.current.temperatureC > cityB.current.temperatureC
      ? nameA
      : cityB.current.temperatureC > cityA.current.temperatureC
        ? nameB
        : t.tie;

  const rawTempDiffC = Math.abs(
    cityA.current.temperatureC - cityB.current.temperatureC,
  );
  const tempDiffDisplay =
    units === "imperial"
      ? `${(celsiusToFahrenheit(rawTempDiffC) - 32).toFixed(1)}°F`
      : `${rawTempDiffC.toFixed(1)}°C`;

  const aqiDelta = Math.abs(cityA.airQuality.usAqi - cityB.airQuality.usAqi);

  const pollutantChartData = [
    {
      pollutant: "PM2.5",
      [nameA]: cityA.airQuality.pollutants.pm2_5,
      [nameB]: cityB.airQuality.pollutants.pm2_5,
    },
    {
      pollutant: "PM10",
      [nameA]: cityA.airQuality.pollutants.pm10,
      [nameB]: cityB.airQuality.pollutants.pm10,
    },
    {
      pollutant: "O₃",
      [nameA]: cityA.airQuality.pollutants.ozone,
      [nameB]: cityB.airQuality.pollutants.ozone,
    },
    {
      pollutant: "NO₂",
      [nameA]: cityA.airQuality.pollutants.nitrogenDioxide,
      [nameB]: cityB.airQuality.pollutants.nitrogenDioxide,
    },
    {
      pollutant: "SO₂",
      [nameA]: cityA.airQuality.pollutants.sulphurDioxide,
      [nameB]: cityB.airQuality.pollutants.sulphurDioxide,
    },
  ];

  const gridStroke = theme === "dark" ? "#1e293b" : "#e2e8f0";
  const axisTick = theme === "dark" ? "#94a3b8" : "#64748b";
  const tooltipBg = theme === "dark" ? "#0f172a" : "#ffffff";
  const tooltipBorder = theme === "dark" ? "#334155" : "#e2e8f0";

  const handleSwap = () => {
    setSlugA(slugB);
    setSlugB(slugA);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.backToDashboard}</span>
        </Link>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {t.compareTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.compareSubtitle}
        </p>
      </div>

      {/* City Selector Controls */}
      <section className="glass-card flex flex-col items-stretch gap-3 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="compare-city-a"
            className="mb-1.5 block text-xs font-semibold text-sky-600 dark:text-sky-400"
          >
            {t.cityA}
          </label>
          <select
            id="compare-city-a"
            value={slugA}
            onChange={(e) => setSlugA(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {cities.map((c) => (
              <option key={c.city.slug} value={c.city.slug}>
                {getCityDisplayName(c.city, locale)} ({c.city.regionCode})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          aria-label="Swap cities"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <label
            htmlFor="compare-city-b"
            className="mb-1.5 block text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            {t.cityB}
          </label>
          <select
            id="compare-city-b"
            value={slugB}
            onChange={(e) => setSlugB(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {cities.map((c) => (
              <option key={c.city.slug} value={c.city.slug}>
                {getCityDisplayName(c.city, locale)} ({c.city.regionCode})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Winner & Delta Summary Strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.cleanerAir}</span>
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
            {cleanerWinner}
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {t.aqiDelta}: {aqiDelta} pts
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Award className="h-3.5 w-3.5" />
            <span>{t.warmerWeather}</span>
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
            {warmerWinner}
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {t.tempDelta}: {tempDiffDisplay}
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Thermometer className="h-3.5 w-3.5 text-sky-500" />
            <span>{t.tempDelta}</span>
          </div>
          <div className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            Δ {tempDiffDisplay}
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Wind className="h-3.5 w-3.5 text-indigo-500" />
            <span>{t.aqiDelta}</span>
          </div>
          <div className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            Δ {aqiDelta} AQI
          </div>
        </div>
      </section>

      {/* Side-by-Side Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { item: cityA, name: nameA, aqiCat: aqiCatA, accent: "border-t-sky-500" },
          { item: cityB, name: nameB, aqiCat: aqiCatB, accent: "border-t-emerald-500" },
        ].map(({ item, name, aqiCat, accent }) => {
          const cond = getWeatherCondition(item.current.weatherCode, locale);
          return (
            <div
              key={item.city.slug + accent}
              className={cn("glass-card border-t-4 p-5", accent)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/city/${item.city.slug}`}
                    className="text-xl font-bold text-slate-900 hover:text-sky-500 dark:text-white"
                  >
                    {name}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getRegionDisplayName(item.city, locale)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                    aqiCat.pillClass,
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", aqiCat.dotClass)} />
                  {t.usAqi} {item.airQuality.usAqi}
                </span>
              </div>

              <div className="my-4 flex items-center gap-3">
                <WeatherIcon
                  code={item.current.weatherCode}
                  className="h-11 w-11"
                />
                <div>
                  <div className="font-mono text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {formatTemperature(item.current.temperatureC, units)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {cond.label} · {t.feelsLike}{" "}
                    {formatTemperature(item.current.feelsLikeC, units)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-3 font-mono text-xs dark:border-slate-800">
                <div>
                  <span className="block text-[10px] text-slate-500">{t.humidity}</span>
                  <strong className="text-slate-800 dark:text-slate-100">
                    {item.current.humidity}%
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">{t.wind}</span>
                  <strong className="text-slate-800 dark:text-slate-100">
                    {formatWindSpeed(item.current.windSpeedKmh, units)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">{t.uvIndex}</span>
                  <strong className="text-slate-800 dark:text-slate-100">
                    {item.current.uvIndex}
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Pollutant Comparison Grouped Bar Chart */}
      <section className="glass-card p-5">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          {t.pollutantComparison}
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pollutantChartData}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="pollutant"
                tick={{ fontSize: 12, fill: axisTick }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
                unit=" µg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey={nameA} fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey={nameB} fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
