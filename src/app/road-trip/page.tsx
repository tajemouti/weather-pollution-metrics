import { RoadTripClient } from "@/components/RoadTripClient";

export const metadata = {
  title: "Morocco Road Trip Weather Corridor — AtlasAir Morocco",
  description:
    "Check live weather, crosswinds, Chergui dust visibility, and WHO air quality at every checkpoint along your Moroccan road trip.",
};

export default function RoadTripPage() {
  return <RoadTripClient />;
}
