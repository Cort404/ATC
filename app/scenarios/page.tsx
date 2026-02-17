import { scenarios } from "@/lib/scenarios";
import ScenarioCard from "@/components/ScenarioCard";
import { Difficulty } from "@/types";

const difficultyOrder: Difficulty[] = ["beginner", "intermediate", "advanced"];

export default function ScenariosPage() {
  // Group by difficulty
  const grouped = difficultyOrder.map((level) => ({
    level,
    items: scenarios.filter((s) => s.difficulty === level),
  }));

  const difficultyLabel: Record<Difficulty, string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };

  const difficultyDesc: Record<Difficulty, string> = {
    beginner: "Simple readbacks — frequency changes, taxi instructions",
    intermediate: "Full clearances, multi-element readbacks",
    advanced: "Complex procedures, time-critical calls",
  };

  const totalCount = scenarios.length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-2">Training Scenarios</h1>
        <p className="text-gray-400">
          {totalCount} scenario{totalCount !== 1 ? "s" : ""} available. Select one to begin.
        </p>
      </div>

      {/* Quick tip */}
      <div className="border border-cockpit-amber/30 bg-cockpit-panel rounded-lg px-4 py-3 mb-8 flex gap-3 items-start">
        <span className="text-cockpit-amber text-lg mt-0.5">💡</span>
        <div>
          <p className="text-cockpit-amber text-sm font-semibold">Pro tip</p>
          <p className="text-gray-400 text-sm">
            Start with <span className="text-white">Beginner</span> scenarios before moving to full IFR clearances. Always listen to the full ATC transmission before pressing Push to Talk.
          </p>
        </div>
      </div>

      {/* Grouped list */}
      {grouped.map(({ level, items }) => {
        if (items.length === 0) return null;
        return (
          <div key={level} className="mb-10">
            <div className="flex items-baseline gap-3 mb-4">
              <h2 className="text-white font-bold text-lg">{difficultyLabel[level]}</h2>
              <span className="text-gray-500 text-sm">{difficultyDesc[level]}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((scenario) => (
                <ScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
