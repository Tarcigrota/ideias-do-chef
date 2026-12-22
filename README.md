# Ideias do Chef

Você diz o que tem na cozinha. O Chef mostra o que dá para fazer.

O aplicativo recebe uma lista de ingredientes, usa IA para sugerir 16 receitas
e transforma as escolhidas em cardápio da semana e lista de compras. É um
projeto pessoal, iniciado no Google AI Studio.

![Tela inicial com os ingredientes guardados em uma geladeira ilustrada](docs/tela-inicial.png)

## O que ele faz

- **Ideias:** sugere receitas em quatro estilos (Práticas, Fáceis, Diferentonas
  e Elaboradas) e avisa o que falta comprar para cada uma.
- **Favoritos:** guarda as receitas de que você gostou.
- **Cardápio:** organiza uma receita por dia da semana. Dá para trocar os dias
  e variar a ordem dos pratos.
- **Compras:** soma os ingredientes do cardápio, separa o que você já tem e o
  que vale conferir na despensa, e aceita itens avulsos. A lista pode ser
  copiada para o WhatsApp.
- **Conta:** entrada com e-mail e senha ou com Google. Os dados acompanham a
  pessoa em qualquer aparelho.

## Tecnologias

| Parte | O que usa |
| --- | --- |
| Tela | React, TypeScript, Vite e Tailwind CSS |
| Servidor | Node.js e Express |
| Receitas | Google Gemini |
| Login e dados | Supabase |

## Como rodar no computador

Você precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo, do
[Bun](https://bun.sh) para instalar as dependências, de uma conta no
[Supabase](https://supabase.com) e de uma
[chave do Gemini](https://aistudio.google.com/apikey).

1. Instale as dependências:

   ```bash
   bun install
   ```

2. Crie o seu arquivo de configuração:

   ```bash
   cp .env.example .env
   ```

3. Preencha o `.env`:

   | Variável | Onde encontrar |
   | --- | --- |
   | `GEMINI_API_KEY` | Google AI Studio, em API keys |
   | `VITE_SUPABASE_URL` | Supabase, nas configurações de API do projeto |
   | `VITE_SUPABASE_ANON_KEY` | No mesmo lugar. Use a chave pública (anon ou publishable), nunca a `service_role` |

4. No SQL Editor do Supabase, execute o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql). Ele cria as tabelas e as regras
   que impedem uma pessoa de ver os dados de outra.

5. Ainda no Supabase, em Authentication, inclua `http://localhost:3000` nos
   endereços permitidos. O link de recuperação de senha e o login com Google
   dependem disso. Para usar o Google, ative também esse provedor.

6. Inicie o aplicativo e abra <http://localhost:3000>:

   ```bash
   npm run dev
   ```

## Comandos

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Roda o aplicativo durante o desenvolvimento |
| `npm run build` | Gera a versão final da tela, na pasta `dist` |
| `NODE_ENV=production npm start` | Roda a versão final, depois do `build` |
| `npm run lint` | Confere os tipos do código |
| `npm test` | Testa a soma de quantidades, a lista de compras e a ordem da semana |

As variáveis `VITE_` entram na tela durante o `build`. Se mudar uma delas, gere
a versão final de novo.

## Organização do código

```text
server.ts            servidor: entrega a tela e recebe os pedidos de receita
server/
  access.ts          exige login e limita os pedidos por hora
  generateRecipes.ts conversa com o Gemini
  recipePrompt.ts    instruções e formato das receitas
src/
  components/        telas e peças da interface
  context/           sessão da pessoa e estado do aplicativo
  hooks/             busca de receitas, dados salvos e avisos
  services/          gravação na conta e no aparelho, pedido ao servidor
  utils/             regras de texto, quantidades, compras e variedade
  data/catalog.ts    dias, estilos de receita e sugestões de ingredientes
supabase/schema.sql  tabelas e regras de acesso
```

## Chaves e custos

- A chave do Gemini fica só no servidor. Ela nunca vai para o navegador.
- O arquivo `.env` não é enviado para o GitHub. Se uma chave for publicada por
  engano, revogue-a e crie outra: apagar o arquivo não basta, porque ela
  continua no histórico.
- Cada pedido de ideias consome a cota do Gemini. Por isso, só quem está logado
  pode pedir, com limite de 20 pedidos por hora por pessoa. O limite fica na
  memória do servidor e recomeça quando ele reinicia.
- Os preços mudam. Antes de divulgar o aplicativo, confira a
  [tabela do Gemini](https://ai.google.dev/gemini-api/docs/pricing) e defina um
  limite de gastos na sua conta do Google.

## Limites conhecidos

- As receitas são criadas por IA. Confira ingredientes, alergias e tempo de
  cozimento antes de preparar.
- Sem internet, as mudanças ficam só no aparelho e podem ser perdidas quando a
  conta voltar a carregar.
- Itens comprados e tirados da lista continuam ocultos só no aparelho em que
  isso foi feito.
- A tabela `ingredients` existe no banco, mas o aplicativo não a usa mais.
