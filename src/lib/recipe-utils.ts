/**
 * Small, dependency-free helpers for recipes: times, ingredient quantities,
 * scaling and URL slugs. Kept pure so they are easy to test (see /tests).
 */

/* ------------------------------------------------------------------ */
/* Slugs                                                               */
/* ------------------------------------------------------------------ */

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ------------------------------------------------------------------ */
/* Times                                                               */
/* ------------------------------------------------------------------ */

/**
 * Accepts a number of minutes, or text like "20 Minutes", "1 Hour 30 Minutes",
 * "1.5 hrs", "1h30m" or "90". Returns whole minutes, or undefined.
 */
export function parseMinutes(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? Math.round(value) : undefined;
  if (typeof value !== 'string') return undefined;

  const text = value.toLowerCase().trim();
  if (/^\d+(\.\d+)?$/.test(text)) return Math.round(parseFloat(text));

  let total = 0;
  let matched = false;
  const re = /(\d+(?:\.\d+)?)\s*(days?|d(?![a-z])|hours?|hrs?|h(?![a-z])|minutes?|mins?|m(?![a-z]))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    matched = true;
    const n = parseFloat(m[1]);
    const unit = m[2];
    if (unit.startsWith('d')) total += n * 1440;
    else if (unit.startsWith('h')) total += n * 60;
    else total += n;
  }
  return matched ? Math.round(total) : undefined;
}

/** 90 -> "1 hr 30 min" */
export function formatMinutes(minutes: number | undefined): string {
  if (minutes === undefined || minutes === null) return '';
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (d) parts.push(`${d} ${d === 1 ? 'day' : 'days'}`);
  if (h) parts.push(`${h} hr`);
  if (m || parts.length === 0) parts.push(`${m} min`);
  return parts.join(' ');
}

/** 90 -> "PT1H30M" (the format Google and Pinterest expect) */
export function toIsoDuration(minutes: number | undefined): string | undefined {
  if (minutes === undefined || minutes === null) return undefined;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `PT${h ? `${h}H` : ''}${m || !h ? `${m}M` : ''}`;
}

/* ------------------------------------------------------------------ */
/* Ingredients                                                         */
/* ------------------------------------------------------------------ */

export type IngredientLine =
  | { kind: 'section'; text: string }
  | { kind: 'item'; text: string; amount?: Amount; rest: string };

export interface Amount {
  value: number;
  /** Upper bound for ranges like "2-3 cups" */
  max?: number;
  /** The original text of the amount, e.g. "1 1/2" */
  raw: string;
}

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 1 / 2, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 1 / 4, '¾': 3 / 4,
  '⅕': 1 / 5, '⅖': 2 / 5, '⅗': 3 / 5, '⅘': 4 / 5, '⅙': 1 / 6,
  '⅚': 5 / 6, '⅛': 1 / 8, '⅜': 3 / 8, '⅝': 5 / 8, '⅞': 7 / 8,
};
const UF = Object.keys(UNICODE_FRACTIONS).join('');

// One number: "1", "1.5", "1/2", "1 1/2", "½", "1½", "1 ½"
const NUM = `(?:\\d+\\s*[${UF}]|\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[${UF}])`;
const AMOUNT_RE = new RegExp(`^\\s*(${NUM})(?:\\s*(?:-|–|to)\\s*(${NUM}))?(?=\\s|[a-wyzA-WYZ(]|$)`);

function numberFrom(text: string): number {
  const t = text.trim();
  const uni = t.match(new RegExp(`^(\\d+)?\\s*([${UF}])$`));
  if (uni) return (uni[1] ? parseInt(uni[1], 10) : 0) + UNICODE_FRACTIONS[uni[2]];
  const mixed = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / parseInt(mixed[3], 10);
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac) return parseInt(frac[1], 10) / parseInt(frac[2], 10);
  return parseFloat(t);
}

/** Lines ending in ":" (or starting with "#") are section headings, e.g. "For the filling:" */
export function parseIngredient(line: string): IngredientLine {
  const text = line.trim();
  if (/^#+\s*/.test(text)) return { kind: 'section', text: text.replace(/^#+\s*/, '') };
  if (text.endsWith(':')) return { kind: 'section', text: text.slice(0, -1).trim() };

  const m = text.match(AMOUNT_RE);
  if (!m) return { kind: 'item', text, rest: text };
  const value = numberFrom(m[1]);
  if (!Number.isFinite(value) || value <= 0) return { kind: 'item', text, rest: text };
  const max = m[2] ? numberFrom(m[2]) : undefined;
  return {
    kind: 'item',
    text,
    amount: { value, max: max && Number.isFinite(max) ? max : undefined, raw: m[0].trim() },
    rest: text.slice(m[0].length).trim(),
  };
}

export function parseIngredients(lines: string[] | undefined | null): IngredientLine[] {
  return (lines ?? []).filter((l) => l && l.trim()).map(parseIngredient);
}

/** 1.5 -> "1 ½", 0.333 -> "⅓", 2.4 -> "2.4" */
export function formatAmount(n: number): string {
  if (!Number.isFinite(n)) return '';
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  const nice: Array<[number, string]> = [
    [0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'],
    [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [7 / 8, '⅞'], [1, ''],
  ];
  for (const [v, sym] of nice) {
    if (Math.abs(frac - v) < 0.02) {
      if (v === 1) return String(whole + 1);
      if (!sym) return String(whole);
      return whole ? `${whole} ${sym}` : sym;
    }
  }
  return String(Math.round(n * 100) / 100);
}

/** Returns the ingredient text with its amount multiplied by `factor`. */
export function scaleIngredient(line: IngredientLine, factor: number): string {
  if (line.kind === 'section') return line.text;
  if (!line.amount || factor === 1) return line.text;
  const a = formatAmount(line.amount.value * factor);
  const b = line.amount.max !== undefined ? `–${formatAmount(line.amount.max * factor)}` : '';
  return `${a}${b} ${line.rest}`.trim();
}
