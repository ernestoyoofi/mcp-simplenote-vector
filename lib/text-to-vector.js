import "./dotenv"
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_APIKEY });

export default async function getGeminiEmbedding(text) {
  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
    });
    if (!response.embeddings[0].values) {
      throw new Error("Gagal mendapatkan nilai embedding dari Gemini");
    }
    return response.embeddings[0].values;
  } catch (error) {
    console.error("Error Gemini Embedding:", error);
    throw error;
  }
}