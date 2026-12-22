import { createClient } from '@supabase/supabase-js';
import type { NextFunction, Request, Response } from 'express';

const HOUR_IN_MS = 60 * 60 * 1000;
const MAX_GENERATIONS_PER_HOUR = 20;

const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = process.env;

const supabase =
  VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY
    ? createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

/** Só deixa passar quem está logado: cada geração consome a cota do Gemini. */
export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  const { data } = supabase && token ? await supabase.auth.getUser(token) : { data: null };

  if (!data?.user) {
    res.status(401).json({ error: 'Entre na sua conta para gerar receitas.' });
    return;
  }

  res.locals.userId = data.user.id;
  next();
}

const generationsByUser = new Map<string, number[]>();

/** Contagem em memória: vale por instância do servidor e zera quando ele reinicia. */
export function limitGenerations(_req: Request, res: Response, next: NextFunction) {
  const userId: string = res.locals.userId;
  const now = Date.now();
  const recent = (generationsByUser.get(userId) ?? []).filter((time) => now - time < HOUR_IN_MS);

  if (recent.length >= MAX_GENERATIONS_PER_HOUR) {
    res.status(429).json({ error: 'Você já pediu muitas ideias nesta hora. Tente de novo daqui a pouco.' });
    return;
  }

  generationsByUser.set(userId, [...recent, now]);
  next();
}
