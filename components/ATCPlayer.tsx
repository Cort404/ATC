"use client";

import { useState, useCallback } from "react";

interface ATCPlayerProps {
  script: string;
  onPlaybackComplete?: () => void;
}

export default function ATCPlayer({ script, onPlaybackComplete }: ATCPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  const speak = useCallback(() => {
    if (!("speechSynthesis" in window)) {
      alert("Web Speech API not supported in this browser.");
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 1.1;   // Slightly faster — controllers speak quickly
    utterance.pitch = 0.85; // Slightly lower — radio voice feel
    utterance.volume = 1.0;

    // Prefer a male en-US voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("male")
    ) || voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => {
      setIsPlaying(false);
      setHasPlayed(true);
      onPlaybackComplete?.();
    };
    utterance.onerror = () => {
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
  }, [script, onPlaybackComplete]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, []);

  return (
    <div className="border border-cockpit-border bg-cockpit-panel rounded-lg p-5">
      <div className="flex items-center gap-3 mb-4">
        {/* Animated radio icon */}
        <div className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 ${
          isPlaying ? "border-cockpit-green animate-pulse" : "border-cockpit-muted"
        }`}>
          <span className="text-xl">📻</span>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm">ATC Transmission</h3>
          <p className="text-cockpit-muted text-xs">
            {isPlaying ? "Transmitting…" : hasPlayed ? "Replay available" : "Ready to play"}
          </p>
        </div>
        {isPlaying && (
          <div className="ml-auto flex gap-1 items-end h-5">
            {[2, 4, 3, 5, 2].map((h, i) => (
              <span
                key={i}
                className="block w-1 bg-cockpit-green rounded-full animate-pulse"
                style={{ height: `${h * 4}px`, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* ATC script (visible for reference) */}
      <div className="bg-cockpit-bg rounded p-3 mb-4 border border-cockpit-border">
        <p className="text-gray-300 text-sm font-mono leading-relaxed">
          &ldquo;{script}&rdquo;
        </p>
      </div>

      <div className="flex gap-3">
        {!isPlaying ? (
          <button
            onClick={speak}
            className="flex-1 flex items-center justify-center gap-2 bg-cockpit-blue hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span>▶</span>
            <span>{hasPlayed ? "Replay ATC" : "Play ATC"}</span>
          </button>
        ) : (
          <button
            onClick={stop}
            className="flex-1 flex items-center justify-center gap-2 bg-cockpit-muted hover:bg-gray-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <span>■</span>
            <span>Stop</span>
          </button>
        )}
      </div>

      <p className="text-cockpit-muted text-xs mt-3 text-center">
        Powered by Web Speech API (TTS placeholder — real audio clips coming soon)
      </p>
    </div>
  );
}
