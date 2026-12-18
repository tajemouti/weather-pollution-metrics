"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Thermometer,
  Wind,
  Globe,
  Map as MapIcon,
  Cloud,
  CloudRain,
  EyeOff,
  Play,
  Pause,
} from "lucide-react";
import type { CitySummary } from "@/types/weather";
import { getCityDisplayName } from "@/lib/cities";
import {
  classifyUsAqi,
  formatTemperature,
  getWeatherCondition,
} from "@/lib/aqi";
import {
  buildRainViewerTileUrl,
  formatRadarTimestamp,
  parseRainViewerPayload,
  type ParsedRainViewerData,
} from "@/lib/broadcast";
import { usePreferences } from "@/components/PreferencesProvider";
import { useNavigationProgress } from "@/components/NavigationProgress";
import { cn } from "@/lib/utils";

type BasemapMode = "standard" | "satellite";
type OverlayMode = "none" | "satellite" | "radar";
type MarkerMode = "temp" | "aqi" | "hidden";

interface MoroccoMapProps {
  cities: CitySummary[];
}

function getTempColorHex(tempC: number): string {
  if (tempC <= 10) return "#0284c7";
  if (tempC <= 18) return "#0d9488";
  if (tempC <= 26) return "#d97706";
  if (tempC <= 33) return "#ea580c";
  return "#dc2626";
}

export function MoroccoMap({ cities }: MoroccoMapProps) {
  const { locale, units, t } = usePreferences();
  const { startNavigation } = useNavigationProgress();
  const router = useRouter();

  const [basemap, setBasemap] = useState<BasemapMode>("satellite");
  const [overlay, setOverlay] = useState<OverlayMode>("satellite");
  const [markerMode, setMarkerMode] = useState<MarkerMode>("temp");

  const [rvData, setRvData] = useState<ParsedRainViewerData | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [opacity, setOpacity] = useState(0.68);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const weatherLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const activeFrames = useMemo(() => {
    if (!rvData || overlay === "none") return [];
    return overlay === "radar" ? rvData.radarFrames : rvData.satelliteFrames;
  }, [rvData, overlay]);

  // Fetch RainViewer public frames on mount
  useEffect(() => {
    let cancelled = false;
    fetch("https://api.rainviewer.com/public/weather-maps.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: unknown) => {
        if (cancelled) return;
        const parsed = parseRainViewerPayload(json);
        if (parsed) {
          setRvData(parsed);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Clamp frameIndex when switching overlay mode
  useEffect(() => {
    if (activeFrames.length > 0) {
      setFrameIndex(activeFrames.length - 1);
    } else {
      setFrameIndex(0);
      setIsPlaying(false);
    }
  }, [overlay, activeFrames.length]);

  // Play / Pause broadcast animation loop (~650ms per frame)
  useEffect(() => {
    if (!isPlaying || activeFrames.length <= 1) return;
    const id = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % activeFrames.length);
    }, 650);
    return () => clearInterval(id);
  }, [isPlaying, activeFrames.length]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [29.8, -7.2],
      zoom: 5,
      minZoom: 4,
      maxZoom: 11,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    baseLayerGroupRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      baseLayerGroupRef.current = null;
      weatherLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update Basemap (Standard OSM vs Satellite Earth + Reference Labels)
  useEffect(() => {
    const group = baseLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (basemap === "satellite") {
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Tiles &copy; Esri",
          maxZoom: 18,
          zIndex: 1,
        },
      ).addTo(group);

      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 18,
          zIndex: 3,
        },
      ).addTo(group);
    } else {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
        className: "osm-tile-layer",
        zIndex: 1,
      }).addTo(group);
    }
  }, [basemap]);

  // Update Animated Satellite IR Clouds / Rain Radar Tile Overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (weatherLayerRef.current) {
      map.removeLayer(weatherLayerRef.current);
      weatherLayerRef.current = null;
    }

    if (overlay === "none" || !rvData || activeFrames.length === 0) return;

    const frame = activeFrames[frameIndex] ?? activeFrames[activeFrames.length - 1];
    if (!frame) return;

    const url = buildRainViewerTileUrl(rvData.host, frame, overlay);
    const tileLayer = L.tileLayer(url, {
      opacity,
      zIndex: 2,
      maxNativeZoom: 7,
      maxZoom: 12,
      attribution: "Weather &copy; RainViewer",
    });
    tileLayer.addTo(map);
    weatherLayerRef.current = tileLayer;
  }, [overlay, rvData, activeFrames, frameIndex, opacity]);

  // Update City Telemetry Markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (markerMode === "hidden") return;

    cities.forEach((item) => {
      const displayName = getCityDisplayName(item.city, locale);
      const aqiCat = classifyUsAqi(item.airQuality.usAqi);
      const condition = getWeatherCondition(item.current.weatherCode, locale);
      const tempText = formatTemperature(item.current.temperatureC, units);

      const bgHex =
        markerMode === "temp"
          ? getTempColorHex(item.current.temperatureC)
          : aqiCat.accentHex;
      const badgeLabel =
        markerMode === "temp" ? tempText : `AQI ${item.airQuality.usAqi}`;

      const icon = L.divIcon({
        className: "morocco-map-pill-wrapper",
        html: `<div style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:9999px;background:${bgHex};color:#ffffff;font-weight:700;font-size:11px;line-height:1.2;white-space:nowrap;border:2px solid rgba(255,255,255,0.92);box-shadow:0 4px 12px rgba(15,30,46,0.34);cursor:pointer;">
          <span>${badgeLabel}</span>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [24, 12],
      });

      const marker = L.marker([item.city.lat, item.city.lon], { icon });

      const popupEl = document.createElement("div");
      popupEl.style.minWidth = "195px";
      popupEl.style.padding = "4px 2px";
      popupEl.dir = locale === "ar" ? "rtl" : "ltr";

      const titleEl = document.createElement("div");
      titleEl.style.fontWeight = "800";
      titleEl.style.fontSize = "14px";
      titleEl.style.marginBottom = "4px";
      titleEl.textContent = displayName;

      const metaEl = document.createElement("div");
      metaEl.style.fontSize = "12px";
      metaEl.style.opacity = "0.88";
      metaEl.style.marginBottom = "8px";
      metaEl.textContent = `${tempText} · ${condition.label} · ${t.usAqi} ${item.airQuality.usAqi} (${aqiCat.shortLabel[locale]})`;

      const btnEl = document.createElement("button");
      btnEl.type = "button";
      btnEl.textContent = `${t.mapOpenForecast} →`;
      btnEl.style.width = "100%";
      btnEl.style.padding = "7px 10px";
      btnEl.style.borderRadius = "8px";
      btnEl.style.border = "none";
      btnEl.style.background = "#0369a1";
      btnEl.style.color = "#ffffff";
      btnEl.style.fontWeight = "700";
      btnEl.style.fontSize = "12px";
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
  }, [cities, markerMode, locale, units, t, startNavigation, router]);

  const activeFrame = activeFrames[frameIndex];

  return (
    <div className="space-y-3">
      {/* Broadcast Control Strips: Basemap + Weather Overlay + Markers */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Basemap Switcher */}
        <div className="inline-flex items-center rounded-xl border border-sky-200/80 bg-white/85 p-1 dark:border-slate-700/80 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => setBasemap("satellite")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              basemap === "satellite"
                ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{t.mapBasemapSatellite}</span>
          </button>
          <button
            type="button"
            onClick={() => setBasemap("standard")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              basemap === "standard"
                ? "bg-[#0369A1] text-white dark:bg-[#2DD4BF] dark:text-[#071220]"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>{t.mapBasemapStandard}</span>
          </button>
        </div>

        {/* Live Satellite IR Clouds / Rain Radar Overlay Switcher */}
        <div className="inline-flex items-center rounded-xl border border-sky-200/80 bg-white/85 p-1 dark:border-slate-700/80 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => setOverlay("satellite")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              overlay === "satellite"
                ? "bg-indigo-600 text-white dark:bg-indigo-500"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <Cloud className="h-3.5 w-3.5" />
            <span>{t.mapOverlayClouds}</span>
          </button>
          <button
            type="button"
            onClick={() => setOverlay("radar")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              overlay === "radar"
                ? "bg-sky-600 text-white dark:bg-sky-500"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>{t.mapOverlayRadar}</span>
          </button>
          <button
            type="button"
            onClick={() => setOverlay("none")}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              overlay === "none"
                ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            {t.mapOverlayNone}
          </button>
        </div>

        {/* Telemetry Pins Switcher */}
        <div className="inline-flex items-center rounded-xl border border-sky-200/80 bg-white/85 p-1 dark:border-slate-700/80 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={() => setMarkerMode("temp")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              markerMode === "temp"
                ? "bg-[#C2410C] text-white"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>°C</span>
          </button>
          <button
            type="button"
            onClick={() => setMarkerMode("aqi")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
              markerMode === "aqi"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>AQI</span>
          </button>
          <button
            type="button"
            onClick={() => setMarkerMode("hidden")}
            aria-label={t.mapMarkersHidden}
            title={t.mapMarkersHidden}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors",
              markerMode === "hidden"
                ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950"
                : "text-slate-600 hover:text-[#0F1E2E] dark:text-slate-300",
            )}
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Viewport + Floating TV Broadcast Player */}
      <div className="relative overflow-hidden rounded-2xl border border-sky-200/80 shadow-inner dark:border-teal-300/20">
        <div
          ref={containerRef}
          className="h-[360px] w-full sm:h-[450px]"
        />

        {/* Floating TV Broadcast Timeline Player */}
        {overlay !== "none" && activeFrames.length > 0 && activeFrame && (
          <div className="absolute inset-x-3 bottom-3 z-[400] flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/30 bg-[#071220]/85 px-3.5 py-2.5 text-white shadow-xl backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? t.mapPause : t.mapPlay}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0284C7] text-white transition-colors hover:bg-[#38BDF8] dark:bg-[#2DD4BF] dark:text-[#071220]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>

              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-extrabold",
                  activeFrame.isForecast
                    ? "bg-amber-400 text-[#071220]"
                    : "bg-rose-600 text-white",
                )}
              >
                {activeFrame.isForecast ? t.mapForecastTag : t.mapLiveTag}
              </span>

              <span dir="ltr" className="font-mono text-xs font-bold text-sky-100">
                {formatRadarTimestamp(activeFrame.time, locale)}
              </span>
            </div>

            {/* Timeline Scrubber */}
            <div className="flex min-w-[140px] flex-1 items-center gap-2" dir="ltr">
              <input
                type="range"
                min={0}
                max={Math.max(0, activeFrames.length - 1)}
                value={frameIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setFrameIndex(Number(e.target.value));
                }}
                aria-label="Radar timeline"
                className="h-1.5 w-full cursor-pointer accent-[#38BDF8]"
              />
            </div>

            {/* Opacity Slider */}
            <div className="hidden items-center gap-2 text-xs text-sky-100/90 sm:flex">
              <span>{t.mapOpacity}</span>
              <input
                type="range"
                min={40}
                max={90}
                value={Math.round(opacity * 100)}
                onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                aria-label={t.mapOpacity}
                className="h-1.5 w-20 cursor-pointer accent-[#2DD4BF]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
