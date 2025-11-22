
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askFollowUp = async (context: string, question: string): Promise<string> => {
    if (!process.env.API_KEY) return "Please configure your Gemini API Key to use the chat feature.";

    try {
         const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Context about algorithm: ${context}\n\nUser Question: ${question}\n\nAnswer concisely and clearly within 3 sentences.`,
            config: {
                systemInstruction: "You are an expert computer science tutor. Be helpful, encouraging, and precise."
            }
         });
         return response.text || "I couldn't generate an answer.";
    } catch (e) {
        console.error(e);
        return "Sorry, I encountered an error connecting to Gemini.";
    }
}
