import { NextRequest, NextResponse } from "next/server";
import { TranscribeResponse } from "@/types";

export async function POST(req: NextRequest): Promise<NextResponse<TranscribeResponse>> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey === "your-openai-api-key-here") {
    return NextResponse.json(
      { transcript: "", error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env.local" },
      { status: 503 }
    );
  }

  try {
    const { audioBase64, mimeType } = await req.json();

    if (!audioBase64) {
      return NextResponse.json({ transcript: "", error: "No audio data provided" }, { status: 400 });
    }

    // Convert base64 to Buffer then to Blob for the FormData
    const audioBuffer = Buffer.from(audioBase64, "base64");
    const blob = new Blob([audioBuffer], { type: mimeType || "audio/webm" });

    // Determine file extension from mime type
    const ext = (mimeType || "audio/webm").split("/")[1]?.split(";")[0] || "webm";

    const formData = new FormData();
    formData.append("file", blob, `recording.${ext}`);
    formData.append("model", "whisper-1");
    formData.append("language", "en");

    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Whisper API error:", errorText);
      return NextResponse.json(
        { transcript: "", error: `Whisper API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({ transcript: data.text || "" });
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json(
      { transcript: "", error: "Internal server error during transcription" },
      { status: 500 }
    );
  }
}
