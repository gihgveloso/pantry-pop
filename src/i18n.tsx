import { createContext, useContext } from 'react';
import type { Category, Ingredient } from './data/ingredients';

export type Lang = 'pt' | 'en';
export const APP_NAME = 'Pantry Pop';

export const ING_EN: Record<string, string> = {
  tomate: 'Tomato', cebola: 'Onion', alho: 'Garlic (clove)', batata: 'Potato', cenoura: 'Carrot', abobrinha: 'Zucchini',
  pimentao: 'Bell Pepper', brocolis: 'Broccoli', espinafre: 'Spinach', alface: 'Lettuce', cheiro_verde: 'Parsley & Scallion',
  manjericao: 'Basil', limao: 'Lime', banana: 'Banana', maca: 'Apple', abacate: 'Avocado', cogumelo: 'Mushrooms',
  milho_verde: 'Sweet Corn (can)', ovo: 'Egg', peito_frango: 'Chicken Breast', carne_moida: 'Ground Beef', bife_bovino: 'Beef Steak',
  lombo_suino: 'Pork Loin', bacon: 'Bacon', linguica: 'Sausage', file_peixe: 'Fish Fillet', camarao: 'Shrimp', atum_lata: 'Canned Tuna',
  tofu: 'Tofu', arroz: 'Rice', feijao: 'Cooked Beans', macarrao_espaguete: 'Spaghetti', macarrao_penne: 'Penne Pasta',
  pao_forma: 'Sandwich Bread (slice)', pao_frances: 'Bread Roll', tortilla_wrap: 'Tortilla / Wrap', farinha_trigo: 'Wheat Flour',
  aveia: 'Rolled Oats', tapioca: 'Tapioca Starch', leite: 'Milk', queijo_mussarela: 'Mozzarella', queijo_parmesao: 'Parmesan',
  requeijao: 'Cream Cheese Spread', creme_de_leite: 'Cooking Cream', manteiga: 'Butter', iogurte_natural: 'Plain Yogurt',
  molho_tomate: 'Tomato Sauce', extrato_tomate: 'Tomato Paste', azeite: 'Olive Oil', shoyu: 'Soy Sauce', mostarda: 'Mustard',
  maionese: 'Mayonnaise', mel: 'Honey', chocolate_po: 'Cocoa Powder', couve: 'Collard Greens', mandioca: 'Cassava',
  abobora: 'Kabocha Squash', berinjela: 'Eggplant', pepino: 'Cucumber', repolho: 'Cabbage', beterraba: 'Beetroot',
  batata_doce: 'Sweet Potato', gengibre: 'Ginger', laranja: 'Orange', morango: 'Strawberries', uva: 'Grapes', manga: 'Mango',
  abacaxi: 'Pineapple (slices)', maracuja: 'Passion Fruit', cebolinha: 'Chives', ervilha: 'Peas', presunto: 'Ham',
  peito_peru: 'Turkey Breast', carne_seca: 'Shredded Dried Beef', sardinha_lata: 'Canned Sardines', grao_de_bico: 'Chickpeas',
  lentilha: 'Lentils', sobrecoxa_frango: 'Chicken Thigh', massa_lasanha: 'Lasagna Sheets', massa_pizza: 'Pizza Dough',
  cuscuz_flocao: 'Corn Couscous Flakes', farinha_rosca: 'Breadcrumbs / Panko', amido_milho: 'Cornstarch', torrada: 'Toast / Crackers',
  macarrao_instantaneo: 'Instant Ramen', queijo_minas: 'Fresh White Cheese', queijo_cheddar: 'Cheddar', cream_cheese: 'Cream Cheese',
  leite_condensado: 'Condensed Milk', nata_chantilly: 'Heavy Cream', vinagre: 'Vinegar', ketchup: 'Ketchup',
  molho_ingles: 'Worcestershire Sauce', leite_coco: 'Coconut Milk', azeitona: 'Olives', palmito: 'Hearts of Palm', paprica: 'Paprika',
  oregano: 'Oregano', curry: 'Curry / Turmeric', fermento: 'Baking Powder', amendoim_castanha: 'Nuts & Peanuts', molho_pesto: 'Pesto',
  chocolate_barra: 'Chocolate Bar', gotas_chocolate: 'Chocolate Chips', doce_de_leite: 'Dulce de Leche', creme_avela: 'Hazelnut Spread',
  goiabada: 'Guava Paste', biscoito_maizena: 'Tea Biscuits / Ladyfingers', coco_ralado: 'Shredded Coconut', acucar: 'Sugar',
  acucar_mascavo: 'Brown Sugar', canela_po: 'Ground Cinnamon', essencia_baunilha: 'Vanilla Extract', geleia_frutas: 'Fruit Jam',
  granulado: 'Chocolate Sprinkles',
};

export const CAT_LABEL: Record<Lang, Record<Category, string>> = {
  pt: { 'Hortifruti': 'Hortifruti', 'Proteínas': 'Proteínas', 'Grãos & Massas': 'Grãos e massas', 'Laticínios': 'Laticínios', 'Temperos & Despensa': 'Temperos', 'Doces & Confeitaria': 'Doces' },
  en: { 'Hortifruti': 'Produce', 'Proteínas': 'Protein', 'Grãos & Massas': 'Grains & pasta', 'Laticínios': 'Dairy', 'Temperos & Despensa': 'Pantry', 'Doces & Confeitaria': 'Sweets' },
};

export const DISH_EN: Record<string, string> = {
  massa: 'Pasta', pizza: 'Pizza', prato_feito_br: 'Brazilian plate', tigela_oriental: 'Noodle bowl', salada_bowl: 'Salad',
  sanduiche_toast: 'Sandwich & toast', sopa_caldo: 'Soup', grelhado_carne: 'Grill', frutos_do_mar: 'Seafood', omelete_ovos: 'Eggs',
  torta_assado: 'Savory pie', taco_wrap: 'Tacos & wraps', risoto: 'Risotto', lasanha_gratinado: 'Lasagna', hamburguer_artesanal: 'Burger',
  cuscuz_tapioca: 'Couscous & tapioca', panqueca_waffle: 'Pancakes', sobremesa: 'Dessert', bolo_caseiro: 'Homemade cake',
  mousse_pudim: 'Flan', mousse_chocolate: 'Mousse', batata_assada: 'Roasted potatoes', torta_doce: 'Sweet tart', cookies_biscoitos: 'Cookies',
};

const pt = {
  tagline: 'da despensa pro prato', inBasket: (n: number) => `${n} na cesta`,
  heroTitle: 'Abre a despensa que a gente inventa o jantar', heroSub: 'sem desperdício e com muito sabor',
  start: 'Montar minha cesta', seeBasket: (n: number) => `Ver cesta (${n})`,
  how: 'Como funciona', explore: 'Explorar a despensa', lastBatch: 'Sua última fornada', items: (n: number) => `${n} itens`,
  savedLink: (n: number) => `${n} receita${n > 1 ? 's' : ''} no seu caderno`,
  steps: [['Escolha', 'Toque nos ingredientes que você tem e eles caem na cesta.'], ['Ajuste', 'Na comanda você acerta as quantidades e as porções.'], ['Cozinhe', 'A IA sugere receitas salgadas e doces com o que tem.']],
  pantry: 'Despensa', search: 'Buscar entre 115 ingredientes', all: 'Tudo', nothing: (q: string) => `nada com “${q}” por aqui`, add: 'Adicionar',
  basketCount: (n: number): string => n ? `${n} ${n === 1 ? 'item' : 'itens'} na cesta` : 'Cesta vazia', basketHint: (n: number): string => n ? 'confira a comanda' : 'toque num ingrediente', seeCart: 'Ver cesta',
  cart: 'Sua cesta', cartSub: 'confere a comanda antes de cozinhar', emptyCart: 'Cesta vazia', emptyCartText: 'Passe na despensa e escolha o que tem em casa.', goPantry: 'Ir pra despensa',
  store: 'Mercadinho Pantry Pop', ticket: 'comanda de cozinha', step: 'passo', itemsLbl: 'Itens', weight: 'Peso aprox.', thanks: 'obrigado pela preferência',
  less: 'Menos', more: 'Mais', removeItem: 'Tirar', qtyOf: 'Quantidade de',
  servings: 'Porções', perRecipe: 'por receita', moods: { tudo: 'Tudo', salgado: 'Salgado', doce: 'Doce' }, cook: 'Gerar receitas', clear: 'Esvaziar cesta',
  recipes: 'Receitas', recipesSub: 'saídas direto da sua cesta', cooking: 'Mexendo as panelas',
  offline: 'A IA não está disponível aqui, então estas sugestões foram montadas pelo próprio app a partir da sua cesta.',
  offlineLimited: (m: string) => `${m} Enquanto isso, aqui vão sugestões montadas pelo próprio app.`,
  noRecipes: 'Nenhuma receita ainda', haveBasket: 'Sua cesta já tem ingredientes. Bora cozinhar?', needBasket: 'Monte sua cesta primeiro.',
  sweet: 'Doce', savory: 'Salgado', more_ideas: 'Gerar outras ideias', save: 'Salvar receita', open: 'Abrir',
  notFound: 'Receita não encontrada', back: 'Voltar', time: 'tempo', portions: 'porções', level: 'nível',
  ingredients: 'Ingredientes', gathered: (a: number, b: number) => `${a}/${b} separados`, method: 'Modo de preparo', enjoy: 'bom apetite!',
  saved: 'Salvas', savedSub: 'seu caderno de receitas', emptySaved: 'Caderno vazio', emptySavedText: 'Toque no coração de uma receita pra guardar aqui.', seeRecipes: 'Ver receitas', remove: 'Remover',
  nav: { inicio: 'Início', despensa: 'Despensa', receitas: 'Receitas', salvas: 'Salvas', cesta: 'Cesta' },
};
type Dict = typeof pt;
const en: Dict = {
  tagline: 'from pantry to plate', inBasket: n => `${n} in basket`,
  heroTitle: 'Open the pantry and we’ll make dinner up', heroSub: 'zero waste, lots of flavor',
  start: 'Fill my basket', seeBasket: n => `See basket (${n})`,
  how: 'How it works', explore: 'Explore the pantry', lastBatch: 'Your latest batch', items: n => `${n} items`,
  savedLink: n => `${n} recipe${n > 1 ? 's' : ''} in your cookbook`,
  steps: [['Pick', 'Tap what you have at home and it drops into the basket.'], ['Adjust', 'Fine-tune amounts and servings on the receipt.'], ['Cook', 'AI suggests savory and sweet recipes with what you have.']],
  pantry: 'Pantry', search: 'Search 115 ingredients', all: 'All', nothing: q => `nothing matches “${q}”`, add: 'Add',
  basketCount: n => n ? `${n} ${n === 1 ? 'item' : 'items'} in basket` : 'Empty basket', basketHint: n => n ? 'check your receipt' : 'tap an ingredient', seeCart: 'See basket',
  cart: 'Your basket', cartSub: 'check the receipt before cooking', emptyCart: 'Empty basket', emptyCartText: 'Swing by the pantry and pick what you have.', goPantry: 'Go to pantry',
  store: 'Pantry Pop Market', ticket: 'kitchen receipt', step: 'step', itemsLbl: 'Items', weight: 'Approx. weight', thanks: 'thanks for shopping with us',
  less: 'Less', more: 'More', removeItem: 'Remove', qtyOf: 'Amount of',
  servings: 'Servings', perRecipe: 'per recipe', moods: { tudo: 'All', salgado: 'Savory', doce: 'Sweet' }, cook: 'Get recipes', clear: 'Empty basket',
  recipes: 'Recipes', recipesSub: 'straight out of your basket', cooking: 'Stirring the pots',
  offline: 'AI isn’t available here, so the app put these suggestions together from your basket.',
  offlineLimited: m => `${m} Meanwhile, here are suggestions made by the app.`,
  noRecipes: 'No recipes yet', haveBasket: 'Your basket has ingredients. Ready to cook?', needBasket: 'Fill your basket first.',
  sweet: 'Sweet', savory: 'Savory', more_ideas: 'More ideas', save: 'Save recipe', open: 'Open',
  notFound: 'Recipe not found', back: 'Back', time: 'time', portions: 'servings', level: 'level',
  ingredients: 'Ingredients', gathered: (a, b) => `${a}/${b} gathered`, method: 'Method', enjoy: 'enjoy your meal!',
  saved: 'Saved', savedSub: 'your recipe cookbook', emptySaved: 'Empty cookbook', emptySavedText: 'Tap the heart on a recipe to keep it here.', seeRecipes: 'See recipes', remove: 'Remove',
  nav: { inicio: 'Home', despensa: 'Pantry', receitas: 'Recipes', salvas: 'Saved', cesta: 'Basket' },
};
export const DICT: Record<Lang, Dict> = { pt, en };

export const LangCtx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: 'pt', t: pt, setLang: () => {} });
export const useT = () => useContext(LangCtx);

export const ingName = (i: Ingredient | undefined, lang: Lang) => !i ? '' : lang === 'en' ? (ING_EN[i.id] ?? i.name) : i.name;
export const unitLbl = (u: string, lang: Lang) => lang === 'en' && u === 'un' ? 'pc' : u;
export const defaultLang = (): Lang => (typeof navigator !== 'undefined' && !navigator.language?.toLowerCase().startsWith('pt') ? 'en' : 'pt');
