// Gera receitas a partir da cesta.
// Ordem de tentativa: 1) Claude (quando o app roda como artifact no claude.ai),
// 2) o servidor do próprio app em /api/recipes, que guarda a chave do Gemini (ver server/recipes.ts),
// 3) sugestões offline montadas por regras, para o app nunca ficar sem resposta.
import { DISH_BY_KEY, type DishKind } from '../data/dishes';
import { ING_BY_ID } from '../store';
import { ING_EN } from '../i18n';
import { basketHasSweets, buildRecipePrompt, type BasketItem, type PromptOptions } from './recipePrompt';

export interface RecipeIngredient { id: string; name: string; amount: number; unit: string }
export interface Recipe {
  title: string; summary: string; dishType: string; kind: DishKind;
  timeMinutes: number; servings: number; difficulty: string;
  ingredients: RecipeIngredient[]; steps: string[];
}
export type RecipeSource = 'claude' | 'endpoint' | 'offline';
export interface RecipeResult { recipes: Recipe[]; source: RecipeSource }

type Sample = ((input: string, opts?: unknown) => Promise<{ text: string }>) & { json: (input: string, opts?: unknown) => Promise<unknown> };
declare global { interface Window { claude?: { use: (name: string) => Promise<unknown> } } }

let samplePromise: Promise<Sample | null> | null = null;
function getSample(): Promise<Sample | null> {
  if (!samplePromise) {
    samplePromise = (async () => {
      if (!window.claude?.use) return null;
      try {
        // use() pode demorar quando não há visualizador; não deixamos o app travar.
        return await Promise.race([
          window.claude.use('sample') as Promise<Sample | null>,
          new Promise<null>(r => setTimeout(() => r(null), 8000)),
        ]);
      } catch { return null; }
    })();
  }
  return samplePromise;
}
export const warmUpAI = () => { void getSample(); };

function clean(raw: unknown, servings: number): Recipe[] {
  const list = (raw as { recipes?: unknown[] })?.recipes;
  if (!Array.isArray(list)) throw new Error('Resposta sem receitas');
  return list.slice(0, 4).map((r0) => {
    const r = r0 as Record<string, unknown>;
    const dishType = typeof r.dishType === 'string' && DISH_BY_KEY[r.dishType] ? r.dishType : '';
    const kind: DishKind = r.kind === 'doce' ? 'doce' : (dishType ? DISH_BY_KEY[dishType].kind : 'salgado');
    const ings = Array.isArray(r.ingredients) ? r.ingredients as Record<string, unknown>[] : [];
    return {
      title: String(r.title ?? 'Receita da casa'),
      summary: String(r.summary ?? ''),
      dishType: dishType || (kind === 'doce' ? 'sobremesa' : 'prato_feito_br'),
      kind,
      timeMinutes: Number(r.timeMinutes) || 30,
      servings: Number(r.servings) || servings,
      difficulty: String(r.difficulty ?? 'fácil'),
      ingredients: ings.map(i => ({
        id: String(i.id ?? 'extra'),
        name: String(i.name ?? ING_BY_ID[String(i.id)]?.name ?? ''),
        amount: Number(i.amount) || 0,
        unit: String(i.unit ?? ''),
      })),
      steps: Array.isArray(r.steps) ? (r.steps as unknown[]).map(String) : [],
    };
  });
}

let lastNotice = '';
export const takeNotice = () => { const n = lastNotice; lastNotice = ''; return n; };

export async function generateRecipes(items: BasketItem[], opts: PromptOptions): Promise<RecipeResult> {
  const prompt = buildRecipePrompt(items, opts);

  const sample = await getSample();
  if (sample) {
    try {
      const value = await sample.json(prompt, { modelTier: 'default' });
      return { recipes: clean(value, opts.servings), source: 'claude' };
    } catch (e) {
      console.warn('[receitas] Claude indisponível, usando alternativa', e);
    }
  }

  // Fora do claude.ai: chama o nosso servidor (/api/recipes), que guarda a chave do Gemini.
  // O navegador manda só ids e quantidades; nunca vê a chave nem monta o prompt.
  const endpoint = (import.meta.env.VITE_RECIPE_ENDPOINT as string | undefined) || 'api/recipes';
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 30_000);
    const res = await fetch(endpoint, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, servings: opts.servings, mood: opts.mood, lang: opts.lang }),
    });
    clearTimeout(t);
    if (res.ok) return { recipes: clean(await res.json(), opts.servings), source: 'endpoint' };
    const err = await res.json().catch(() => null) as { error?: string } | null;
    if (res.status === 429 && err?.error) lastNotice = err.error;
  } catch (e) {
    console.warn('[receitas] servidor indisponível', e);
  }

  return { recipes: offlineRecipes(items, opts), source: 'offline' };
}

// ---------- sugestões offline ----------
const has = (ids: Set<string>, ...want: string[]) => want.some(w => ids.has(w));

interface Rule { key: string; title: string; when: (ids: Set<string>) => boolean; uses: string[]; minutes: number }
const RULES: Rule[] = [
  { key: 'lasanha_gratinado', title: 'Lasanha caseira gratinada', when: s => has(s, 'massa_lasanha'), uses: ['massa_lasanha', 'carne_moida', 'molho_tomate', 'queijo_mussarela', 'presunto', 'requeijao'], minutes: 60 },
  { key: 'massa', title: 'Macarrão ao sugo da casa', when: s => has(s, 'macarrao_espaguete', 'macarrao_penne'), uses: ['macarrao_espaguete', 'macarrao_penne', 'molho_tomate', 'tomate', 'alho', 'manjericao', 'queijo_parmesao', 'carne_moida', 'bacon', 'azeite', 'molho_pesto'], minutes: 25 },
  { key: 'pizza', title: 'Pizza de frigideira', when: s => has(s, 'massa_pizza', 'tortilla_wrap') && has(s, 'queijo_mussarela', 'queijo_cheddar'), uses: ['massa_pizza', 'tortilla_wrap', 'molho_tomate', 'queijo_mussarela', 'presunto', 'azeitona', 'oregano', 'tomate'], minutes: 20 },
  { key: 'strogonoff', title: 'Strogonoff caseiro', when: s => has(s, 'bife_bovino', 'peito_frango', 'sobrecoxa_frango') && has(s, 'creme_de_leite'), uses: ['bife_bovino', 'peito_frango', 'sobrecoxa_frango', 'creme_de_leite', 'cogumelo', 'cebola', 'ketchup', 'mostarda', 'arroz', 'batata'], minutes: 35 },
  { key: 'curry', title: 'Curry cremoso com arroz', when: s => has(s, 'leite_coco', 'curry') && has(s, 'grao_de_bico', 'lentilha', 'peito_frango', 'camarao', 'abobora'), uses: ['leite_coco', 'curry', 'grao_de_bico', 'lentilha', 'peito_frango', 'camarao', 'abobora', 'tomate', 'cebola', 'alho', 'gengibre', 'espinafre', 'arroz'], minutes: 35 },
  { key: 'brigadeiro_docinhos', title: 'Brigadeiro de colher', when: s => has(s, 'leite_condensado') && has(s, 'chocolate_po', 'chocolate_barra', 'coco_ralado'), uses: ['leite_condensado', 'chocolate_po', 'chocolate_barra', 'manteiga', 'creme_de_leite', 'coco_ralado', 'granulado'], minutes: 20 },
  { key: 'pave_gelado', title: 'Pavê de travessa', when: s => has(s, 'biscoito_maizena') && has(s, 'leite_condensado', 'creme_de_leite'), uses: ['biscoito_maizena', 'leite_condensado', 'creme_de_leite', 'leite', 'chocolate_barra', 'chocolate_po', 'morango', 'amido_milho'], minutes: 30 },
  { key: 'risoto', title: 'Risoto cremoso', when: s => has(s, 'arroz') && has(s, 'cogumelo', 'queijo_parmesao', 'abobora', 'creme_de_leite'), uses: ['arroz', 'cogumelo', 'abobora', 'cebola', 'manteiga', 'queijo_parmesao', 'creme_de_leite'], minutes: 35 },
  { key: 'prato_feito_br', title: 'Prato feito caprichado', when: s => has(s, 'arroz', 'feijao'), uses: ['arroz', 'feijao', 'bife_bovino', 'peito_frango', 'sobrecoxa_frango', 'ovo', 'alface', 'tomate', 'cebola', 'alho', 'couve'], minutes: 40 },
  { key: 'hamburguer_artesanal', title: 'Hambúrguer artesanal', when: s => has(s, 'carne_moida') && has(s, 'pao_frances', 'pao_forma'), uses: ['carne_moida', 'pao_frances', 'queijo_cheddar', 'alface', 'tomate', 'batata', 'ketchup', 'mostarda'], minutes: 30 },
  { key: 'tigela_oriental', title: 'Tigela oriental rápida', when: s => has(s, 'macarrao_instantaneo', 'shoyu', 'tofu'), uses: ['macarrao_instantaneo', 'shoyu', 'tofu', 'ovo', 'cebolinha', 'gengibre', 'cenoura', 'repolho', 'peito_frango'], minutes: 20 },
  { key: 'frutos_do_mar', title: 'Peixe na manteiga com limão', when: s => has(s, 'file_peixe', 'camarao', 'sardinha_lata'), uses: ['file_peixe', 'camarao', 'limao', 'manteiga', 'alho', 'leite_coco', 'cheiro_verde'], minutes: 25 },
  { key: 'grelhado_carne', title: 'Grelhado com batatas', when: s => has(s, 'bife_bovino', 'peito_frango', 'lombo_suino', 'sobrecoxa_frango', 'linguica'), uses: ['bife_bovino', 'peito_frango', 'lombo_suino', 'sobrecoxa_frango', 'linguica', 'batata', 'batata_doce', 'alho', 'azeite', 'cebola'], minutes: 40 },
  { key: 'cuscuz_tapioca', title: 'Cuscuz ou tapioca recheada', when: s => has(s, 'cuscuz_flocao', 'tapioca'), uses: ['cuscuz_flocao', 'tapioca', 'manteiga', 'queijo_minas', 'queijo_mussarela', 'ovo', 'carne_seca', 'presunto'], minutes: 20 },
  { key: 'omelete_ovos', title: 'Omelete de geladeira', when: s => has(s, 'ovo'), uses: ['ovo', 'tomate', 'cebola', 'queijo_mussarela', 'presunto', 'espinafre', 'cheiro_verde', 'pimentao'], minutes: 15 },
  { key: 'sopa_caldo', title: 'Sopa cremosa de legumes', when: s => has(s, 'batata', 'abobora', 'mandioca', 'cenoura', 'lentilha', 'grao_de_bico'), uses: ['batata', 'abobora', 'mandioca', 'cenoura', 'lentilha', 'grao_de_bico', 'cebola', 'alho', 'creme_de_leite'], minutes: 35 },
  { key: 'taco_wrap', title: 'Wraps recheados', when: s => has(s, 'tortilla_wrap'), uses: ['tortilla_wrap', 'peito_frango', 'carne_moida', 'alface', 'tomate', 'abacate', 'queijo_cheddar', 'limao'], minutes: 20 },
  { key: 'sanduiche_toast', title: 'Toast da padaria', when: s => has(s, 'pao_forma', 'pao_frances', 'torrada'), uses: ['pao_forma', 'pao_frances', 'ovo', 'queijo_mussarela', 'presunto', 'peito_peru', 'abacate', 'tomate', 'requeijao'], minutes: 10 },
  { key: 'salada_bowl', title: 'Salada fresca da feira', when: s => has(s, 'alface', 'pepino', 'tomate', 'abacate', 'repolho'), uses: ['alface', 'pepino', 'tomate', 'abacate', 'repolho', 'cenoura', 'beterraba', 'milho_verde', 'grao_de_bico', 'azeite', 'limao'], minutes: 10 },
  { key: 'mousse_chocolate', title: 'Mousse de chocolate', when: s => has(s, 'chocolate_barra', 'chocolate_po', 'gotas_chocolate') && has(s, 'creme_de_leite', 'nata_chantilly', 'leite_condensado'), uses: ['chocolate_barra', 'chocolate_po', 'gotas_chocolate', 'creme_de_leite', 'nata_chantilly', 'leite_condensado', 'ovo', 'acucar', 'morango'], minutes: 20 },
  { key: 'batata_assada', title: 'Batatas assadas com alecrim', when: s => has(s, 'batata', 'batata_doce', 'mandioca'), uses: ['batata', 'batata_doce', 'mandioca', 'alho', 'azeite', 'cebola', 'manteiga', 'queijo_parmesao', 'paprica'], minutes: 45 },
  { key: 'mousse_pudim', title: 'Pudim de leite condensado', when: s => has(s, 'leite_condensado') && has(s, 'ovo', 'leite'), uses: ['leite_condensado', 'ovo', 'leite', 'acucar'], minutes: 70 },
  { key: 'bolo_caseiro', title: 'Bolo caseiro de chocolate', when: s => has(s, 'farinha_trigo') && has(s, 'chocolate_po', 'chocolate_barra', 'cenoura', 'banana', 'laranja', 'coco_ralado'), uses: ['farinha_trigo', 'ovo', 'acucar', 'leite', 'manteiga', 'fermento', 'chocolate_po', 'chocolate_barra', 'cenoura', 'banana', 'laranja', 'coco_ralado'], minutes: 50 },
  { key: 'cookies_biscoitos', title: 'Cookies de gotas', when: s => has(s, 'gotas_chocolate', 'chocolate_barra') && has(s, 'farinha_trigo', 'aveia'), uses: ['farinha_trigo', 'aveia', 'gotas_chocolate', 'chocolate_barra', 'manteiga', 'acucar_mascavo', 'ovo', 'essencia_baunilha'], minutes: 30 },
  { key: 'torta_doce', title: 'Torta de frutas com chantilly', when: s => has(s, 'morango', 'uva', 'manga', 'maracuja', 'abacaxi', 'geleia_frutas') && has(s, 'biscoito_maizena', 'farinha_trigo', 'nata_chantilly', 'cream_cheese'), uses: ['biscoito_maizena', 'farinha_trigo', 'manteiga', 'cream_cheese', 'nata_chantilly', 'morango', 'uva', 'manga', 'maracuja', 'geleia_frutas'], minutes: 45 },
  { key: 'panqueca_waffle', title: 'Panquecas da manhã', when: s => has(s, 'farinha_trigo', 'aveia') && has(s, 'ovo', 'leite', 'banana'), uses: ['farinha_trigo', 'aveia', 'ovo', 'leite', 'banana', 'mel', 'morango', 'doce_de_leite', 'creme_avela'], minutes: 25 },
  { key: 'sobremesa', title: 'Taça de frutas com creme', when: s => has(s, 'banana', 'morango', 'manga', 'maca', 'uva', 'abacaxi', 'doce_de_leite', 'goiabada', 'creme_avela', 'granulado'), uses: ['banana', 'morango', 'manga', 'maca', 'uva', 'abacaxi', 'iogurte_natural', 'nata_chantilly', 'mel', 'doce_de_leite', 'goiabada', 'creme_avela', 'granulado', 'leite_condensado'], minutes: 15 },
];

function offlineRecipes(items: BasketItem[], opts: PromptOptions): Recipe[] {
  const ids = new Set(items.map(i => i.id));
  const amount = Object.fromEntries(items.map(i => [i.id, i.amount]));
  let rules = RULES.filter(r => r.when(ids));
  const kindOf = (r: Rule) => DISH_BY_KEY[r.key].kind;
  if (opts.mood !== 'tudo') rules = rules.filter(r => kindOf(r) === opts.mood);
  else if (basketHasSweets(items)) {
    const sw = rules.filter(r => kindOf(r) === 'doce'), sa = rules.filter(r => kindOf(r) === 'salgado');
    rules = [...sa.slice(0, 2), ...sw.slice(0, 1), ...sa.slice(2), ...sw.slice(1)];
  }
  if (!rules.length) rules = [RULES.find(r => r.key === (opts.mood === 'doce' ? 'sobremesa' : 'salada_bowl'))!];

  const en = opts.lang === 'en';
  const nm = (u: string) => en ? ING_EN[u] ?? u : ING_BY_ID[u]?.name ?? u;
  return rules.slice(0, 3).map(r => {
    const used = r.uses.filter(u => ids.has(u));
    const pool = used.length ? used : [...ids].slice(0, 4);
    const names = pool.map(u => nm(u).toLowerCase());
    const kind = kindOf(r);
    const steps = en
      ? (kind === 'doce'
        ? [`Measure out the ${names.slice(0, 3).join(', ')}.`, 'Mix the dry ingredients, then the wet ones, without overmixing.', 'Bake or chill depending on the dessert, until set.', 'Top with whatever is left in the basket and serve.']
        : [`Wash and chop the ${names.slice(0, 3).join(', ')}.`, 'Sauté the base with a drizzle of oil, salt and pepper.', `Add the ${names.slice(3, 6).join(', ') || 'rest'} and cook until done.`, 'Adjust the seasoning, finish with herbs and serve hot.'])
      : (kind === 'doce'
        ? [`Separe e meça ${names.slice(0, 3).join(', ')}.`, 'Misture os ingredientes secos e depois os líquidos, sem bater demais.', 'Leve ao forno ou à geladeira conforme o tipo do doce, até firmar.', 'Finalize com o que sobrou da cesta por cima e sirva.']
        : [`Lave e pique ${names.slice(0, 3).join(', ')}.`, 'Refogue a base com um fio de óleo, sal e pimenta.', `Junte ${names.slice(3, 6).join(', ') || 'o restante'} e cozinhe até ficar no ponto.`, 'Acerte o tempero, finalize com ervas e sirva quente.']);
    return {
      title: en ? EN_TITLES[r.key] ?? r.title : r.title,
      summary: en ? `Uses ${names.slice(0, 4).join(', ')} from your basket.` : `Usa ${names.slice(0, 4).join(', ')} da sua cesta.`,
      dishType: r.key, kind, timeMinutes: r.minutes, servings: opts.servings, difficulty: en ? 'easy' : 'fácil',
      ingredients: pool.map(u => ({ id: u, name: nm(u), amount: amount[u] ?? 0, unit: ING_BY_ID[u]?.measureType ?? '' })),
      steps,
    };
  });
}

const EN_TITLES: Record<string, string> = {
  lasanha_gratinado: 'Homemade baked lasagna', massa: 'House tomato pasta', pizza: 'Skillet pizza', risoto: 'Creamy risotto',
  prato_feito_br: 'Hearty Brazilian plate', hamburguer_artesanal: 'Homemade burger', tigela_oriental: 'Quick noodle bowl',
  frutos_do_mar: 'Lemon butter fish', grelhado_carne: 'Grill with potatoes', cuscuz_tapioca: 'Couscous or stuffed tapioca',
  omelete_ovos: 'Fridge-raid omelet', sopa_caldo: 'Creamy veggie soup', taco_wrap: 'Loaded wraps', sanduiche_toast: 'Bakery toast',
  salada_bowl: 'Fresh market salad', mousse_pudim: 'Condensed milk flan', mousse_chocolate: 'Chocolate mousse', batata_assada: 'Rosemary roasted potatoes', strogonoff: 'Homestyle stroganoff', curry: 'Creamy curry with rice', brigadeiro_docinhos: 'Spoon brigadeiro', pave_gelado: 'Layered icebox cake', bolo_caseiro: 'Homemade chocolate cake',
  cookies_biscoitos: 'Chocolate chip cookies', torta_doce: 'Fruit tart with cream', panqueca_waffle: 'Morning pancakes', sobremesa: 'Fruit cup with cream',
};
