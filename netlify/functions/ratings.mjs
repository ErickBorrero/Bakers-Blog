/**
 * OPTIONAL FEATURE: recipe star ratings.
 *
 * GET  /api/ratings?recipe=cinnamon-rolls      -> { average, count }
 * POST /api/ratings { recipe, stars: 1..5 }    -> { average, count }
 *
 * Stored in Netlify Blobs (free, nothing to set up). One rating per visitor
 * per recipe; rating again changes their rating instead of adding one.
 *
 * To remove ratings completely: set features.ratings = false in
 * src/site.config.ts, then delete this file and src/components/react/StarRating.tsx.
 */
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const summary = (t) => ({
  average: t.count ? Math.round((t.total / t.count) * 10) / 10 : 0,
  count: t.count,
});

export default async (req, context) => {
  const store = getStore('ratings');

  if (req.method === 'GET') {
    const recipe = new URL(req.url).searchParams.get('recipe') ?? '';
    if (!SLUG.test(recipe) || recipe.length > 120) return json({ error: 'Unknown recipe' }, 400);
    const totals = (await store.get(`totals/${recipe}`, { type: 'json' })) ?? { total: 0, count: 0 };
    return json(summary(totals));
  }

  if (req.method === 'POST') {
    let body;
    try { body = await req.json(); } catch { return json({ error: 'Send JSON' }, 400); }
    const recipe = String(body?.recipe ?? '');
    const stars = Number(body?.stars);
    if (!SLUG.test(recipe) || recipe.length > 120) return json({ error: 'Unknown recipe' }, 400);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return json({ error: 'Stars must be 1 to 5' }, 400);

    // Identify a visitor without storing their IP address.
    const visitor = createHash('sha256')
      .update(`${context.ip ?? 'unknown'}|${req.headers.get('user-agent') ?? ''}|${recipe}`)
      .digest('hex')
      .slice(0, 32);

    const voteKey = `votes/${recipe}/${visitor}`;
    const totalsKey = `totals/${recipe}`;
    const previous = await store.get(voteKey, { type: 'json' });
    const totals = (await store.get(totalsKey, { type: 'json' })) ?? { total: 0, count: 0 };

    if (previous) totals.total += stars - previous.stars;
    else { totals.total += stars; totals.count += 1; }

    await store.setJSON(voteKey, { stars, at: new Date().toISOString() });
    await store.setJSON(totalsKey, totals);
    return json(summary(totals));
  }

  return json({ error: 'Method not allowed' }, 405);
};

export const config = { path: '/api/ratings' };
