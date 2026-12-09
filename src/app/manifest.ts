import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AeroNorth Canada — Weather & Air Quality Intelligence",
    short_name: "AeroNorth CA",
    description:
      "Real-time Canadian weather telemetry, WHO 2021 air quality benchmarking, interactive forecasts, and AI environmental advisories.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F8FB",
    theme_color: "#0284C7",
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
