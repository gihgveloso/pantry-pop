// Proxy seguro entre o app e a API do Gemini.
// A chave vive SÓ aqui, em process.env.GEMINI_API_KEY, e nunca vai para o navegador.
//
// Camadas de proteção:
//  1. A chave fica no servidor e é enviada ao Google pelo header x-goog-api-key (nunca na URL).
//  2. O endpoint não aceita prompt livre: recebe só ids de ingredientes da lista oficial,
//     quantidades, porções e tipo. O prompt é montado aqui. Ninguém consegue usar sua chave
//     como um "ChatGPT grátis" nem injetar instruções.
//  3. Só aceita chamadas da origem do próprio app (ALLOWED_ORIGINS).
//  4. Limite de uso por IP e um teto diário global, para um abuso não esvaziar sua cota.
//  5. Corpo pequeno (8 KB), só JSON, só POST, timeout de 25 s.
//  6. A resposta do modelo é validada e limpa antes de voltar ao app.
//  7. Erros genéricos para o cliente; nada da chave ou da resposta crua vai para os logs.
import { INGREDIENTS } from '../src/data/ingredients.js';
import { DISH_BY_KEY } from '../src/data/dishes.js';
import { buildRecipePrompt, type BasketItem, type Mood } from '../src/services/recipePrompt.js';

export interface ServerEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  ALLOWED_ORIGINS?: string; // ex.: "https://cesta-cheia.vercel.app,http://localhost:5173"
  RATE_LIMIT_PER_10MIN?: string;
  DAILY_LIMIT?: string;
}

const KNOWN = new Map(INGREDIENTS.map(i => [i.id, i]));
const MOODS: Mood[] = ['tudo', 'salgado', 'doce'];
const MAX_BODY = 8 * 1024;
const MAX_ITEMS = 40;

// ---- limite de uso (memória da instância; em produção grande, troque por Vercel KV/Upstash) ----
const hits = new Map<string, number[]>();
let day = '', dayCount = 0;

function rateLimited(ip: string, env: ServerEnv): string | null {
  const perWindow = Number(env.RATE_LIMIT_PER_10MIN) || 8;
  const daily = Number(env.DAILY_LIMIT) || 300;
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; dayCount = 0; }
  if (dayCount >= daily) return 'O app atingiu o limite de receitas de hoje. Tente amanhã.';
  const list = (hits.get(ip) ?? []).filter(t => now - t < 10 * 60_000);
  if (list.length >= perWindow) return 'Muitas receitas seguidas. Espere alguns minutos.';
  list.push(now); hits.set(ip, list); dayCount++;
  if (hits.size > 5000) hits.clear(); // não deixa a memória crescer sem limite
  return null;
}

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });

function allowedOrigin(req: Request, env: ServerEnv): string | null {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  const list = (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
  if (!origin) return null; // navegadores sempre mandam Origin em POST com fetch; scripts soltos não passam
  if (list.includes(origin)) return origin;
  try { if (host && new URL(origin).host === host) return origin; } catch { /* origem inválida */ }
  return null;
}

/** Valida o corpo e devolve só dados conhecidos. Qualquer coisa estranha vira erro 400. */
export function parseBody(raw: unknown): { items: BasketItem[]; servings: number; mood: Mood; lang: 'pt' | 'en' } | string {
  if (!raw || typeof raw !== 'object') return 'Corpo inválido.';
  const b = raw as Record<string, unknown>;
  if (!Array.isArray(b.items) || b.items.length === 0) return 'A cesta está vazia.';
  if (b.items.length > MAX_ITEMS) return 'Itens demais na cesta.';
  const items: BasketItem[] = [];
  const seen = new Set<string>();
  for (const it of b.items) {
    const id = (it as Record<string, unknown>)?.id;
    const amount = Number((it as Record<string, unknown>)?.amount);
    if (typeof id !== 'string' || !KNOWN.has(id) || seen.has(id)) return 'Ingrediente desconhecido.';
    if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000) return 'Quantidade inválida.';
    seen.add(id); items.push({ id, amount: Math.round(amount * 100) / 100 });
  }
  const servings = Number(b.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 8) return 'Porções inválidas.';
  const mood = b.mood as Mood;
  if (!MOODS.includes(mood)) return 'Tipo inválido.';
  const lang = b.lang === undefined ? 'pt' : b.lang;
  if (lang !== 'pt' && lang !== 'en') return 'Idioma inválido.';
  return { items, servings, mood, lang };
}

const str = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

/** Limpa a resposta do modelo: só campos esperados, tamanhos limitados, dishType da lista. */
export function sanitizeRecipes(raw: unknown) {
  const list = (raw as { recipes?: unknown[] })?.recipes;
  if (!Array.isArray(list) || !list.length) throw new Error('sem receitas');
  return list.slice(0, 4).map(r0 => {
    const r = (r0 ?? {}) as Record<string, unknown>;
    const dishType = typeof r.dishType === 'string' && DISH_BY_KEY[r.dishType] ? r.dishType : '';
    const kind = r.kind === 'doce' ? 'doce' : 'salgado';
    return {
      title: str(r.title, 80) || 'Receita da casa / House recipe',
      summary: str(r.summary, 220),
      dishType: dishType || (kind === 'doce' ? 'sobremesa' : 'prato_feito_br'),
      kind,
      timeMinutes: Math.min(600, Math.max(1, Math.round(Number(r.timeMinutes) || 30))),
      servings: Math.min(8, Math.max(1, Math.round(Number(r.servings) || 2))),
      difficulty: str(r.difficulty, 20) || 'fácil',
      ingredients: (Array.isArray(r.ingredients) ? r.ingredients : []).slice(0, 25).map(g0 => {
        const g = (g0 ?? {}) as Record<string, unknown>;
        const id = typeof g.id === 'string' && KNOWN.has(g.id) ? g.id : 'extra';
        return { id, name: str(g.name, 60) || KNOWN.get(id)?.name || '', amount: Math.max(0, Number(g.amount) || 0), unit: str(g.unit, 12) };
      }),
      steps: (Array.isArray(r.steps) ? r.steps : []).slice(0, 12).map(s => str(s, 400)).filter(Boolean),
    };
  });
}

export async function handleRecipes(req: Request, env: ServerEnv, ip: string): Promise<Response> {
  const origin = allowedOrigin(req, env);
  const cors: Record<string, string> = origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};

  if (req.method === 'OPTIONS') {
    if (!origin) return json(403, { error: 'Origem não permitida.' });
    return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' } });
  }
  if (req.method !== 'POST') return json(405, { error: 'Método não permitido.' }, { Allow: 'POST' });
  if (!origin) return json(403, { error: 'Origem não permitida.' });
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return json(415, { error: 'Envie JSON.' }, cors);

  const key = env.GEMINI_API_KEY;
  if (!key) return json(503, { error: 'IA não configurada no servidor.' }, cors);

  const text = await req.text();
  if (text.length > MAX_BODY) return json(413, { error: 'Pedido grande demais.' }, cors);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json(400, { error: 'JSON inválido.' }, cors); }
  const parsed = parseBody(body);
  if (typeof parsed === 'string') return json(400, { error: parsed }, cors);

  const limited = rateLimited(ip, env);
  if (limited) return json(429, { error: limited }, { ...cors, 'Retry-After': '600' });

  const model = (env.GEMINI_MODEL || 'gemini-3.5-flash-lite').replace(/[^a-z0-9.\-]/gi, '');
  const prompt = buildRecipePrompt(parsed.items, { servings: parsed.servings, mood: parsed.mood, lang: parsed.lang });
  const deadline = Date.now() + 27_000;
  // O modelo às vezes devolve JSON cortado ou malformado: tenta de novo uma vez antes de desistir.
  for (let attempt = 1; attempt <= 2; attempt++) {
    const left = deadline - Date.now();
    if (left < 4_000) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), left);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192, temperature: 0.8 },
        }),
      });
      if (!res.ok) {
        console.error('[recipes] Gemini respondeu', res.status); // só o status, nunca a chave nem o corpo
        if (res.status === 429 || res.status === 400 || res.status === 403) break;
        continue;
      }
      const data = await res.json() as { candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
      const cand = data.candidates?.[0];
      const out = cand?.content?.parts?.filter(p => !p.thought).map(p => p.text ?? '').join('') ?? '';
      const parsedOut = extractJson(out);
      if (!parsedOut) { console.error('[recipes] JSON inválido, tentativa', attempt, 'finish', cand?.finishReason, 'len', out.length); continue; }
      const recipes = sanitizeRecipes(parsedOut);
      if (!recipes.length) { console.error('[recipes] nenhuma receita válida, tentativa', attempt); continue; }
      return json(200, { recipes }, cors);
    } catch (e) {
      console.error('[recipes] falha', (e as Error).name, 'tentativa', attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  return json(502, { error: 'A IA não respondeu agora. Tente de novo.' }, cors);
}

/** Lê o JSON do modelo, tolerando cercas de código e texto antes ou depois do objeto. */
export function extractJson(out: string): unknown {
  const s = out.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(s); } catch { /* tenta recortar abaixo */ }
  const i = s.indexOf('{'), j = s.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; }
}

export const clientIp = (req: Request) =>
  (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon';
