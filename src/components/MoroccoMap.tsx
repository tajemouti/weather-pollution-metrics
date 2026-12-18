"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Thermometer, Wind } from "lucide-react";
import type { CitySummary } from "@/types/weather";
import { getCityDisplayName } from "@/lib/cities";
import {
  classifyUsAqi,
  formatTemperature,
  getWeatherCondition,
} from "@/lib/aqi";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { cn } from "@/lib/utils";

type MapLayer = "temp" | "aqi";

interface MoroccoMapProps {
  cities: CitySummary[];
}

function getTempColorHex(tempC: number): string {
  if (tempC <= 10) return "#0284c7"; // Cool Atlas blue
  if (tempC <= 18) return "#0d9488"; // Mild teal
  if (tempC <= 26) return "#d97706"; // Warm amber
  if (tempC <= 33) return "#ea580c"; // Hot terracotta
  return "#dc2626"; // Intense Sahara heat
}

export function MoroccoMap({ cities }: MoroccoMapProps) {
  const { locale, units, t } = usePreferences();
  const { startNavigation } = useNavigationProgress();
  const router = useRouter();

  const [layer, setLayer] = useState<MapLayer>("temp");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [29.8, -7.2],
      zoom: 5,
      minZoom: 5,
      maxZoom: 11,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render/update custom pill markers whenever cities, layer, locale, or units change
  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    cities.forEach((item) => {
      const displayName = getCityDisplayName(item.city, locale);
      const aqiCat = classifyUsAqi(item.airQuality.usAqi);
      const condition = getWeatherCondition(item.current.weatherCode, locale);
      const tempText = formatTemperature(item.current.temperatureC, units);

      const bgHex =
        layer === "temp"
          ? getTempColorHex(item.current.temperatureC)
          : aqiCat.accentHex;
      const badgeLabel =
        layer === "temp" ? tempText : `AQI ${item.airQuality.usAqi}`;

      const icon = L.divIcon({
        className: "morocco-map-pill-wrapper",
        html: `<div style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:9999px;background:${bgHex};color:#ffffff;font-weight:700;font-size:11px;line-height:1.2;white-space:nowrap;border:2px solid rgba(255,255,255,0.92);box-shadow:0 4px 12px rgba(15,30,46,0.28);cursor:pointer;">
          <span>${badgeLabel}</span>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [24, 12],
      });

      const marker = L.marker([item.city.lat, item.city.lon], { icon });

      const popupEl = document.createElement("div");
      popupEl.style.minWidth = "190px";
      popupEl.style.padding = "4px 2px";
      popupEl.dir = locale === "ar" ? "rtl" : "ltr";

      const titleEl = document.createElement("div");
      titleEl.style.fontWeight = "800";
      titleEl.style.fontSize = "14px";
      titleEl.style.marginBottom = "4px";
      titleEl.textContent = displayName;

      const metaEl = document.createElement("div");
      metaEl.style.fontSize = "12px";
      metaEl.style.opacity = "0.85";
      metaEl.style.marginBottom = "8px";
      metaEl.textContent = `${tempText} · ${condition.label} · ${t.usAqi} ${item.airQuality.usAqi} (${aqiCat.shortLabel[locale]})`;

      const btnEl = document.createElement("button");
      btnEl.type = "button";
      btnEl.textContent = `${t.mapOpenForecast} →`;
      btnEl.style.width = "100%";
      btnEl.style.padding = "6px 10px";
      btnEl.style.borderRadius = "8px";
      btnEl.style.border = "none";
      btnEl.style.background = "#0369a1";
      btnEl.style.color = "#ffffff";
      btnEl.style.fontWeight = "700";
      btnEl.style.fontSize = "11px";
      btnEl.style.cursor = "pointer";
      btnEl.onclick = () => {
        startNavigation(item.city.slug);
        router.push(`/city/${item.city.slug}`);
      };

      popupEl.appendChild(titleEl);
      popupEl.appendChild(metaEl);
      popupEl.appendChild(btnEl);

      marker.bindPopup(popupEl);
      marker.addTo(group);
    });
  }, [cities, layer, locale, units, t, startNavigation, router]);

  return (
    <div className="space-y-3">
      {/* Layer Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-xl border border-sky-200/80 bg-white/85 p-1 dark:border-slate-700/80 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => setLayer("temp")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              layer === "temp"
                ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300 dark:hover:text-white",
            )}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>{t.mapLayerTemp}</span>
          </button>
          <button
            type="button"
            onClick={() => setLayer("aqi")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              layer === "aqi"
                ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300 dark:hover:text-white",
            )}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>{t.mapLayerAqi}</span>
          </button>
        </div>

        {/* Compact Color Legend */}
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          {layer === "temp" ? (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" />
                ≤10°
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0d9488]" />
                18°
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d97706]" />
                26°
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#dc2626]" />
                34°+
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                0–50
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                51–100
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                101–150
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                150+
              </span>
            </>
          )}
        </div>
      </div>

      {/* Interactive Leaflet Viewport */}
      <div
        ref={containerRef}
        className="h-[340px] w-full overflow-hidden rounded-2xl border border-sky-200/80 shadow-inner dark:border-teal-300/20 sm:h-[420px]"
      />
    </div>
  );
}
