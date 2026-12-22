-- ==============================================================================
-- IDEIAS DO CHEF - SCHEMA SUPABASE
-- Execute este script no SQL Editor do seu projeto Supabase para criar as tabelas,
-- restrições, índices e políticas de Row Level Security (RLS).
-- ==============================================================================

-- 1. TABELA DE INGREDIENTES DO USUÁRIO
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  quantity text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. TABELA DE RECEITAS GERADAS
create table if not exists public.recipes (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  category text not null check (category in ('pratica', 'facil', 'diferentona', 'elaborada')),
  name text not null,
  description text,
  difficulty text,
  preparation_time_minutes integer,
  servings integer default 2,
  available_ingredients jsonb default '[]'::jsonb not null,
  additional_ingredients jsonb default '[]'::jsonb not null,
  basic_pantry_ingredients jsonb default '[]'::jsonb not null,
  steps jsonb default '[]'::jsonb not null,
  created_at timestamptz default now() not null
);

-- 3. TABELA DE FAVORITOS
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  recipe_id text not null,
  created_at timestamptz default now() not null,
  constraint unique_user_recipe_favorite unique (user_id, recipe_id)
);

-- 4. TABELA DE CARDÁPIO SEMANAL (MEAL PLAN)
-- Restrição: 1 receita por dia por usuário
create table if not exists public.meal_plan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  day_of_week text not null check (day_of_week in ('segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo')),
  recipe_id text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  constraint unique_user_day_meal_plan unique (user_id, day_of_week)
);

-- 5. TABELA DE ITENS DA LISTA DE COMPRAS
create table if not exists public.shopping_items (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  quantity text,
  source text not null check (source in ('recipe', 'manual')),
  checked boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ==============================================================================
-- ÍNDICES PARA PERFORMANCE
-- ==============================================================================
create index if not exists idx_ingredients_user on public.ingredients (user_id);
create index if not exists idx_recipes_user on public.recipes (user_id);
create index if not exists idx_favorites_user on public.favorites (user_id);
create index if not exists idx_meal_plan_user on public.meal_plan (user_id);
create index if not exists idx_shopping_items_user on public.shopping_items (user_id);

-- ==============================================================================
-- FUNÇÃO E TRIGGERS PARA UPDATED_AT
-- ==============================================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_ingredients_updated_at on public.ingredients;
create trigger set_ingredients_updated_at
before update on public.ingredients
for each row execute function public.handle_updated_at();

drop trigger if exists set_meal_plan_updated_at on public.meal_plan;
create trigger set_meal_plan_updated_at
before update on public.meal_plan
for each row execute function public.handle_updated_at();

drop trigger if exists set_shopping_items_updated_at on public.shopping_items;
create trigger set_shopping_items_updated_at
before update on public.shopping_items
for each row execute function public.handle_updated_at();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Cada usuário autenticado pode gerenciar exclusivamente os seus próprios registros.
-- ==============================================================================
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.favorites enable row level security;
alter table public.meal_plan enable row level security;
alter table public.shopping_items enable row level security;

-- Policies para ingredients
drop policy if exists "Usuário pode gerenciar seus próprios ingredientes" on public.ingredients;
create policy "Usuário pode gerenciar seus próprios ingredientes"
on public.ingredients
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policies para recipes
drop policy if exists "Usuário pode gerenciar suas próprias receitas" on public.recipes;
create policy "Usuário pode gerenciar suas próprias receitas"
on public.recipes
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policies para favorites
drop policy if exists "Usuário pode gerenciar seus próprios favoritos" on public.favorites;
create policy "Usuário pode gerenciar seus próprios favoritos"
on public.favorites
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policies para meal_plan
drop policy if exists "Usuário pode gerenciar seu próprio cardápio" on public.meal_plan;
create policy "Usuário pode gerenciar seu próprio cardápio"
on public.meal_plan
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policies para shopping_items
drop policy if exists "Usuário pode gerenciar seus itens de compras" on public.shopping_items;
create policy "Usuário pode gerenciar seus itens de compras"
on public.shopping_items
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
