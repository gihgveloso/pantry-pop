// Montagem do prompt da IA. Usado no servidor (/api/recipes) e no modo artifact do claude.ai.
import { INGREDIENTS, SWEET_INGREDIENT_IDS } from '../data/ingredients.js';
import { DISHES } from '../data/dishes.js';
import { ING_EN, type Lang } from '../data/ingEn.js';

export interface BasketItem { id: string; amount: number }
export type Mood = 'tudo' | 'salgado' | 'doce';
export interface PromptOptions { servings: number; mood: Mood; lang: Lang }

const byId = Object.fromEntries(INGREDIENTS.map(i => [i.id, i]));

// Farinha, ovos, manteiga e leite só contam como "doce" junto com algo realmente doce.
const SWEET_ENABLERS = new Set(['farinha_trigo', 'ovo', 'manteiga', 'leite', 'aveia', 'iogurte_natural', 'fermento', 'amido_milho']);

export function basketHasSweets(items: BasketItem[]): boolean {
  const ids = items.map(i => i.id);
  const strong = ids.filter(id => SWEET_INGREDIENT_IDS.has(id)).length;
  const enablers = ids.filter(id => SWEET_ENABLERS.has(id)).length;
  return strong >= 1 && strong + enablers >= 2;
}

const COPY = {
  pt: {
    role: 'Você é um chef brasileiro de cozinha caseira. Responda em português do Brasil.',
    serv: (n: number) => `Cada receita deve render ${n} porç${n === 1 ? 'ão' : 'ões'}.`,
    list: 'Ingredientes disponíveis na cesta, com quantidades exatas:',
    doce: 'Sugira 3 sobremesas ou receitas doces.',
    salgado: 'Sugira 3 receitas salgadas para refeições do dia a dia.',
    mix: 'A cesta tem ingredientes doces. Sugira 3 receitas: pelo menos 1 refeição salgada E pelo menos 1 sobremesa doce (bolo, pudim, mousse, torta doce, cookies, brigadeiro etc.).',
    rules: [
      'Use principalmente o que está na cesta, sem passar das quantidades. Sal, pimenta, água e óleo podem ser assumidos.',
      'Para cada receita, escolha em "dishType" exatamente uma destas chaves:',
    ],
    after: [
      'Nos ingredientes, use o "id" da cesta quando o item vier dela; para básicos fora da cesta use id "extra".',
      'Passos curtos e práticos, de 4 a 7 por receita. "summary" tem uma frase convidativa. "difficulty" é "fácil" ou "médio".',
      'Responda apenas com JSON, sem texto fora dele, no formato:',
    ],
  },
  en: {
    role: 'You are a home-cooking chef. Answer in English.',
    serv: (n: number) => `Each recipe should serve ${n}.`,
    list: 'Ingredients available in the basket, with exact amounts:',
    doce: 'Suggest 3 desserts or sweet recipes.',
    salgado: 'Suggest 3 savory everyday meals.',
    mix: 'The basket has sweet ingredients. Suggest 3 recipes: at least 1 savory meal AND at least 1 sweet dessert (cake, flan, mousse, tart, cookies, etc.).',
    rules: [
      'Use mostly what is in the basket, without exceeding the amounts. Salt, pepper, water and oil may be assumed.',
      'For each recipe, set "dishType" to exactly one of these keys:',
    ],
    after: [
      'In ingredients, use the basket "id" when the item comes from it; for staples outside the basket use id "extra".',
      'Short, practical steps, 4 to 7 per recipe. "summary" is one inviting sentence. "difficulty" is "easy" or "medium".',
      'Reply with JSON only, no text outside it, in this format:',
    ],
  },
};

export function buildRecipePrompt(items: BasketItem[], opts: PromptOptions): string {
  const c = COPY[opts.lang] ?? COPY.pt;
  const lines = items.map(({ id, amount }) => {
    const ing = byId[id];
    const name = opts.lang === 'en' ? ING_EN[id] ?? ing?.name : ing?.name;
    return ing ? `- ${name} [id: ${id}]: ${amount} ${ing.measureType}` : `- ${id}: ${amount}`;
  });
  const ask = opts.mood === 'doce' ? c.doce : opts.mood === 'salgado' ? c.salgado : basketHasSweets(items) ? c.mix : c.salgado;
  const keys = DISHES.map(d => `${d.key} (${d.kind === 'doce' ? 'sweet' : 'savory'}: ${d.hint})`).join('\n');

  return [
    c.role, c.serv(opts.servings), c.list, ...lines, '', ask, ...c.rules, keys, '', ...c.after,
    '{"recipes":[{"title":"","summary":"","dishType":"","kind":"salgado|doce","timeMinutes":0,"servings":0,"difficulty":"","ingredients":[{"id":"","name":"","amount":0,"unit":""}],"steps":[""]}]}',
    opts.lang === 'en' ? 'Keep "kind" as the literal value "salgado" (savory) or "doce" (sweet).' : '',
  ].join('\n');
}
