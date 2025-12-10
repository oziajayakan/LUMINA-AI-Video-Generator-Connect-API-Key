import { GoogleGenAI } from "@google/genai";
import { GenerationConfig } from '../types';

// Helper to check for API key availability via AI Studio standard
export const checkApiKeyAvailability = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return !!process.env.API_KEY;
};

// Helper to prompt for API key selection
export const promptApiKeySelection = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.openSelectKey();
  }
  return false;
};

export const generateVideo = async (
  config: GenerationConfig,
  onLog: (msg: string) => void
): Promise<string> => {
  
  // Ensure we have a fresh instance with the latest key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  onLog(`Initializing generation model: veo-3.1-fast-generate-preview`);
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: config.prompt,
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio,
      }
    });

    onLog(`Operation started. Polling for completion...`);

    // Poll until done
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
      onLog(`Checking status...`);
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Unknown error during video generation");
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!videoUri) {
        throw new Error("No video URI returned from the API.");
    }

    onLog(`Generation complete. Downloading content...`);

    // Download the video content
    // IMPORTANT: Append API key to fetch the actual binary data
    const fetchUrl = `${videoUri}&key=${process.env.API_KEY}`;
    const response = await fetch(fetchUrl);
    
    if (!response.ok) {
        throw new Error(`Failed to download video blob: ${response.statusText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error: any) {
    console.error("Gemini Veo Error:", error);
    if (error.message?.includes("Requested entity was not found")) {
         // This often means the API key is invalid or permissions are wrong
         onLog("Error: Invalid API Key or Permissions. Please re-select key.");
    }
    throw error;
  }
};