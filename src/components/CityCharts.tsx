"use client";

import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Cell,
  ReferenceLine,
} from "recharts";
import type { HourlyForecastPoint, PollutantMetrics } from "@/types/weather";
import {
  celsiusToFahrenheit,
  evaluatePollutantsAgainstWho,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { cn } from "@/lib/utils";

interface CityChartsProps {
  hourly: HourlyForecastPoint[];
  pollutants: PollutantMetrics;
}

export function CityCharts({ hourly, pollutants }: CityChartsProps) {
  const { units, theme, t } = usePreferences();

  const hourlyData = hourly.map((pt) => {
    const hourStr = pt.time.slice(11, 16);
    const temp =
      units === "imperial"
        ? Number(celsiusToFahrenheit(pt.temperatureC).toFixed(1))
        : pt.temperatureC;
    return {
      hour: hourStr,
      temp,
      precipProb: pt.precipitationProbability,
      usAqi: pt.usAqi,
    };
  });

  const whoEvaluations = evaluatePollutantsAgainstWho(pollutants);
  const pollutantChartData = whoEvaluations.map((item) => ({
    label: item.label,
    fullName: item.fullName,
    percent: item.percentOfLimit,
    value: item.value,
    limit: item.limit,
    unit: item.unit,
    status: item.status,
  }));

  const gridStroke = theme === "dark" ? "#1e293b" : "#e2e8f0";
  const axisTick = theme === "dark" ? "#94a3b8" : "#64748b";
  const tooltipBg = theme === "dark" ? "#0f172a" : "#ffffff";
  const tooltipBorder = theme === "dark" ? "#334155" : "#e2e8f0";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 24-Hour Temperature & Precipitation Area Chart */}
      <section className="glass-card p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.hourlyForecast}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.hourlySubtitle}
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={hourlyData}
              margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
                interval={3}
              />
              <YAxis
                yAxisId="temp"
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
                unit={units === "imperial" ? "°F" : "°C"}
              />
              <YAxis
                yAxisId="precip"
                orientation="right"
                domain={[0, 100]}
                hide
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => {
                  if (name === "temp") {
                    return [
                      `${value}°${units === "imperial" ? "F" : "C"}`,
                      t.tempLabel,
                    ];
                  }
                  return [`${value}%`, t.precipProbLabel];
                }}
              />
              <Bar
                yAxisId="precip"
                dataKey="precipProb"
                fill="#38bdf8"
                fillOpacity={0.22}
                radius={[4, 4, 0, 0]}
                barSize={12}
              />
              <Area
                yAxisId="temp"
                type="monotone"
                dataKey="temp"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fill="url(#tempGradient)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Pollutants vs WHO Threshold Bar Chart */}
      <section className="glass-card p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.pollutantBreakdown}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.pollutantSubtitle}
          </p>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pollutantChartData}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisTick }}
                tickLine={false}
                axisLine={false}
                unit="%"
              />
              <ReferenceLine
                y={100}
                stroke="#f43f5e"
                strokeDasharray="4 4"
                label={{
                  value: "WHO 100%",
                  position: "insideTopRight",
                  fill: "#f43f5e",
                  fontSize: 10,
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
                formatter={(
                  value: number,
                  _name: string,
                  entry: { payload?: { value: number; limit: number; unit: string } },
                ) => {
                  const p = entry.payload;
                  if (!p) return [`${value}%`, t.whoLimit];
                  return [
                    `${p.value} ${p.unit} (${value}% of ${p.limit} ${p.unit})`,
                    t.whoLimit,
                  ];
                }}
              />
              <Bar dataKey="percent" radius={[6, 6, 0, 0]} maxBarSize={36}>
                {pollutantChartData.map((entry) => {
                  const fill =
                    entry.status === "safe"
                      ? "#10b981"
                      : entry.status === "elevated"
                        ? "#f59e0b"
                        : "#f43f5e";
                  return <Cell key={entry.label} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Exact Pollutant Values Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {whoEvaluations.map((p) => (
            <div
              key={p.key}
              className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-2.5 py-2 text-center dark:border-slate-800/80 dark:bg-slate-950/50"
            >
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {p.label}
              </div>
              <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                {p.value}
              </div>
              <div
                className={cn(
                  "mt-0.5 font-mono text-[10px]",
                  p.status === "safe"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : p.status === "elevated"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-rose-600 dark:text-rose-400",
                )}
              >
                {p.percentOfLimit}%
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
