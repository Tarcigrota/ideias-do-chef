import { GoogleGenAI } from '@google/genai';
import { buildUserPrompt, recipeResponseSchema, systemInstruction } from './recipePrompt.ts';

/** Tentados em ordem: se um modelo falhar ou estiver sobrecarregado, usa o próximo. */
const MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

export async function generateRecipes(ingredients: string): Promise<unknown[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: buildUserPrompt(ingredients),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: recipeResponseSchema,
          temperature: 0.75,
        },
      });

      const recipes = JSON.parse(response.text ?? '{}').recipes;
      if (Array.isArray(recipes) && recipes.length > 0) return recipes;
      console.warn(`${model} respondeu sem receitas.`);
    } catch (error) {
      console.warn(`${model} falhou:`, error instanceof Error ? error.message : error);
    }
  }

  throw new Error('Nenhum modelo do Gemini devolveu receitas.');
}
