/**
 * The ingredient list on a recipe page.
 * - Scale the recipe (½×, 1×, 2×, 3×); amounts update.
 * - Tap an ingredient to tick it off while baking.
 * - "Keep screen on" so a phone doesn't go dark mid-recipe.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { parseIngredients, scaleIngredient } from '../../lib/recipe-utils';

const FACTORS = [0.5, 1, 2, 3];
const label = (f: number) => (f === 0.5 ? '½×' : `${f}×`);

export default function Ingredients({ ingredients, servings, recipeSlug }: {
  ingredients: string[];
  servings?: number;
  recipeSlug: string;
}) {
  const lines = useMemo(() => parseIngredients(ingredients), [ingredients]);
  const [factor, setFactor] = useState(1);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [awake, setAwake] = useState(false);
  const lock = useRef<any>(null);
  const [canWake, setCanWake] = useState(false);
  useEffect(() => setCanWake('wakeLock' in navigator), []);

  // Remember ticks for this recipe while the tab is open
  const key = `ticks:${recipeSlug}`;
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) setChecked(new Set(JSON.parse(saved)));
    } catch {}
  }, [key]);
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify([...checked])); } catch {}
  }, [checked, key]);

  async function toggleAwake() {
    try {
      if (lock.current) {
        await lock.current.release();
        lock.current = null;
        setAwake(false);
      } else {
        lock.current = await (navigator as any).wakeLock.request('screen');
        lock.current.addEventListener?.('release', () => setAwake(false));
        setAwake(true);
      }
    } catch {
      setAwake(false);
    }
  }

  const toggle = (i: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <div className="ingredients">
      <div className="ingredients__tools">
        <div className="scale" role="group" aria-label="Scale recipe">
          {FACTORS.map((f) => (
            <button
              key={f}
              type="button"
              className="scale__btn"
              aria-pressed={factor === f}
              onClick={() => setFactor(f)}
            >
              {label(f)}
            </button>
          ))}
        </div>
        {servings ? (
          <p className="ingredients__yield" aria-live="polite">
            Makes {Math.round(servings * factor * 10) / 10} {servings * factor === 1 ? 'serving' : 'servings'}
          </p>
        ) : null}
      </div>

      <ul className="ingredients__list">
        {lines.map((line, i) =>
          line.kind === 'section' ? (
            <li key={i} className="ingredients__section">{line.text}</li>
          ) : (
            <li key={i}>
              <label className="tick">
                <input type="checkbox" checked={checked.has(i)} onChange={() => toggle(i)} />
                <span>{scaleIngredient(line, factor)}</span>
              </label>
            </li>
          ),
        )}
      </ul>

      <div className="ingredients__footer">
        {checked.size > 0 && (
          <button type="button" className="link-btn" onClick={() => setChecked(new Set())}>
            Clear ticks
          </button>
        )}
        {canWake && (
          <button type="button" className="link-btn" aria-pressed={awake} onClick={toggleAwake}>
            {awake ? 'Screen will stay on' : 'Keep screen on while baking'}
          </button>
        )}
      </div>
    </div>
  );
}
