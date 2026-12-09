import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from "lucide-react";
import { getWeatherCondition } from "@/lib/aqi";
import { cn } from "@/lib/utils";

interface WeatherIconProps {
  code: number;
  className?: string;
}

export function WeatherIcon({ code, className }: WeatherIconProps) {
  const { icon } = getWeatherCondition(code);

  switch (icon) {
    case "sun":
      return <Sun className={cn("text-amber-400", className)} />;
    case "cloud-sun":
      return <CloudSun className={cn("text-amber-300", className)} />;
    case "cloud":
      return <Cloud className={cn("text-slate-400", className)} />;
    case "fog":
      return <CloudFog className={cn("text-slate-400", className)} />;
    case "drizzle":
      return <CloudDrizzle className={cn("text-sky-400", className)} />;
    case "rain":
      return <CloudRain className={cn("text-sky-500", className)} />;
    case "snow":
      return <CloudSnow className={cn("text-cyan-300", className)} />;
    case "storm":
      return <CloudLightning className={cn("text-indigo-400", className)} />;
  }
}
