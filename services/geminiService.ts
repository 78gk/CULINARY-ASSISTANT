
import { GoogleGenAI, Type, Modality } from '@google/genai';
import type { RecipeSuggestion, FullRecipe } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const suggestionsSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: 'The name of the recipe.' },
      description: { type: Type.STRING, description: 'A brief, enticing description of the recipe.' },
      totalTime: { type: Type.STRING, description: 'Estimated total cooking time (e.g., "45 minutes").' },
    },
    required: ['name', 'description', 'totalTime'],
  },
};

const fullRecipeSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    description: { type: Type.STRING },
    prepTime: { type: Type.STRING },
    cookTime: { type: Type.STRING },
    servings: { type: Type.INTEGER },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          quantity: { type: Type.STRING },
          unit: { type: Type.STRING },
        },
        required: ['name', 'quantity', 'unit'],
      },
    },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    substitutions: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
    },
  },
  required: ['name', 'description', 'prepTime', 'cookTime', 'servings', 'ingredients', 'instructions', 'substitutions'],
};


export async function getRecipeSuggestions(ingredients: string): Promise<RecipeSuggestion[]> {
  const prompt = `Based on the following ingredients: ${ingredients}, suggest 3 diverse recipes. For each recipe, provide a name, a brief, enticing description, and an estimated total cooking time. Prioritize recipes that heavily use these ingredients, but you can suggest 1-2 common pantry items (like oil, salt, pepper) if necessary.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: suggestionsSchema,
    },
  });

  const jsonString = response.text.trim();
  return JSON.parse(jsonString) as RecipeSuggestion[];
}

export async function getFullRecipe(recipeName: string, ingredients: string): Promise<FullRecipe> {
    const prompt = `Generate a detailed cooking guide for the recipe: "${recipeName}" using these primary ingredients: "${ingredients}". The guide should include: a short description, prep time, cook time, servings (default to 2-4), a detailed list of ingredients with quantities and units, step-by-step instructions, and a few potential substitutions for common allergens or dietary restrictions.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: fullRecipeSchema,
        },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as FullRecipe;
}

export async function textToSpeech(text: string): Promise<string> {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly and calmly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
          },
        },
      });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("No audio data returned from API");
    }
    return base64Audio;
}

// Audio utility functions
export function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}
  
export async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
}

export function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
