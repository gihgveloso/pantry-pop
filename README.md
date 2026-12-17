# Pantry Pop

Planejador de refeições ilustrado, em português e inglês. Você joga ingredientes da despensa numa cesta retrô, ajusta as quantidades na comanda e recebe receitas salgadas e doces.

Antes de publicar, veja o [DEPLOY.md](DEPLOY.md).

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/
```

## Estrutura

- `public/ingredients`, `public/dishes`, `public/ui`, `public/bg`: assets em webp
- `src/data/ingredients.ts`: 115 ingredientes e as categorias (pílulas do Pantry)
- `src/data/dishes.ts`: 22 arquétipos de prato (salgado/doce)
- `src/services/recipePrompt.ts`: prompt da IA, com regra de doces
- `src/services/recipeService.ts`: gera as receitas
- `src/store.ts`: estado da cesta, salvo no localStorage
- `src/App.tsx`: despensa, doca da cesta, comanda e tela de receitas

## IA das receitas e segurança da chave

O app tenta, nesta ordem, Claude (quando roda como artifact no claude.ai), o servidor do próprio app em `/api/recipes` com Gemini, e por fim sugestões offline.

A chave do Gemini **nunca vai para o navegador**. Ela fica só no servidor (`server/recipes.ts`), lida de `GEMINI_API_KEY`.

### Configurar

Desenvolvimento: copie `.env.example` para `.env.local`, cole a chave em `GEMINI_API_KEY` e rode `npm run dev`. O Vite atende `/api/recipes` localmente.

Vercel: em Settings > Environment Variables cadastre `GEMINI_API_KEY` (e, se quiser, `ALLOWED_ORIGINS`, `RATE_LIMIT_PER_10MIN`, `DAILY_LIMIT`, `GEMINI_MODEL`). A função `api/recipes.ts` usa essas variáveis.

Nunca use o prefixo `VITE_` na chave. O build para com erro se alguém tentar.

### Camadas de proteção

- Chave só no servidor, enviada ao Google pelo header `x-goog-api-key`, nunca na URL
- O endpoint não aceita texto livre, só ids da lista de ingredientes, quantidades, porções e tipo; o prompt é montado no servidor
- Só aceita chamadas da origem do próprio app
- Limite por IP (8 a cada 10 min) e teto diário global (300), ajustáveis
- Corpo máximo de 8 KB, só POST com JSON, timeout de 25 s
- Resposta do modelo validada e limitada antes de chegar ao app
- Erros genéricos e logs sem a chave
- `vercel.json` com cabeçalhos de segurança (CSP, nosniff, HSTS etc.)
- `.gitignore` bloqueia todos os arquivos `.env`

Testes: `npx tsx tests/security.test.ts`

Recomendações no Google AI Studio / Cloud Console: restrinja a chave à Generative Language API e defina um limite de cota. O limite em memória vale por instância; para tráfego grande, troque por Vercel KV ou Upstash.
