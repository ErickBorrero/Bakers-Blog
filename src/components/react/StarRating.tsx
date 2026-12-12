/**
 * OPTIONAL FEATURE: star ratings.
 * Talks to /api/ratings (netlify/functions/ratings.mjs). If that isn't
 * available (local dev, or a host without functions) it quietly hides itself.
 * Turn off with features.ratings = false in src/site.config.ts.
 */
import { useEffect, useState } from 'react';

interface Summary { average: number; count: number }

export default function StarRating({ recipe }: { recipe: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [mine, setMine] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'saving' | 'thanks' | 'error'>('idle');
  const storageKey = `rated:${recipe}`;

  useEffect(() => {
    try { setMine(Number(localStorage.getItem(storageKey)) || 0); } catch {}
    fetch(`/api/ratings?recipe=${encodeURIComponent(recipe)}`)
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((d) => d && setSummary(d))
      .catch(() => {});
  }, [recipe]);

  if (!summary) return null;

  async function rate(stars: number) {
    setStatus('saving');
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ recipe, stars }),
      });
      if (!res.ok) throw new Error();
      setSummary(await res.json());
      setMine(stars);
      try { localStorage.setItem(storageKey, String(stars)); } catch {}
      setStatus('thanks');
    } catch {
      setStatus('error');
    }
  }

  const shown = hover || mine;
  return (
    <div className="rating">
      <p className="rating__summary">
        {summary.count
          ? <><span className="rating__avg">{summary.average.toFixed(1)}</span> out of 5 from {summary.count} {summary.count === 1 ? 'rating' : 'ratings'}</>
          : 'No ratings yet. Made it? Be the first.'}
      </p>
      <div className="rating__stars" role="radiogroup" aria-label="Rate this recipe" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={mine === n}
            aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
            className="star"
            data-on={n <= shown || undefined}
            disabled={status === 'saving'}
            onMouseEnter={() => setHover(n)}
            onClick={() => rate(n)}
          >
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
            </svg>
          </button>
        ))}
      </div>
      <p className="rating__status" aria-live="polite">
        {status === 'thanks' && 'Thank you for rating!'}
        {status === 'error' && 'Your rating didn’t save. Check your connection and tap a star again.'}
        {status === 'idle' && mine ? `You rated this ${mine} ${mine === 1 ? 'star' : 'stars'}. Tap to change it.` : ''}
      </p>
    </div>
  );
}
