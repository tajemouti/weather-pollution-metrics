import type { MoroccanCity } from "@/types/weather";
import { getWeatherCondition } from "@/lib/aqi";
import { getRegionFallbackImage } from "@/lib/cities";

export type AtmosphereEffect = "clear" | "snow" | "rain" | "night";

export interface ScenicBackdrop {
  imagePath: string;
  alt: { en: string; fr: string };
  fallbackGradient: string;
  effect: AtmosphereEffect;
}

const ATLAS_DAY_HERO: ScenicBackdrop = {
  imagePath: "/images/scenes/atlas-day.jpg",
  alt: {
    en: "High Atlas Mountains of Morocco under a clear sunlit sky",
    fr: "Montagnes du Haut Atlas au Maroc sous un ciel ensoleillé",
  },
  fallbackGradient:
    "linear-gradient(135deg, #0369a1 0%, #0284c7 48%, #c2410c 100%)",
  effect: "clear",
};

const SAHARA_NIGHT_HERO: ScenicBackdrop = {
  imagePath: "/images/scenes/sahara-night.jpg",
  alt: {
    en: "Starry night over Moroccan Sahara dunes and Atlas ridges",
    fr: "Nuit étoilée au-dessus des dunes du Sahara marocain et de l'Atlas",
  },
  fallbackGradient:
    "linear-gradient(135deg, #071220 0%, #172554 50%, #7c2d12 100%)",
  effect: "night",
};

export function getHeroScene(theme: "light" | "dark"): ScenicBackdrop {
  return theme === "dark" ? SAHARA_NIGHT_HERO : ATLAS_DAY_HERO;
}

export function resolveCityScene(params: {
  city: MoroccanCity;
  weatherCode: number;
  temperatureC: number;
  theme: "light" | "dark";
}): ScenicBackdrop {
  const { city, weatherCode, temperatureC, theme } = params;
  const { icon } = getWeatherCondition(weatherCode);

  let effect: AtmosphereEffect = theme === "dark" ? "night" : "clear";
  if (icon === "snow" || temperatureC <= 0) {
    effect = "snow";
  } else if (
    icon === "rain" ||
    icon === "drizzle" ||
    icon === "fog" ||
    icon === "storm"
  ) {
    effect = "rain";
  }

  const imagePath = city.imagePath || getRegionFallbackImage(city.region);

  return {
    imagePath,
    alt: {
      en: `${city.name}, ${city.regionName}, Morocco`,
      fr: `${city.nameFr}, ${city.regionNameFr}, Maroc`,
    },
    fallbackGradient:
      theme === "dark"
        ? SAHARA_NIGHT_HERO.fallbackGradient
        : ATLAS_DAY_HERO.fallbackGradient,
    effect,
  };
}
