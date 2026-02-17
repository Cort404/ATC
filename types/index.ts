// Core scenario type
export interface Scenario {
  id: string;
  title: string;
  category: ScenarioCategory;
  difficulty: Difficulty;
  context: string;          // Situation description shown to user
  atcScript: string;        // What ATC says (used for TTS)
  expectedResponse: string; // Ideal pilot readback
  gradingCriteria: GradingCriterion[];
  callsign: string;         // Aircraft callsign for this scenario
  tags: string[];
}

export type ScenarioCategory =
  | "clearance"
  | "ground"
  | "tower"
  | "approach"
  | "departure"
  | "atis";

export type Difficulty = "beginner" | "intermediate" | "advanced";

// Individual grading criterion
export interface GradingCriterion {
  id: string;
  label: string;
  description: string;
  maxPoints: number;
  isCritical?: boolean; // Critical errors = auto-fail
}

// Result from Claude grading
export interface GradingResult {
  overallScore: number;      // 0–100
  letterGrade: string;       // A, B, C, D, F
  criteriaScores: CriterionScore[];
  feedback: string;          // General narrative feedback
  idealResponse: string;     // The expected correct response
  userResponse: string;      // Transcribed user speech
  criticalError?: string;    // If a critical error was found
  passed: boolean;
}

export interface CriterionScore {
  criterionId: string;
  label: string;
  score: number;
  maxPoints: number;
  feedback: string;
}

// API request/response types
export interface TranscribeRequest {
  audioBase64: string;
  mimeType: string;
}

export interface TranscribeResponse {
  transcript: string;
  error?: string;
}

export interface GradeRequest {
  transcript: string;
  scenarioId: string;
}

export interface GradeResponse {
  result: GradingResult;
  error?: string;
}

// Training session state (client-side)
export type TrainingPhase =
  | "intro"       // Showing scenario context
  | "listening"   // User playing ATC audio
  | "recording"   // PTT held, recording in progress
  | "processing"  // Sending to APIs
  | "results";    // Showing graded results
