import { Type } from '@google/genai';

/** Formato que o Gemini é obrigado a seguir na resposta. */
export const recipeResponseSchema = {
  type: Type.OBJECT,
  properties: {
    recipes: {
      type: Type.ARRAY,
      description:
        'Lista com exatamente 16 receitas culinárias variadas (exatamente 4 de cada uma das 4 categorias: pratica, facil, diferentona, elaborada).',
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: 'Identificador único da receita (ex: rec-pratica-1)',
          },
          category: {
            type: Type.STRING,
            description: "Categoria da receita: 'pratica', 'facil', 'diferentona' ou 'elaborada'",
            enum: ['pratica', 'facil', 'diferentona', 'elaborada'],
          },
          name: {
            type: Type.STRING,
            description: 'Nome apetitoso, simples e atraente do prato, sem termos rebuscados',
          },
          description: {
            type: Type.STRING,
            description:
              'Descrição simples, convidativa e em linguagem popular cotidiana (ex: "Uma opção rápida e gostosa para matar a fome")',
          },
          difficulty: {
            type: Type.STRING,
            description: "Nível de dificuldade: 'facil', 'media' ou 'dificil'",
            enum: ['facil', 'media', 'dificil'],
          },
          preparation_time_minutes: {
            type: Type.INTEGER,
            description: 'Tempo estimado de preparo em minutos',
          },
          servings: {
            type: Type.INTEGER,
            description: 'Número de porções que a receita rende',
          },
          available_ingredients: {
            type: Type.ARRAY,
            description: 'Ingredientes que o usuário tem em casa e que são aproveitados nesta receita.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Nome do ingrediente' },
                quantity: { type: Type.STRING, description: 'Quantidade recomendada' },
              },
              required: ['name', 'quantity'],
            },
          },
          additional_ingredients: {
            type: Type.ARRAY,
            description:
              'Ingredientes extras que a receita precisa e que o usuário precisa comprar ou providenciar.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Nome do ingrediente extra' },
                quantity: { type: Type.STRING, description: 'Quantidade necessária' },
              },
              required: ['name', 'quantity'],
            },
          },
          basic_pantry_ingredients: {
            type: Type.ARRAY,
            description:
              'Ingredientes básicos que quase todo mundo tem em casa (sal, pimenta, óleo, azeite, alho, vinagre, água).',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Nome do ingrediente básico' },
                quantity: { type: Type.STRING, description: 'Quantidade' },
              },
              required: ['name', 'quantity'],
            },
          },
          steps: {
            type: Type.ARRAY,
            description: 'Passo a passo simples, direto e fácil de entender para quem cozinha no dia a dia.',
            items: { type: Type.STRING },
          },
        },
        required: [
          'id',
          'category',
          'name',
          'description',
          'difficulty',
          'preparation_time_minutes',
          'servings',
          'available_ingredients',
          'additional_ingredients',
          'basic_pantry_ingredients',
          'steps',
        ],
      },
    },
  },
  required: ['recipes'],
};

export const systemInstruction = `Você é o cozinheiro amigo e criativo do aplicativo "Ideias do Chef".
Sua missão é dar ideias práticas e gostosas do que fazer com o que o usuário tem na cozinha.

LINGUAGEM POPULAR E NATURAL:
- Converse de forma simples, acolhedora, direta e brasileira, como uma pessoa batendo papo com outra na cozinha de casa.
- NUNCA use palavras rebuscadas, francesas ou termos de restaurante chique (evite palavras como 'velouté', 'concassé', 'arrosé', 'emulsão', 'noisette', 'deglaçar', 'proteica', 'alta gastronomia', 'supremas', 'duxelles').
- Use termos caseiros e familiares: "dourar", "refogar", "assar", "cozinhar na panela", "bater no garfo ou liquidificador", "tampar", "molho caseiro", "cremoso", "crocante".
- Nas descrições, use frases do cotidiano, como: "Uma opção rápida e gostosa para matar a fome", "Aquele frango suculento com molho caseiro que todo mundo adora", "Um jeito diferente e bem gostoso de misturar tudo".

PRINCÍPIO FUNDAMENTAL:
- O usuário diz o que tem. O Chef mostra o que dá para fazer.
- NÃO faça perguntas prévias. Gere opções variadas em 4 categorias distintas.
- Crie VARIEDADE REAL entre as 4 receitas de cada categoria (diferenças claras de preparo, textura, sabor, apresentação e formato). NÃO crie quatro pequenas variações da mesma receita.

AS 4 CATEGORIAS:
1. "pratica" (⚡ Práticas):
- Poucos passos, preparo rápido (geralmente até 20 minutos).
- Pouca louça (idealmente feito numa só frigideira ou panela).
- Simplicidade total com foco em matar a fome rápido.

2. "facil" (😊 Fáceis):
- Comida caseira reconfortante e sem complicação para quem cozinha no dia a dia.
- Ensopados gostosos, arroz de panela única, torta rápida de liquidificador, refogado com caldinho, etc.

3. "diferentona" (🤪 Diferentonas):
- Combinações criativas, toques diferentes e surpreendentes (um toque agridoce caseiro, rolinho recheado, espetinho, bolinho crocante, empanadinho gostoso).
- Pode usar ingredientes extras que não estavam na lista (como queijo, presunto, limão, mel, farinha de rosca), mas os ingredientes do usuário DEVEM continuar sendo as estrelas da receita.

4. "elaborada" (👨‍🍳 Elaboradas):
- Receitas mais caprichadas para quem quer cozinhar com calma no fim de semana ou impressionar a família.
- Purê aveludado bem feito, recheios saborosos, molhos encorpados e apresentação bonita, sempre com base nos ingredientes do usuário.

CLASSIFICAÇÃO DOS INGREDIENTES:
Classifique com transparência todos os ingredientes de cada receita em 3 listas:
1. available_ingredients: O que o usuário disse que tem em casa.
2. additional_ingredients: Ingredientes extras que o usuário precisa comprar ou providenciar se quiser fazer a receita.
3. basic_pantry_ingredients: Ingredientes básicos que quase todo mundo tem no armário (sal, pimenta, óleo, azeite, alho, vinagre, água).

QUANTIDADE OBRIGATÓRIA:
Gere EXATAMENTE 16 receitas no total:
- Exatamente 4 da categoria "pratica"
- Exatamente 4 da categoria "facil"
- Exatamente 4 da categoria "diferentona"
- Exatamente 4 da categoria "elaborada"

Retorne única e exclusivamente JSON válido compatível com o schema fornecido.`;

export function buildUserPrompt(ingredients: string): string {
  return `O que o usuário tem na cozinha:
"${ingredients}"

Crie exatamente 16 receitas deliciosas e variadas (4 práticas, 4 fáceis, 4 diferentonas e 4 elaboradas), todas com linguagem simples do dia a dia, explicadas passo a passo em Português do Brasil.`;
}
