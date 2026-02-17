"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Scenario, TrainingPhase, GradingResult } from "@/types";
import ATCPlayer from "@/components/ATCPlayer";
import PushToTalkButton from "@/components/PushToTalkButton";
import GradingResults from "@/components/GradingResults";

interface TrainingClientProps {
  scenario: Scenario;
}

const difficultyColors = {
  beginner: "text-cockpit-green border-cockpit-green",
  intermediate: "text-cockpit-amber border-cockpit-amber",
  advanced: "text-cockpit-red border-cockpit-red",
};

export default function TrainingClient({ scenario }: TrainingClientProps) {
  const [phase, setPhase] = useState<TrainingPhase>("intro");
  const [transcript, setTranscript] = useState<string>("");
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>("");

  // Step 1 → 2: user played ATC
  const handlePlaybackComplete = useCallback(() => {
    if (phase === "intro") setPhase("listening");
  }, [phase]);

  // Step 2 → 3: recording complete, send to Whisper
  const handleRecordingComplete = useCallback(
    async (audioBlob: Blob, mimeType: string) => {
      setPhase("processing");
      setError(null);
      setStatusText("Transcribing your response…");

      try {
        // Convert blob to base64
        const arrayBuffer = await audioBlob.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");

        const transcribeRes = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioBase64: base64, mimeType }),
        });

        const transcribeData = await transcribeRes.json();

        if (!transcribeRes.ok || transcribeData.error) {
          throw new Error(transcribeData.error || "Transcription failed");
        }

        const userTranscript: string = transcribeData.transcript;
        setTranscript(userTranscript);
        setStatusText("Grading your readback…");

        // Step 3: grade with Claude
        const gradeRes = await fetch("/api/grade", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: userTranscript, scenarioId: scenario.id }),
        });

        const gradeData = await gradeRes.json();

        if (!gradeRes.ok || gradeData.error) {
          throw new Error(gradeData.error || "Grading failed");
        }

        setGradingResult(gradeData.result);
        setPhase("results");
        setStatusText("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unexpected error occurred");
        setPhase("listening"); // Go back to listening so they can try again
        setStatusText("");
      }
    },
    [scenario.id]
  );

  const handleTryAgain = useCallback(() => {
    setPhase("listening");
    setTranscript("");
    setGradingResult(null);
    setError(null);
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-cockpit-muted mb-6">
        <Link href="/scenarios" className="hover:text-white transition-colors">
          Scenarios
        </Link>
        <span>/</span>
        <span className="text-white">{scenario.title}</span>
      </div>

      {/* Scenario header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-2xl font-black text-white leading-tight">{scenario.title}</h1>
          <span
            className={`text-xs font-semibold border rounded px-2 py-0.5 capitalize shrink-0 ${
              difficultyColors[scenario.difficulty]
            }`}
          >
            {scenario.difficulty}
          </span>
        </div>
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
      </div>

      {/* Phase steps indicator */}
      <div className="flex items-center gap-2 mb-8">
        {(["intro", "listening", "recording", "processing", "results"] as TrainingPhase[]).map(
          (p, i) => {
            const labels: Record<TrainingPhase, string> = {
              intro: "Context",
              listening: "Listen",
              recording: "Respond",
              processing: "Grading",
              results: "Results",
            };
            const currentIdx = ["intro", "listening", "recording", "processing", "results"].indexOf(
              phase
            );
            const isDone = i < currentIdx;
            const isCurrent = p === phase;
            return (
              <div key={p} className="flex items-center gap-2">
                <div
                  className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${
                    isDone
                      ? "bg-cockpit-green text-black"
                      : isCurrent
                      ? "bg-cockpit-blue text-white"
                      : "bg-cockpit-border text-cockpit-muted"
                  }`}
                >
                  {isDone ? "✓" : i + 1}
                </div>
                <span
                  className={`text-xs hidden sm:block ${
                    isCurrent ? "text-white" : isDone ? "text-cockpit-green" : "text-cockpit-muted"
                  }`}
                >
                  {labels[p]}
                </span>
                {i < 4 && (
                  <div
                    className={`w-6 h-px ${isDone ? "bg-cockpit-green" : "bg-cockpit-border"}`}
                  />
                )}
              </div>
            );
          }
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="border border-cockpit-red bg-red-950/50 rounded-lg px-4 py-3 mb-6">
          <p className="text-cockpit-red text-sm font-semibold">Error</p>
          <p className="text-gray-300 text-sm">{error}</p>
          {error.includes("API key") && (
            <p className="text-gray-400 text-xs mt-2">
              Add your keys to <code className="text-cockpit-green">.env.local</code> and restart
              the dev server.
            </p>
          )}
        </div>
      )}

      {/* ─── RESULTS phase ─── */}
      {phase === "results" && gradingResult ? (
        <GradingResults result={gradingResult} onTryAgain={handleTryAgain} />
      ) : (
        <div className="space-y-6">
          {/* Situation context */}
          <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-5">
            <h3 className="text-cockpit-amber text-xs font-semibold uppercase tracking-widest mb-3">
              Situation
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">{scenario.context}</p>
            <div className="mt-3 pt-3 border-t border-cockpit-border flex items-center gap-2">
              <span className="text-cockpit-muted text-xs">Aircraft:</span>
              <span className="text-cockpit-green font-mono text-sm font-semibold">
                {scenario.callsign}
              </span>
            </div>
          </div>

          {/* ATC Player */}
          <ATCPlayer script={scenario.atcScript} onPlaybackComplete={handlePlaybackComplete} />

          {/* PTT section */}
          <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-6">
            <h3 className="text-cockpit-amber text-xs font-semibold uppercase tracking-widest mb-2 text-center">
              Your Response
            </h3>
            <p className="text-gray-400 text-sm text-center mb-6">
              {phase === "intro"
                ? "Play the ATC transmission above first."
                : "Hold the button and speak your readback."}
            </p>

            {/* Processing spinner */}
            {phase === "processing" ? (
              <div className="flex flex-col items-center gap-4 py-6">
                <div className="w-16 h-16 border-4 border-cockpit-border border-t-cockpit-blue rounded-full animate-spin" />
                <p className="text-gray-300 text-sm">{statusText}</p>
              </div>
            ) : (
              <PushToTalkButton
                onRecordingComplete={handleRecordingComplete}
                disabled={phase === "intro"}
              />
            )}

            {/* Show transcription if available */}
            {transcript && phase !== "results" && (
              <div className="mt-4 pt-4 border-t border-cockpit-border">
                <p className="text-cockpit-muted text-xs mb-1">Transcribed:</p>
                <p className="text-gray-300 text-sm font-mono">&ldquo;{transcript}&rdquo;</p>
              </div>
            )}
          </div>

          {/* Grading criteria preview */}
          <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-5">
            <h3 className="text-cockpit-amber text-xs font-semibold uppercase tracking-widest mb-3">
              Grading Criteria
            </h3>
            <div className="space-y-2">
              {scenario.gradingCriteria.map((c) => (
                <div key={c.id} className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-gray-300 text-sm">
                      {c.label}
                      {c.isCritical && (
                        <span className="ml-2 text-cockpit-red text-xs font-semibold">
                          ⚠ CRITICAL
                        </span>
                      )}
                    </span>
                    <p className="text-cockpit-muted text-xs">{c.description}</p>
                  </div>
                  <span className="text-cockpit-muted text-xs shrink-0">{c.maxPoints}pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
