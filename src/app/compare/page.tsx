import { fetchAllFeaturedCities } from "@/lib/open-meteo";
import { CompareClient } from "@/components/CompareClient";
import type { CitySummary } from "@/types/weather";

export const revalidate = 600;

interface ComparePageProps {
  searchParams: Promise<{ a?: string; b?: string }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const { a, b } = await searchParams;
  let cities: CitySummary[] = [];

  try {
    cities = await fetchAllFeaturedCities();
  } catch {
    cities = [];
  }

  return (
    <CompareClient
      cities={cities}
      initialSlugA={a}
      initialSlugB={b}
    />
  );
}
