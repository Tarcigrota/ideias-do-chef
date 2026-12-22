import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { limitGenerations, requireUser } from './server/access.ts';
import { generateRecipes } from './server/generateRecipes.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_INGREDIENTS_LENGTH = 500;

const app = express();
app.use(express.json({ limit: '10kb' }));

app.post('/api/generate-recipes', requireUser, limitGenerations, async (req, res) => {
  const ingredients = typeof req.body?.ingredients === 'string' ? req.body.ingredients.trim() : '';

  if (!ingredients) {
    res.status(400).json({ error: 'Informe ao menos um ingrediente.' });
    return;
  }
  if (ingredients.length > MAX_INGREDIENTS_LENGTH) {
    res.status(400).json({ error: 'São ingredientes demais de uma vez. Deixe só os principais.' });
    return;
  }

  try {
    res.json({ recipes: await generateRecipes(ingredients) });
  } catch (error) {
    console.error('Falha ao gerar receitas:', error);
    res.status(502).json({ error: 'O Chef não conseguiu responder agora. Tente de novo em instantes.' });
  }
});

async function serveFrontend() {
  if (process.env.NODE_ENV === 'production') {
    const dist = path.resolve('dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
    return;
  }

  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

await serveFrontend();
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Ideias do Chef em http://localhost:${PORT}`);
});
