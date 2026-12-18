import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AtlasAir Morocco — Weather & Air Quality Intelligence",
    short_name: "AtlasAir MA",
    description:
      "Real-time Moroccan weather telemetry, WHO 2021 air quality benchmarking, Saharan dust & UV advisories, and 7-day forecasts across Morocco.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F7F9",
    theme_color: "#0369A1",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
