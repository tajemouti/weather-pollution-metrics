"use client";

import { CityErrorView } from "@/components/CityErrorView";

export default function CityErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CityErrorView onRetry={reset} />;
}
