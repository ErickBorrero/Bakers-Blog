// Tells Google about every page. Updates itself on each build.
import type { APIRoute } from 'astro';
import { getRecipes, getJournal } from '../lib/contentful';
import { absUrl } from '../lib/seo';

export const GET: APIRoute = async () => {
  const recipes = await getRecipes();
  const journal = await getJournal();
  const urls: Array<{ loc: string; lastmod?: string }> = [
    { loc: absUrl('/') },
    { loc: absUrl('/recipes/') },
    { loc: absUrl('/journal/') },
    { loc: absUrl('/about/') },
    ...recipes.map((r) => ({ loc: absUrl(`/recipes/${r.slug}/`), lastmod: r.updatedAt })),
    ...journal.map((e) => ({ loc: absUrl(`/journal/${e.slug}/`), lastmod: e.updatedAt })),
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
