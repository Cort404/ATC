"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface PushToTalkButtonProps {
  onRecordingComplete: (audioBlob: Blob, mimeType: string) => void;
  disabled?: boolean;
}

export default function PushToTalkButton({ onRecordingComplete, disabled }: PushToTalkButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Detect supported MIME type
  const getSupportedMimeType = () => {
    const types = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg", "audio/mp4"];
    return types.find((t) => MediaRecorder.isTypeSupported(t)) || "";
  };

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setHasPermission(true);
      return stream;
    } catch {
      setHasPermission(false);
      return null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (disabled) return;

    let stream = streamRef.current;
    if (!stream) {
      stream = await requestPermission();
      if (!stream) return;
    }

    chunksRef.current = [];
    const mimeType = getSupportedMimeType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const finalMime = mimeType || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: finalMime });
      if (blob.size > 0) {
        onRecordingComplete(blob, finalMime);
      }
    };

    recorder.start(100); // Collect data every 100ms
    mediaRecorderRef.current = recorder;
    setIsRecording(true);
    setRecordingTime(0);

    timerRef.current = setInterval(() => {
      setRecordingTime((t) => t + 1);
    }, 1000);
  }, [disabled, onRecordingComplete, requestPermission]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Mouse events
  const handleMouseDown = () => startRecording();
  const handleMouseUp = () => stopRecording();

  // Touch events for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    startRecording();
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    stopRecording();
  };

  // Keyboard: spacebar hold
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.repeat && !isRecording && !disabled) {
        e.preventDefault();
        startRecording();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && isRecording) {
        e.preventDefault();
        stopRecording();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isRecording, disabled, startRecording, stopRecording]);

  if (hasPermission === false) {
    return (
      <div className="text-center p-6 border border-cockpit-red rounded-lg bg-cockpit-panel">
        <p className="text-cockpit-red font-semibold mb-2">Microphone Access Denied</p>
        <p className="text-gray-400 text-sm">
          Please allow microphone access in your browser settings and reload the page.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Main PTT button */}
      <div className="relative">
        {isRecording && (
          <>
            {/* Pulsing rings */}
            <span className="absolute inset-0 rounded-full border-4 border-cockpit-red opacity-75 animate-ping" />
            <span className="absolute inset-0 rounded-full border-2 border-cockpit-red opacity-40 animate-ping" style={{ animationDelay: "0.3s" }} />
          </>
        )}
        <button
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={isRecording ? handleMouseUp : undefined}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          disabled={disabled}
          aria-label={isRecording ? "Recording — release to stop" : "Hold to talk"}
          className={`
            relative w-36 h-36 rounded-full font-bold text-white transition-all duration-150 select-none
            ${disabled
              ? "bg-cockpit-muted cursor-not-allowed opacity-40"
              : isRecording
              ? "bg-cockpit-red scale-110 shadow-[0_0_40px_rgba(255,68,68,0.6)] border-4 border-red-300"
              : "bg-cockpit-border hover:bg-gray-600 border-4 border-cockpit-muted hover:border-gray-400 cursor-pointer active:scale-95"
            }
          `}
        >
          <div className="flex flex-col items-center gap-1">
            {isRecording ? (
              <>
                <span className="text-3xl">🎙️</span>
                <span className="text-xs font-semibold tracking-widest">RECORDING</span>
                <span className="text-xs tabular-nums">
                  {String(Math.floor(recordingTime / 60)).padStart(2, "0")}:
                  {String(recordingTime % 60).padStart(2, "0")}
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl">🎙️</span>
                <span className="text-xs font-semibold tracking-widest">PUSH TO</span>
                <span className="text-xs font-semibold tracking-widest">TALK</span>
              </>
            )}
          </div>
        </button>
      </div>

      {/* Recording indicator dot */}
      {isRecording && (
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cockpit-red animate-pulse" />
          <span className="text-cockpit-red text-sm font-semibold">LIVE</span>
        </div>
      )}

      <p className="text-cockpit-muted text-xs text-center">
        Hold button or hold <kbd className="bg-cockpit-border text-gray-300 px-1.5 py-0.5 rounded text-xs font-mono">Space</kbd> to record
      </p>
    </div>
  );
}
