import type { Region } from "@/types/weather";
import { getWeatherCondition } from "@/lib/aqi";

export type SceneKey =
  | "rockies-clear"
  | "prairies-sunny"
  | "vancouver-rain"
  | "winter-snow"
  | "aurora-night";

export type AtmosphereEffect = "clear" | "snow" | "rain" | "aurora";

export interface ScenicBackdrop {
  key: SceneKey;
  imagePath: string;
  alt: { en: string; fr: string };
  fallbackGradient: string;
  effect: AtmosphereEffect;
}

const SCENES: Record<SceneKey, ScenicBackdrop> = {
  "rockies-clear": {
    key: "rockies-clear",
    imagePath: "/images/scenes/rockies-clear.jpg",
    alt: {
      en: "Canadian Rockies under a crisp alpine sky",
      fr: "Les Rocheuses canadiennes sous un ciel alpin dégagé",
    },
    fallbackGradient:
      "linear-gradient(135deg, #0369a1 0%, #0284c7 45%, #38bdf8 100%)",
    effect: "clear",
  },
  "prairies-sunny": {
    key: "prairies-sunny",
    imagePath: "/images/scenes/prairies-sunny.jpg",
    alt: {
      en: "Sunlit Canadian prairies stretching to a clear horizon",
      fr: "Les Prairies canadiennes ensoleillées à perte de vue",
    },
    fallbackGradient:
      "linear-gradient(135deg, #0284c7 0%, #38bdf8 55%, #f59e0b 100%)",
    effect: "clear",
  },
  "vancouver-rain": {
    key: "vancouver-rain",
    imagePath: "/images/scenes/vancouver-rain.jpg",
    alt: {
      en: "Misty Pacific coastal evergreen mountains in light rain",
      fr: "Montagnes côtières brumeuses du Pacifique sous la pluie",
    },
    fallbackGradient:
      "linear-gradient(135deg, #1e3a5f 0%, #334155 55%, #0f172a 100%)",
    effect: "rain",
  },
  "winter-snow": {
    key: "winter-snow",
    imagePath: "/images/scenes/winter-snow.jpg",
    alt: {
      en: "Snow-covered Canadian alpine peaks and boreal spruce forest",
      fr: "Sommets alpins enneigés et forêt boréale canadienne",
    },
    fallbackGradient:
      "linear-gradient(135deg, #0c4a6e 0%, #38bdf8 55%, #e0f2fe 100%)",
    effect: "snow",
  },
  "aurora-night": {
    key: "aurora-night",
    imagePath: "/images/scenes/aurora-night.jpg",
    alt: {
      en: "Aurora Borealis over the Canadian northern wilderness",
      fr: "Aurores boréales au-dessus du Grand Nord canadien",
    },
    fallbackGradient:
      "linear-gradient(135deg, #06111e 0%, #0f2942 45%, #134e4a 100%)",
    effect: "aurora",
  },
};

export function getHeroScene(theme: "light" | "dark"): ScenicBackdrop {
  return theme === "dark" ? SCENES["aurora-night"] : SCENES["rockies-clear"];
}

export function resolveCityScene(params: {
  region: Region;
  weatherCode: number;
  temperatureC: number;
  theme: "light" | "dark";
}): ScenicBackdrop {
  const { region, weatherCode, temperatureC, theme } = params;
  const { icon } = getWeatherCondition(weatherCode);

  if (theme === "dark") {
    if (icon === "snow" || temperatureC <= -8) {
      return { ...SCENES["aurora-night"], effect: "snow" };
    }
    if (icon === "rain" || icon === "drizzle" || icon === "storm") {
      return { ...SCENES["aurora-night"], effect: "rain" };
    }
    return SCENES["aurora-night"];
  }

  if (icon === "snow" || temperatureC <= 0) {
    return SCENES["winter-snow"];
  }

  if (
    icon === "rain" ||
    icon === "drizzle" ||
    icon === "fog" ||
    icon === "storm"
  ) {
    return SCENES["vancouver-rain"];
  }

  if (region === "North") {
    return SCENES["aurora-night"];
  }

  if (region === "Prairies") {
    return SCENES["prairies-sunny"];
  }

  return SCENES["rockies-clear"];
}
