
import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getAIInsights = async (products: Product[]) => {
  if (products.length === 0) return null;

  const prompt = `
    Analyze this product inventory data and provide pricing insights in Arabic.
    Focus on:
    1. Which products have the best margins compared to market prices.
    2. Any pricing anomalies (e.g., our price higher than market).
    3. Recommendations for optimization.
    4. Consider packaging (packs/units per carton) when analyzing unit costs.
    
    Data: ${JSON.stringify(products)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING, description: "General analysis of pricing strategy" },
            suggestions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of actionable suggestions"
            }
          },
          required: ["analysis", "suggestions"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return null;
  }
};
