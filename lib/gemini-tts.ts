// import { GoogleGenAI } from "@google/genai";

// // Complete list of all 30 Gemini TTS voices
// export type GeminiVoice =
//   | "Puck"
//   | "Charon"
//   | "Kore"
//   | "Fenrir"
//   | "Aoede"
//   | "Leda"
//   | "Zephyr"
//   | "Sulafat"
//   | "Achird"
//   | "Callirhoe"
//   | "Despina"
//   | "Vindemiatrix"
//   | "Achernar"
//   | "Enceladus"
//   | "Erinome"
//   | "Orus"
//   | "Iapetus"
//   | "Rasalgethi"
//   | "Autonoe"
//   | "Laomedeia"
//   | "Pulcherrima"
//   | "Sadachbia"
//   | "Gacrux"
//   | "Algieba"
//   | "Alnilam"
//   | "Algenib"
//   | "Schedar"
//   | "Zubenelgenubi"
//   | "Sadaltager"
//   | "Umbriel";

// export interface GenerateSpeechParams {
//   text: string;
//   voiceName: GeminiVoice;
//   stylePrompt?: string;
// }

// /**
//  * Converts L16 PCM audio data to WAV format
//  * Returns ArrayBuffer for consistency with OpenAI TTS pattern
//  */
// function convertL16ToWav(
//   data: string,
//   channels: number = 1,
//   sampleRate: number = 24000,
//   sampleWidth: number = 2
// ): ArrayBuffer {
//   // Decode base64 to Uint8Array
//   const binaryString = atob(data);
//   const inputData = new Uint8Array(binaryString.length);
//   for (let i = 0; i < binaryString.length; i++) {
//     inputData[i] = binaryString.charCodeAt(i);
//   }

//   // WAV header parameters
//   const bitsPerSample = sampleWidth * 8;
//   const blockAlign = channels * sampleWidth;
//   const byteRate = sampleRate * blockAlign;
//   const dataSize = inputData.length;
//   const fileSize = 36 + dataSize;

//   // Create WAV header (44 bytes)
//   const header = new Uint8Array(44);
//   const view = new DataView(header.buffer);

//   // Helper function to write string to DataView
//   const writeString = (offset: number, str: string) => {
//     for (let i = 0; i < str.length; i++) {
//       view.setUint8(offset + i, str.charCodeAt(i));
//     }
//   };

//   // RIFF chunk descriptor
//   writeString(0, "RIFF");
//   view.setUint32(4, fileSize, true);
//   writeString(8, "WAVE");

//   // fmt sub-chunk
//   writeString(12, "fmt ");
//   view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
//   view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
//   view.setUint16(22, channels, true);
//   view.setUint32(24, sampleRate, true);
//   view.setUint32(28, byteRate, true);
//   view.setUint16(32, blockAlign, true);
//   view.setUint16(34, bitsPerSample, true);

//   // data sub-chunk
//   writeString(36, "data");
//   view.setUint32(40, dataSize, true);

//   // Combine header with audio data
//   const wavData = new Uint8Array(header.length + inputData.length);
//   wavData.set(header, 0);
//   wavData.set(inputData, header.length);

//   // Return as ArrayBuffer
//   return wavData.buffer;
// }

// /**
//  * Generates speech using Google Gemini TTS API
//  * Returns ArrayBuffer following OpenAI TTS pattern
//  */
// export async function generateSpeech({
//   text,
//   voiceName,
//   stylePrompt,
// }: GenerateSpeechParams): Promise<ArrayBuffer> {
//   const apiKey = process.env.GEMINI_API_KEY;

//   if (!apiKey) {
//     throw new Error(
//       "GEMINI_API_KEY is not configured in environment variables"
//     );
//   }

//   try {
//     const ai = new GoogleGenAI({ apiKey });

//     // Construct the prompt with optional style guidance
//     const prompt = stylePrompt ? `${stylePrompt}\n\n${text}` : text;

//     // Generate audio using Gemini 2.5 Flash TTS
//     const response = await ai.models.generateContent({
//       model: "gemini-2.5-flash-preview-tts",
//       contents: [
//         {
//           parts: [{ text: prompt }],
//         },
//       ],
//       config: {
//         responseModalities: ["AUDIO"],
//         speechConfig: {
//           voiceConfig: {
//             prebuiltVoiceConfig: {
//               voiceName: voiceName,
//             },
//           },
//         },
//       },
//     });

//     // Extract audio data from response
//     const audioData =
//       response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

//     if (!audioData) {
//       throw new Error("No audio data received from Gemini API");
//     }

//     // Convert L16 PCM to WAV format and return as ArrayBuffer
//     const wavArrayBuffer = convertL16ToWav(audioData);

//     return wavArrayBuffer;
//   } catch (error) {
//     console.error("Error generating speech with Gemini TTS:", error);
//     throw new Error(
//       `Failed to generate speech: ${error instanceof Error ? error.message : "Unknown error"}`
//     );
//   }
// }

// /**
//  * Calculates the duration of audio in seconds from a WAV ArrayBuffer
//  */
// export function getAudioDuration(arrayBuffer: ArrayBuffer): number {
//   const view = new DataView(arrayBuffer);

//   // Read sample rate from WAV header (bytes 24-27, little-endian)
//   const sampleRate = view.getUint32(24, true);

//   // Read byte rate from WAV header (bytes 28-31, little-endian)
//   const byteRate = view.getUint32(28, true);

//   // Read data size from WAV header (bytes 40-43, little-endian)
//   const dataSize = view.getUint32(40, true);

//   // Calculate duration: data size / byte rate
//   const duration = dataSize / byteRate;

//   return duration;
// }

// /**
//  * Generates multi-speaker dialogue audio
//  * Useful for podcast conversations with multiple voices
//  */
// export async function generateMultiSpeakerAudio(
//   dialogue: Array<{ speaker: string; voiceName: GeminiVoice; text: string }>,
//   stylePrompts?: Record<string, string>
// ): Promise<ArrayBuffer> {
//   const apiKey = process.env.GEMINI_API_KEY;

//   if (!apiKey) {
//     throw new Error(
//       "GEMINI_API_KEY is not configured in environment variables"
//     );
//   }

//   try {
//     const ai = new GoogleGenAI({ apiKey });

//     // Format the dialogue text
//     const dialogueText = dialogue
//       .map((line) => `${line.speaker}: ${line.text}`)
//       .join("\n");

//     // Create speaker voice configs
//     const speakerVoiceConfigs = dialogue.map((line) => ({
//       speaker: line.speaker,
//       voiceConfig: {
//         prebuiltVoiceConfig: {
//           voiceName: line.voiceName,
//         },
//       },
//     }));

//     // Remove duplicate speakers
//     const uniqueSpeakers = speakerVoiceConfigs.filter(
//       (config, index, self) =>
//         index === self.findIndex((c) => c.speaker === config.speaker)
//     );

//     const response = await ai.models.generateContent({
//       model: "gemini-2.5-flash-preview-tts",
//       contents: [
//         {
//           parts: [{ text: `TTS the following conversation:\n${dialogueText}` }],
//         },
//       ],
//       config: {
//         responseModalities: ["AUDIO"],
//         speechConfig: {
//           multiSpeakerVoiceConfig: {
//             speakerVoiceConfigs: uniqueSpeakers,
//           },
//         },
//       },
//     });

//     const audioData =
//       response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

//     if (!audioData) {
//       throw new Error("No audio data received from Gemini API");
//     }

//     const wavArrayBuffer = convertL16ToWav(audioData);

//     return wavArrayBuffer;
//   } catch (error) {
//     console.error("Error generating multi-speaker audio:", error);
//     throw new Error(
//       `Failed to generate multi-speaker audio: ${error instanceof Error ? error.message : "Unknown error"}`
//     );
//   }
// }

// /**
//  * Voice characteristics for UI display (complete list of 30 voices)
//  */
// export const GEMINI_VOICES = {
//   // Popular voices
//   Puck: {
//     name: "Puck",
//     description: "Upbeat and energetic",
//     bestFor: "Entertainment, dynamic content",
//   },
//   Charon: {
//     name: "Charon",
//     description: "Informative and clear",
//     bestFor: "Professional content, news",
//   },
//   Kore: {
//     name: "Kore",
//     description: "Firm and confident",
//     bestFor: "Business, presentations",
//   },
//   Fenrir: {
//     name: "Fenrir",
//     description: "Excitable and dynamic",
//     bestFor: "High-energy content",
//   },
//   Aoede: {
//     name: "Aoede",
//     description: "Breezy and natural",
//     bestFor: "Casual, friendly narration",
//   },

//   // Warm and Friendly
//   Leda: {
//     name: "Leda",
//     description: "Youthful and energetic",
//     bestFor: "Youth content",
//   },
//   Zephyr: {
//     name: "Zephyr",
//     description: "Bright and cheerful",
//     bestFor: "Positive content",
//   },
//   Sulafat: {
//     name: "Sulafat",
//     description: "Warm and welcoming",
//     bestFor: "Hospitality content",
//   },
//   Achird: {
//     name: "Achird",
//     description: "Friendly and approachable",
//     bestFor: "Customer service",
//   },

//   // Calm and Soothing
//   Callirhoe: {
//     name: "Callirhoe",
//     description: "Easy-going and relaxed",
//     bestFor: "Meditation, relaxation",
//   },
//   Despina: {
//     name: "Despina",
//     description: "Smooth and flowing",
//     bestFor: "Audiobooks, narration",
//   },
//   Vindemiatrix: {
//     name: "Vindemiatrix",
//     description: "Gentle and kind",
//     bestFor: "Children's content",
//   },
//   Achernar: {
//     name: "Achernar",
//     description: "Soft and gentle",
//     bestFor: "Calm content",
//   },
//   Enceladus: {
//     name: "Enceladus",
//     description: "Breathy and soft",
//     bestFor: "Intimate content",
//   },

//   // Professional and Clear
//   Erinome: {
//     name: "Erinome",
//     description: "Clear and precise",
//     bestFor: "Instructions, educational",
//   },
//   Orus: {
//     name: "Orus",
//     description: "Firm and decisive",
//     bestFor: "Leadership content",
//   },
//   Iapetus: {
//     name: "Iapetus",
//     description: "Clear and articulate",
//     bestFor: "Professional narration",
//   },
//   Rasalgethi: {
//     name: "Rasalgethi",
//     description: "Informative and professional",
//     bestFor: "News, reports",
//   },

//   // Expressive and Lively
//   Autonoe: {
//     name: "Autonoe",
//     description: "Bright and optimistic",
//     bestFor: "Motivational content",
//   },
//   Laomedeia: {
//     name: "Laomedeia",
//     description: "Upbeat and lively",
//     bestFor: "Social media, vlogs",
//   },
//   Pulcherrima: {
//     name: "Pulcherrima",
//     description: "Forward and expressive",
//     bestFor: "Drama, theatrical",
//   },
//   Sadachbia: {
//     name: "Sadachbia",
//     description: "Lively and animated",
//     bestFor: "Entertainment, comedy",
//   },

//   // Mature and Experienced
//   Gacrux: {
//     name: "Gacrux",
//     description: "Mature and experienced",
//     bestFor: "Documentary, historical",
//   },
//   Algieba: {
//     name: "Algieba",
//     description: "Smooth and pleasant",
//     bestFor: "Radio, podcasts",
//   },
//   Alnilam: {
//     name: "Alnilam",
//     description: "Firm and strong",
//     bestFor: "Action, adventure",
//   },

//   // Distinctive
//   Algenib: {
//     name: "Algenib",
//     description: "Gravelly texture",
//     bestFor: "Character voices",
//   },
//   Schedar: {
//     name: "Schedar",
//     description: "Distinctive character",
//     bestFor: "Audiobooks, storytelling",
//   },
//   Zubenelgenubi: {
//     name: "Zubenelgenubi",
//     description: "Unique tone",
//     bestFor: "Special effects",
//   },
//   Sadaltager: {
//     name: "Sadaltager",
//     description: "Varied expression",
//     bestFor: "Varied content",
//   },
//   Umbriel: {
//     name: "Umbriel",
//     description: "Smooth delivery",
//     bestFor: "General purpose",
//   },
// } as const;

// lib/gemini-tts.ts
import { GoogleGenAI } from "@google/genai";

export type GeminiVoice =
  | "Puck"
  | "Charon"
  | "Kore"
  | "Fenrir"
  | "Aoede"
  | "Leda"
  | "Zephyr"
  | "Sulafat"
  | "Achird"
  | "Callirhoe"
  | "Despina"
  | "Vindemiatrix"
  | "Achernar"
  | "Enceladus"
  | "Erinome"
  | "Orus"
  | "Iapetus"
  | "Rasalgethi"
  | "Autonoe"
  | "Laomedeia"
  | "Pulcherrima"
  | "Sadachbia"
  | "Gacrux"
  | "Algieba"
  | "Alnilam"
  | "Algenib"
  | "Schedar"
  | "Zubenelgenubi"
  | "Sadaltager"
  | "Umbriel";

export interface GenerateSpeechParams {
  text: string;
  voiceName: GeminiVoice;
  stylePrompt?: string;
}

/**
 * Converts L16 PCM audio data to WAV format.
 * Gemini TTS returns raw PCM — we wrap it in a WAV header so browsers can play it.
 */
function convertL16ToWav(
  data: string,
  channels: number = 1,
  sampleRate: number = 24000,
  sampleWidth: number = 2,
): ArrayBuffer {
  const binaryString = atob(data);
  const inputData = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    inputData[i] = binaryString.charCodeAt(i);
  }

  const bitsPerSample = sampleWidth * 8;
  const blockAlign = channels * sampleWidth;
  const byteRate = sampleRate * blockAlign;
  const dataSize = inputData.length;

  const header = new Uint8Array(44);
  const view = new DataView(header.buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  const wavData = new Uint8Array(44 + inputData.length);
  wavData.set(header, 0);
  wavData.set(inputData, 44);
  return wavData.buffer;
}

/**
 * Generates speech using Google Gemini TTS API.
 * Retries up to 3 times on transient 500 INTERNAL errors (common with preview models).
 */
export async function generateSpeech({
  text,
  voiceName,
  stylePrompt,
}: GenerateSpeechParams): Promise<ArrayBuffer> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in environment variables",
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = stylePrompt ? `${stylePrompt}\n\n${text}` : text;

  let lastError: Error | null = null;

  // Retry up to 3 times — Gemini 2.5 Flash TTS preview returns 500 INTERNAL
  // occasionally due to model instability; a simple retry resolves it most of the time.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(
        `[Gemini TTS] Attempt ${attempt}/3, voice: ${voiceName}, chars: ${text.length}`,
      );

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const audioData =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!audioData) {
        throw new Error("No audio data received from Gemini API");
      }

      console.log(`[Gemini TTS] Success on attempt ${attempt}`);
      return convertL16ToWav(audioData);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[Gemini TTS] Attempt ${attempt} failed:`,
        lastError.message,
      );

      // Don't retry auth errors
      if (
        lastError.message.includes("API key") ||
        lastError.message.includes("authentication") ||
        lastError.message.includes("401") ||
        lastError.message.includes("403")
      ) {
        break;
      }

      // Exponential backoff: 1s then 3s before retrying
      if (attempt < 3) {
        const delay = attempt === 1 ? 1000 : 3000;
        console.log(`[Gemini TTS] Retrying in ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  throw new Error(
    `Failed to generate speech: ${lastError?.message ?? "Unknown error"}`,
  );
}

/**
 * Calculates audio duration in seconds from a WAV ArrayBuffer.
 */
export function getAudioDuration(arrayBuffer: ArrayBuffer): number {
  const view = new DataView(arrayBuffer);
  const byteRate = view.getUint32(28, true);
  const dataSize = view.getUint32(40, true);
  return dataSize / byteRate;
}

/**
 * Generates multi-speaker dialogue audio.
 */
export async function generateMultiSpeakerAudio(
  dialogue: Array<{ speaker: string; voiceName: GeminiVoice; text: string }>,
): Promise<ArrayBuffer> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in environment variables",
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const dialogueText = dialogue
    .map((line) => `${line.speaker}: ${line.text}`)
    .join("\n");

  const uniqueSpeakers = dialogue
    .filter(
      (c, i, self) => i === self.findIndex((x) => x.speaker === c.speaker),
    )
    .map((line) => ({
      speaker: line.speaker,
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: line.voiceName },
      },
    }));

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [
      { parts: [{ text: `TTS the following conversation:\n${dialogueText}` }] },
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        multiSpeakerVoiceConfig: { speakerVoiceConfigs: uniqueSpeakers },
      },
    },
  });

  const audioData =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!audioData) throw new Error("No audio data received from Gemini API");
  return convertL16ToWav(audioData);
}

export const GEMINI_VOICES = {
  Puck: {
    name: "Puck",
    description: "Upbeat and energetic",
    bestFor: "Entertainment, dynamic content",
  },
  Charon: {
    name: "Charon",
    description: "Informative and clear",
    bestFor: "Professional content, news",
  },
  Kore: {
    name: "Kore",
    description: "Firm and confident",
    bestFor: "Business, presentations",
  },
  Fenrir: {
    name: "Fenrir",
    description: "Excitable and dynamic",
    bestFor: "High-energy content",
  },
  Aoede: {
    name: "Aoede",
    description: "Breezy and natural",
    bestFor: "Casual, friendly narration",
  },
  Leda: {
    name: "Leda",
    description: "Youthful and energetic",
    bestFor: "Youth content",
  },
  Zephyr: {
    name: "Zephyr",
    description: "Bright and cheerful",
    bestFor: "Positive content",
  },
  Sulafat: {
    name: "Sulafat",
    description: "Warm and welcoming",
    bestFor: "Hospitality content",
  },
  Achird: {
    name: "Achird",
    description: "Friendly and approachable",
    bestFor: "Customer service",
  },
  Callirhoe: {
    name: "Callirhoe",
    description: "Easy-going and relaxed",
    bestFor: "Meditation, relaxation",
  },
  Despina: {
    name: "Despina",
    description: "Smooth and flowing",
    bestFor: "Audiobooks, narration",
  },
  Vindemiatrix: {
    name: "Vindemiatrix",
    description: "Gentle and kind",
    bestFor: "Children's content",
  },
  Achernar: {
    name: "Achernar",
    description: "Soft and gentle",
    bestFor: "Calm content",
  },
  Enceladus: {
    name: "Enceladus",
    description: "Breathy and soft",
    bestFor: "Intimate content",
  },
  Erinome: {
    name: "Erinome",
    description: "Clear and precise",
    bestFor: "Instructions, educational",
  },
  Orus: {
    name: "Orus",
    description: "Firm and decisive",
    bestFor: "Leadership content",
  },
  Iapetus: {
    name: "Iapetus",
    description: "Clear and articulate",
    bestFor: "Professional narration",
  },
  Rasalgethi: {
    name: "Rasalgethi",
    description: "Informative and professional",
    bestFor: "News, reports",
  },
  Autonoe: {
    name: "Autonoe",
    description: "Bright and optimistic",
    bestFor: "Motivational content",
  },
  Laomedeia: {
    name: "Laomedeia",
    description: "Upbeat and lively",
    bestFor: "Social media, vlogs",
  },
  Pulcherrima: {
    name: "Pulcherrima",
    description: "Forward and expressive",
    bestFor: "Drama, theatrical",
  },
  Sadachbia: {
    name: "Sadachbia",
    description: "Lively and animated",
    bestFor: "Entertainment, comedy",
  },
  Gacrux: {
    name: "Gacrux",
    description: "Mature and experienced",
    bestFor: "Documentary, historical",
  },
  Algieba: {
    name: "Algieba",
    description: "Smooth and pleasant",
    bestFor: "Radio, podcasts",
  },
  Alnilam: {
    name: "Alnilam",
    description: "Firm and strong",
    bestFor: "Action, adventure",
  },
  Algenib: {
    name: "Algenib",
    description: "Gravelly texture",
    bestFor: "Character voices",
  },
  Schedar: {
    name: "Schedar",
    description: "Distinctive character",
    bestFor: "Audiobooks, storytelling",
  },
  Zubenelgenubi: {
    name: "Zubenelgenubi",
    description: "Unique tone",
    bestFor: "Special effects",
  },
  Sadaltager: {
    name: "Sadaltager",
    description: "Varied expression",
    bestFor: "Varied content",
  },
  Umbriel: {
    name: "Umbriel",
    description: "Smooth delivery",
    bestFor: "General purpose",
  },
} as const;
