"use client";

import React, { useEffect, useState } from "react";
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
  Camera,
  RotateCcw,
  Upload,
  X,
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
import {
  findFeaturedCityBySlug,
  getCityDisplayName,
  getRegionDisplayName,
  isCoastalMoroccanCity,
} from "@/lib/cities";
import { usePreferences } from "@/components/PreferencesProvider";
import { WeatherIcon } from "@/components/WeatherIcon";
import { AtmosphereLayer } from "@/components/AtmosphereLayer";
import { AiAdvisorCard } from "@/components/AiAdvisorCard";
import { CherguiUvCard } from "@/components/CherguiUvCard";
import { CoastalWindCard } from "@/components/CoastalWindCard";
import { SolarArcCard } from "@/components/SolarArcCard";
import { ActivityWindowCard } from "@/components/ActivityWindowCard";
import { DailyLifestyleCard } from "@/components/DailyLifestyleCard";
import { ShareWeatherCardButton } from "@/components/ShareWeatherCardButton";
import { VoiceBulletinButton } from "@/components/VoiceBulletinButton";
import { CityCharts } from "@/components/CityCharts";
import { SevenDayForecast } from "@/components/SevenDayForecast";
import { cn } from "@/lib/utils";

interface CityDetailClientProps {
  detail: CityDetailData;
}

function getCustomPhotoStorageKey(slug: string): string {
  return `atlasair_custom_photo_${slug}`;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function CityDetailClient({ detail }: CityDetailClientProps) {
  const { locale, units, theme, t, isFavorite, toggleFavorite } =
    usePreferences();

  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        getCustomPhotoStorageKey(detail.city.slug),
      );
      setCustomPhoto(saved || null);
    } catch {
      setCustomPhoto(null);
    }
  }, [detail.city.slug]);

  const aqiCat = classifyUsAqi(detail.airQuality.usAqi);
  const condition = getWeatherCondition(detail.current.weatherCode, locale);
  const fav = isFavorite(detail.city.slug);
  const isFeatured = Boolean(findFeaturedCityBySlug(detail.city.slug));
  const isCoastal = isCoastalMoroccanCity(detail.city);
  const todayDaily = detail.daily[0];

  const scene = resolveCityScene({
    city: detail.city,
    weatherCode: detail.current.weatherCode,
    temperatureC: detail.current.temperatureC,
    theme,
  });

  const activeBackdropImage = customPhoto || scene.imagePath;
  const displayName = getCityDisplayName(detail.city, locale);
  const displayRegion = getRegionDisplayName(detail.city, locale);

  const handleSavePhotoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = photoUrlInput.trim();
    if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
      setPhotoError("Please enter a valid http(s) image URL.");
      return;
    }
    try {
      localStorage.setItem(getCustomPhotoStorageKey(detail.city.slug), trimmed);
      setCustomPhoto(trimmed);
      setPhotoUrlInput("");
      setPhotoError(null);
      setPhotoModalOpen(false);
    } catch {
      setPhotoError("Storage limit reached.");
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      localStorage.setItem(getCustomPhotoStorageKey(detail.city.slug), dataUrl);
      setCustomPhoto(dataUrl);
      setPhotoModalOpen(false);
    } catch {
      setPhotoError("Could not process that image file.");
    }
  };

  const handleResetPhoto = () => {
    try {
      localStorage.removeItem(getCustomPhotoStorageKey(detail.city.slug));
    } catch {
      // ignore
    }
    setCustomPhoto(null);
    setPhotoUrlInput("");
    setPhotoError(null);
    setPhotoModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1E2E]/80 transition-colors hover:text-[#0284C7] dark:text-slate-300 dark:hover:text-[#2DD4BF]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.backToDashboard}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <VoiceBulletinButton detail={detail} />

          <ShareWeatherCardButton
            detail={detail}
            backdropImage={activeBackdropImage}
          />

          <button
            type="button"
            onClick={() => {
              setPhotoError(null);
              setPhotoModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Camera className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#2DD4BF]" />
            <span>{t.customizePhoto}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              toggleFavorite({
                slug: detail.city.slug,
                name: detail.city.name,
                nameFr: detail.city.nameFr,
                nameAr: detail.city.nameAr,
                regionName: detail.city.regionName,
                lat: detail.city.lat,
                lon: detail.city.lon,
                timezone: detail.city.timezone,
              })
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
              fav
                ? "border-[#C2410C]/35 bg-[#C2410C]/10 text-[#C2410C] dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300"
                : "border-sky-200/80 bg-white/85 text-[#0F1E2E] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
            )}
          >
            <Star
              className={cn(
                "h-3.5 w-3.5",
                fav &&
                  "fill-[#C2410C] text-[#C2410C] dark:fill-amber-400 dark:text-amber-400",
              )}
            />
            <span>{fav ? t.removeFromFavorites : t.addToFavorites}</span>
          </button>

          {isFeatured && (
            <Link
              href={`/compare?a=${detail.city.slug}&b=${detail.city.slug === "casablanca" ? "marrakech" : "casablanca"}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#0F1E2E] transition-colors hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{t.compareCities}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Customize City Photo Modal */}
      {photoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.customPhotoTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="glass-card w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0F1E2E] dark:text-white">
                {t.customPhotoTitle}
              </h2>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                aria-label={t.cancel}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePhotoUrl} className="space-y-3">
              <div>
                <label
                  htmlFor="custom-photo-url"
                  className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t.customPhotoUrlLabel}
                </label>
                <input
                  id="custom-photo-url"
                  type="url"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  placeholder={t.customPhotoUrlPlaceholder}
                  className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs text-[#0F1E2E] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7] dark:bg-[#2DD4BF] dark:text-[#071220]"
              >
                {t.savePhoto}
              </button>
            </form>

            <div className="border-t border-slate-200/70 pt-3 dark:border-slate-800">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 px-4 py-3 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-sky-100/70 dark:border-teal-400/35 dark:bg-slate-900/60 dark:text-[#2DD4BF]">
                <Upload className="h-4 w-4" />
                <span>{t.customPhotoUploadLabel}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUploadFile(e)}
                  className="hidden"
                />
              </label>
            </div>

            {photoError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {photoError}
              </p>
            )}

            <div className="flex items-center justify-between pt-1">
              {customPhoto ? (
                <button
                  type="button"
                  onClick={handleResetPhoto}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.resetPhoto}</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {detail.isStale && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t.staleBanner}</span>
        </div>
      )}

      {/* Dynamic Authentic City Scenic Hero Card */}
      <section className="group/city relative overflow-hidden rounded-3xl border border-white/70 shadow-[0_18px_50px_rgba(15,30,46,0.12)] dark:border-teal-300/20 dark:shadow-[0_20px_60px_rgba(2,8,20,0.6)]">
        <div
          role="img"
          aria-label={scene.alt[locale]}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover/city:scale-[1.03]"
          style={{
            backgroundImage: `url(${activeBackdropImage}), ${scene.fallbackGradient}`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#0F1E2E]/55 via-[#0F1E2E]/45 to-[#0F1E2E]/82 dark:from-[#071220]/70 dark:via-[#071220]/55 dark:to-[#071220]/88" />

        <AtmosphereLayer
          effect={scene.effect}
          isDark={theme === "dark"}
        />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2 text-start">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                  {displayName}
                </h1>
                <span className="rounded-lg border border-white/30 bg-white/15 px-2 py-0.5 font-mono text-xs font-bold text-white backdrop-blur-md">
                  {detail.city.regionCode}
                </span>
                <span className="rounded-lg bg-[#C2410C]/90 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
                  {t.regions[detail.city.region]}
                </span>
              </div>
              <p className="text-sm text-sky-100/90">
                {displayRegion}, {t.countryName} ·{" "}
                <span dir="ltr" className="inline-block font-mono text-xs">
                  {detail.city.lat.toFixed(2)}°N, {Math.abs(detail.city.lon).toFixed(2)}°W
                </span>
              </p>

              <div className="flex items-center gap-4 pt-2">
                <WeatherIcon
                  code={detail.current.weatherCode}
                  className="h-14 w-14 shrink-0 drop-shadow"
                />
                <div>
                  <div
                    dir="ltr"
                    className="inline-block font-mono text-5xl font-extrabold tracking-tight tabular-nums text-white drop-shadow-sm"
                  >
                    {formatTemperature(detail.current.temperatureC, units)}
                  </div>
                  <div className="text-sm text-sky-100/95">
                    {condition.label} · {t.feelsLike}{" "}
                    <span dir="ltr" className="inline-block font-mono font-semibold tabular-nums">
                      {formatTemperature(detail.current.feelsLikeC, units)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Frosted AQI Highlight Box */}
            <div className="flex flex-col gap-3 rounded-2xl border border-white/45 bg-white/85 p-5 text-start backdrop-blur-md dark:border-teal-300/20 dark:bg-slate-900/75 lg:min-w-[310px]">
              <div className="flex items-center justify-between gap-2">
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
                <div className="text-end font-mono text-xs text-slate-600 dark:text-slate-300">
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

      {/* Chergui Saharan Dust & UV Sun-Safety Card */}
      <CherguiUvCard
        pm10={detail.airQuality.pollutants.pm10}
        dust={detail.airQuality.pollutants.dust}
        currentUv={detail.current.uvIndex}
        dailyMaxUv={todayDaily?.uvIndexMax}
      />

      {/* Coastal & Wind Conditions + Solar Arc & Golden Hour */}
      <div
        className={cn(
          "grid grid-cols-1 gap-6",
          isCoastal ? "lg:grid-cols-2" : "",
        )}
      >
        {isCoastal && (
          <CoastalWindCard
            slug={detail.city.slug}
            windSpeedKmh={detail.current.windSpeedKmh}
            windGustsKmh={detail.current.windGustsKmh}
            windDirectionDeg={detail.current.windDirectionDeg}
            humidity={detail.current.humidity}
          />
        )}
        <SolarArcCard
          sunrise={todayDaily?.sunrise}
          sunset={todayDaily?.sunset}
        />
      </div>

      {/* Best Outdoor Window & Activity Planner */}
      <ActivityWindowCard hourly={detail.hourly} isCoastal={isCoastal} />

      {/* Daily Lifestyle & Comfort Guide */}
      <DailyLifestyleCard detail={detail} />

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
    <div className="rounded-xl border border-white/40 bg-white/80 p-3 text-start backdrop-blur-md dark:border-teal-300/15 dark:bg-slate-900/70">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
        {icon}
        <span>{label}</span>
      </div>
      <div
        dir="ltr"
        className="mt-1 inline-block font-mono text-sm font-bold tabular-nums text-[#0F1E2E] dark:text-white"
      >
        {value}
      </div>
    </div>
  );
}
