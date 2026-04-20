// app/api/gemini-tts/route.ts
/**
 * Gemini TTS API Route
 * Following the same pattern as OpenAI TTS API route in the original podcastr project
 * Returns audio as ArrayBuffer wrapped in Response
 */

import { NextRequest, NextResponse } from "next/server";
import {
  generateSpeech,
  getAudioDuration,
  type GeminiVoice,
} from "@/lib/gemini-tts";

export const runtime = "nodejs";
export const maxDuration = 60;

// Complete list of all 30 valid Gemini TTS voices
const VALID_VOICES: GeminiVoice[] = [
  "Puck",
  "Charon",
  "Kore",
  "Fenrir",
  "Aoede",
  "Leda",
  "Zephyr",
  "Sulafat",
  "Achird",
  "Callirhoe",
  "Despina",
  "Vindemiatrix",
  "Achernar",
  "Enceladus",
  "Erinome",
  "Orus",
  "Iapetus",
  "Rasalgethi",
  "Autonoe",
  "Laomedeia",
  "Pulcherrima",
  "Sadachbia",
  "Gacrux",
  "Algieba",
  "Alnilam",
  "Algenib",
  "Schedar",
  "Zubenelgenubi",
  "Sadaltager",
  "Umbriel",
];

/**
 * POST /api/gemini-tts
 * Generates speech audio using Google Gemini TTS API
 *
 * Request body:
 * {
 *   text: string;
 *   voiceName: GeminiVoice;
 *   stylePrompt?: string;
 * }
 *
 * Response: audio/wav file with duration in headers
 */
export async function POST(req: NextRequest) {
  try {
    // Validate API key
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    // Parse request body
    const body = await req.json();
    const { text, voiceName, stylePrompt } = body;

    // Validate required fields
    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required and must be a string" },
        { status: 400 }
      );
    }

    if (!voiceName || typeof voiceName !== "string") {
      return NextResponse.json(
        { error: "Voice name is required and must be a string" },
        { status: 400 }
      );
    }

    // Validate voice name against all 30 available voices
    if (!VALID_VOICES.includes(voiceName as GeminiVoice)) {
      return NextResponse.json(
        {
          error: `Invalid voice name: "${voiceName}". Must be one of: ${VALID_VOICES.join(", ")}`,
          validVoices: VALID_VOICES,
        },
        { status: 400 }
      );
    }

    // Validate text length
    if (text.length > 4000) {
      return NextResponse.json(
        { error: "Text must be 4000 characters or less" },
        { status: 400 }
      );
    }

    console.log(
      `[Gemini TTS] Generating speech: ${text.length} chars, voice: ${voiceName}`
    );

    // Generate speech (returns ArrayBuffer)
    const audioArrayBuffer = await generateSpeech({
      text,
      voiceName: voiceName as GeminiVoice,
      stylePrompt,
    });

    // Calculate audio duration
    const duration = getAudioDuration(audioArrayBuffer);
    console.log(`[Gemini TTS] Generated: ${duration.toFixed(2)}s`);

    // Return audio file with metadata (following OpenAI pattern)
    return new Response(audioArrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": audioArrayBuffer.byteLength.toString(),
        "X-Audio-Duration": duration.toString(),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[Gemini TTS] Error:", error);

    if (error instanceof Error) {
      // Rate limiting
      if (
        error.message.includes("rate limit") ||
        error.message.includes("quota")
      ) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }

      // Authentication error
      if (
        error.message.includes("API key") ||
        error.message.includes("authentication")
      ) {
        return NextResponse.json(
          { error: "Invalid API key configuration" },
          { status: 401 }
        );
      }

      // General error
      return NextResponse.json(
        { error: `Failed to generate speech: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}