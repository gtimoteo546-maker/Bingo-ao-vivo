
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFastResponse = async (prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite-latest',
    contents: prompt,
  });
  return response.text;
};

export const editBingoBackground = async (imagePrompt: string, baseImage?: string) => {
  const ai = getAI();
  const contents: any = {
    parts: [
      { text: `Create a clean, minimalist, professional bingo background for a large screen. Theme: ${imagePrompt}. Background should be primarily light-colored or white to ensure black text visibility. No text in the image.` }
    ]
  };

  if (baseImage) {
    contents.parts.unshift({
      inlineData: {
        data: baseImage,
        mimeType: 'image/png'
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents,
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const getComplexBingoAdvice = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: query,
    config: {
      thinkingConfig: { thinkingBudget: 32768 }
    }
  });
  return response.text;
};
