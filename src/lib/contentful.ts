/**
 * Everything that talks to Contentful lives here.
 *
 * The site reads ALL recipes and journal entries at build time, so new
 * content never needs code changes: publish in Contentful, the site rebuilds
 * (see README: "Auto-rebuild on publish"), and new pages appear.
 *
 * The normalisers below also accept the OLD field names (prepTime as text,
 * no slug, etc.) so the site keeps working before and after the content
 * model migration in /contentful/migrations.
 */
import { createClient } from 'contentful';
import type { Document } from '@contentful/rich-text-types';
import type { Img } from './images';
import { parseMinutes, slugify } from './recipe-utils';

/* ------------------------------------------------------------------ */
/* Types the rest of the site uses                                     */
/* ------------------------------------------------------------------ */

export interface Author {
  name: string;
  bio: Document | null;
  avatar: Img | null;
}

export interface Verse {
  text: string;
  reference: string;
  translation?: string;
}

export interface RecipeSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: Img | null;
  tags: string[];
  totalMinutes?: number;
}

export interface Recipe extends RecipeSummary {
  ingredients: string[];
  prepMinutes?: number;
  cookMinutes?: number;
  riseMinutes?: number;
  servings?: number;
  calories?: number;
  gallery: Img[];
  instructions: Document | null;
  notes: string;
  author: Author | null;
  publishedAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  date: string; // ISO date
  summary: string;
  cover: Img | null;
  photos: Img[];
  body: Document | null;
  recipes: RecipeSummary[];
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/* Client                                                              */
/* ------------------------------------------------------------------ */

function env(name: string): string | undefined {
  return (import.meta.env as Record<string, string | undefined>)[name] ?? process.env[name];
}

const usePreview = env('CONTENTFUL_USE_PREVIEW') === 'true';

function client() {
  const space = env('CONTENTFUL_SPACE_ID');
  const accessToken = usePreview ? env('CONTENTFUL_PREVIEW_TOKEN') : env('CONTENTFUL_DELIVERY_TOKEN');
  if (!space || !accessToken) {
    throw new Error(
      'Missing Contentful settings. Copy .env.example to .env and fill in CONTENTFUL_SPACE_ID and ' +
        (usePreview ? 'CONTENTFUL_PREVIEW_TOKEN.' : 'CONTENTFUL_DELIVERY_TOKEN.'),
    );
  }
  return createClient({
    space,
    accessToken,
    environment: env('CONTENTFUL_ENVIRONMENT') || 'master',
    host: usePreview ? 'preview.contentful.com' : 'cdn.contentful.com',
  }).withoutUnresolvableLinks;
}

/** Fetches every entry of a type, page by page, so it scales past 1,000 entries. */
async function getAll(contentType: string, extra: Record<string, unknown> = {}): Promise<any[]> {
  // Build-check mode with no Contentful keys: build every page type with no content.
  if (env('CONTENTFUL_OFFLINE') === 'true') return [];
  const c = client();
  const pageSize = 200;
  const items: any[] = [];
  for (let skip = 0; ; skip += pageSize) {
    const res: any = await c.getEntries({ content_type: contentType, limit: pageSize, skip, include: 2, ...extra } as any);
    items.push(...res.items);
    if (skip + pageSize >= res.total) break;
  }
  return items;
}

/* ------------------------------------------------------------------ */
/* Normalisers                                                         */
/* ------------------------------------------------------------------ */

function toImg(asset: any): Img | null {
  const file = asset?.fields?.file;
  if (!file?.url || !String(file.contentType ?? 'image/').startsWith('image/')) return null;
  return {
    url: file.url.startsWith('//') ? `https:${file.url}` : file.url,
    width: file.details?.image?.width,
    height: file.details?.image?.height,
    alt: asset.fields.description || asset.fields.title || '',
  };
}

const imgs = (list: any): Img[] => (Array.isArray(list) ? list.map(toImg).filter(Boolean) as Img[] : []);

function toAuthor(entry: any): Author | null {
  if (!entry?.fields) return null;
  // Only public fields. Phone, email and address are never read.
  return { name: entry.fields.name ?? '', bio: entry.fields.bio ?? null, avatar: toImg(entry.fields.avatar) };
}

function toRecipeSummary(entry: any): RecipeSummary {
  const f = entry.fields ?? {};
  const title = f.title || 'Untitled recipe';
  const prep = parseMinutes(f.prepMinutes ?? f.prepTime);
  const cook = parseMinutes(f.cookMinutes ?? f.cookTime);
  const rise = parseMinutes(f.riseMinutes ?? f.riseTime);
  const sum = (prep ?? 0) + (cook ?? 0) + (rise ?? 0);
  return {
    id: entry.sys.id,
    slug: f.slug || slugify(title) || entry.sys.id,
    title,
    description: f.description ?? '',
    image: toImg(f.image),
    tags: (f.tags ?? []).map((t: string) => t.trim()).filter(Boolean),
    totalMinutes: parseMinutes(f.totalMinutes ?? f.totalTime) ?? (sum || undefined),
  };
}

function toRecipe(entry: any): Recipe {
  const f = entry.fields ?? {};
  return {
    ...toRecipeSummary(entry),
    ingredients: f.ingredients ?? [],
    prepMinutes: parseMinutes(f.prepMinutes ?? f.prepTime),
    cookMinutes: parseMinutes(f.cookMinutes ?? f.cookTime),
    riseMinutes: parseMinutes(f.riseMinutes ?? f.riseTime),
    servings: typeof f.servings === 'number' ? f.servings : undefined,
    calories: typeof f.calories === 'number' ? f.calories : undefined,
    gallery: imgs(f.gallery),
    instructions: f.instructionsList ?? null,
    notes: f.notes ?? '',
    author: toAuthor(f.author),
    publishedAt: entry.sys.createdAt,
    updatedAt: entry.sys.updatedAt,
  };
}

function toJournal(entry: any): JournalEntry {
  const f = entry.fields ?? {};
  const date = f.date || entry.sys.createdAt;
  const title = f.title || new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return {
    id: entry.sys.id,
    slug: f.slug || slugify(title) || entry.sys.id,
    title,
    date,
    summary: f.description ?? '',
    cover: toImg(f.featureImage),
    photos: imgs(f.photos),
    body: f.body ?? null,
    recipes: (f.recipes ?? []).filter((r: any) => r?.fields).map(toRecipeSummary),
    updatedAt: entry.sys.updatedAt,
  };
}

/* ------------------------------------------------------------------ */
/* Public API (cached for the length of one build)                     */
/* ------------------------------------------------------------------ */

let recipesP: Promise<Recipe[]> | undefined;
let journalP: Promise<JournalEntry[]> | undefined;
let authorP: Promise<Author | null> | undefined;
let versesP: Promise<Verse[]> | undefined;

/** All recipes, newest first. */
export function getRecipes(): Promise<Recipe[]> {
  recipesP ??= getAll('recipe', { order: ['-sys.createdAt'] }).then((items) => dedupeSlugs(items.map(toRecipe)));
  return recipesP;
}

/** All journal entries, newest first. Skips the empty placeholder entry. */
export function getJournal(): Promise<JournalEntry[]> {
  journalP ??= getAll('blogPost', { order: ['-sys.createdAt'] }).then((items) =>
    dedupeSlugs(
      items
        .filter((e) => e.fields?.title)
        .map(toJournal)
        .sort((a, b) => b.date.localeCompare(a.date)),
    ),
  );
  return journalP;
}

/** The first Author entry (Nuraika). */
export function getAuthor(): Promise<Author | null> {
  authorP ??= getAll('author').then((items) => toAuthor(items[0]));
  return authorP;
}

/**
 * Verses for the "verse of the day" (home page and footer), oldest first so
 * the daily order stays steady. Skips any with "Show on site" turned off.
 * If the Verse type is missing or empty, the site falls back to site.verse.
 */
export function getVerses(): Promise<Verse[]> {
  versesP ??= getAll('verse', { order: ['sys.createdAt'] })
    .then((items) =>
      items
        .filter((e) => e.fields?.text && e.fields?.reference && e.fields.show !== false)
        .map((e) => ({
          text: String(e.fields.text).trim(),
          reference: String(e.fields.reference).trim(),
          translation: e.fields.translation ? String(e.fields.translation).trim() : undefined,
        })),
    )
    .catch(() => []);
  return versesP;
}

/** All unique recipe tags, sorted, with how many recipes use each. */
export async function getTags(): Promise<Array<{ tag: string; count: number }>> {
  const counts = new Map<string, number>();
  for (const r of await getRecipes()) for (const t of r.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag));
}

/** Two entries with the same title would clash; give the second a suffix. */
function dedupeSlugs<T extends { slug: string }>(list: T[]): T[] {
  const seen = new Map<string, number>();
  return list.map((item) => {
    const n = seen.get(item.slug) ?? 0;
    seen.set(item.slug, n + 1);
    return n ? { ...item, slug: `${item.slug}-${n + 1}` } : item;
  });
}

export function summaryOf(r: Recipe): RecipeSummary {
  const { id, slug, title, description, image, tags, totalMinutes } = r;
  return { id, slug, title, description, image, tags, totalMinutes };
}
