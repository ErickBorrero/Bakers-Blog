/**
 * Search box + tag filter on /recipes/. Works entirely in the browser over the
 * recipe list built at build time, so it costs nothing to run.
 * Supports links like /recipes/?tag=Bread
 */
import { useEffect, useMemo, useState } from 'react';
import type { RecipeSummary } from '../../lib/contentful';
import RecipeCard from './RecipeCard';

const norm = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function RecipeSearch({ recipes, tags }: { recipes: RecipeSummary[]; tags: string[] }) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(location.search).get('tag');
    if (t && tags.includes(t)) setTag(t);
  }, [tags]);

  useEffect(() => {
    const url = new URL(location.href);
    tag ? url.searchParams.set('tag', tag) : url.searchParams.delete('tag');
    history.replaceState(null, '', url);
  }, [tag]);

  const results = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return recipes.filter((r) => {
      if (tag && !r.tags.includes(tag)) return false;
      if (!words.length) return true;
      const hay = norm([r.title, r.description, ...r.tags].join(' '));
      return words.every((w) => hay.includes(w));
    });
  }, [recipes, query, tag]);

  return (
    <div className="recipe-search">
      <div className="recipe-search__controls">
        <label className="search-field">
          <span className="visually-hidden">Search recipes</span>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <input
            type="search"
            placeholder="Search recipes, like “banana” or “sourdough”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {tags.length > 0 && (
          <div className="chips" role="group" aria-label="Filter by tag">
            <button type="button" className="chip" aria-pressed={tag === null} onClick={() => setTag(null)}>All</button>
            {tags.map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="recipe-search__count" aria-live="polite">
        {results.length === recipes.length
          ? `${recipes.length} ${recipes.length === 1 ? 'recipe' : 'recipes'}`
          : `${results.length} of ${recipes.length} recipes`}
      </p>

      {results.length ? (
        <div className="recipe-grid">
          {results.map((r) => <RecipeCard key={r.id} recipe={r} headingLevel={2} />)}
        </div>
      ) : (
        <div className="empty">
          <p>No recipes match {query ? <>“{query}”</> : 'that'}{tag ? <> in {tag}</> : null}.</p>
          <button type="button" className="btn" onClick={() => { setQuery(''); setTag(null); }}>Show all recipes</button>
        </div>
      )}
    </div>
  );
}
