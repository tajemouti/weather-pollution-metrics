import { fetchAllFeaturedCities } from "@/lib/open-meteo";
import { DashboardClient } from "@/components/DashboardClient";
import type { CitySummary } from "@/types/weather";

export const revalidate = 600;

export default async function HomePage() {
  let cities: CitySummary[] = [];
  let initialError: string | null = null;

  try {
    cities = await fetchAllFeaturedCities();
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : "Unable to load live Canadian telemetry right now.";
  }

  return <DashboardClient initialCities={cities} initialError={initialError} />;
}
