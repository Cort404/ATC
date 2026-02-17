"use client";

import Link from "next/link";
import { Scenario } from "@/types";

interface ScenarioCardProps {
  scenario: Scenario;
}

const difficultyColors = {
  beginner: "text-cockpit-green border-cockpit-green",
  intermediate: "text-cockpit-amber border-cockpit-amber",
  advanced: "text-cockpit-red border-cockpit-red",
};

const categoryIcons: Record<string, string> = {
  clearance: "📋",
  ground: "🛞",
  tower: "🗼",
  approach: "📡",
  departure: "🛫",
  atis: "📻",
};

export default function ScenarioCard({ scenario }: ScenarioCardProps) {
  const diffClass = difficultyColors[scenario.difficulty];

  return (
    <Link href={`/training/${scenario.id}`}>
      <div className="group relative border border-cockpit-border bg-cockpit-panel rounded-lg p-5 hover:border-cockpit-blue transition-all duration-200 cursor-pointer hover:bg-[#0f1e3a]">
        {/* Top row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl" role="img" aria-label={scenario.category}>
              {categoryIcons[scenario.category] ?? "🎙️"}
            </span>
            <div>
              <h3 className="text-white font-semibold text-base leading-tight">
                {scenario.title}
              </h3>
              <p className="text-cockpit-muted text-xs mt-0.5 capitalize">
                {scenario.category.replace("-", " ")}
              </p>
            </div>
          </div>
          <span
            className={`text-xs font-semibold border rounded px-2 py-0.5 capitalize shrink-0 ml-3 ${diffClass}`}
          >
            {scenario.difficulty}
          </span>
        </div>

        {/* Context excerpt */}
        <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 mb-4">
          {scenario.context}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {scenario.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-cockpit-border text-cockpit-muted rounded px-2 py-0.5"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Hover arrow */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-cockpit-blue opacity-0 group-hover:opacity-100 transition-opacity text-lg">
          →
        </div>
      </div>
    </Link>
  );
}
