// // components/GeneratePodcast.tsx
// "use client";

// import { useState } from "react";
// import { useMutation } from "convex/react";
// import { Loader } from "lucide-react";

// import { api } from "@/convex/_generated/api";
// import { GeneratePodcastProps } from "@/types";

// import { Button } from "./ui/button";
// import { Label } from "./ui/label";
// import { Textarea } from "./ui/textarea";
// import { useToast } from "./ui/use-toast";

// const useGeneratePodcast = ({
//   setAudio,
//   voiceType,
//   voicePrompt,
//   setAudioStorageId,
// }: GeneratePodcastProps) => {
//   const [isGenerating, setIsGenerating] = useState(false);
//   const { toast } = useToast();

//   const getAudioUrl = useMutation(api.podcasts.getUrl);
//   const generateUploadUrl = useMutation(api.files.generateUploadUrl);

//   const generatePodcast = async () => {
//     setIsGenerating(true);
//     setAudio("");

//     if (!voicePrompt) {
//       toast({
//         title: "Please provide a voiceType to generate a podcast",
//       });
//       setIsGenerating(false);
//       return;
//     }

//     try {
//       // Call our new Gemini TTS API endpoint
//       const response = await fetch("/api/gemini-tts", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           text: voicePrompt,
//           voiceName: voiceType, // Now using Gemini voice names
//         }),
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.error || "Failed to generate podcast");
//       }

//       // Get audio duration from response headers
//       const audioDuration = parseFloat(
//         response.headers.get("X-Audio-Duration") || "0"
//       );

//       // Convert response to blob
//       const blob = await response.blob();

//       // Create a file from the blob
//       const fileName = `podcast-${Date.now()}.wav`;
//       const file = new File([blob], fileName, { type: "audio/wav" });

//       // Get upload URL
//       const uploadUrl = await generateUploadUrl();

//       // Upload the file
//       const uploadResponse = await fetch(uploadUrl, {
//         method: "POST",
//         headers: { "Content-Type": file.type },
//         body: file,
//       });

//       const { storageId } = await uploadResponse.json();

//       // Get the URL for the uploaded audio
//       const audioUrl = await getAudioUrl({ storageId });

//       setAudio(audioUrl!);
//       setAudioStorageId(storageId);
//       setIsGenerating(false);

//       toast({
//         title: "Podcast generated successfully",
//       });
//     } catch (error) {
//       console.error("Error generating podcast:", error);
//       toast({
//         title: "Error generating podcast",
//         description:
//           error instanceof Error ? error.message : "Please try again",
//         variant: "destructive",
//       });
//       setIsGenerating(false);
//     }
//   };

//   return { isGenerating, generatePodcast };
// };

// const GeneratePodcast = (props: GeneratePodcastProps) => {
//   const { isGenerating, generatePodcast } = useGeneratePodcast(props);

//   return (
//     <div>
//       <div className="flex flex-col gap-2.5">
//         <Label className="text-16 font-bold text-white-1">
//           AI Prompt to generate Podcast
//         </Label>
//         <Textarea
//           className="input-class font-light focus-visible:ring-offset-orange-1"
//           placeholder="Provide text to generate audio"
//           rows={5}
//           value={props.voicePrompt}
//           onChange={(e) => props.setVoicePrompt(e.target.value)}
//         />
//       </div>
//       <div className="mt-5 w-full max-w-[200px]">
//         <Button
//           type="submit"
//           className="text-16 bg-orange-1 py-4 font-bold text-white-1"
//           onClick={generatePodcast}
//         >
//           {isGenerating ? (
//             <>
//               Generating
//               <Loader size={20} className="animate-spin ml-2" />
//             </>
//           ) : (
//             "Generate"
//           )}
//         </Button>
//       </div>
//       {props.audio && (
//         <audio
//           controls
//           src={props.audio}
//           autoPlay
//           className="mt-5"
//           onLoadedMetadata={(e) =>
//             props.setAudioDuration(e.currentTarget.duration)
//           }
//         />
//       )}
//     </div>
//   );
// };

// export default GeneratePodcast;

// components/GeneratePodcast.tsx
"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Loader } from "lucide-react";

import { api } from "@/convex/_generated/api";
import { GeneratePodcastProps } from "@/types";

import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { useToast } from "./ui/use-toast";

const useGeneratePodcast = ({
  setAudio,
  voiceType,
  voicePrompt,
  setAudioStorageId,
  setAudioDuration,
}: GeneratePodcastProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const getAudioUrl = useMutation(api.podcasts.getUrl);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const generatePodcast = async () => {
    setIsGenerating(true);
    setAudio("");

    // ✅ FIX 1: Validate voice prompt
    if (!voicePrompt || voicePrompt.trim() === "") {
      toast({
        title: "Please provide text to generate a podcast",
        variant: "destructive",
      });
      setIsGenerating(false);
      return;
    }

    // ✅ FIX 2: Validate voice type
    if (!voiceType) {
      toast({
        title: "Please select an AI voice",
        variant: "destructive",
      });
      setIsGenerating(false);
      return;
    }

    try {
      console.log("[Generate Podcast] Starting generation...");
      console.log("[Generate Podcast] Voice:", voiceType);
      console.log("[Generate Podcast] Text length:", voicePrompt.length);

      // Call our new Gemini TTS API endpoint
      const response = await fetch("/api/gemini-tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: voicePrompt,
          voiceName: voiceType,
        }),
      });

      console.log("[Generate Podcast] API Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[Generate Podcast] API Error:", errorData);
        throw new Error(errorData.error || "Failed to generate podcast");
      }

      // ✅ FIX 3: Get and SET audio duration
      const audioDuration = parseFloat(
        response.headers.get("X-Audio-Duration") || "0"
      );
      console.log("[Generate Podcast] Audio duration:", audioDuration);
      
      // ✅ CRITICAL FIX: Actually set the audio duration!
      setAudioDuration(audioDuration);

      // Convert response to blob
      const blob = await response.blob();
      console.log("[Generate Podcast] Blob size:", blob.size);

      // Create a file from the blob
      const fileName = `podcast-${Date.now()}.wav`;
      const file = new File([blob], fileName, { type: "audio/wav" });

      // Get upload URL
      const uploadUrl = await generateUploadUrl();
      console.log("[Generate Podcast] Got upload URL");

      // Upload the file
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        console.error("[Generate Podcast] Upload failed:", uploadResponse.status);
        throw new Error("Failed to upload audio file");
      }

      const { storageId } = await uploadResponse.json();
      console.log("[Generate Podcast] Uploaded with storage ID:", storageId);

      // Get the URL for the uploaded audio
      const audioUrl = await getAudioUrl({ storageId });
      console.log("[Generate Podcast] Got audio URL");

      setAudio(audioUrl!);
      setAudioStorageId(storageId);
      setIsGenerating(false);

      toast({
        title: "Podcast generated successfully",
        description: `Duration: ${audioDuration.toFixed(2)}s`,
      });

      console.log("[Generate Podcast] ✅ Generation complete!");
    } catch (error) {
      console.error("[Generate Podcast] ❌ Error:", error);
      
      // ✅ FIX 4: Better error messages
      let errorMessage = "Please try again";
      if (error instanceof Error) {
        if (error.message.includes("rate limit")) {
          errorMessage = "Rate limit exceeded. Please wait a moment and try again.";
        } else if (error.message.includes("API key")) {
          errorMessage = "API configuration error. Please contact support.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error generating podcast",
        description: errorMessage,
        variant: "destructive",
      });
      setIsGenerating(false);
    }
  };

  return { isGenerating, generatePodcast };
};

const GeneratePodcast = (props: GeneratePodcastProps) => {
  const { isGenerating, generatePodcast } = useGeneratePodcast(props);

  return (
    <div>
      <div className="flex flex-col gap-2.5">
        <Label className="text-16 font-bold text-white-1">
          AI Prompt to generate Podcast
        </Label>
        <Textarea
          className="input-class font-light focus-visible:ring-offset-orange-1"
          placeholder="Provide text to generate audio"
          rows={5}
          value={props.voicePrompt}
          onChange={(e) => props.setVoicePrompt(e.target.value)}
          disabled={isGenerating}
        />
        <p className="text-12 text-gray-1">
          💡 Tip: Keep it under 4000 characters for best results
        </p>
      </div>
      <div className="mt-5 w-full max-w-[200px]">
        <Button
          type="button"
          className="text-16 bg-orange-1 py-4 font-bold text-white-1"
          onClick={generatePodcast}
          disabled={isGenerating || !props.voiceType}
        >
          {isGenerating ? (
            <>
              Generating
              <Loader size={20} className="animate-spin ml-2" />
            </>
          ) : (
            "Generate"
          )}
        </Button>
      </div>
      {props.audio && (
        <audio
          controls
          src={props.audio}
          autoPlay
          className="mt-5"
          onLoadedMetadata={(e) => {
            console.log("[Audio Player] Metadata loaded, duration:", e.currentTarget.duration);
            props.setAudioDuration(e.currentTarget.duration);
          }}
        />
      )}
    </div>
  );
};

export default GeneratePodcast;