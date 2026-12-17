// Arquétipos de prato. A IA devolve uma destas chaves em `dishType` e o app mostra /dishes/<key>.webp.

export type DishKind = 'salgado' | 'doce';

export interface DishArchetype {
  key: string;
  label: string;
  kind: DishKind;
  hint: string; // descrição curta usada no prompt da IA para escolher o arquétipo
  image: string;
}

const d = (key: string, label: string, kind: DishKind, hint: string): DishArchetype => ({
  key, label, kind, hint, image: `dishes/${key}.webp`,
});

export const DISHES: DishArchetype[] = [
  d('massa', 'Massa', 'salgado', 'macarrão com molho'),
  d('pizza', 'Pizza', 'salgado', 'pizza ou focaccia'),
  d('prato_feito_br', 'Prato feito', 'salgado', 'arroz, feijão, proteína e salada'),
  d('tigela_oriental', 'Tigela oriental', 'salgado', 'lámen, poke, yakisoba, stir-fry'),
  d('salada_bowl', 'Salada', 'salgado', 'saladas e bowls frescos'),
  d('sanduiche_toast', 'Sanduíche / toast', 'salgado', 'sanduíches, torradas, toasts'),
  d('sopa_caldo', 'Sopa / caldo', 'salgado', 'sopas, caldos, cremes'),
  d('grelhado_carne', 'Grelhado', 'salgado', 'carnes grelhadas ou assadas, bife, frango grelhado, sem molho'),
  d('strogonoff', 'Strogonoff', 'salgado', 'strogonoff de carne ou frango com creme de leite, arroz e batata palha'),
  d('ensopado_molho', 'Ao molho', 'salgado', 'frango ou carne ao molho, cremoso, ensopado, picadinho, carne de panela, fricassê'),
  d('curry', 'Curry', 'salgado', 'curry, moqueca, ensopados com leite de coco, pratos de grão-de-bico ou lentilha com arroz'),
  d('frutos_do_mar', 'Frutos do mar', 'salgado', 'peixes e camarões'),
  d('omelete_ovos', 'Ovos', 'salgado', 'omelete, shakshuka, ovos mexidos'),
  d('torta_assado', 'Torta salgada', 'salgado', 'quiche, torta, escondidinho, gratinado'),
  d('taco_wrap', 'Taco / wrap', 'salgado', 'tacos, wraps, burritos'),
  d('risoto', 'Risoto', 'salgado', 'risotos e arroz cremoso'),
  d('lasanha_gratinado', 'Lasanha', 'salgado', 'lasanha e massas gratinadas no forno'),
  d('hamburguer_artesanal', 'Hambúrguer', 'salgado', 'hambúrguer com fritas'),
  d('batata_assada', 'Batata assada', 'salgado', 'batatas assadas, legumes assados, acompanhamentos de forno'),
  d('cuscuz_tapioca', 'Cuscuz / tapioca', 'salgado', 'cuscuz nordestino, tapioca recheada'),
  d('panqueca_waffle', 'Panqueca / waffle', 'doce', 'panquecas, waffles, crepes doces'),
  d('sobremesa', 'Sobremesa', 'doce', 'sobremesa genérica com frutas'),
  d('bolo_caseiro', 'Bolo caseiro', 'doce', 'bolos, brownies'),
  d('mousse_pudim', 'Pudim', 'doce', 'pudim, flan, doces de leite condensado no forno'),
  d('mousse_chocolate', 'Mousse', 'doce', 'mousse de chocolate, sobremesas cremosas geladas'),
  d('torta_doce', 'Torta doce', 'doce', 'tortas de fruta, cheesecake'),
  d('cookies_biscoitos', 'Cookies', 'doce', 'cookies e biscoitos assados'),
  d('brigadeiro_docinhos', 'Docinhos', 'doce', 'brigadeiro, beijinho, docinhos de festa, brigadeiro de colher, trufas'),
  d('pave_gelado', 'Pavê', 'doce', 'pavê, torta gelada, bolo de pote, sobremesas em camadas na travessa'),
];

export const DISH_BY_KEY: Record<string, DishArchetype> = Object.fromEntries(DISHES.map(x => [x.key, x]));

export const dishImage = (key: string | undefined, kind: DishKind = 'salgado') =>
  (key && DISH_BY_KEY[key]?.image) ?? (kind === 'doce' ? 'dishes/sobremesa.webp' : 'dishes/prato_feito_br.webp');
