import { useEffect, useMemo, useRef, useState } from 'react';
import { go, useRoute } from './router';
import { usePersisted, useBasket, recipeKey, type SavedRecipe } from './store';
import { generateRecipes, takeNotice, warmUpAI, type Recipe, type RecipeSource } from './services/recipeService';
import type { Mood } from './services/recipePrompt';
import { IconBook, IconGrid, IconHeart, IconHome } from './theme';
import { Home, Pantry, Cart, Recipes, Detail, Saved } from './pages';
import { DICT, LangCtx, defaultLang, APP_NAME, type Lang } from './i18n';

export interface Results { recipes: Recipe[]; source: RecipeSource | null; at: number; notice?: string; lang?: Lang }

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const route = useRoute();
  const basket = useBasket();
  const [lang, setLang] = usePersisted<Lang>('tt:lang', defaultLang());
  const [servings, setServings] = usePersisted('cesta-cheia:servings', 2);
  const [mood, setMood] = usePersisted<Mood>('cesta-cheia:mood', 'tudo');
  const [results, setResults] = usePersisted<Results>('cesta-cheia:results:v1', { recipes: [], source: null, at: 0 });
  const [saved, setSaved] = usePersisted<SavedRecipe[]>('cesta-cheia:saved:v1', []);
  const [loading, setLoading] = useState(false);
  const [bump, setBump] = useState(0);
  const fabRef = useRef<HTMLAnchorElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const t = DICT[lang];
  const ctx = useMemo(() => ({ lang, t, setLang }), [lang]);

  useEffect(() => { warmUpAI(); }, []);
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; document.title = APP_NAME; }, [lang]);

  const savedKeys = new Set(saved.map(s => s.key));
  const toggleSave = (r: Recipe) => {
    const key = recipeKey(r);
    setSaved(prev => prev.some(s => s.key === key) ? prev.filter(s => s.key !== key) : [{ ...r, key, savedAt: Date.now() }, ...prev]);
  };

  // O ingrediente "voa" do card até a cesta da doca (ou até o botão da cesta na barra).
  function toss(id: string, from: HTMLImageElement | null) {
    basket.add(id);
    const target = dockRef.current ?? fabRef.current;
    if (!from || !target || reduceMotion()) { setBump(b => b + 1); return; }
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    const ghost = from.cloneNode() as HTMLImageElement;
    ghost.removeAttribute('loading');
    ghost.className = 'ghost';
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height * 0.45 - (a.top + a.height / 2);
    const spin = Math.random() > 0.5 ? 240 : -240;
    const anim = ghost.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 150}px) rotate(${spin / 2}deg) scale(.9)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(.3)`, opacity: 0.9 },
    ], { duration: 650, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    anim.onfinish = () => { ghost.remove(); setBump(x => x + 1); };
  }

  async function cook() {
    if (!basket.lines.length || loading) return;
    go('receitas'); setLoading(true);
    try {
      const res = await generateRecipes(basket.lines.map(({ id, amount }) => ({ id, amount })), { servings, mood, lang });
      setResults({ recipes: res.recipes, source: res.source, at: Date.now(), notice: takeNotice(), lang });
    } finally { setLoading(false); }
  }

  let page: React.ReactNode;
  switch (route.page) {
    case 'despensa': page = <Pantry cat={route.cat} lines={basket.lines} onToss={toss} dockRef={dockRef} bump={bump} />; break;
    case 'cesta': page = <Cart basket={basket} servings={servings} mood={mood} onServings={setServings} onMood={setMood} onCook={cook} />; break;
    case 'receitas': page = <Recipes loading={loading} results={results} savedKeys={savedKeys} onSave={toggleSave} onRetry={cook} hasBasket={basket.lines.length > 0} lines={basket.lines} />; break;
    case 'receita': {
      const list = route.from === 'salvas' ? saved : results.recipes;
      const r = list[route.idx];
      page = <Detail recipe={r} back={route.from} saved={r ? savedKeys.has(recipeKey(r)) : false} onSave={toggleSave} />;
      break;
    }
    case 'salvas': page = <Saved saved={saved} onRemove={toggleSave} />; break;
    default: page = <Home lines={basket.lines} results={results} savedCount={saved.length} />;
  }

  const tab = route.page === 'receita' ? (route.from === 'salvas' ? 'salvas' : 'receitas') : route.page;
  const n = basket.lines.length;

  return (
    <LangCtx.Provider value={ctx}>
      <div className="app">
        {page}
        <nav className="tabbar" aria-label="Menu">
          <a href="#inicio" className={tab === 'inicio' ? 'on' : ''}><IconHome /><span>{t.nav.inicio}</span></a>
          <a href="#despensa" className={tab === 'despensa' ? 'on' : ''}><IconGrid /><span>{t.nav.despensa}</span></a>
          <a href="#cesta" ref={fabRef} key={route.page === 'despensa' ? 'fab' : `fab${bump}`}
            className={`fab${tab === 'cesta' ? ' on' : ''}${bump && route.page !== 'despensa' ? ' bounce' : ''}`} aria-label={`${t.nav.cesta}: ${n}`}>
            <img src="ui/basket.webp" alt="" />
            {n > 0 && <b>{n}</b>}
          </a>
          <a href="#receitas" className={tab === 'receitas' ? 'on' : ''}><IconBook /><span>{t.nav.receitas}</span></a>
          <a href="#salvas" className={tab === 'salvas' ? 'on' : ''}><IconHeart /><span>{t.nav.salvas}</span></a>
        </nav>
      </div>
    </LangCtx.Provider>
  );
}
