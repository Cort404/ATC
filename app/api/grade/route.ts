import { NextRequest, NextResponse } from "next/server";
import { GradeRequest, GradeResponse, GradingResult } from "@/types";
import { getScenarioById } from "@/lib/scenarios";

export async function POST(req: NextRequest): Promise<NextResponse<GradeResponse>> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey || apiKey === "your-anthropic-api-key-here") {
    return NextResponse.json(
      {
        result: buildErrorResult("Anthropic API key not configured. Add ANTHROPIC_API_KEY to .env.local"),
        error: "Anthropic API key not configured",
      },
      { status: 503 }
    );
  }

  try {
    const { transcript, scenarioId }: GradeRequest = await req.json();

    if (!transcript || !scenarioId) {
      return NextResponse.json(
        { result: buildErrorResult("Missing transcript or scenarioId"), error: "Bad request" },
        { status: 400 }
      );
    }

    const scenario = getScenarioById(scenarioId);
    if (!scenario) {
      return NextResponse.json(
        { result: buildErrorResult("Unknown scenario"), error: "Scenario not found" },
        { status: 404 }
      );
    }

    const criteriaText = scenario.gradingCriteria
      .map(
        (c) =>
          `- ${c.label} (${c.maxPoints} pts${c.isCritical ? ", CRITICAL" : ""}): ${c.description}`
      )
      .join("\n");

    const prompt = `You are an expert FAA-certified flight instructor evaluating a student pilot's ATC radio readback.

SCENARIO CONTEXT:
${scenario.context}

ATC SAID:
"${scenario.atcScript}"

EXPECTED CORRECT RESPONSE:
"${scenario.expectedResponse}"

STUDENT'S ACTUAL RESPONSE:
"${transcript}"

GRADING CRITERIA (evaluate each individually):
${criteriaText}

INSTRUCTIONS:
1. Score each criterion honestly from 0 to its max points.
2. If ANY critical criterion is read back incorrectly (wrong number, missing entirely), set criticalError to a description of the error.
3. Calculate overall score as sum of criterion scores out of 100.
4. Assign letter grade: 90-100=A, 80-89=B, 70-79=C, 60-69=D, below 60=F.
5. If criticalError is present, cap score at 59 (automatic F) regardless of other scores.
6. Write concise, specific feedback — praise what was correct, explain what was wrong.

Respond ONLY with valid JSON matching this exact structure (no markdown, no extra text):
{
  "overallScore": <number 0-100>,
  "letterGrade": "<A|B|C|D|F>",
  "passed": <true if score >= 70 and no critical error, else false>,
  "criticalError": "<string describing critical error, or null if none>",
  "feedback": "<1-3 sentence overall feedback>",
  "criteriaScores": [
    {
      "criterionId": "<id>",
      "label": "<label>",
      "score": <number>,
      "maxPoints": <number>,
      "feedback": "<specific feedback for this criterion>"
    }
  ]
}`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-20241022",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Claude API error:", errorText);
      return NextResponse.json(
        { result: buildErrorResult(`Claude API error: ${response.status}`), error: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content = data.content?.[0]?.text || "";

    let parsed: Partial<GradingResult>;
    try {
      parsed = JSON.parse(content);
    } catch {
      console.error("Failed to parse Claude response:", content);
      return NextResponse.json(
        { result: buildErrorResult("Invalid response from grading API"), error: "Parse error" },
        { status: 500 }
      );
    }

    const result: GradingResult = {
      overallScore: parsed.overallScore ?? 0,
      letterGrade: parsed.letterGrade ?? "F",
      passed: parsed.passed ?? false,
      criticalError: parsed.criticalError ?? undefined,
      feedback: parsed.feedback ?? "",
      idealResponse: scenario.expectedResponse,
      userResponse: transcript,
      criteriaScores: parsed.criteriaScores ?? [],
    };

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Grading error:", error);
    return NextResponse.json(
      { result: buildErrorResult("Internal server error during grading"), error: String(error) },
      { status: 500 }
    );
  }
}

function buildErrorResult(message: string): GradingResult {
  return {
    overallScore: 0,
    letterGrade: "F",
    passed: false,
    feedback: message,
    idealResponse: "",
    userResponse: "",
    criteriaScores: [],
  };
}
