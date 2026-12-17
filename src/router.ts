import { useEffect, useState } from 'react';

// Rotas por hash simples (#inicio, #despensa, #cesta, #receitas, #receita-2, #salvas).
// Funciona em qualquer hospedagem estática e dentro do artifact do claude.ai.
export type Route =
  | { page: 'inicio' } | { page: 'despensa'; cat?: string } | { page: 'cesta' }
  | { page: 'receitas' } | { page: 'receita'; idx: number; from: 'receitas' | 'salvas' } | { page: 'salvas' };

const CAT_SLUGS: Record<string, string> = {
  hortifruti: 'Hortifruti', proteinas: 'Proteínas', graos: 'Grãos & Massas',
  laticinios: 'Laticínios', temperos: 'Temperos & Despensa', doces: 'Doces & Confeitaria',
};
export const catSlug = (cat: string) => Object.entries(CAT_SLUGS).find(([, v]) => v === cat)?.[0] ?? '';

export function parse(hash: string): Route {
  const h = hash.replace(/^#/, '');
  let m;
  if ((m = h.match(/^receita-(\d+)$/))) return { page: 'receita', idx: +m[1], from: 'receitas' };
  if ((m = h.match(/^salva-(\d+)$/))) return { page: 'receita', idx: +m[1], from: 'salvas' };
  if ((m = h.match(/^despensa(?:-([a-z]+))?$/))) return { page: 'despensa', cat: m[1] ? CAT_SLUGS[m[1]] : undefined };
  if (h === 'cesta' || h === 'receitas' || h === 'salvas') return { page: h };
  return { page: 'inicio' };
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parse(location.hash));
  useEffect(() => {
    const on = () => { setRoute(parse(location.hash)); window.scrollTo({ top: 0 }); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (hash: string) => { if (location.hash !== `#${hash}`) location.hash = hash; };
