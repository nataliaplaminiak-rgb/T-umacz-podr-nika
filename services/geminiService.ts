import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ImageAnalysisResult, SuggestedQuestion } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert file/blob to base64
export const fileToGenerativePart = async (file: File | Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url part (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeImageContent = async (base64Image: string, mimeType: string, targetLanguage: string): Promise<ImageAnalysisResult> => {
  try {
    const analysisSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        description: {
          type: Type.STRING,
          description: `A single word or very short phrase (max 5 words) describing the main subject of the image in ${targetLanguage}.`,
        },
        descriptionPolish: {
          type: Type.STRING,
          description: "The same description translated into Polish.",
        },
        detectedLanguage: {
          type: Type.STRING,
          description: "The likely local language relevant to the image context (e.g., Italian for a pizza menu in Rome).",
        },
        questions: {
          type: Type.ARRAY,
          description: `3 suggested questions the user might want to ask a local person about this, in ${targetLanguage} with Polish translations.`,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: `The question in ${targetLanguage}.` },
              pronunciation: { type: Type.STRING, description: "Phonetic transcription using Latin characters so the user can read it." },
              translation: { type: Type.STRING, description: "Translation of the question into Polish." },
            },
            required: ["text", "pronunciation", "translation"],
          },
        },
      },
      required: ["description", "descriptionPolish", "detectedLanguage", "questions"],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: `Identify the main subject of this image in one word or a short phrase in ${targetLanguage}. Also provide the Polish translation. Identify the local language. Suggest 3 short, helpful questions a tourist might ask in ${targetLanguage}, including phonetic transcription and Polish translation.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: `You are a fast travel assistant. Analyze the image quickly. Be extremely concise. Return only the main object name or context in the description in ${targetLanguage} and its Polish translation.`
      }
    });

    const text = response.text;
    if (!text) throw new Error("Brak odpowiedzi od Gemini (No response text).");
    
    return JSON.parse(text) as ImageAnalysisResult;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

export const translateAudioReply = async (
  audioBase64: string, 
  mimeType: string, 
  sourceLanguage: string, 
  targetLanguage: string
): Promise<{ transcription: string; translation: string }> => {
  try {
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        transcription: {
          type: Type.STRING,
          description: `Transcription of what was said in ${targetLanguage}.`,
        },
        translation: {
          type: Type.STRING,
          description: "Translation of the content into Polish.",
        }
      },
      required: ["transcription", "translation"],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64
            }
          },
          {
            text: `The user asked a question in ${targetLanguage} (context: ${sourceLanguage}). This audio is the reply from a local person. Transcribe exactly what was said in ${targetLanguage} and provide a concise translation in Polish.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const text = response.text;
    if (!text) throw new Error("Brak odpowiedzi.");
    return JSON.parse(text);
  } catch (error) {
    console.error("Translation Error:", error);
    throw new Error("Wystąpił błąd podczas tłumaczenia odpowiedzi głosowej.");
  }
};

export const translateText = async (text: string, targetLanguage: string): Promise<SuggestedQuestion> => {
  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        text: { type: Type.STRING, description: `The translation of the input text into ${targetLanguage}.` },
        pronunciation: { type: Type.STRING, description: "Phonetic transcription using Latin characters." },
        translation: { type: Type.STRING, description: "The original Polish text." }
      },
      required: ["text", "pronunciation", "translation"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [{ text: `Translate this text from Polish to ${targetLanguage}: "${text}". Provide phonetic transcription.` }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Brak odpowiedzi.");
    return JSON.parse(resultText) as SuggestedQuestion;
  } catch (error) {
    console.error("Custom Translation Error:", error);
    throw new Error("Nie udało się przetłumaczyć tekstu.");
  }
};