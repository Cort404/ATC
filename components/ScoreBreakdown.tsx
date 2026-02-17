"use client";

import { CriterionScore } from "@/types";

interface ScoreBreakdownProps {
  criteriaScores: CriterionScore[];
}

export default function ScoreBreakdown({ criteriaScores }: ScoreBreakdownProps) {
  if (!criteriaScores || criteriaScores.length === 0) return null;

  return (
    <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-5">
      <h4 className="text-white font-semibold text-sm uppercase tracking-widest mb-4">
        Score Breakdown
      </h4>
      <div className="space-y-4">
        {criteriaScores.map((c) => {
          const pct = c.maxPoints > 0 ? (c.score / c.maxPoints) * 100 : 0;
          const barColor =
            pct >= 90
              ? "bg-cockpit-green"
              : pct >= 70
              ? "bg-cockpit-blue"
              : pct >= 50
              ? "bg-cockpit-amber"
              : "bg-cockpit-red";
          const scoreColor =
            pct >= 90
              ? "text-cockpit-green"
              : pct >= 70
              ? "text-cockpit-blue"
              : pct >= 50
              ? "text-cockpit-amber"
              : "text-cockpit-red";

          return (
            <div key={c.criterionId}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-gray-300 text-sm font-medium">{c.label}</span>
                <span className={`text-sm font-bold tabular-nums ${scoreColor}`}>
                  {c.score}/{c.maxPoints}
                </span>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-cockpit-bg rounded-full h-1.5 mb-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {/* Per-criterion feedback */}
              {c.feedback && (
                <p className="text-cockpit-muted text-xs leading-snug">{c.feedback}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
