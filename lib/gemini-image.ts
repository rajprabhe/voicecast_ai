// // lib/gemini-image.ts
// /**
//  * Gemini Image Generation Implementation
//  * Uses Gemini 2.5 Flash Image model (aka "nano banana")
//  * for native image generation capabilities
//  */

// import { GoogleGenAI } from "@google/genai";

// export interface GenerateImageParams {
//   prompt: string;
//   aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4" | "3:2" | "2:3" | "21:9" | "9:21" | "4:5" | "5:4";
// }

// /**
//  * Generates an image using Gemini 2.5 Flash Image model
//  * Returns base64 encoded PNG image
//  */
// export async function generateImage({
//   prompt,
//   aspectRatio = "1:1",
// }: GenerateImageParams): Promise<string> {
//   const apiKey = process.env.GEMINI_API_KEY;

//   if (!apiKey) {
//     throw new Error(
//       "GEMINI_API_KEY is not configured in environment variables"
//     );
//   }

//   try {
//     const ai = new GoogleGenAI({ apiKey });

//     // Construct the full prompt with podcast thumbnail context
//     const fullPrompt = `Create a professional podcast thumbnail image. ${prompt}. Make it eye-catching, modern, and suitable for a podcast cover. High quality, vibrant colors, professional design.`;

//     // Generate image using Gemini 2.5 Flash Image
//     const response = await ai.models.generateContent({
//       model: "gemini-2.0-flash-preview-image-generation",
//       // model: "gemini-2.5-flash-image",
//       contents: fullPrompt,
//       config: {
//         responseModalities: ["IMAGE", "TEXT"],
//       },
//     });

//     // Extract image data from response
//     const imageData =
//       response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

//     if (!imageData) {
//       throw new Error("No image data received from Gemini API");
//     }

//     // Return base64 encoded image data
//     return imageData;
//   } catch (error) {
//     console.error("Error generating image with Gemini:", error);

//     // If image generation fails, provide helpful error message
//     if (error instanceof Error) {
//       if (
//         error.message.includes("not available") ||
//         error.message.includes("not supported")
//       ) {
//         throw new Error(
//           "Image generation is not available in this region or with this API key. Please check Gemini API documentation or use the OpenAI fallback."
//         );
//       }
//       throw new Error(`Failed to generate image: ${error.message}`);
//     }

//     throw new Error("Failed to generate image: Unknown error");
//   }
// }

// /**
//  * Converts base64 image data to Blob
//  */
// export function base64ToBlob(
//   base64Data: string,
//   contentType: string = "image/png"
// ): Blob {
//   const byteCharacters = atob(base64Data);
//   const byteNumbers = new Array(byteCharacters.length);

//   for (let i = 0; i < byteCharacters.length; i++) {
//     byteNumbers[i] = byteCharacters.charCodeAt(i);
//   }

//   const byteArray = new Uint8Array(byteNumbers);
//   return new Blob([byteArray], { type: contentType });
// }

// /**
//  * Image generation presets for common podcast types
//  */
// export const IMAGE_PRESETS = {
//   professional: {
//     prompt:
//       "Clean, professional design with bold typography and modern colors",
//   },
//   creative: {
//     prompt:
//       "Creative, artistic design with vibrant colors and unique illustrations",
//   },
//   minimal: {
//     prompt: "Minimalist, elegant design with simple shapes and muted colors",
//   },
//   tech: {
//     prompt:
//       "Modern tech-style design with gradients, geometric shapes, and futuristic elements",
//   },
//   podcast: {
//     prompt:
//       "Podcast-style design with microphone elements, sound waves, and bold text",
//   },
// } as const;

// lib/gemini-image.ts
import { GoogleGenAI } from "@google/genai";

export interface GenerateImageParams {
  prompt: string;
  aspectRatio?: "1:1" | "16:9" | "9:16" | "4:3" | "3:4";
}

/**
 * Generates an image using Gemini 2.0 Flash image generation model.
 * IMPORTANT: This model requires responseModalities: ["TEXT", "IMAGE"]
 * Using only ["IMAGE"] causes a 401/400 rejection from the API.
 */
export async function generateImage({
  prompt,
  aspectRatio = "1:1",
}: GenerateImageParams): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in environment variables",
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const fullPrompt = `Create a professional podcast thumbnail image. ${prompt}. Make it eye-catching, modern, and suitable for a podcast cover. High quality, vibrant colors, professional design.`;

  let lastError: Error | null = null;

  // Retry up to 3 times for transient errors
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`[Gemini Image] Attempt ${attempt}/3...`);

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-preview-image-generation",
        contents: fullPrompt,
        config: {
          // MUST include both TEXT and IMAGE — IMAGE alone causes 401
          responseModalities: ["TEXT", "IMAGE"],
        },
      });

      // Response can have multiple parts (text + image).
      // We need to find the image part specifically by checking mimeType.
      const parts = response.candidates?.[0]?.content?.parts ?? [];

      let imageData: string | undefined;
      for (const part of parts) {
        if (part.inlineData?.mimeType?.startsWith("image/")) {
          imageData = part.inlineData.data;
          break;
        }
      }

      if (!imageData) {
        throw new Error("No image data received from Gemini API");
      }

      console.log(`[Gemini Image] Success on attempt ${attempt}`);
      return imageData;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[Gemini Image] Attempt ${attempt} failed:`,
        lastError.message,
      );

      // Don't retry auth errors — they won't fix themselves
      if (
        lastError.message.includes("API key") ||
        lastError.message.includes("authentication") ||
        lastError.message.includes("401") ||
        lastError.message.includes("403")
      ) {
        break;
      }

      // Wait before retrying (exponential backoff: 1s, 2s)
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
      }
    }
  }

  // Surface a clean error message
  const msg = lastError?.message ?? "Unknown error";
  if (msg.includes("not available") || msg.includes("not supported")) {
    throw new Error(
      "Image generation is not available for this API key. Ensure billing is enabled and the key has access to gemini-2.0-flash-preview-image-generation.",
    );
  }
  throw new Error(`Failed to generate image: ${msg}`);
}

/**
 * Converts base64 image data to Blob
 */
export function base64ToBlob(
  base64Data: string,
  contentType: string = "image/png",
): Blob {
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: contentType });
}
