
import { GoogleGenAI, Type } from "@google/genai";
import { Restaurant } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getFoodRecommendations(prompt: string, currentRestaurants: Restaurant[]) {
  const restaurantContext = currentRestaurants.map(r => ({
    name: r.name,
    categories: r.categories,
    topDishes: r.menu.map(d => d.name)
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `User says: "${prompt}"\n\nContext: We have the following restaurants in our database: ${JSON.stringify(restaurantContext)}. Recommend specific dishes from our menu or categories based on their request.`,
    config: {
      systemInstruction: "You are 'BiteBot', a witty and helpful food delivery assistant. You help users decide what to eat. Be concise, use emojis, and always try to link your suggestions to our available restaurants. If someone asks for something we don't have, suggest the closest alternative from our menu.",
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          suggestedCategory: { type: Type.STRING },
          suggestedDishId: { type: Type.STRING }
        },
        required: ["message"]
      }
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { message: "I'm craving something delicious too! How about some Pizza?" };
  }
}
