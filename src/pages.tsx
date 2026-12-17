import { useMemo, useRef, useState } from 'react';
import { CATEGORIES, INGREDIENTS, type Category } from './data/ingredients';
import { DISH_BY_KEY } from './data/dishes';
import { ING_BY_ID, fmt, gramsOf, recipeKey, type BasketLine, type SavedRecipe, useBasket } from './store';
import { catSlug, go } from './router';
import type { Recipe } from './services/recipeService';
import type { Mood } from './services/recipePrompt';
import type { Results } from './App';
import { CAT, RECIPE_TONES, IconBack, IconClock, IconHeart, IconSearch, IconSpark, IconTrash, IconUsers } from './theme';
import { APP_NAME, CAT_LABEL, DISH_EN, ingName, unitLbl, useT } from './i18n';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const plateOf = (r: Recipe) => DISH_BY_KEY[r.dishType]?.image ?? 'dishes/prato_feito_br.webp';
const toneOf = (i: number) => RECIPE_TONES[i % RECIPE_TONES.length];

function useDish() {
  const { lang } = useT();
  return (key: string) => lang === 'en' ? DISH_EN[key] ?? key : DISH_BY_KEY[key]?.label ?? key;
}

export function LangSwitch() {
  const { lang, setLang } = useT();
  return (
    <div className="lang" role="radiogroup" aria-label="Idioma / Language">
      {(['pt', 'en'] as const).map(l => (
        <button key={l} role="radio" aria-checked={lang === l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

function Logo() {
  return <img className="logo-img" src="ui/logo.webp" alt={APP_NAME} />;
}

/* ───────────── Início ───────────── */
export function Home({ lines, results, savedCount }: { lines: BasketLine[]; results: Results; savedCount: number }) {
  const { t, lang } = useT();
  const howImgs = [ING_BY_ID.tomate.image, ING_BY_ID.leite.image, 'dishes/massa.webp'];
  const howTones = ['#F3E4BC', '#DCE5EF', '#F4DCCB'];
  return (
    <main className="page home">
      <header className="bar"><Logo /><LangSwitch /></header>

      <section className="hero">
        <img className="hero-img" src="ui/hero.webp" alt="" aria-hidden="true" />
        <h1>{t.heroTitle}</h1>
        <p className="sub">{t.heroSub}</p>
        <div className="hero-cta">
          <a className="btn cream" href="#despensa">{t.start}</a>
          {lines.length > 0 && <a className="btn line" href="#cesta">{t.seeBasket(lines.length)}</a>}
        </div>
      </section>

      <h2 className="sec">{t.how}</h2>
      <ol className="how">
        {t.steps.map(([title, d], k) => (
          <li key={title} style={{ background: howTones[k] }}>
            <span className="num">{k + 1}</span>
            <img src={howImgs[k]} alt="" />
            <b>{title}</b><p>{d}</p>
          </li>
        ))}
      </ol>

      <h2 className="sec">{t.explore}</h2>
      <div className="cats">
        {CATEGORIES.map(c => (
          <a key={c} href={`#despensa-${catSlug(c)}`} className="cat-tile" style={{ background: CAT[c].bg, color: CAT[c].solid }}>
            <span className="trio">{CAT[c].emojiFree.map(id => <img key={id} src={ING_BY_ID[id].image} alt="" />)}</span>
            <b>{CAT_LABEL[lang][c]}</b>
            <small>{t.items(INGREDIENTS.filter(i => i.category === c).length)}</small>
          </a>
        ))}
      </div>

      {results.recipes.length > 0 && (<>
        <h2 className="sec">{t.lastBatch}</h2>
        <div className="strip">
          {results.recipes.map((r, k) => (
            <a key={k} href={`#receita-${k}`} className="mini-recipe" style={{ background: toneOf(k) }}>
              <img src={plateOf(r)} alt="" />
              <b>{r.title}</b>
            </a>
          ))}
        </div>
      </>)}
      {savedCount > 0 && <a className="saved-link" href="#salvas"><IconHeart filled size={20} /> {t.savedLink(savedCount)}</a>}
    </main>
  );
}

/* ───────────── Despensa ───────────── */
export function Pantry({ cat, lines, onToss, dockRef, bump }: {
  cat?: string; lines: BasketLine[]; onToss: (id: string, img: HTMLImageElement | null) => void;
  dockRef: React.RefObject<HTMLDivElement>; bump: number;
}) {
  const { t, lang } = useT();
  const [query, setQuery] = useState('');
  const active = (cat as Category | undefined) ?? null;
  const inBasket = useMemo(() => new Map(lines.map(l => [l.id, l])), [lines]);
  const q = norm(query.trim());
  const filtered = INGREDIENTS.filter(i => (!active || i.category === active) &&
    (!q || norm(ingName(i, lang)).includes(q) || norm(i.name).includes(q)));
  const groups = active || q ? [{ c: active, items: filtered }] : CATEGORIES.map(c => ({ c, items: filtered.filter(i => i.category === c) }));

  return (
    <main className="page pantry">
      <header className="sticky">
        <div className="bar tight"><h1 className="title">{t.pantry}</h1><LangSwitch /></div>
        <label className="search">
          <IconSearch size={20} />
          <input id="busca" type="search" placeholder={t.search} value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <nav className="chips" aria-label={t.pantry}>
          <a href="#despensa" className={!active ? 'chip on all' : 'chip all'}>{t.all}</a>
          {CATEGORIES.map(c => (
            <a key={c} href={`#despensa-${catSlug(c)}`} className={active === c ? 'chip on' : 'chip'}
              style={{ ['--c' as string]: CAT[c].solid, ['--b' as string]: CAT[c].bg }}>{CAT_LABEL[lang][c]}</a>
          ))}
        </nav>
      </header>

      {groups.map(({ c, items }) => items.length > 0 && (
        <section key={c ?? 'all'} className="group">
          {c && !active && <h2 className="group-title" style={{ color: CAT[c].solid }}>{CAT_LABEL[lang][c]}</h2>}
          <div className="grid">
            {items.map(i => <Card key={i.id} id={i.id} line={inBasket.get(i.id)} onToss={onToss} />)}
          </div>
        </section>
      ))}
      {!filtered.length && <p className="empty">{t.nothing(query)}</p>}

      <Dock lines={lines} dockRef={dockRef} bump={bump} />
    </main>
  );
}

function Card({ id, line, onToss }: { id: string; line?: BasketLine; onToss: (id: string, img: HTMLImageElement | null) => void }) {
  const { t, lang } = useT();
  const i = ING_BY_ID[id];
  const tone = CAT[i.category];
  const img = useRef<HTMLImageElement>(null);
  return (
    <button className={line ? 'card picked' : 'card'} style={{ background: tone.bg, ['--c' as string]: tone.solid }}
      onClick={() => onToss(id, img.current)} aria-label={`${t.add} ${ingName(i, lang)}`}>
      <img ref={img} src={i.image} alt="" loading="lazy" decoding="async" />
      <span className="name">{ingName(i, lang)}</span>
      <span className="badge">{line ? `${fmt(line.amount)} ${unitLbl(i.measureType, lang)}` : '+'}</span>
    </button>
  );
}

// Cesta fixa acima da barra: os ingredientes jogados ficam empilhados dentro dela.
function Dock({ lines, dockRef, bump }: { lines: BasketLine[]; dockRef: React.RefObject<HTMLDivElement>; bump: number }) {
  const { t } = useT();
  const shown = lines.slice(-8);
  return (
    <div className="dock">
      <div className="dock-in">
        <div ref={dockRef} key={bump} className={bump ? 'basket bounce' : 'basket'} onClick={() => go('cesta')}>
          <div className="pile">
            {shown.map((l, k) => (
              <img key={l.id} src={ING_BY_ID[l.id].image} alt="" style={{
                left: `${16 + (k % 4) * 23 + (l.x - .5) * 6}%`, bottom: `${32 - Math.floor(k / 4) * 16 + (l.x - .5) * 8}%`,
                transform: `translateX(-50%) rotate(${l.tilt}deg)`, zIndex: 10 - Math.floor(k / 4),
              }} />
            ))}
          </div>
          <img className="frame" src="ui/basket.webp" alt="" />
        </div>
        <div className="dock-text"><b>{t.basketCount(lines.length)}</b><span>{t.basketHint(lines.length)}</span></div>
        <a className="btn small" href="#cesta" aria-disabled={!lines.length}>{t.seeCart}</a>
      </div>
    </div>
  );
}

/* ───────────── Cesta (comanda) ───────────── */
export function Cart({ basket, servings, mood, onServings, onMood, onCook }: {
  basket: ReturnType<typeof useBasket>; servings: number; mood: Mood;
  onServings: (n: number) => void; onMood: (m: Mood) => void; onCook: () => void;
}) {
  const { t, lang } = useT();
  const { lines } = basket;
  const total = lines.reduce((s, l) => s + gramsOf(l), 0);
  const now = new Date();
  const loc = lang === 'en' ? 'en-US' : 'pt-BR';
  const stamp = `${now.toLocaleDateString(loc)} ${now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })}`;

  if (!lines.length) return (
    <main className="page cart">
      <div className="cart-head"><h1 className="title light">{t.cart}</h1></div>
      <div className="empty-state">
        <img src="ui/basket.webp" alt="" />
        <b>{t.emptyCart}</b>
        <p>{t.emptyCartText}</p>
        <a className="btn primary" href="#despensa">{t.goPantry}</a>
      </div>
    </main>
  );

  return (
    <main className="page cart">
      <div className="cart-head">
        <h1 className="title light">{t.cart}</h1>
        <p className="sub light">{t.cartSub}</p>
      </div>
      <div className="paper">
        <header className="r-head"><strong>{t.store}</strong><span>{t.ticket} · {stamp}</span></header>
        <div className="rule" />
        <ul className="r-lines">
          {lines.map(l => {
            const i = ING_BY_ID[l.id];
            const name = ingName(i, lang);
            const u = unitLbl(i.measureType, lang);
            return (
              <li key={l.id}>
                <img src={i.image} alt="" />
                <div className="r-name"><span>{name}</span><small>{t.step} {fmt(i.stepAmount)} {u}</small></div>
                <div className="stepper">
                  <button onClick={() => basket.step(l.id, -1)} aria-label={`${t.less} ${name}`}>−</button>
                  <label>
                    <input id={`q-${l.id}`} inputMode="decimal" value={fmt(l.amount)} aria-label={`${t.qtyOf} ${name}`}
                      onChange={e => { const v = parseFloat(e.target.value.replace(',', '.')); if (!Number.isNaN(v)) basket.setAmount(l.id, v); }} />
                    <em>{u}</em>
                  </label>
                  <button onClick={() => basket.step(l.id, 1)} aria-label={`${t.more} ${name}`}>+</button>
                </div>
                <button className="r-x" onClick={() => basket.remove(l.id)} aria-label={`${t.removeItem} ${name}`}>×</button>
              </li>
            );
          })}
        </ul>
        <div className="rule" />
        <dl className="r-sum">
          <div><dt>{t.itemsLbl}</dt><dd>{lines.length}</dd></div>
          <div><dt>{t.weight}</dt><dd>{total >= 1000 ? `${fmt(total / 1000)} kg` : `${fmt(total)} g`}</dd></div>
        </dl>
        <div className="barcode" aria-hidden="true" />
        <p className="thanks">{t.thanks}</p>
      </div>

      <section className="panel">
        <div className="row">
          <div><b>{t.servings}</b><small>{t.perRecipe}</small></div>
          <div className="big-stepper">
            <button onClick={() => onServings(Math.max(1, servings - 1))} aria-label={`${t.less} ${t.servings}`}>−</button>
            <span>{servings}</span>
            <button onClick={() => onServings(Math.min(8, servings + 1))} aria-label={`${t.more} ${t.servings}`}>+</button>
          </div>
        </div>
        <div className="moods" role="radiogroup" aria-label={t.recipes}>
          {([['tudo', '#2B4C7E'], ['salgado', '#C84B31'], ['doce', '#A6476F']] as const).map(([m, c]) => (
            <button key={m} role="radio" aria-checked={mood === m} className={mood === m ? 'on' : ''} style={{ ['--c' as string]: c }} onClick={() => onMood(m)}>{t.moods[m]}</button>
          ))}
        </div>
        <button className="btn primary wide" onClick={onCook}><IconSpark size={20} /> {t.cook}</button>
        <button className="link-btn" onClick={basket.clear}><IconTrash size={18} /> {t.clear}</button>
      </section>
    </main>
  );
}

/* ───────────── Receitas ───────────── */
const cap = (s: string) => s ? s[0].toLocaleUpperCase() + s.slice(1) : s;

export function Recipes({ loading, results, savedKeys, onSave, onRetry, hasBasket, lines = [] }: {
  loading: boolean; results: Results; savedKeys: Set<string>; onSave: (r: Recipe) => void; onRetry: () => void; hasBasket: boolean; lines?: BasketLine[];
}) {
  const { t } = useT();
  return (
    <main className="page recipes">
      <header className="bar"><h1 className="title">{t.recipes}</h1><LangSwitch /></header>
      <p className="sub lead">{t.recipesSub}</p>

      {loading && (
        <div className="cooking" role="status">
          <div className="pot">
            <div className="pot-pile">
              {lines.slice(-9).map((l, k) => (
                <span key={l.id} className="hop" style={{
                  left: `${18 + (k % 3) * 32 + (l.x - .5) * 8}%`, bottom: `${30 - Math.floor(k / 3) * 14}%`,
                  zIndex: 10 - Math.floor(k / 3), animationDelay: `${(k * 0.17) % 0.9}s`,
                }}>
                  <img src={ING_BY_ID[l.id]?.image} alt="" style={{ transform: `rotate(${l.tilt}deg)` }} />
                </span>
              ))}
            </div>
            <img className="pot-basket" src="ui/basket.webp" alt="" />
          </div>
          <b>{t.cooking}</b>
          <span className="dots"><i /><i /><i /></span>
        </div>
      )}

      {!loading && results.source === 'offline' && results.recipes.length > 0 && (
        <p className="note">{results.notice ? t.offlineLimited(results.notice) : t.offline}</p>
      )}

      {!loading && !results.recipes.length && (
        <div className="empty-state">
          <img src="dishes/prato_feito_br.webp" alt="" />
          <b>{t.noRecipes}</b>
          <p>{hasBasket ? t.haveBasket : t.needBasket}</p>
          {hasBasket ? <button className="btn primary" onClick={onRetry}>{t.cook}</button> : <a className="btn primary" href="#despensa">{t.goPantry}</a>}
        </div>
      )}

      {!loading && results.recipes.map((r, k) => {
        const isSaved = savedKeys.has(recipeKey(r));
        return (
          <article key={k} className="rcard" style={{ background: toneOf(k) }}>
            <a href={`#receita-${k}`} className="rcard-link" aria-label={`${t.open} ${r.title}`}>
              <img className="rcard-plate" src={plateOf(r)} alt="" />
              <span className="kind-pill">{r.kind === 'doce' ? t.sweet : t.savory}</span>
              <h2>{r.title}</h2>
              {r.summary && <p>{r.summary}</p>}
              <span className="meta"><span><IconClock size={16} /> {r.timeMinutes} min</span><span><IconUsers size={16} /> {r.servings}</span><span>{cap(r.difficulty)}</span></span>
            </a>
            <button className={isSaved ? 'heart on' : 'heart'} onClick={() => onSave(r)} aria-label={t.save} aria-pressed={isSaved}>
              <IconHeart filled={isSaved} />
            </button>
          </article>
        );
      })}

      {!loading && results.recipes.length > 0 && hasBasket && <button className="btn line dark wide" onClick={onRetry}>{t.more_ideas}</button>}
    </main>
  );
}

/* ───────────── Detalhe ───────────── */
export function Detail({ recipe, back, saved, onSave }: { recipe?: Recipe; back: 'receitas' | 'salvas'; saved: boolean; onSave: (r: Recipe) => void }) {
  const { t, lang } = useT();
  const dish = useDish();
  const [got, setGot] = useState<Set<number>>(new Set());
  const [done, setDone] = useState<Set<number>>(new Set());
  if (!recipe) return (
    <main className="page"><div className="empty-state"><b>{t.notFound}</b><a className="btn primary" href={`#${back}`}>{t.back}</a></div></main>
  );
  const toggle = (set: Set<number>, fn: (s: Set<number>) => void, i: number) => { const n = new Set(set); n.has(i) ? n.delete(i) : n.add(i); fn(n); };
  const tone = recipe.kind === 'doce' ? '#B4505A' : '#C84B31';
  const pct = recipe.steps.length ? Math.round(done.size / recipe.steps.length * 100) : 0;

  return (
    <main className="page detail">
      <section className="d-hero" style={{ background: tone }}>
        <div className="d-top">
          <button className="round" onClick={() => go(back)} aria-label={t.back}><IconBack /></button>
          <button className={saved ? 'round on' : 'round'} onClick={() => onSave(recipe)} aria-label={t.save} aria-pressed={saved}><IconHeart filled={saved} /></button>
        </div>
        <img className="d-plate" src={plateOf(recipe)} alt={dish(recipe.dishType)} />
      </section>
      <div className="d-body">
        <span className="kind-pill dark">{recipe.kind === 'doce' ? t.sweet : t.savory} · {dish(recipe.dishType)}</span>
        <h1>{recipe.title}</h1>
        {recipe.summary && <p className="lead-p">{recipe.summary}</p>}
        <div className="stats">
          <div><IconClock /><b>{recipe.timeMinutes} min</b><small>{t.time}</small></div>
          <div><IconUsers /><b>{recipe.servings}</b><small>{t.portions}</small></div>
          <div><IconSpark /><b>{cap(recipe.difficulty)}</b><small>{t.level}</small></div>
        </div>

        <h2 className="sec">{t.ingredients} <small>{t.gathered(got.size, recipe.ingredients.length)}</small></h2>
        <ul className="ings">
          {recipe.ingredients.map((g, j) => {
            const ing = ING_BY_ID[g.id];
            return (
              <li key={j}>
                <button className={got.has(j) ? 'on' : ''} onClick={() => toggle(got, setGot, j)} aria-pressed={got.has(j)}>
                  {ing ? <img src={ing.image} alt="" /> : <span className="dot" />}
                  <span className="n">{g.name || ingName(ing, lang)}</span>
                  <b>{g.amount ? `${fmt(g.amount)} ${unitLbl(g.unit, lang)}` : g.unit}</b>
                  <span className="tick" aria-hidden="true">✓</span>
                </button>
              </li>
            );
          })}
        </ul>

        <h2 className="sec">{t.method}</h2>
        <div className="progress" aria-label={`${pct}%`}><span style={{ width: `${pct}%` }} /></div>
        <ol className="steps">
          {recipe.steps.map((s, j) => (
            <li key={j}>
              <button className={done.has(j) ? 'on' : ''} onClick={() => toggle(done, setDone, j)} aria-pressed={done.has(j)}>
                <span className="sn">{done.has(j) ? '✓' : j + 1}</span><span>{s}</span>
              </button>
            </li>
          ))}
        </ol>
        {pct === 100 && <p className="sub done">{t.enjoy}</p>}
      </div>
    </main>
  );
}

/* ───────────── Salvas ───────────── */
export function Saved({ saved, onRemove }: { saved: SavedRecipe[]; onRemove: (r: Recipe) => void }) {
  const { t } = useT();
  return (
    <main className="page saved">
      <header className="bar"><h1 className="title">{t.saved}</h1><LangSwitch /></header>
      <p className="sub lead">{t.savedSub}</p>
      {!saved.length ? (
        <div className="empty-state">
          <img src="dishes/sobremesa.webp" alt="" />
          <b>{t.emptySaved}</b>
          <p>{t.emptySavedText}</p>
          <a className="btn primary" href="#receitas">{t.seeRecipes}</a>
        </div>
      ) : (
        <div className="saved-grid">
          {saved.map((r, k) => (
            <article key={r.key} className="scard" style={{ background: toneOf(k + 1) }}>
              <a href={`#salva-${k}`}><img src={plateOf(r)} alt="" /><b>{r.title}</b><small>{r.timeMinutes} min · {r.kind === 'doce' ? t.sweet : t.savory}</small></a>
              <button className="heart on" onClick={() => onRemove(r)} aria-label={`${t.remove} ${r.title}`}><IconHeart filled size={20} /></button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
