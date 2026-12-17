import { createContext, useContext } from 'react';
import type { Category, Ingredient } from './data/ingredients';

import { ING_EN, type Lang } from './data/ingEn';
export { ING_EN };
export type { Lang };
export const APP_NAME = 'Pantry Pop';


export const CAT_LABEL: Record<Lang, Record<Category, string>> = {
  pt: { 'Hortifruti': 'Hortifruti', 'Proteínas': 'Proteínas', 'Grãos & Massas': 'Grãos e massas', 'Laticínios': 'Laticínios', 'Temperos & Despensa': 'Temperos', 'Doces & Confeitaria': 'Doces' },
  en: { 'Hortifruti': 'Produce', 'Proteínas': 'Protein', 'Grãos & Massas': 'Grains & pasta', 'Laticínios': 'Dairy', 'Temperos & Despensa': 'Pantry', 'Doces & Confeitaria': 'Sweets' },
};

export const DISH_EN: Record<string, string> = {
  massa: 'Pasta', pizza: 'Pizza', prato_feito_br: 'Brazilian plate', tigela_oriental: 'Noodle bowl', salada_bowl: 'Salad',
  sanduiche_toast: 'Sandwich & toast', sopa_caldo: 'Soup', grelhado_carne: 'Grill', frutos_do_mar: 'Seafood', omelete_ovos: 'Eggs',
  torta_assado: 'Savory pie', taco_wrap: 'Tacos & wraps', risoto: 'Risotto', lasanha_gratinado: 'Lasagna', hamburguer_artesanal: 'Burger',
  cuscuz_tapioca: 'Couscous & tapioca', panqueca_waffle: 'Pancakes', sobremesa: 'Dessert', bolo_caseiro: 'Homemade cake',
  mousse_pudim: 'Flan', mousse_chocolate: 'Mousse', batata_assada: 'Roasted potatoes', strogonoff: 'Stroganoff', ensopado_molho: 'In sauce', curry: 'Curry', brigadeiro_docinhos: 'Brigadeiros', pave_gelado: 'Icebox cake', torta_doce: 'Sweet tart', cookies_biscoitos: 'Cookies',
};

const pt = {
  tagline: 'Da despensa pro prato', inBasket: (n: number) => `${n} na cesta`,
  heroTitle: 'Abre a despensa que a gente inventa o jantar', heroSub: 'Sem desperdício e com muito sabor',
  start: 'Montar minha cesta', seeBasket: (n: number) => `Ver cesta (${n})`,
  how: 'Como funciona', explore: 'Explorar a despensa', lastBatch: 'Sua última fornada', items: (n: number) => `${n} itens`,
  savedLink: (n: number) => `${n} receita${n > 1 ? 'S' : ''} no seu caderno`,
  steps: [['Escolha', 'Toque nos ingredientes que você tem e eles caem na cesta.'], ['Ajuste', 'Na comanda você acerta as quantidades e as porções.'], ['Cozinhe', 'A IA sugere receitas salgadas e doces com o que tem.']],
  pantry: 'Despensa', search: 'Buscar entre 115 ingredientes', all: 'Tudo', nothing: (q: string) => `Nada com “${q}” por aqui`, add: 'Adicionar',
  basketCount: (n: number): string => n ? `${n} ${n === 1 ? 'Item' : 'Itens'} na cesta` : 'Cesta vazia', basketHint: (n: number): string => n ? 'Confira a comanda' : 'Toque num ingrediente', seeCart: 'Ver cesta',
  cart: 'Sua cesta', cartSub: 'Confere a comanda antes de cozinhar', emptyCart: 'Cesta vazia', emptyCartText: 'Passe na despensa e escolha o que tem em casa.', goPantry: 'Ir pra despensa',
  store: 'Mercadinho Pantry Pop', ticket: 'Comanda de cozinha', step: 'Passo', itemsLbl: 'Itens', weight: 'Peso aprox.', thanks: 'Obrigado pela preferência',
  less: 'Menos', more: 'Mais', removeItem: 'Tirar', qtyOf: 'Quantidade de',
  servings: 'Porções', perRecipe: 'Por receita', moods: { tudo: 'Tudo', salgado: 'Salgado', doce: 'Doce' }, cook: 'Gerar receitas', clear: 'Esvaziar cesta',
  recipes: 'Receitas', recipesSub: 'Saídas direto da sua cesta', cooking: 'Mexendo as panelas',
  offline: 'A IA não está disponível aqui, então estas sugestões foram montadas pelo próprio app a partir da sua cesta.',
  offlineLimited: (m: string) => `${m} Enquanto isso, aqui vão sugestões montadas pelo próprio app.`,
  noRecipes: 'Nenhuma receita ainda', haveBasket: 'Sua cesta já tem ingredientes. Bora cozinhar?', needBasket: 'Monte sua cesta primeiro.',
  sweet: 'Doce', savory: 'Salgado', more_ideas: 'Gerar outras ideias', save: 'Salvar receita', open: 'Abrir',
  notFound: 'Receita não encontrada', back: 'Voltar', time: 'Tempo', portions: 'Porções', level: 'Nível',
  ingredients: 'Ingredientes', gathered: (a: number, b: number) => `${a}/${b} separados`, method: 'Modo de preparo', enjoy: 'Bom apetite!',
  saved: 'Salvas', savedSub: 'Seu caderno de receitas', emptySaved: 'Caderno vazio', emptySavedText: 'Toque no coração de uma receita pra guardar aqui.', seeRecipes: 'Ver receitas', remove: 'Remover',
  nav: { inicio: 'Início', despensa: 'Despensa', receitas: 'Receitas', salvas: 'Salvas', cesta: 'Cesta' },
};
type Dict = typeof pt;
const en: Dict = {
  tagline: 'From pantry to plate', inBasket: n => `${n} in basket`,
  heroTitle: 'Open the pantry and we’ll make dinner up', heroSub: 'Zero waste, lots of flavor',
  start: 'Fill my basket', seeBasket: n => `See basket (${n})`,
  how: 'How it works', explore: 'Explore the pantry', lastBatch: 'Your latest batch', items: n => `${n} items`,
  savedLink: n => `${n} recipe${n > 1 ? 'S' : ''} in your cookbook`,
  steps: [['Pick', 'Tap what you have at home and it drops into the basket.'], ['Adjust', 'Fine-tune amounts and servings on the receipt.'], ['Cook', 'AI suggests savory and sweet recipes with what you have.']],
  pantry: 'Pantry', search: 'Search 115 ingredients', all: 'All', nothing: q => `Nothing matches “${q}”`, add: 'Add',
  basketCount: n => n ? `${n} ${n === 1 ? 'Item' : 'Items'} in basket` : 'Empty basket', basketHint: n => n ? 'Check your receipt' : 'Tap an ingredient', seeCart: 'See basket',
  cart: 'Your basket', cartSub: 'Check the receipt before cooking', emptyCart: 'Empty basket', emptyCartText: 'Swing by the pantry and pick what you have.', goPantry: 'Go to pantry',
  store: 'Pantry Pop Market', ticket: 'Kitchen receipt', step: 'Step', itemsLbl: 'Items', weight: 'Approx. weight', thanks: 'Thanks for shopping with us',
  less: 'Less', more: 'More', removeItem: 'Remove', qtyOf: 'Amount of',
  servings: 'Servings', perRecipe: 'Per recipe', moods: { tudo: 'All', salgado: 'Savory', doce: 'Sweet' }, cook: 'Get recipes', clear: 'Empty basket',
  recipes: 'Recipes', recipesSub: 'Straight out of your basket', cooking: 'Stirring the pots',
  offline: 'AI isn’t available here, so the app put these suggestions together from your basket.',
  offlineLimited: m => `${m} Meanwhile, here are suggestions made by the app.`,
  noRecipes: 'No recipes yet', haveBasket: 'Your basket has ingredients. Ready to cook?', needBasket: 'Fill your basket first.',
  sweet: 'Sweet', savory: 'Savory', more_ideas: 'More ideas', save: 'Save recipe', open: 'Open',
  notFound: 'Recipe not found', back: 'Back', time: 'Time', portions: 'Servings', level: 'Level',
  ingredients: 'Ingredients', gathered: (a, b) => `${a}/${b} gathered`, method: 'Method', enjoy: 'Enjoy your meal!',
  saved: 'Saved', savedSub: 'Your recipe cookbook', emptySaved: 'Empty cookbook', emptySavedText: 'Tap the heart on a recipe to keep it here.', seeRecipes: 'See recipes', remove: 'Remove',
  nav: { inicio: 'Home', despensa: 'Pantry', receitas: 'Recipes', salvas: 'Saved', cesta: 'Basket' },
};
export const DICT: Record<Lang, Dict> = { pt, en };

export const LangCtx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: 'pt', t: pt, setLang: () => {} });
export const useT = () => useContext(LangCtx);

export const ingName = (i: Ingredient | undefined, lang: Lang) => !i ? '' : lang === 'en' ? (ING_EN[i.id] ?? i.name) : i.name;
export const unitLbl = (u: string, lang: Lang) => lang === 'en' && u === 'un' ? 'pc' : u;
export const defaultLang = (): Lang => (typeof navigator !== 'undefined' && !navigator.language?.toLowerCase().startsWith('pt') ? 'en' : 'pt');
