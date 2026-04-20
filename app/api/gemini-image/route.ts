// app/api/gemini-image/route.ts
/**
 * Gemini Image Generation API Route
 * Generates podcast thumbnails using Google Gemini Imagen API
 */

import { NextRequest, NextResponse } from "next/server";
import { generateImage, base64ToBlob } from "@/lib/gemini-image";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/gemini-image
 * Generates an image using Google Gemini API
 *
 * Request body:
 * {
 *   prompt: string;
 *   aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
 *   negativePrompt?: string;
 * }
 *
 * Response: PNG image file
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
    const { prompt, aspectRatio = "1:1", negativePrompt } = body;

    // Validate required fields
    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required and must be a string" },
        { status: 400 }
      );
    }

    // Validate prompt length
    if (prompt.length < 3) {
      return NextResponse.json(
        { error: "Prompt must be at least 3 characters long" },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { error: "Prompt must be 1000 characters or less" },
        { status: 400 }
      );
    }

    // Validate aspect ratio
    const validAspectRatios = ["1:1", "16:9", "9:16", "4:3", "3:4"];
    if (aspectRatio && !validAspectRatios.includes(aspectRatio)) {
      return NextResponse.json(
        {
          error: `Invalid aspect ratio. Must be one of: ${validAspectRatios.join(", ")}`,
        },
        { status: 400 }
      );
    }

    console.log(
      `[Gemini Image] Generating image with prompt: "${prompt.substring(0, 50)}..."`
    );

    // Generate image (returns base64 encoded image)
    const base64Image = await generateImage({
      prompt,
      aspectRatio,
    });

    // Convert base64 to blob
    const imageBlob = base64ToBlob(base64Image, "image/png");

    console.log(
      `[Gemini Image] Generated image size: ${imageBlob.size} bytes`
    );

    // Convert blob to ArrayBuffer
    const arrayBuffer = await imageBlob.arrayBuffer();

    // Return image file
    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Length": arrayBuffer.byteLength.toString(),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[Gemini Image] Error:", error);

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

      // Region/availability error
      if (error.message.includes("not available")) {
        return NextResponse.json(
          {
            error:
              "Image generation is not available. This feature may not be available in your region or requires additional API access.",
          },
          { status: 503 }
        );
      }

      // General error
      return NextResponse.json(
        { error: `Failed to generate image: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}