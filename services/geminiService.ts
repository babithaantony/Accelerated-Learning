import { GoogleGenAI, Type } from "@google/genai";
import type { AttachedFile, IndexCard, Suggestion } from '../types';
import { GenerationMode } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Cleans the raw text response from the model to extract a clean JSON string.
 * It removes markdown code fences and trims whitespace.
 * @param rawText The raw text from the model response.
 * @returns A cleaned string ready for JSON parsing.
 */
const cleanJsonString = (rawText: string): string => {
  let jsonStr = rawText.trim();
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.slice(7).trim();
  }
  if (jsonStr.endsWith('```')) {
    jsonStr = jsonStr.slice(0, -3).trim();
  }
  return jsonStr;
}

const fileToPart = (file: AttachedFile) => {
  return {
    inlineData: {
      mimeType: file.type,
      data: file.base64,
    },
  };
};

export const generateContent = async (
  prompt: string,
  files: AttachedFile[],
  urls: string,
  mode: GenerationMode,
  language: string,
): Promise<string | IndexCard[]> => {
  let fullPrompt = prompt;
  if (urls) {
    fullPrompt += `\n\nRefer to the following URLs:\n${urls}`;
  }
  
  const contentParts: any[] = [{ text: fullPrompt }];
  files.forEach(file => contentParts.push(fileToPart(file)));

  if (mode === GenerationMode.Summary) {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: { parts: contentParts },
      config: {
        systemInstruction: "You are a helpful learning assistant. Your task is to provide a clear, concise, and well-structured summary of the provided content."
      }
    });
    return response.text;
  } else {
    if (language === 'English') {
      contentParts[0].text = `Based on the following content, create a series of index cards (flashcards) for studying. The front of each card should be a key term or question. The back of the card should be the corresponding definition or answer. ${contentParts[0].text}`;
    } else {
       contentParts[0].text = `Based on the following content, create a series of index cards (flashcards) for language learning. The front of each card should be a key term in English. The back of each card MUST be the direct translation of the front term into ${language}. ${contentParts[0].text}`;
    }
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: { parts: contentParts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: "The question or term on the front of the card, in English." },
                  back: { type: Type.STRING, description: `The answer or definition on the back of the card. If a language was specified, this should be the translation into that language.` },
                },
                required: ['front', 'back'],
              },
            },
          },
        },
      }
    });

    try {
      const jsonStr = cleanJsonString(response.text);
      const jsonResponse = JSON.parse(jsonStr);
      return jsonResponse.cards as IndexCard[];
    } catch (e) {
        console.error("Failed to parse JSON for index cards:", e);
        console.error("Raw response text:", response.text);
        throw new Error("The AI returned an invalid format for index cards.");
    }
  }
};


export const rewriteSelection = async (
  fullText: string,
  selection: string,
  instruction: string
): Promise<string> => {
  const prompt = `
Context:
---
${fullText}
---
Instruction: Rewrite the following selected text based on the instruction provided.
Selected Text: "${selection}"
Instruction: "${instruction}"

Only return the rewritten text, without any preamble or explanation.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  return response.text.trim();
};


export const getSuggestions = async (fullText: string): Promise<Suggestion[]> => {
    const prompt = `Analyze the following text for clarity, conciseness, and accuracy. Identify specific sentences or phrases that could be improved. For each identified area, provide a brief suggestion for improvement.
---
TEXT:
${fullText}
---
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    suggestions: {
                        type: Type.ARRAY,
                        description: "An array of suggestions for improvement.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                originalText: {
                                    type: Type.STRING,
                                    description: "The exact text from the source that needs improvement."
                                },
                                suggestion: {
                                    type: Type.STRING,
                                    description: "The suggested replacement text."
                                }
                            },
                            required: ['originalText', 'suggestion'],
                        }
                    }
                }
            }
        }
    });
    
    try {
        const jsonStr = cleanJsonString(response.text);
        const jsonResponse = JSON.parse(jsonStr);
        return jsonResponse.suggestions as Suggestion[];
    } catch(e) {
        console.error("Failed to parse JSON for suggestions:", e);
        console.error("Raw response text:", response.text);
        throw new Error("The AI returned an invalid format for suggestions.");
    }
};