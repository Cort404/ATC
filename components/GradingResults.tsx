"use client";

import { GradingResult } from "@/types";
import ScoreBreakdown from "./ScoreBreakdown";

interface GradingResultsProps {
  result: GradingResult;
  onTryAgain: () => void;
}

const gradeColors: Record<string, string> = {
  A: "text-cockpit-green",
  B: "text-cockpit-blue",
  C: "text-cockpit-amber",
  D: "text-orange-400",
  F: "text-cockpit-red",
};

const gradeGlow: Record<string, string> = {
  A: "shadow-[0_0_30px_rgba(0,255,136,0.3)]",
  B: "shadow-[0_0_30px_rgba(30,144,255,0.3)]",
  C: "shadow-[0_0_30px_rgba(255,183,0,0.3)]",
  D: "shadow-[0_0_20px_rgba(251,146,60,0.2)]",
  F: "shadow-[0_0_30px_rgba(255,68,68,0.3)]",
};

export default function GradingResults({ result, onTryAgain }: GradingResultsProps) {
  const gradeColor = gradeColors[result.letterGrade] || "text-white";
  const glowClass = gradeGlow[result.letterGrade] || "";

  return (
    <div className="space-y-5">
      {/* Score header */}
      <div className={`border border-cockpit-border bg-cockpit-panel rounded-lg p-6 text-center ${glowClass}`}>
        <div className="flex items-center justify-center gap-6 mb-4">
          {/* Letter grade */}
          <div className={`text-7xl font-black ${gradeColor}`}>{result.letterGrade}</div>
          {/* Numeric score */}
          <div>
            <div className="text-4xl font-bold text-white">
              {result.overallScore}
              <span className="text-xl text-cockpit-muted">/100</span>
            </div>
            <div className={`text-sm font-semibold mt-1 ${result.passed ? "text-cockpit-green" : "text-cockpit-red"}`}>
              {result.passed ? "✓ PASSED" : "✗ NOT PASSED"}
            </div>
          </div>
        </div>

        {/* Score bar */}
        <div className="w-full bg-cockpit-bg rounded-full h-3 mb-4 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              result.overallScore >= 90
                ? "bg-cockpit-green"
                : result.overallScore >= 70
                ? "bg-cockpit-blue"
                : result.overallScore >= 60
                ? "bg-cockpit-amber"
                : "bg-cockpit-red"
            }`}
            style={{ width: `${result.overallScore}%` }}
          />
        </div>

        {/* Critical error banner */}
        {result.criticalError && (
          <div className="bg-red-950 border border-cockpit-red rounded-lg px-4 py-3 mb-3">
            <p className="text-cockpit-red font-semibold text-sm">
              ⚠ Critical Error: {result.criticalError}
            </p>
          </div>
        )}

        {/* General feedback */}
        <p className="text-gray-300 text-sm leading-relaxed">{result.feedback}</p>
      </div>

      {/* Transcript comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-4">
          <h4 className="text-cockpit-amber text-xs font-semibold uppercase tracking-widest mb-2">
            Your Response
          </h4>
          <p className="text-gray-300 text-sm font-mono leading-relaxed">
            &ldquo;{result.userResponse}&rdquo;
          </p>
        </div>
        <div className="border border-cockpit-green bg-cockpit-panel rounded-lg p-4">
          <h4 className="text-cockpit-green text-xs font-semibold uppercase tracking-widest mb-2">
            Ideal Response
          </h4>
          <p className="text-gray-300 text-sm font-mono leading-relaxed">
            &ldquo;{result.idealResponse}&rdquo;
          </p>
        </div>
      </div>

      {/* Criterion breakdown */}
      <ScoreBreakdown criteriaScores={result.criteriaScores} />

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onTryAgain}
          className="flex-1 bg-cockpit-panel border border-cockpit-border hover:border-cockpit-blue text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Try Again
        </button>
        <a
          href="/scenarios"
          className="flex-1 text-center bg-cockpit-blue hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Other Scenarios
        </a>
      </div>
    </div>
  );
}
