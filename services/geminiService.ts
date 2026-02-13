
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

export const generateWallpapers = async (
  prompt: string,
  settings: { aspectRatio: AspectRatio; size: ImageSize },
  referenceImageBase64?: string
): Promise<string[]> => {
  // Always create a new instance to catch latest API key updates
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Use gemini-2.5-flash-image by default for 1K
  // Upgrade to gemini-3-pro-image-preview for high-quality (2K, 4K)
  const model = settings.size === '1K' ? 'gemini-2.5-flash-image' : 'gemini-3-pro-image-preview';
  
  const contents: any = {
    parts: [
      { text: prompt }
    ]
  };

  if (referenceImageBase64) {
    // Adding the reference image for remixing
    contents.parts.unshift({
      inlineData: {
        mimeType: 'image/png',
        data: referenceImageBase64.replace(/^data:image\/(png|jpeg);base64,/, '')
      }
    });
  }

  try {
    const config: any = {
      imageConfig: {
        aspectRatio: settings.aspectRatio,
      }
    };

    // imageSize is only available for gemini-3-pro-image-preview
    if (model === 'gemini-3-pro-image-preview') {
      config.imageConfig.imageSize = settings.size;
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    const imageUrls: string[] = [];
    
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrls.push(`data:image/png;base64,${part.inlineData.data}`);
        }
      }
    }

    if (imageUrls.length === 0) {
      throw new Error("No images were returned by the AI.");
    }

    return imageUrls;
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    
    // Check for permission denied (403) or "Requested entity was not found"
    const errorMessage = error.message || "";
    if (
      errorMessage.includes("Requested entity was not found") || 
      errorMessage.includes("permission") ||
      errorMessage.includes("403")
    ) {
      throw new Error("KEY_RESET");
    }
    throw error;
  }
};
