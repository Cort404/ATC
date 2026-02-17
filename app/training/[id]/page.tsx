import { notFound } from "next/navigation";
import { getScenarioById, scenarios } from "@/lib/scenarios";
import TrainingClient from "./TrainingClient";

interface PageProps {
  params: { id: string };
}

// Generate static params for all scenarios (optional — works without it too)
export async function generateStaticParams() {
  return scenarios.map((s) => ({ id: s.id }));
}

export default function TrainingPage({ params }: PageProps) {
  const scenario = getScenarioById(params.id);
  if (!scenario) notFound();

  return <TrainingClient scenario={scenario} />;
}
