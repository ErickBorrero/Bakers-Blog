/**
 * Structured data (schema.org JSON-LD). This is what Google reads for recipe
 * results and what Pinterest reads for Rich Pins (ingredients, times, etc.).
 */
import { site } from '../site.config';
import type { Recipe, JournalEntry } from './contentful';
import { imgUrl, pinImage } from './images';
import { extractSteps } from './richtext';
import { toIsoDuration } from './recipe-utils';

export const absUrl = (path: string) => new URL(path, site.url).toString();

export function recipeJsonLd(r: Recipe) {
  const images = [r.image, ...r.gallery].filter(Boolean).map((i) => [
    imgUrl(i!, { w: 1200, h: 1200, fit: 'fill', fm: 'jpg' }),
    imgUrl(i!, { w: 1200, h: 900, fit: 'fill', fm: 'jpg' }),
    imgUrl(i!, { w: 1200, h: 675, fit: 'fill', fm: 'jpg' }),
  ]).flat();
  const steps = extractSteps(r.instructions);
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: r.title,
    description: r.description || undefined,
    image: images.length ? images : undefined,
    author: { '@type': 'Person', name: r.author?.name || site.author },
    datePublished: r.publishedAt?.slice(0, 10),
    dateModified: r.updatedAt?.slice(0, 10),
    prepTime: toIsoDuration(r.prepMinutes),
    cookTime: toIsoDuration(r.cookMinutes),
    totalTime: toIsoDuration(r.totalMinutes),
    recipeYield: r.servings ? [String(r.servings), `${r.servings} servings`] : undefined,
    recipeCategory: r.tags[0],
    keywords: r.tags.length ? r.tags.join(', ') : undefined,
    recipeIngredient: r.ingredients.filter((l) => !l.trim().endsWith(':') && !l.trim().startsWith('#')),
    recipeInstructions: steps.length
      ? steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text }))
      : undefined,
    nutrition: r.calories ? { '@type': 'NutritionInformation', calories: `${r.calories} calories` } : undefined,
    url: absUrl(`/recipes/${r.slug}/`),
  };
  return strip(data);
}

export function journalJsonLd(e: JournalEntry) {
  return strip({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: e.title,
    description: e.summary || undefined,
    image: e.cover ? [pinImage(e.cover)] : undefined,
    datePublished: e.date.slice(0, 10),
    dateModified: e.updatedAt?.slice(0, 10),
    author: { '@type': 'Person', name: site.author },
    url: absUrl(`/journal/${e.slug}/`),
  });
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    description: site.description,
  };
}

function strip<T extends Record<string, unknown>>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '')) as T;
}

/** Pinterest "Save" link. No Pinterest script needed. */
export function pinterestSaveUrl(pageUrl: string, media: string, description: string): string {
  const p = new URLSearchParams({ url: pageUrl, media, description });
  return `https://www.pinterest.com/pin/create/button/?${p.toString()}`;
}
