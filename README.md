# Ideias do Chef

Tem frango, meia cebola e o arroz de ontem na geladeira. E agora?

Você diz o que tem em casa e o Chef sugere 16 receitas. As que você escolher
viram o cardápio da semana, e a lista de compras sai pronta, só com o que falta.

![Tela inicial: os ingredientes aparecem como etiquetas nas prateleiras de uma geladeira](docs/tela-inicial.png)

## Como funciona

1. **Guarde na geladeira o que você tem.** Digite os ingredientes ou toque nas
   sugestões.
2. **Escolha entre as ideias.** Elas vêm em quatro estilos: Práticas, Fáceis,
   Diferentonas e Elaboradas. Cada receita mostra o que falta comprar.
3. **Monte a semana.** Coloque uma receita por dia e troque os dias quando
   quiser.
4. **Vá às compras.** O aplicativo soma as quantidades, separa o que você já
   tem e lembra o que conferir na despensa. A lista pode ser copiada para o
   WhatsApp.

![Cardápio da semana com quatro receitas e o resumo do que falta comprar](docs/cardapio.png)

Favoritos, cardápio e lista ficam na sua conta. É só entrar com e-mail ou Google
para encontrá-los em outro aparelho.

> As receitas são criadas por inteligência artificial e podem ter erros. Confira
> alergias, quantidades e tempo de cozimento antes de preparar.

## Rodar no seu computador

### O que você precisa

- [Node.js](https://nodejs.org) 22.18 ou mais novo
- [Bun](https://bun.sh), para instalar as dependências
- Um projeto no [Supabase](https://supabase.com), para o login e os dados
- Uma [chave do Gemini](https://aistudio.google.com/apikey), para as receitas

### 1. Instale e crie o arquivo de configuração

```bash
bun install
```

```bash
cp .env.example .env
```

### 2. Preencha o `.env`

| Variável | O que colocar |
| --- | --- |
| `GEMINI_API_KEY` | A chave do Gemini |
| `VITE_SUPABASE_URL` | O endereço do seu projeto no Supabase |
| `VITE_SUPABASE_ANON_KEY` | A chave pública do Supabase (anon ou publishable). Nunca use a `service_role` |

### 3. Prepare o Supabase

- **Tabelas:** execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql)
  no SQL Editor. Ele também cria as regras que deixam cada pessoa ver só os
  próprios dados.
- **Endereço:** em Authentication, inclua `http://localhost:3000` nos endereços
  permitidos. O link de recuperação de senha precisa disso.
- **Google (opcional):** ative o provedor em Authentication. Sem ele, o login
  por e-mail continua funcionando.

### 4. Abra o aplicativo

```bash
npm run dev
```

Ele fica disponível em <http://localhost:3000>.

## Publicar

Gere a versão final e inicie o servidor. As variáveis `VITE_` entram na tela
nesse momento, então gere de novo sempre que mudar uma delas.

```bash
npm run build
```

```bash
NODE_ENV=production npm start
```

No PowerShell do Windows, o segundo comando é:

```powershell
$env:NODE_ENV="production"; npm start
```

Antes de divulgar:

- **Inclua o endereço publicado** nos endereços permitidos do Supabase.
- **Defina um limite de gastos** na sua conta do Google. Cada pedido de ideias
  consome a cota do Gemini, e os
  [preços](https://ai.google.dev/gemini-api/docs/pricing) mudam.
- **Mantenha o `.env` fora do GitHub.** Se uma chave vazar, revogue-a e crie
  outra. Apagar o arquivo não basta, porque ela continua no histórico.

Só quem está logado pode pedir receitas, com limite de 20 pedidos por hora por
pessoa. A contagem recomeça quando o servidor reinicia.

## Para quem vai mexer no código

A tela usa React, TypeScript, Vite e Tailwind CSS. O servidor, em Node.js com
Express, guarda a chave do Gemini e confere o login antes de cada pedido.

| Onde | O que tem |
| --- | --- |
| `server.ts` e `server/` | Pedidos de receita, limite de uso e instruções para a IA |
| `src/components/` | Telas e peças da interface |
| `src/hooks/` e `src/context/` | Estado do aplicativo e da sessão |
| `src/services/` | Gravação na conta e no aparelho |
| `src/utils/` | Regras da lista de compras, quantidades e variedade da semana |
| `supabase/schema.sql` | Tabelas e regras de acesso |

Antes de enviar uma mudança, confira os tipos e rode os testes:

```bash
npm run lint
```

```bash
npm test
```

### Limites conhecidos

- Mudanças feitas sem internet podem se perder quando a conta voltar a carregar.
- Itens comprados e tirados da lista somem só no aparelho em que isso foi feito.
- A tabela `ingredients` continua no banco, mas não é mais usada.

---

Projeto pessoal, iniciado no Google AI Studio.
