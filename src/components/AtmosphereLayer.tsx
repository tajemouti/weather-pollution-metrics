"use client";

import React from "react";
import type { AtmosphereEffect } from "@/lib/scenes";
import { cn } from "@/lib/utils";

interface AtmosphereLayerProps {
  effect: AtmosphereEffect;
  isDark?: boolean;
  className?: string;
}

const SNOW_PARTICLES = [
  { left: "6%", size: 4, dur: "8.5s", delay: "-1.2s" },
  { left: "14%", size: 6, dur: "11s", delay: "-4.5s" },
  { left: "23%", size: 3, dur: "7.8s", delay: "-2.1s" },
  { left: "34%", size: 5, dur: "10.2s", delay: "-6.0s" },
  { left: "45%", size: 4, dur: "9.4s", delay: "-0.8s" },
  { left: "56%", size: 6, dur: "12s", delay: "-3.4s" },
  { left: "67%", size: 3, dur: "8.1s", delay: "-5.2s" },
  { left: "77%", size: 5, dur: "9.8s", delay: "-2.7s" },
  { left: "86%", size: 4, dur: "10.6s", delay: "-7.1s" },
  { left: "94%", size: 5, dur: "8.9s", delay: "-1.9s" },
];

const RAIN_STREAKS = [
  { left: "8%", height: 28, dur: "1.2s", delay: "-0.2s" },
  { left: "17%", height: 34, dur: "1.5s", delay: "-0.8s" },
  { left: "26%", height: 24, dur: "1.1s", delay: "-0.4s" },
  { left: "35%", height: 30, dur: "1.4s", delay: "-1.0s" },
  { left: "46%", height: 36, dur: "1.3s", delay: "-0.6s" },
  { left: "55%", height: 26, dur: "1.6s", delay: "-0.1s" },
  { left: "64%", height: 32, dur: "1.25s", delay: "-0.9s" },
  { left: "74%", height: 28, dur: "1.45s", delay: "-0.3s" },
  { left: "83%", height: 34, dur: "1.15s", delay: "-0.7s" },
  { left: "92%", height: 26, dur: "1.35s", delay: "-0.5s" },
];

export function AtmosphereLayer({
  effect,
  isDark = false,
  className,
}: AtmosphereLayerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className,
      )}
    >
      {/* Subtle SVG Atlas Mountain Ridge Silhouette Fallback */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-28 w-full opacity-25 dark:opacity-35"
      >
        <path
          d="M0,240 L0,165 L140,115 L265,152 L420,78 L585,148 L740,62 L910,136 L1080,82 L1255,142 L1440,95 L1440,240 Z"
          className="fill-sky-950/35 dark:fill-slate-950/70"
        />
        <path
          d="M0,240 L0,190 L210,135 L380,178 L560,118 L770,172 L980,112 L1210,168 L1440,132 L1440,240 Z"
          className="fill-orange-950/25 dark:fill-amber-950/40"
        />
      </svg>

      {/* Dark Mode: Saharan Twilight & Starlit Horizon Glow */}
      {(isDark || effect === "night") && (
        <>
          <div
            className="animate-night-glow absolute -top-12 left-[-10%] h-48 w-[75%] rounded-full blur-3xl"
            style={{
              background:
                "linear-gradient(90deg, rgba(45,212,191,0.06), rgba(56,189,248,0.24), rgba(245,158,11,0.18), rgba(129,140,248,0.08))",
            }}
          />
          <div
            className="animate-night-glow-alt absolute -top-8 right-[-10%] h-44 w-[68%] rounded-full blur-3xl"
            style={{
              background:
                "linear-gradient(90deg, rgba(245,158,11,0.08), rgba(234,88,12,0.22), rgba(45,212,191,0.16), rgba(56,189,248,0.06))",
            }}
          />
        </>
      )}

      {/* Clear / Sunny: Drifting Cirrus Clouds + Warm Moroccan Sunlight Flare */}
      {effect === "clear" && !isDark && (
        <>
          <div
            className="animate-sun-pulse absolute -right-10 -top-12 h-52 w-52 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(245,158,11,0.22) 45%, transparent 72%)",
            }}
          />
          <div className="animate-cloud-slow absolute left-[6%] top-6 h-12 w-56 rounded-full bg-white/30 blur-xl" />
          <div className="animate-cloud-slower absolute right-[16%] top-14 h-10 w-64 rounded-full bg-white/25 blur-xl" />
        </>
      )}

      {/* Atlas Snow / Freezing: Soft Falling Snow Particles */}
      {effect === "snow" && (
        <div className="absolute inset-0">
          {SNOW_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="animate-snow-flake absolute top-0 rounded-full bg-white/90 shadow-[0_0_6px_rgba(255,255,255,0.75)]"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  "--snow-dur": p.dur,
                  "--snow-delay": p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Rain / Drizzle: Delicate Angled Rain Streaks */}
      {effect === "rain" && (
        <div className="absolute inset-0">
          {RAIN_STREAKS.map((r, idx) => (
            <span
              key={idx}
              className="animate-rain-drop absolute top-0 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-200/75 to-white/60"
              style={
                {
                  left: r.left,
                  height: `${r.height}px`,
                  "--rain-dur": r.dur,
                  "--rain-delay": r.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
