import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** null quando as variáveis VITE_SUPABASE_* não foram preenchidas. */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;
