import { useEffect, useState } from 'react';
import { INGREDIENTS, type Ingredient } from './data/ingredients';
import type { Recipe } from './services/recipeService';

export const ING_BY_ID: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map(i => [i.id, i]));

export interface BasketLine { id: string; amount: number; tilt: number; x: number }

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sem storage, segue em memória */ }
}

/** Estado que sobrevive a recarregar a página, guardado no navegador. */
export function usePersisted<T>(key: string, fallback: T) {
  const [v, setV] = useState<T>(() => read(key, fallback));
  useEffect(() => write(key, v), [key, v]);
  return [v, setV] as const;
}

export function useBasket() {
  const [raw, setLines] = usePersisted<BasketLine[]>('cesta-cheia:basket:v1', []);
  const lines = raw.filter(l => ING_BY_ID[l.id]);

  const add = (id: string) => setLines(prev => {
    const ing = ING_BY_ID[id];
    const found = prev.find(l => l.id === id);
    if (found) return prev.map(l => l.id === id ? { ...l, amount: l.amount + ing.stepAmount } : l);
    return [...prev, { id, amount: ing.defaultAmount, tilt: Math.round(Math.random() * 40 - 20), x: Math.random() }];
  });

  const step = (id: string, dir: 1 | -1) => setLines(prev => prev.flatMap(l => {
    if (l.id !== id) return [l];
    const next = +(l.amount + dir * ING_BY_ID[id].stepAmount).toFixed(2);
    return next <= 0 ? [] : [{ ...l, amount: next }];
  }));

  const setAmount = (id: string, amount: number) =>
    setLines(prev => prev.map(l => l.id === id ? { ...l, amount: Math.max(0, amount) } : l).filter(l => l.amount > 0));

  const remove = (id: string) => setLines(prev => prev.filter(l => l.id !== id));
  const clear = () => setLines([]);

  return { lines, add, step, setAmount, remove, clear };
}

export interface SavedRecipe extends Recipe { savedAt: number; key: string }
export const recipeKey = (r: Recipe) => `${r.title}|${r.dishType}`.toLowerCase();

/** Peso aproximado em gramas (ml conta como g). */
export const gramsOf = (l: { id: string; amount: number }) => {
  const i = ING_BY_ID[l.id];
  if (!i) return 0;
  return i.measureType === 'un' ? (i.unitWeightGrams ?? 0) * l.amount : l.amount;
};

export const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const qty = (l: { id: string; amount: number }) => `${fmt(l.amount)} ${ING_BY_ID[l.id]?.measureType ?? ''}`;
